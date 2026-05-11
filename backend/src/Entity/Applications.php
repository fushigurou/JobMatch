<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Enum\ApplicationStatus;
use App\Repository\ApplicationsRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Post;

#[ORM\Entity(repositoryClass: ApplicationsRepository::class)]
#[ApiResource(
    operations: [
        new Get(
            security: "is_granted('ROLE_ADMIN') or object.getYouthProfile().getUser() == user"
        ),
        new Patch(
            security: "is_granted('ROLE_ADMIN') or object.getYouthProfile().getUser() == user"
        ),
        new Delete(
            security: "is_granted('ROLE_ADMIN')"
        ),
        new GetCollection(
            security: "is_granted('ROLE_ADMIN')"
        ),
        new Post(
            security: "is_granted('ROLE_USER')"
        ),
    ]
)]class Applications
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'applications')]
    #[ORM\JoinColumn(nullable: false)]
    private ?YouthProfiles $youth = null;

    #[ORM\ManyToOne(inversedBy: 'applications')]
    #[ORM\JoinColumn(nullable: false)]
    private ?JobListings $job = null;

    #[ORM\Column(enumType: ApplicationStatus::class)]
    private ?ApplicationStatus $status = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $cover_note = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $resume_url = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 5, scale: 2, nullable: true)]
    private ?string $match_score = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $viewed_at = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $interview_date = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $rejection_reason = null;

    #[ORM\Column]
    private ?\DateTime $applied_at = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $updated_at = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getYouth(): ?YouthProfiles
    {
        return $this->youth;
    }

    public function setYouth(?YouthProfiles $youth): static
    {
        $this->youth = $youth;

        return $this;
    }

    public function getJob(): ?JobListings
    {
        return $this->job;
    }

    public function setJob(?JobListings $job): static
    {
        $this->job = $job;

        return $this;
    }

    public function getStatus(): ?ApplicationStatus
    {
        return $this->status;
    }

    public function setStatus(ApplicationStatus $status): static
    {
        $this->status = $status;

        return $this;
    }

    public function getCoverNote(): ?string
    {
        return $this->cover_note;
    }

    public function setCoverNote(?string $cover_note): static
    {
        $this->cover_note = $cover_note;

        return $this;
    }

    public function getResumeUrl(): ?string
    {
        return $this->resume_url;
    }

    public function setResumeUrl(?string $resume_url): static
    {
        $this->resume_url = $resume_url;

        return $this;
    }

    public function getMatchScore(): ?string
    {
        return $this->match_score;
    }

    public function setMatchScore(?string $match_score): static
    {
        $this->match_score = $match_score;

        return $this;
    }

    public function getViewedAt(): ?\DateTime
    {
        return $this->viewed_at;
    }

    public function setViewedAt(?\DateTime $viewed_at): static
    {
        $this->viewed_at = $viewed_at;

        return $this;
    }

    public function getInterviewDate(): ?\DateTime
    {
        return $this->interview_date;
    }

    public function setInterviewDate(?\DateTime $interview_date): static
    {
        $this->interview_date = $interview_date;

        return $this;
    }

    public function getRejectionReason(): ?string
    {
        return $this->rejection_reason;
    }

    public function setRejectionReason(?string $rejection_reason): static
    {
        $this->rejection_reason = $rejection_reason;

        return $this;
    }

    public function getAppliedAt(): ?\DateTime
    {
        return $this->applied_at;
    }

    public function setAppliedAt(\DateTime $applied_at): static
    {
        $this->applied_at = $applied_at;

        return $this;
    }

    public function getUpdatedAt(): ?\DateTime
    {
        return $this->updated_at;
    }

    public function setUpdatedAt(?\DateTime $updated_at): static
    {
        $this->updated_at = $updated_at;

        return $this;
    }
}
