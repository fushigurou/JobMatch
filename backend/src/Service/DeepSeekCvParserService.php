<?php

namespace App\Service;

use Smalot\PdfParser\Parser;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Contracts\HttpClient\HttpClientInterface;

final class DeepSeekCvParserService
{
    private const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
    private const OPENROUTER_MODEL = 'deepseek/deepseek-v4-flash';

    public function __construct(
        private HttpClientInterface $httpClient,
        private string $apiKey,
    ) {}

    public function parseFromPdf(UploadedFile $file): array
    {
        $text = $this->extractTextFromPdf($file);

        if ($text === '') {
            throw new \RuntimeException('No readable text was found in this PDF.');
        }

        return $this->normalizeParsedData($this->requestStructuredData($text));
    }

    private function extractTextFromPdf(UploadedFile $file): string
    {
        try {
            $parser = new Parser();
            $pdf = $parser->parseFile($file->getPathname());
        } catch (\Throwable $exception) {
            throw new \RuntimeException('Unable to read this PDF file.', 0, $exception);
        }

        return trim(preg_replace('/\s+/', ' ', $pdf->getText()) ?? '');
    }

    private function requestStructuredData(string $text): array
    {
        if (trim($this->apiKey) === '' || str_starts_with(trim($this->apiKey), 'sk-or-v1-xxxxxxxx')) {
            throw new \RuntimeException('OpenRouter API key is not configured.');
        }

        $response = $this->httpClient->request('POST', self::OPENROUTER_ENDPOINT, [
            'headers' => [
                'Authorization' => sprintf('Bearer %s', $this->apiKey),
                'Content-Type' => 'application/json',
                'HTTP-Referer' => 'http://localhost:5173',
                'X-Title' => 'JobMatch CV Parser',
            ],
            'json' => [
                'model' => self::OPENROUTER_MODEL,
                'response_format' => ['type' => 'json_object'],
                'temperature' => 0,
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => $this->getSystemPrompt(),
                    ],
                    [
                        'role' => 'user',
                        'content' => sprintf("Extract the profile data from this CV text:\n\n%s", $text),
                    ],
                ],
            ],
        ]);

        $statusCode = $response->getStatusCode();

        if ($statusCode >= 400) {
            $errorMessage = $this->extractOpenRouterErrorMessage($response->getContent(false), $statusCode);
            throw new \RuntimeException(sprintf('OpenRouter API request failed (%d): %s', $statusCode, $errorMessage));
        }

        try {
            $payload = $response->toArray(false);
        } catch (\Throwable $exception) {
            throw new \RuntimeException('OpenRouter returned an unreadable response.', 0, $exception);
        }

        $content = trim((string) ($payload['choices'][0]['message']['content'] ?? ''));

        if ($content === '') {
            throw new \RuntimeException('OpenRouter returned an empty response.');
        }

        if (preg_match('/^```(?:json)?\s*(.*?)\s*```$/s', $content, $matches) === 1) {
            $content = trim($matches[1]);
        }

        try {
            $decoded = json_decode($content, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $exception) {
            throw new \RuntimeException('OpenRouter returned invalid JSON.', 0, $exception);
        }

        if (!is_array($decoded)) {
            throw new \RuntimeException('OpenRouter returned an unexpected JSON structure.');
        }

        return $decoded;
    }

    private function getSystemPrompt(): string
    {
        return <<<'PROMPT'
You are a professional CV parser. Extract ALL information from the CV text.
Return ONLY a valid JSON object. No explanation. No markdown. No code blocks. No extra text.

Use exactly this structure:

{
    "first_name": "string or null",
    "last_name": "string or null",
    "title": "string or null",
    "about_me": "string or null",
    "email": "string or null",
    "phone": "string or null",
    "city": "string or null",
    "region": "string or null",
    "linkedin_url": "string or null",
    "github_url": "string or null",
    "portfolio_url": "string or null",

    "skill_categories": [
        {
            "category": "Programming Languages",
            "skills": ["Java", "PHP", "Python"]
        },
        {
            "category": "Frameworks",
            "skills": ["Spring Boot", "Symfony"]
        },
        {
            "category": "Databases",
            "skills": ["MySQL", "PostgreSQL", "MongoDB"]
        },
        {
            "category": "Development Tools",
            "skills": ["IntelliJ IDEA", "PyCharm", "Visual Studio Code", "Git & GitHub"]
        },
        {
            "category": "Concepts & Practices",
            "skills": ["OOP", "REST API Design", "MVC Architecture", "SOLID Principles", "Agile Methodology"]
        }
    ],

    "experiences": [
        {
            "job_title": "string or null",
            "company_name": "string or null",
            "start_date": "YYYY-MM-DD or null",
            "end_date": "YYYY-MM-DD or null",
            "is_current": false,
            "description": "string or null"
        }
    ],

    "projects": [
        {
            "title": "string or null",
            "description": "string or null",
            "technologies": ["tech1", "tech2"],
            "start_date": "YYYY-MM-DD or null",
            "end_date": "YYYY-MM-DD or null",
            "is_current": false,
            "project_url": "string or null"
        }
    ],

    "certificates": [
        {
            "title": "string or null",
            "issuer": "string or null",
            "issued_at": "YYYY-MM-DD or null",
            "credential_url": "string or null"
        }
    ],

    "education": [
        {
            "degree": "string or null",
            "institution": "string or null",
            "field": "string or null",
            "start_date": "YYYY-MM-DD or null",
            "end_date": "YYYY-MM-DD or null",
            "is_current": false,
            "description": "string or null"
        }
    ],

    "languages": [
        {
            "language": "string",
            "level": "Native | Professional | Fluent | Intermediate | Basic"
        }
    ],

    "interests": ["interest1", "interest2"]
}

Rules:
- NEVER merge skill categories. Keep them exactly as they appear in the CV.
- If skills are not categorized in the CV, put them all in one category called "Skills".
- For dates: use YYYY-MM-DD. If only year is known use YYYY-01-01. If only month and year use YYYY-MM-01.
- is_current is true if the person is still in that role, project, or study.
- Extract ALL projects from any section named Projects, Academic Projects, Personal Projects, or similar.
- Extract ALL languages from the Languages section.
- Extract LinkedIn, GitHub, and portfolio URLs if present anywhere in the CV.
- Return ONLY the JSON. Nothing else.
PROMPT;
    }

    private function extractOpenRouterErrorMessage(string $content, int $statusCode): string
    {
        $fallbackMessages = [
            401 => 'Check that OPENROUTER_API_KEY is valid.',
            402 => 'OpenRouter returned payment required. Check the account balance or billing setup for this API key.',
            403 => 'OpenRouter rejected this request. Check that the API key can use the selected DeepSeek model.',
            429 => 'OpenRouter rate limit reached. Try again shortly.',
        ];

        if ($content !== '') {
            try {
                $payload = json_decode($content, true, 512, JSON_THROW_ON_ERROR);
                $message = $payload['error']['message'] ?? $payload['message'] ?? null;

                if (is_string($message) && trim($message) !== '') {
                    return trim($message);
                }
            } catch (\JsonException) {
                $plainText = trim(strip_tags($content));

                if ($plainText !== '') {
                    return mb_substr($plainText, 0, 240);
                }
            }
        }

        return $fallbackMessages[$statusCode] ?? 'The remote API returned an error.';
    }

    private function normalizeParsedData(array $data): array
    {
        $skillCategories = $this->normalizeSkillCategories($data['skill_categories'] ?? $data['skills'] ?? []);

        return [
            'first_name' => $this->nullableString($data['first_name'] ?? null),
            'last_name' => $this->nullableString($data['last_name'] ?? null),
            'title' => $this->nullableString($data['title'] ?? null),
            'about_me' => $this->nullableString($data['about_me'] ?? null),
            'email' => $this->nullableString($data['email'] ?? null),
            'phone' => $this->nullableString($data['phone'] ?? null),
            'city' => $this->nullableString($data['city'] ?? null),
            'region' => $this->nullableString($data['region'] ?? null),
            'linkedin_url' => $this->nullableString($data['linkedin_url'] ?? null),
            'github_url' => $this->nullableString($data['github_url'] ?? null),
            'portfolio_url' => $this->nullableString($data['portfolio_url'] ?? null),
            'skill_categories' => $skillCategories,
            'skills' => $this->flattenSkillCategories($skillCategories),
            'experiences' => $this->normalizeExperiences($data['experiences'] ?? []),
            'projects' => $this->normalizeProjects($data['projects'] ?? []),
            'certificates' => $this->normalizeCertificates($data['certificates'] ?? []),
            'education' => $this->normalizeEducation($data['education'] ?? []),
            'languages' => $this->normalizeLanguages($data['languages'] ?? []),
            'interests' => $this->normalizeStringList($data['interests'] ?? []),
        ];
    }

    private function normalizeSkillCategories(mixed $skillCategories): array
    {
        if (!is_array($skillCategories)) {
            return [];
        }

        $flatSkills = [];
        $categorizedSkills = [];

        foreach ($skillCategories as $skillCategory) {
            if (is_array($skillCategory)) {
                $category = $this->nullableString($skillCategory['category'] ?? null) ?? 'Skills';
                $skills = $this->normalizeStringList($skillCategory['skills'] ?? []);

                if ($skills !== []) {
                    $categorizedSkills[] = [
                        'category' => $category,
                        'skills' => $skills,
                    ];
                }

                continue;
            }

            $name = $this->nullableString($skillCategory);

            if ($name !== null && !in_array($name, $flatSkills, true)) {
                $flatSkills[] = $name;
            }
        }

        if ($categorizedSkills === [] && $flatSkills !== []) {
            return [[
                'category' => 'Skills',
                'skills' => $flatSkills,
            ]];
        }

        return $categorizedSkills;
    }

    private function flattenSkillCategories(array $skillCategories): array
    {
        $skills = [];

        foreach ($skillCategories as $skillCategory) {
            foreach ($skillCategory['skills'] ?? [] as $skill) {
                if (!in_array($skill, $skills, true)) {
                    $skills[] = $skill;
                }
            }
        }

        return $skills;
    }

    private function normalizeExperiences(mixed $experiences): array
    {
        if (!is_array($experiences)) {
            return [];
        }

        $normalizedExperiences = [];

        foreach ($experiences as $experience) {
            if (!is_array($experience)) {
                continue;
            }

            $entry = [
                'job_title' => $this->nullableString($experience['job_title'] ?? null),
                'company_name' => $this->nullableString($experience['company_name'] ?? null),
                'start_date' => $this->nullableDate($experience['start_date'] ?? null),
                'end_date' => $this->nullableDate($experience['end_date'] ?? null),
                'is_current' => filter_var($experience['is_current'] ?? false, FILTER_VALIDATE_BOOL),
                'description' => $this->nullableString($experience['description'] ?? null),
            ];

            if ($this->hasMeaningfulValues($entry)) {
                $normalizedExperiences[] = $entry;
            }
        }

        return $normalizedExperiences;
    }

    private function normalizeProjects(mixed $projects): array
    {
        if (!is_array($projects)) {
            return [];
        }

        $normalizedProjects = [];

        foreach ($projects as $project) {
            if (!is_array($project)) {
                continue;
            }

            $entry = [
                'title' => $this->nullableString($project['title'] ?? null),
                'description' => $this->nullableString($project['description'] ?? null),
                'technologies' => $this->normalizeStringList($project['technologies'] ?? []),
                'start_date' => $this->nullableDate($project['start_date'] ?? null),
                'end_date' => $this->nullableDate($project['end_date'] ?? null),
                'is_current' => filter_var($project['is_current'] ?? false, FILTER_VALIDATE_BOOL),
                'project_url' => $this->nullableString($project['project_url'] ?? $project['url'] ?? null),
            ];

            if ($this->hasMeaningfulValues($entry)) {
                $normalizedProjects[] = $entry;
            }
        }

        return $normalizedProjects;
    }

    private function normalizeCertificates(mixed $certificates): array
    {
        if (!is_array($certificates)) {
            return [];
        }

        $normalizedCertificates = [];

        foreach ($certificates as $certificate) {
            if (!is_array($certificate)) {
                continue;
            }

            $entry = [
                'title' => $this->nullableString($certificate['title'] ?? null),
                'issuer' => $this->nullableString($certificate['issuer'] ?? null),
                'issued_at' => $this->nullableDate($certificate['issued_at'] ?? null),
                'credential_url' => $this->nullableString($certificate['credential_url'] ?? null),
            ];

            if ($this->hasMeaningfulValues($entry)) {
                $normalizedCertificates[] = $entry;
            }
        }

        return $normalizedCertificates;
    }

    private function normalizeEducation(mixed $education): array
    {
        if (!is_array($education)) {
            return [];
        }

        $normalizedEducation = [];

        foreach ($education as $educationEntry) {
            if (!is_array($educationEntry)) {
                continue;
            }

            $entry = [
                'degree' => $this->nullableString($educationEntry['degree'] ?? null),
                'institution' => $this->nullableString($educationEntry['institution'] ?? null),
                'field' => $this->nullableString($educationEntry['field'] ?? null),
                'start_date' => $this->nullableDate($educationEntry['start_date'] ?? null),
                'end_date' => $this->nullableDate($educationEntry['end_date'] ?? null),
                'is_current' => filter_var($educationEntry['is_current'] ?? false, FILTER_VALIDATE_BOOL),
                'description' => $this->nullableString($educationEntry['description'] ?? null),
            ];

            if ($this->hasMeaningfulValues($entry)) {
                $normalizedEducation[] = $entry;
            }
        }

        return $normalizedEducation;
    }

    private function normalizeLanguages(mixed $languages): array
    {
        if (!is_array($languages)) {
            return [];
        }

        $normalizedLanguages = [];

        foreach ($languages as $language) {
            if (!is_array($language)) {
                continue;
            }

            $entry = [
                'language' => $this->nullableString($language['language'] ?? null),
                'level' => $this->normalizeLanguageLevel($language['level'] ?? null),
            ];

            if ($entry['language'] !== null) {
                $normalizedLanguages[] = $entry;
            }
        }

        return $normalizedLanguages;
    }

    private function normalizeLanguageLevel(mixed $value): ?string
    {
        $level = $this->nullableString($value);

        if ($level === null) {
            return null;
        }

        $allowedLevels = ['Native', 'Professional', 'Fluent', 'Intermediate', 'Basic'];

        foreach ($allowedLevels as $allowedLevel) {
            if (strcasecmp($level, $allowedLevel) === 0) {
                return $allowedLevel;
            }
        }

        return $level;
    }

    private function normalizeStringList(mixed $items): array
    {
        if (!is_array($items)) {
            return [];
        }

        $normalizedItems = [];

        foreach ($items as $item) {
            $name = $this->nullableString(is_array($item) ? ($item['name'] ?? null) : $item);

            if ($name !== null && !in_array($name, $normalizedItems, true)) {
                $normalizedItems[] = $name;
            }
        }

        return $normalizedItems;
    }

    private function nullableString(mixed $value): ?string
    {
        if (!is_scalar($value)) {
            return null;
        }

        $text = trim((string) $value);

        if ($text === '' || strtolower($text) === 'null') {
            return null;
        }

        return $text;
    }

    private function nullableDate(mixed $value): ?string
    {
        $text = $this->nullableString($value);

        if ($text === null) {
            return null;
        }

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $text) === 1) {
            return $text;
        }

        if (preg_match('/^\d{4}-\d{2}$/', $text) === 1) {
            return $text . '-01';
        }

        if (preg_match('/^\d{4}$/', $text) === 1) {
            return $text . '-01-01';
        }

        return null;
    }

    private function hasMeaningfulValues(array $entry): bool
    {
        foreach ($entry as $value) {
            if (is_bool($value)) {
                continue;
            }

            if ($value !== null && $value !== '') {
                return true;
            }
        }

        return false;
    }
}
