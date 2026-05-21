<?php

namespace App\Controller;

use App\Entity\Certificates;
use App\Entity\Experiences;
use App\Entity\Languages;
use App\Entity\Projects;
use App\Entity\Skills;
use App\Entity\UserSkills;
use App\Entity\YouthProfiles;
use App\Entity\Resumes;
use App\Entity\Users;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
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
    private const RESUME_MAX_BYTES = 10 * 1024 * 1024;
    private const RESUME_EXTENSIONS = [
        'application/pdf' => 'pdf',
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
        'education' => ['id', 'school', 'degree', 'field', 'start_date', 'end_date', 'is_current', 'description'],
        'experience' => ['id', 'job_title', 'company_name', 'start_date', 'end_date', 'is_current', 'description'],
        'services' => ['id', 'title', 'description'],
        'career_break' => ['id', 'title', 'start_date', 'end_date', 'description'],
        'skills' => ['id', 'name', 'level', 'category'],
        'featured' => ['id', 'title', 'url', 'description'],
        'certificates' => ['id', 'title', 'issuer', 'issued_at', 'credential_url'],
        'projects' => ['id', 'title', 'description', 'technologies', 'start_date', 'end_date', 'is_current', 'project_url'],
        'courses' => ['id', 'title', 'provider', 'completed_at'],
        'recommendations' => ['id', 'name', 'relationship', 'quote'],
        'resume' => ['id', 'file_name', 'file_url', 'note'],
        'applications' => ['id', 'note'],
        'volunteer' => ['id', 'organization', 'role', 'start_date', 'end_date', 'description'],
        'publications' => ['id', 'title', 'publisher', 'published_at', 'url'],
        'patents' => ['id', 'title', 'patent_office', 'issued_at', 'url'],
        'honors_awards' => ['id', 'title', 'issuer', 'issued_at', 'description'],
        'test_scores' => ['id', 'test_name', 'score', 'date'],
        'languages' => ['id', 'language', 'level'],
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
                'linkedin_url' => $youthProfile->getLinkedinUrl(),
                'github_url' => $youthProfile->getGithubUrl(),
                'portfolio_url' => $youthProfile->getPortfolioUrl(),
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
                'id'       => $us->getId(),
                'skill_id' => $us->getSkill()->getId(),
                'name'     => $us->getSkill()->getName(),
                'category' => $us->getCategory(),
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

            'projects' => array_map(fn($p) => [
                'id'           => $p->getId(),
                'title'        => $p->getTitle(),
                'description'  => $p->getDescription(),
                'technologies' => $p->getTechnologies() ?? [],
                'start_date'   => $p->getStartDate()?->format('Y-m-d'),
                'end_date'     => $p->getEndDate()?->format('Y-m-d'),
                'is_current'   => $p->isCurrent(),
                'project_url'  => $p->getProjectUrl(),
            ], $user->getProjects()->toArray()),

            'languages' => array_map(fn($l) => [
                'id'       => $l->getId(),
                'language' => $l->getLanguage(),
                'level'    => $l->getLevel(),
            ], $user->getLanguages()->toArray()),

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
                'file_url'          => $this->resolveMediaUrl($request, $user->getResumes()->getFileUrl()),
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
        $state = trim((string) (
            array_key_exists('state', $payload)
                ? $payload['state']
                : (array_key_exists('region', $payload) ? $payload['region'] : $youthProfile->getState())
        ));
        $city = $readProfileField('city', $youthProfile->getCity());
        $title = $readProfileField('title', $youthProfile->getTitle());
        $aboutMe = $readProfileField('about_me', $youthProfile->getAboutMe());
        $linkedinUrl = $readProfileField('linkedin_url', $youthProfile->getLinkedinUrl());
        $githubUrl = $readProfileField('github_url', $youthProfile->getGithubUrl());
        $portfolioUrl = $readProfileField('portfolio_url', $youthProfile->getPortfolioUrl());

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
        $youthProfile->setLinkedinUrl($linkedinUrl !== '' ? $linkedinUrl : null);
        $youthProfile->setGithubUrl($githubUrl !== '' ? $githubUrl : null);
        $youthProfile->setPortfolioUrl($portfolioUrl !== '' ? $portfolioUrl : null);
        $youthProfile->setUpdatedAt(new \DateTime());

        $this->entityManager->flush();

        return $this->json([
            'message' => 'Profile updated successfully'
        ]);
    }

    #[Route('/profile/cv', name: 'api_profile_cv_update', methods: ['PATCH'])]
    public function updateProfileFromCv(Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        try {
            $payload = $request->toArray();
        } catch (\Throwable) {
            return $this->json([
                'message' => 'Invalid CV profile payload.'
            ], 400);
        }

        $cvData = $payload['cv_data'] ?? [];

        if (!is_array($cvData)) {
            return $this->json([
                'message' => 'CV profile data must be an object.'
            ], 422);
        }

        $youthProfile = $this->applyCvProfileDetails($user, $cvData);
        $this->replaceCvEntityCollections($user, $cvData);

        if (array_key_exists('sections', $payload)) {
            if (!is_array($payload['sections'])) {
                return $this->json([
                    'message' => 'Profile sections must be an array.'
                ], 422);
            }

            $youthProfile->setProfileSections($this->sanitizeProfileSections($payload['sections']));
            $youthProfile->setUpdatedAt(new \DateTime());
        }

        $this->entityManager->flush();

        return $this->json([
            'message' => 'Profile updated from CV successfully'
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

    #[Route('/profile/resume', name: 'api_profile_resume_upload', methods: ['POST'])]
    public function uploadResume(Request $request, #[CurrentUser] ?Users $user): JsonResponse
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $file = $request->files->get('resume');

        if (!$file instanceof UploadedFile) {
            return $this->json([
                'message' => 'Choose a PDF file before saving.'
            ], 422);
        }

        if (!$file->isValid()) {
            return $this->json([
                'message' => 'The selected CV could not be uploaded.'
            ], 422);
        }

        $fileSize = $file->getSize() ?: 0;
        $originalFilename = $this->sanitizeText($file->getClientOriginalName(), 255) ?: 'CV.pdf';

        if ($fileSize > self::RESUME_MAX_BYTES) {
            return $this->json([
                'message' => 'CV files must be 10 MB or smaller.'
            ], 422);
        }

        $mimeType = (string) $file->getMimeType();
        $extension = self::RESUME_EXTENSIONS[$mimeType] ?? null;

        if ($extension === null) {
            return $this->json([
                'message' => 'Only PDF CV files can be uploaded.'
            ], 422);
        }

        try {
            $previousPath = $user->getResumes()?->getFileUrl();
            $storedPath = $this->storeResumeFile($file, $user->getId(), $extension);
        } catch (FileException) {
            return $this->json([
                'message' => 'Unable to store this CV right now.'
            ], 500);
        }

        $resume = $user->getResumes() ?? new Resumes();
        $resume->setUser($user);
        $resume->setFileUrl($storedPath);
        $resume->setOriginalFilename($originalFilename);
        $resume->setFileSizeKb((int) ceil($fileSize / 1024));
        $resume->setUploadedAt(new \DateTime());
        $resume->setUpdatedAt(new \DateTime());

        if (!$resume->getId()) {
            $user->setResumes($resume);
            $this->entityManager->persist($resume);
        }

        $this->entityManager->flush();
        $this->deleteStoredResumeFile($previousPath);

        return $this->json([
            'message' => 'CV uploaded successfully.',
            'resume' => [
                'id' => $resume->getId(),
                'file_url' => $this->resolveMediaUrl($request, $resume->getFileUrl()),
                'original_filename' => $resume->getOriginalFilename(),
                'file_size_kb' => $resume->getFileSizeKb(),
                'uploaded_at' => $resume->getUploadedAt()?->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    #[Route('/profile/resume/download', name: 'api_profile_resume_download', methods: ['GET'])]
    public function downloadResume(#[CurrentUser] ?Users $user)
    {
        if (!$user) {
            return $this->json([
                'message' => 'Not authenticated'
            ], 401);
        }

        $resume = $user->getResumes();
        $filePath = $this->getStoredResumeFilePath($resume?->getFileUrl());

        if (!$resume || !$filePath) {
            return $this->json([
                'message' => 'No CV file is available to download.'
            ], 404);
        }

        return $this->file(
            $filePath,
            $resume->getOriginalFilename(),
            ResponseHeaderBag::DISPOSITION_ATTACHMENT
        );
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

    private function applyCvProfileDetails(Users $user, array $cvData): YouthProfiles
    {
        $youthProfile = $this->getOrCreateYouthProfile($user);
        $firstName = $this->cvText($cvData['first_name'] ?? null, 120)
            ?: $this->sanitizeText($youthProfile->getFirstName(), 120)
            ?: $this->sanitizeText(explode('@', $user->getEmail() ?? 'Member')[0], 120)
            ?: 'Member';
        $state = $this->cvText($cvData['region'] ?? $cvData['state'] ?? null, 120);
        $city = $this->cvText($cvData['city'] ?? null, 120);

        $youthProfile->setFirstName($firstName);
        $youthProfile->setLastName($this->cvOptionalText($cvData['last_name'] ?? null, 120));
        $youthProfile->setTitle($this->cvOptionalText($cvData['title'] ?? null, 255));
        $youthProfile->setAboutMe($this->cvOptionalText($cvData['about_me'] ?? null, 2200));
        $youthProfile->setState($state !== '' ? $state : null);
        $youthProfile->setCity($state !== '' && $city !== '' ? $city : null);
        $youthProfile->setLinkedinUrl($this->cvOptionalText($cvData['linkedin_url'] ?? null, 255));
        $youthProfile->setGithubUrl($this->cvOptionalText($cvData['github_url'] ?? null, 255));
        $youthProfile->setPortfolioUrl($this->cvOptionalText($cvData['portfolio_url'] ?? null, 255));
        $youthProfile->setUpdatedAt(new \DateTime());

        return $youthProfile;
    }

    private function replaceCvEntityCollections(Users $user, array $cvData): void
    {
        foreach ($user->getUserSkills()->toArray() as $userSkill) {
            $this->entityManager->remove($userSkill);
        }

        foreach ($user->getExperiences()->toArray() as $experience) {
            $this->entityManager->remove($experience);
        }

        foreach ($user->getProjects()->toArray() as $project) {
            $this->entityManager->remove($project);
        }

        foreach ($user->getCertificates()->toArray() as $certificate) {
            $this->entityManager->remove($certificate);
        }

        foreach ($user->getLanguages()->toArray() as $language) {
            $this->entityManager->remove($language);
        }

        $skillCache = $this->buildSkillCache();
        $now = new \DateTime();

        foreach ($this->normalizeCvSkillCategories($cvData) as $categoryData) {
            foreach ($categoryData['skills'] as $skillName) {
                $skill = $this->getOrCreateCvSkill($skillCache, $skillName, $categoryData['category']);
                $userSkill = new UserSkills();
                $userSkill->setUser($user);
                $userSkill->setSkill($skill);
                $userSkill->setCategory($categoryData['category']);
                $userSkill->setAddedAt(clone $now);
                $this->entityManager->persist($userSkill);
            }
        }

        foreach ($this->cvArray($cvData['experiences'] ?? []) as $experienceData) {
            if (!is_array($experienceData)) {
                continue;
            }

            $jobTitle = $this->cvText($experienceData['job_title'] ?? null);
            $companyName = $this->cvText($experienceData['company_name'] ?? null);

            if ($jobTitle === '' || $companyName === '') {
                continue;
            }

            $experience = new Experiences();
            $experience->setUser($user);
            $experience->setJobTitle($jobTitle);
            $experience->setCompanyName($companyName);
            $experience->setDescription($this->cvOptionalText($experienceData['description'] ?? null, 2200));
            $experience->setStartDate($this->cvDate($experienceData['start_date'] ?? null));
            $experience->setEndDate($this->cvDate($experienceData['end_date'] ?? null));
            $experience->setIsCurrent(filter_var($experienceData['is_current'] ?? false, FILTER_VALIDATE_BOOL));
            $this->entityManager->persist($experience);
        }

        foreach ($this->cvArray($cvData['projects'] ?? []) as $projectData) {
            if (!is_array($projectData)) {
                continue;
            }

            $title = $this->cvText($projectData['title'] ?? null);

            if ($title === '') {
                continue;
            }

            $project = new Projects();
            $project->setUser($user);
            $project->setTitle($title);
            $project->setDescription($this->cvOptionalText($projectData['description'] ?? null, 2200));
            $project->setTechnologies($this->cvTextList($projectData['technologies'] ?? [], 100));
            $project->setStartDate($this->cvDate($projectData['start_date'] ?? null));
            $project->setEndDate($this->cvDate($projectData['end_date'] ?? null));
            $project->setIsCurrent(filter_var($projectData['is_current'] ?? false, FILTER_VALIDATE_BOOL));
            $project->setProjectUrl($this->cvOptionalText($projectData['project_url'] ?? $projectData['url'] ?? null, 255));
            $this->entityManager->persist($project);
        }

        foreach ($this->cvArray($cvData['certificates'] ?? []) as $certificateData) {
            if (!is_array($certificateData)) {
                continue;
            }

            $title = $this->cvText($certificateData['title'] ?? null);
            $issuer = $this->cvText($certificateData['issuer'] ?? null);

            if ($title === '' || $issuer === '') {
                continue;
            }

            $certificate = new Certificates();
            $certificate->setUser($user);
            $certificate->setTitle($title);
            $certificate->setIssuer($issuer);
            $certificate->setIssuedAt($this->cvDate($certificateData['issued_at'] ?? null));
            $certificate->setCredentialUrl($this->cvOptionalText($certificateData['credential_url'] ?? null, 255));
            $this->entityManager->persist($certificate);
        }

        foreach ($this->cvArray($cvData['languages'] ?? []) as $languageData) {
            if (!is_array($languageData)) {
                continue;
            }

            $languageName = $this->cvText($languageData['language'] ?? null, 100);

            if ($languageName === '') {
                continue;
            }

            $language = new Languages();
            $language->setUser($user);
            $language->setLanguage($languageName);
            $language->setLevel($this->normalizeCvLanguageLevel($languageData['level'] ?? $languageData['proficiency'] ?? null));
            $this->entityManager->persist($language);
        }
    }

    /**
     * @return array<string, Skills>
     */
    private function buildSkillCache(): array
    {
        $skillCache = [];

        foreach ($this->entityManager->getRepository(Skills::class)->findAll() as $skill) {
            $skillCache[$this->cvSkillCacheKey($skill->getName() ?? '', $skill->getCategory() ?? 'Skills')] = $skill;
        }

        return $skillCache;
    }

    /**
     * @param array<string, Skills> $skillCache
     */
    private function getOrCreateCvSkill(array &$skillCache, string $name, string $category): Skills
    {
        $cacheKey = $this->cvSkillCacheKey($name, $category);

        if (isset($skillCache[$cacheKey])) {
            return $skillCache[$cacheKey];
        }

        $skill = new Skills();
        $skill->setName($name);
        $skill->setCategory($category);
        $this->entityManager->persist($skill);
        $skillCache[$cacheKey] = $skill;

        return $skill;
    }

    private function cvSkillCacheKey(string $name, string $category): string
    {
        return strtolower(trim($name)) . '::' . strtolower(trim($category));
    }

    /**
     * @return array<int, array{category: string, skills: array<int, string>}>
     */
    private function normalizeCvSkillCategories(array $cvData): array
    {
        $categories = [];

        foreach ($this->cvArray($cvData['skill_categories'] ?? []) as $categoryData) {
            if (!is_array($categoryData)) {
                $skillName = $this->cvText($categoryData, 100);

                if ($skillName !== '') {
                    $categories[] = [
                        'category' => 'Skills',
                        'skills' => [$skillName],
                    ];
                }

                continue;
            }

            $category = $this->cvText($categoryData['category'] ?? null, 100) ?: 'Skills';
            $skills = $this->cvTextList($categoryData['skills'] ?? [], 100);

            if ($skills !== []) {
                $categories[] = [
                    'category' => $category,
                    'skills' => $skills,
                ];
            }
        }

        if ($categories !== []) {
            return $categories;
        }

        $skills = $this->cvTextList($cvData['skills'] ?? [], 100);

        return $skills !== []
            ? [[
                'category' => 'Skills',
                'skills' => $skills,
            ]]
            : [];
    }

    /**
     * @return array<int, mixed>
     */
    private function cvArray(mixed $value): array
    {
        return is_array($value) ? array_values($value) : [];
    }

    private function cvText(mixed $value, int $limit = 255): string
    {
        if (!is_scalar($value)) {
            return '';
        }

        $text = $this->sanitizeText($value, $limit);

        return strtolower($text) === 'null' ? '' : $text;
    }

    private function cvOptionalText(mixed $value, int $limit = 255): ?string
    {
        $text = $this->cvText($value, $limit);

        return $text !== '' ? $text : null;
    }

    /**
     * @return array<int, string>
     */
    private function cvTextList(mixed $value, int $limit): array
    {
        if (is_scalar($value)) {
            $value = preg_split('/[,;|]/', (string) $value) ?: [];
        }

        if (!is_array($value)) {
            return [];
        }

        $items = [];

        foreach ($value as $item) {
            $text = $this->cvText(is_array($item) ? ($item['name'] ?? null) : $item, $limit);

            if ($text !== '' && !in_array($text, $items, true)) {
                $items[] = $text;
            }
        }

        return $items;
    }

    private function cvDate(mixed $value): ?\DateTime
    {
        $text = $this->cvText($value, 20);

        if (preg_match('/^\d{4}$/', $text) === 1) {
            $text .= '-01-01';
        } elseif (preg_match('/^\d{4}-\d{2}$/', $text) === 1) {
            $text .= '-01';
        }

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $text) !== 1) {
            return null;
        }

        $date = \DateTime::createFromFormat('!Y-m-d', $text);

        return $date instanceof \DateTime && $date->format('Y-m-d') === $text ? $date : null;
    }

    private function normalizeCvLanguageLevel(mixed $value): string
    {
        $level = $this->cvText($value, 50);
        $allowedLevels = ['Native', 'Professional', 'Fluent', 'Intermediate', 'Basic'];

        foreach ($allowedLevels as $allowedLevel) {
            if (strcasecmp($level, $allowedLevel) === 0) {
                return $allowedLevel;
            }
        }

        return 'Intermediate';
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

            if ($field === 'technologies') {
                $sanitizedEntry[$field] = $this->sanitizeTextList($entry[$field] ?? []);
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

    private function storeResumeFile(UploadedFile $file, int $userId, string $extension): string
    {
        $relativeDirectory = sprintf('/uploads/resumes/user_%d', $userId);
        $targetDirectory = dirname(__DIR__, 2) . '/public' . $relativeDirectory;

        if (!is_dir($targetDirectory) && !mkdir($targetDirectory, 0775, true) && !is_dir($targetDirectory)) {
            throw new FileException('Unable to create resume upload directory.');
        }

        $fileName = sprintf('cv_%s.%s', bin2hex(random_bytes(12)), $extension);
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

    private function deleteStoredResumeFile(?string $path): void
    {
        $filePath = $this->getStoredResumeFilePath($path);

        if ($filePath) {
            @unlink($filePath);
        }
    }

    private function getStoredResumeFilePath(?string $path): ?string
    {
        if (!$path) {
            return null;
        }

        $urlPath = parse_url($path, PHP_URL_PATH) ?: $path;
        $urlPath = '/' . ltrim(str_replace('\\', '/', $urlPath), '/');

        if (!str_starts_with($urlPath, '/uploads/resumes/')) {
            return null;
        }

        $publicDirectory = dirname(__DIR__, 2) . '/public';
        $filePath = realpath($publicDirectory . $urlPath);
        $uploadDirectory = realpath($publicDirectory . '/uploads/resumes');

        if (!$filePath || !$uploadDirectory || !is_file($filePath)) {
            return null;
        }

        $normalizedFilePath = $this->normalizePath($filePath);
        $normalizedUploadDirectory = rtrim($this->normalizePath($uploadDirectory), '/') . '/';

        if (str_starts_with($normalizedFilePath, $normalizedUploadDirectory)) {
            return $filePath;
        }

        return null;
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

    private function sanitizeTextList(mixed $values): array
    {
        if (!is_array($values)) {
            return [];
        }

        $sanitizedValues = [];

        foreach ($values as $value) {
            $text = $this->sanitizeText($value, 100);

            if ($text !== '' && !in_array($text, $sanitizedValues, true)) {
                $sanitizedValues[] = $text;
            }
        }

        return $sanitizedValues;
    }
}
