<?php

namespace App\Controller;

use App\Entity\YouthProfiles;
use App\Entity\Users;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api')]
final class ProfileController extends AbstractController
{
    private const PROFILE_MEDIA_TYPES = ['avatar', 'cover'];
    private const PROFILE_MEDIA_MAX_BYTES = [
        'avatar' => 5 * 1024 * 1024,
        'cover' => 8 * 1024 * 1024,
    ];
    private const PROFILE_MEDIA_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    private const PROFILE_SECTION_KEYS = [
        'about',
        'education',
        'experience',
        'services',
        'career_break',
        'skills',
        'featured',
        'certificates',
        'projects',
        'courses',
        'recommendations',
        'resume',
        'applications',
        'volunteer',
        'publications',
        'patents',
        'honors_awards',
        'test_scores',
        'languages',
    ];

    private const PROFILE_SECTION_FIELDS = [
        'about' => ['id', 'summary'],
        'education' => ['id', 'school', 'degree', 'field', 'start_date', 'end_date', 'description'],
        'experience' => ['id', 'job_title', 'company_name', 'start_date', 'end_date', 'is_current', 'description'],
        'services' => ['id', 'title', 'description'],
        'career_break' => ['id', 'title', 'start_date', 'end_date', 'description'],
        'skills' => ['id', 'name', 'level'],
        'featured' => ['id', 'title', 'url', 'description'],
        'certificates' => ['id', 'title', 'issuer', 'issued_at', 'credential_url'],
        'projects' => ['id', 'title', 'role', 'url', 'start_date', 'end_date', 'description'],
        'courses' => ['id', 'title', 'provider', 'completed_at'],
        'recommendations' => ['id', 'name', 'relationship', 'quote'],
        'resume' => ['id', 'file_name', 'file_url', 'note'],
        'applications' => ['id', 'note'],
        'volunteer' => ['id', 'organization', 'role', 'start_date', 'end_date', 'description'],
        'publications' => ['id', 'title', 'publisher', 'published_at', 'url'],
        'patents' => ['id', 'title', 'patent_office', 'issued_at', 'url'],
        'honors_awards' => ['id', 'title', 'issuer', 'issued_at', 'description'],
        'test_scores' => ['id', 'test_name', 'score', 'date'],
        'languages' => ['id', 'language', 'proficiency'],
    ];

    private const PROFILE_SECTION_REQUIRED_FIELDS = [
        'about' => ['summary'],
        'education' => ['school'],
        'experience' => ['job_title', 'company_name'],
        'services' => ['title'],
        'career_break' => ['title'],
        'skills' => ['name'],
        'featured' => ['title'],
        'certificates' => ['title', 'issuer'],
        'projects' => ['title'],
        'courses' => ['title'],
        'recommendations' => ['name', 'quote'],
        'resume' => ['file_name'],
        'applications' => [],
        'volunteer' => ['organization'],
        'publications' => ['title'],
        'patents' => ['title'],
        'honors_awards' => ['title'],
        'test_scores' => ['test_name', 'score'],
        'languages' => ['language'],
    ];

    public function __construct(
        private EntityManagerInterface $entityManager
    ) {}

    #[Route('/profile', name: 'api_profile', methods: ['GET'])]
    public function getProfile(Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $youthProfile = $user->getYouthProfile();
        $companyProfile = $user->getCompanyProfiles();

        return $this->json([
            'id'             => $user->getId(),
            'email'          => $user->getEmail(),
            'role'           => $user->getRole()->value,
            'status'         => $user->getStatus()->value,
            'email_verified' => $user->isEmailVerified(),
            'created_at'     => $user->getCreatedAt()?->format('Y-m-d H:i:s'),

            'youth_profile'  => $youthProfile ? [
                'id'          => $youthProfile->getId(),
                'first_name'  => $youthProfile->getFirstName(),
                'last_name'   => $youthProfile->getLastName(),
                'title'       => $youthProfile->getTitle(),
                'about_me'    => $youthProfile->getAboutMe(),
                'avatar_url'  => $this->resolveMediaUrl($request, $youthProfile->getAvatarUrl()),
                'cover_url'   => $this->resolveMediaUrl($request, $youthProfile->getCoverUrl()),
                'state'       => $youthProfile->getState(),
                'city'        => $youthProfile->getCity(),
                'latitude'    => $youthProfile->getLatitude(),
                'longitude'   => $youthProfile->getLongitude(),
            ] : null,

            'company_profile' => $companyProfile ? [
                'id'            => $companyProfile->getId(),
                'name'          => $companyProfile->getName(),
                'description'   => $companyProfile->getDescription(),
                'logo_url'      => $this->resolveMediaUrl($request, $companyProfile->getLogoUrl()),
                'cover_url'     => $this->resolveMediaUrl($request, $companyProfile->getCoverUrl()),
                'website'       => $companyProfile->getWebsite(),
                'state'         => $companyProfile->getState(),
                'city'          => $companyProfile->getCity(),
                'rating'        => $companyProfile->getRating(),
                'total_reviews' => $companyProfile->getTotalReviews(),
            ] : null,

            'profile_sections' => $youthProfile ? $this->sanitizeProfileSections(
                $youthProfile->getProfileSections()
            ) : [],

            'skills' => array_map(fn($us) => [
                'id'   => $us->getSkill()->getId(),
                'name' => $us->getSkill()->getName(),
            ], $user->getUserSkills()->toArray()),

            'certificates' => array_map(fn($c) => [
                'id'             => $c->getId(),
                'title'          => $c->getTitle(),
                'issuer'         => $c->getIssuer(),
                'badge_url'      => $c->getBadgeUrl(),
                'issued_at'      => $c->getIssuedAt()?->format('Y-m-d'),
                'credential_url' => $c->getCredentialUrl(),
            ], $user->getCertificates()->toArray()),

            'experiences' => array_map(fn($e) => [
                'id'               => $e->getId(),
                'job_title'        => $e->getJobTitle(),
                'company_name'     => $e->getCompanyName(),
                'company_logo_url' => $e->getCompanyLogoUrl(),
                'description'      => $e->getDescription(),
                'start_date'       => $e->getStartDate()?->format('Y-m-d'),
                'end_date'         => $e->getEndDate()?->format('Y-m-d'),
                'is_current'       => $e->isCurrent(),
            ], $user->getExperiences()->toArray()),

            'applications' => $youthProfile ? array_map(fn($application) => [
                'id'             => $application->getId(),
                'status'         => $application->getStatus()?->value,
                'job_title'      => $application->getJob()?->getTitle(),
                'company_name'   => $application->getJob()?->getCompany()?->getName(),
                'applied_at'     => $application->getAppliedAt()?->format('Y-m-d H:i:s'),
                'interview_date' => $application->getInterviewDate()?->format('Y-m-d H:i:s'),
                'resume_url'     => $application->getResumeUrl(),
                'match_score'    => $application->getMatchScore(),
            ], $youthProfile->getApplications()->toArray()) : [],

            'resume' => $user->getResumes() ? [
                'id'                => $user->getResumes()->getId(),
                'file_url'          => $user->getResumes()->getFileUrl(),
                'original_filename' => $user->getResumes()->getOriginalFilename(),
                'file_size_kb'      => $user->getResumes()->getFileSizeKb(),
                'uploaded_at'       => $user->getResumes()->getUploadedAt()?->format('Y-m-d H:i:s'),
            ] : null,
        ]);
    }

    #[Route('/profile', name: 'api_profile_update', methods: ['PATCH'])]
    public function updateProfile(Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $payload = $request->toArray();
        $youthProfile = $user->getYouthProfile();

        if (!$youthProfile) {
            $youthProfile = new YouthProfiles();
            $youthProfile->setUser($user);
            $user->setYouthProfile($youthProfile);
            $this->entityManager->persist($youthProfile);
        }

        $readProfileField = static function (string $field, ?string $currentValue) use ($payload): string {
            return trim((string) (array_key_exists($field, $payload) ? $payload[$field] : $currentValue));
        };

        $firstName = $readProfileField('first_name', $youthProfile->getFirstName());
        $lastName = $readProfileField('last_name', $youthProfile->getLastName());
        $state = $readProfileField('state', $youthProfile->getState());
        $city = $readProfileField('city', $youthProfile->getCity());
        $title = $readProfileField('title', $youthProfile->getTitle());
        $aboutMe = $readProfileField('about_me', $youthProfile->getAboutMe());

        if ($firstName === '') {
            return $this->json([
                'message' => 'First name is required.'
            ], 422);
        }

        $youthProfile->setFirstName($firstName);
        $youthProfile->setLastName($lastName !== '' ? $lastName : null);
        $youthProfile->setTitle($title !== '' ? $title : null);
        $youthProfile->setState($state !== '' ? $state : null);
        $youthProfile->setCity($state !== '' && $city !== '' ? $city : null);
        $youthProfile->setAboutMe($aboutMe !== '' ? $aboutMe : null);
        $youthProfile->setUpdatedAt(new \DateTime());

        $this->entityManager->flush();

        return $this->json([
            'message' => 'Profile updated successfully'
        ]);
    }

    #[Route('/profile/media/{type}', name: 'api_profile_media_upload', methods: ['POST'])]
    public function uploadProfileMedia(string $type, Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $type = strtolower($type);

        if (!in_array($type, self::PROFILE_MEDIA_TYPES, true)) {
            return $this->json([
                'message' => 'Unknown profile media type.'
            ], 404);
        }

        $file = $request->files->get('image');

        if (!$file instanceof UploadedFile) {
            return $this->json([
                'message' => 'Choose an image before saving.'
            ], 422);
        }

        if (!$file->isValid()) {
            return $this->json([
                'message' => 'The image could not be uploaded. Please try another file.'
            ], 422);
        }

        $mimeType = $file->getMimeType() ?: $file->getClientMimeType();
        $extension = self::PROFILE_MEDIA_EXTENSIONS[$mimeType] ?? null;

        if (!$extension) {
            return $this->json([
                'message' => 'Use a JPG, PNG, WEBP, or GIF image.'
            ], 422);
        }

        if (($file->getSize() ?? 0) > self::PROFILE_MEDIA_MAX_BYTES[$type]) {
            return $this->json([
                'message' => $type === 'cover'
                    ? 'Cover images must be 8 MB or smaller.'
                    : 'Profile photos must be 5 MB or smaller.'
            ], 422);
        }

        try {
            $mediaPath = $this->storeProfileMedia($file, $type, (int) $user->getId(), $extension);
        } catch (FileException) {
            return $this->json([
                'message' => 'Unable to store this image right now.'
            ], 500);
        }

        $previousPath = null;
        $companyProfile = $user->getCompanyProfiles();
        $useCompanyProfile = $companyProfile !== null && $user->getYouthProfile() === null;

        if ($useCompanyProfile) {
            $previousPath = $type === 'avatar'
                ? $companyProfile->getLogoUrl()
                : $companyProfile->getCoverUrl();

            if ($type === 'avatar') {
                $companyProfile->setLogoUrl($mediaPath);
            } else {
                $companyProfile->setCoverUrl($mediaPath);
            }

            $companyProfile->setUpdatedAt(new \DateTime());
        } else {
            $youthProfile = $this->getOrCreateYouthProfile($user);
            $previousPath = $type === 'avatar'
                ? $youthProfile->getAvatarUrl()
                : $youthProfile->getCoverUrl();

            if ($type === 'avatar') {
                $youthProfile->setAvatarUrl($mediaPath);
            } else {
                $youthProfile->setCoverUrl($mediaPath);
            }

            $youthProfile->setUpdatedAt(new \DateTime());
        }

        $this->entityManager->flush();
        $this->deleteStoredProfileMedia($previousPath);

        return $this->json([
            'message' => $type === 'cover' ? 'Cover image updated successfully.' : 'Profile photo updated successfully.',
            'type' => $type,
            'url' => $this->resolveMediaUrl($request, $mediaPath),
        ]);
    }

    #[Route('/profile/media/{type}', name: 'api_profile_media_delete', methods: ['DELETE'])]
    public function deleteProfileMedia(string $type, Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $type = strtolower($type);

        if (!in_array($type, self::PROFILE_MEDIA_TYPES, true)) {
            return $this->json([
                'message' => 'Unknown profile media type.'
            ], 404);
        }

        $previousPath = null;
        $companyProfile = $user->getCompanyProfiles();
        $youthProfile = $user->getYouthProfile();
        $useCompanyProfile = $companyProfile !== null && $youthProfile === null;

        if ($useCompanyProfile) {
            $previousPath = $type === 'avatar'
                ? $companyProfile->getLogoUrl()
                : $companyProfile->getCoverUrl();

            if ($type === 'avatar') {
                $companyProfile->setLogoUrl(null);
            } else {
                $companyProfile->setCoverUrl(null);
            }

            $companyProfile->setUpdatedAt(new \DateTime());
        } elseif ($youthProfile) {
            $previousPath = $type === 'avatar'
                ? $youthProfile->getAvatarUrl()
                : $youthProfile->getCoverUrl();

            if ($type === 'avatar') {
                $youthProfile->setAvatarUrl(null);
            } else {
                $youthProfile->setCoverUrl(null);
            }

            $youthProfile->setUpdatedAt(new \DateTime());
        }

        if ($previousPath !== null) {
            $this->entityManager->flush();
            $this->deleteStoredProfileMedia($previousPath);
        }

        return $this->json([
            'message' => $type === 'cover' ? 'Cover image removed successfully.' : 'Profile photo removed successfully.',
            'type' => $type,
            'url' => null,
        ]);
    }

    #[Route('/profile/sections', name: 'api_profile_sections_update', methods: ['PATCH'])]
    public function updateProfileSections(Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $payload = $request->toArray();
        $sections = $payload['sections'] ?? null;

        if (!is_array($sections)) {
            return $this->json([
                'message' => 'Profile sections must be an array.'
            ], 422);
        }

        $youthProfile = $this->getOrCreateYouthProfile($user);
        $sanitizedSections = $this->sanitizeProfileSections($sections);

        $youthProfile->setProfileSections($sanitizedSections);
        $youthProfile->setUpdatedAt(new \DateTime());

        $this->entityManager->flush();

        return $this->json([
            'message' => 'Profile sections updated successfully',
            'profile_sections' => $sanitizedSections,
        ]);
    }

    private function getOrCreateYouthProfile(Users $user): YouthProfiles
    {
        $youthProfile = $user->getYouthProfile();

        if ($youthProfile) {
            return $youthProfile;
        }

        $fallbackName = trim((string) explode('@', $user->getEmail() ?? 'Member')[0]) ?: 'Member';

        $youthProfile = new YouthProfiles();
        $youthProfile->setUser($user);
        $youthProfile->setFirstName($fallbackName);
        $youthProfile->setUpdatedAt(new \DateTime());
        $user->setYouthProfile($youthProfile);

        $this->entityManager->persist($youthProfile);

        return $youthProfile;
    }

    private function sanitizeProfileSections(array $sections): array
    {
        $sanitizedSections = [];

        foreach ($sections as $section) {
            if (!is_array($section)) {
                continue;
            }

            $key = $this->sanitizeText($section['key'] ?? '', 80);

            if (!in_array($key, self::PROFILE_SECTION_KEYS, true) || isset($sanitizedSections[$key])) {
                continue;
            }

            if ($key === 'applications') {
                $sanitizedSections[$key] = [
                    'key' => $key,
                    'entries' => [],
                    'updated_at' => $this->sanitizeText(
                        $section['updated_at'] ?? (new \DateTime())->format('Y-m-d H:i:s'),
                        40
                    ),
                ];
                continue;
            }

            $entries = [];
            $rawEntries = $section['entries'] ?? [];

            if (!is_array($rawEntries)) {
                continue;
            }

            foreach ($rawEntries as $entry) {
                if (!is_array($entry)) {
                    continue;
                }

                $sanitizedEntry = $this->sanitizeProfileSectionEntry($key, $entry);

                if ($this->isCompleteProfileSectionEntry($key, $sanitizedEntry)) {
                    $entries[] = $sanitizedEntry;
                }
            }

            if ($entries === []) {
                continue;
            }

            $sanitizedSections[$key] = [
                'key' => $key,
                'entries' => $entries,
                'updated_at' => $this->sanitizeText(
                    $section['updated_at'] ?? (new \DateTime())->format('Y-m-d H:i:s'),
                    40
                ),
            ];
        }

        return array_values($sanitizedSections);
    }

    private function sanitizeProfileSectionEntry(string $sectionKey, array $entry): array
    {
        $allowedFields = self::PROFILE_SECTION_FIELDS[$sectionKey] ?? [];
        $sanitizedEntry = [];

        foreach ($allowedFields as $field) {
            if ($field === 'id') {
                $id = $this->sanitizeText($entry[$field] ?? uniqid('section_', true), 80);
                $sanitizedEntry[$field] = $id !== '' ? $id : uniqid('section_', true);
                continue;
            }

            if ($field === 'is_current') {
                $sanitizedEntry[$field] = filter_var($entry[$field] ?? false, FILTER_VALIDATE_BOOL);
                continue;
            }

            $sanitizedEntry[$field] = $this->sanitizeText(
                $entry[$field] ?? '',
                in_array($field, ['description', 'summary', 'quote', 'note'], true) ? 2200 : 255
            );
        }

        return $sanitizedEntry;
    }

    private function isCompleteProfileSectionEntry(string $sectionKey, array $entry): bool
    {
        $requiredFields = self::PROFILE_SECTION_REQUIRED_FIELDS[$sectionKey] ?? [];

        if ($requiredFields === []) {
            return true;
        }

        foreach ($requiredFields as $field) {
            if (trim((string) ($entry[$field] ?? '')) === '') {
                return false;
            }
        }

        return true;
    }

    private function storeProfileMedia(UploadedFile $file, string $type, int $userId, string $extension): string
    {
        $relativeDirectory = sprintf('/uploads/profile-media/user_%d', $userId);
        $targetDirectory = dirname(__DIR__, 2) . '/public' . $relativeDirectory;

        if (!is_dir($targetDirectory) && !mkdir($targetDirectory, 0775, true) && !is_dir($targetDirectory)) {
            throw new FileException('Unable to create profile media directory.');
        }

        $fileName = sprintf('%s_%s.%s', $type, bin2hex(random_bytes(12)), $extension);
        $file->move($targetDirectory, $fileName);

        return $relativeDirectory . '/' . $fileName;
    }

    private function resolveMediaUrl(Request $request, ?string $path): ?string
    {
        if (!$path) {
            return null;
        }

        if (preg_match('/^(https?:|data:|blob:)/i', $path) === 1) {
            return $path;
        }

        return $request->getSchemeAndHttpHost() . '/' . ltrim(str_replace('\\', '/', $path), '/');
    }

    private function deleteStoredProfileMedia(?string $path): void
    {
        if (!$path) {
            return;
        }

        $urlPath = parse_url($path, PHP_URL_PATH) ?: $path;
        $urlPath = '/' . ltrim(str_replace('\\', '/', $urlPath), '/');

        if (!str_starts_with($urlPath, '/uploads/profile-media/')) {
            return;
        }

        $publicDirectory = dirname(__DIR__, 2) . '/public';
        $filePath = realpath($publicDirectory . $urlPath);
        $uploadDirectory = realpath($publicDirectory . '/uploads/profile-media');

        if (!$filePath || !$uploadDirectory || !is_file($filePath)) {
            return;
        }

        $normalizedFilePath = $this->normalizePath($filePath);
        $normalizedUploadDirectory = rtrim($this->normalizePath($uploadDirectory), '/') . '/';

        if (str_starts_with($normalizedFilePath, $normalizedUploadDirectory)) {
            @unlink($filePath);
        }
    }

    private function normalizePath(string $path): string
    {
        return str_replace('\\', '/', $path);
    }

    private function sanitizeText(mixed $value, int $limit): string
    {
        $text = trim((string) $value);
        $text = preg_replace('/\s+/', ' ', $text) ?? '';

        if (strlen($text) <= $limit) {
            return $text;
        }

        return substr($text, 0, $limit);
    }
}
