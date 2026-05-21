<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Enum\UserRole;
use App\Enum\UserStatus;
use App\Repository\UsersRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

use Symfony\Component\Serializer\Attribute\Groups;

use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Post;

#[ORM\Entity(repositoryClass: UsersRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource(
    normalizationContext: ['groups' => ['user:read']],
    denormalizationContext: ['groups' => ['user:write']],
    operations: [
        new Get(
            security: "is_granted('ROLE_ADMIN') or object.getId() == user.getId()",
            securityMessage: "You can only access your own account."
        ),
        new Put(
            security: "is_granted('ROLE_ADMIN') or object.getId() == user.getId()",
            securityMessage: "You can only edit your own account."
        ),
        new Patch(
            security: "is_granted('ROLE_ADMIN') or object.getId() == user.getId()",
            securityMessage: "You can only edit your own account."
        ),
        new Delete(
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Only admins can delete accounts."
        ),
        new GetCollection(
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Only admins can list all users."
        ),
        new Post(
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Only admins can create users."
        ),
    ]
)]
class Users implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['user:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $email = null;

    #[ORM\Column(length: 255)]
    #[Groups(['user:write'])]
    private ?string $password = null;

    #[ORM\Column(enumType: UserRole::class)]
    #[Groups(['user:read'])]
    private ?UserRole $role = null;

    #[ORM\Column(enumType: UserStatus::class)]
    #[Groups(['user:read'])]
    private ?UserStatus $status = null;

    #[ORM\Column]
    #[Groups(['user:read'])]
    private ?bool $email_verified = null;

    #[ORM\Column(type: 'datetime')]
    #[Groups(['user:read'])]
    private ?\DateTime $created_at = null;

    #[ORM\Column(type: 'datetime', nullable: true)]
    private ?\DateTime $updated_at = null;

    #[ORM\OneToOne(mappedBy: 'user', cascade: ['persist', 'remove'])]
    #[Groups(['user:read'])]
    private ?YouthProfiles $youthProfile = null;

    /**
     * @var Collection<int, UserSkills>
     */
    #[ORM\OneToMany(targetEntity: UserSkills::class, mappedBy: 'user', orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $userSkills;

    /**
     * @var Collection<int, SkillAssessments>
     */
    #[ORM\OneToMany(targetEntity: SkillAssessments::class, mappedBy: 'user', orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $skillAssessments;

    /**
     * @var Collection<int, Certificates>
     */
    #[ORM\OneToMany(targetEntity: Certificates::class, mappedBy: 'user', orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $certificates;

    /**
     * @var Collection<int, Experiences>
     */
    #[ORM\OneToMany(targetEntity: Experiences::class, mappedBy: 'user', orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $experiences;

    /**
     * @var Collection<int, Projects>
     */
    #[ORM\OneToMany(targetEntity: Projects::class, mappedBy: 'user', orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $projects;

    /**
     * @var Collection<int, Languages>
     */
    #[ORM\OneToMany(targetEntity: Languages::class, mappedBy: 'user', orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $languages;

    #[ORM\OneToOne(mappedBy: 'user', cascade: ['persist', 'remove'])]
    #[Groups(['user:read'])]
    private ?Resumes $resumes = null;

    #[ORM\OneToOne(mappedBy: 'user', cascade: ['persist', 'remove'])]
    #[Groups(['user:read'])]
    private ?CompanyProfiles $companyProfiles = null;

    public function __construct()
    {
        $this->userSkills       = new ArrayCollection();
        $this->skillAssessments = new ArrayCollection();
        $this->certificates     = new ArrayCollection();
        $this->experiences      = new ArrayCollection();
        $this->projects         = new ArrayCollection();
        $this->languages        = new ArrayCollection();
    }

    // ─── Lifecycle Callbacks ───────────────────────────────────────────────────

    #[ORM\PrePersist]
    public function onPrePersist(): void
    {
        $this->created_at = new \DateTime();
        $this->updated_at = new \DateTime();
    }

    #[ORM\PreUpdate]
    public function onPreUpdate(): void
    {
        $this->updated_at = new \DateTime();
    }

    // ─── UserInterface ─────────────────────────────────────────────────────────

    public function getUserIdentifier(): string
    {
        return $this->email;
    }

    public function getRoles(): array
    {
        return ['ROLE_' . strtoupper($this->role->value)];
    }

    public function eraseCredentials(): void
    {
        // clear temporary sensitive data if needed
    }

    // ─── Getters & Setters ─────────────────────────────────────────────────────

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;

        return $this;
    }

    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;

        return $this;
    }

    public function getRole(): ?UserRole
    {
        return $this->role;
    }

    public function setRole(UserRole $role): static
    {
        $this->role = $role;

        return $this;
    }

    public function getStatus(): ?UserStatus
    {
        return $this->status;
    }

    public function setStatus(UserStatus $status): static
    {
        $this->status = $status;

        return $this;
    }

    public function isEmailVerified(): ?bool
    {
        return $this->email_verified;
    }

    public function setEmailVerified(bool $email_verified): static
    {
        $this->email_verified = $email_verified;

        return $this;
    }

    public function getCreatedAt(): ?\DateTime
    {
        return $this->created_at;
    }

    public function getUpdatedAt(): ?\DateTime
    {
        return $this->updated_at;
    }

    public function getYouthProfile(): ?YouthProfiles
    {
        return $this->youthProfile;
    }

    public function setYouthProfile(YouthProfiles $youthProfile): static
    {
        if ($youthProfile->getUser() !== $this) {
            $youthProfile->setUser($this);
        }

        $this->youthProfile = $youthProfile;

        return $this;
    }

    /**
     * @return Collection<int, UserSkills>
     */
    public function getUserSkills(): Collection
    {
        return $this->userSkills;
    }

    public function addUserSkill(UserSkills $userSkill): static
    {
        if (!$this->userSkills->contains($userSkill)) {
            $this->userSkills->add($userSkill);
            $userSkill->setUser($this);
        }

        return $this;
    }

    public function removeUserSkill(UserSkills $userSkill): static
    {
        if ($this->userSkills->removeElement($userSkill)) {
            if ($userSkill->getUser() === $this) {
                $userSkill->setUser(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, SkillAssessments>
     */
    public function getSkillAssessments(): Collection
    {
        return $this->skillAssessments;
    }

    public function addSkillAssessment(SkillAssessments $skillAssessment): static
    {
        if (!$this->skillAssessments->contains($skillAssessment)) {
            $this->skillAssessments->add($skillAssessment);
            $skillAssessment->setUser($this);
        }

        return $this;
    }

    public function removeSkillAssessment(SkillAssessments $skillAssessment): static
    {
        if ($this->skillAssessments->removeElement($skillAssessment)) {
            if ($skillAssessment->getUser() === $this) {
                $skillAssessment->setUser(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, Certificates>
     */
    public function getCertificates(): Collection
    {
        return $this->certificates;
    }

    public function addCertificate(Certificates $certificate): static
    {
        if (!$this->certificates->contains($certificate)) {
            $this->certificates->add($certificate);
            $certificate->setUser($this);
        }

        return $this;
    }

    public function removeCertificate(Certificates $certificate): static
    {
        if ($this->certificates->removeElement($certificate)) {
            if ($certificate->getUser() === $this) {
                $certificate->setUser(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, Experiences>
     */
    public function getExperiences(): Collection
    {
        return $this->experiences;
    }

    public function addExperience(Experiences $experience): static
    {
        if (!$this->experiences->contains($experience)) {
            $this->experiences->add($experience);
            $experience->setUser($this);
        }

        return $this;
    }

    public function removeExperience(Experiences $experience): static
    {
        if ($this->experiences->removeElement($experience)) {
            if ($experience->getUser() === $this) {
                $experience->setUser(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, Projects>
     */
    public function getProjects(): Collection
    {
        return $this->projects;
    }

    public function addProject(Projects $project): static
    {
        if (!$this->projects->contains($project)) {
            $this->projects->add($project);
            $project->setUser($this);
        }

        return $this;
    }

    public function removeProject(Projects $project): static
    {
        if ($this->projects->removeElement($project)) {
            if ($project->getUser() === $this) {
                $project->setUser(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, Languages>
     */
    public function getLanguages(): Collection
    {
        return $this->languages;
    }

    public function addLanguage(Languages $language): static
    {
        if (!$this->languages->contains($language)) {
            $this->languages->add($language);
            $language->setUser($this);
        }

        return $this;
    }

    public function removeLanguage(Languages $language): static
    {
        if ($this->languages->removeElement($language)) {
            if ($language->getUser() === $this) {
                $language->setUser(null);
            }
        }

        return $this;
    }

    public function getResumes(): ?Resumes
    {
        return $this->resumes;
    }

    public function setResumes(Resumes $resumes): static
    {
        if ($resumes->getUser() !== $this) {
            $resumes->setUser($this);
        }

        $this->resumes = $resumes;

        return $this;
    }

    public function getCompanyProfiles(): ?CompanyProfiles
    {
        return $this->companyProfiles;
    }

    public function setCompanyProfiles(CompanyProfiles $companyProfiles): static
    {
        if ($companyProfiles->getUser() !== $this) {
            $companyProfiles->setUser($this);
        }

        $this->companyProfiles = $companyProfiles;

        return $this;
    }
}
