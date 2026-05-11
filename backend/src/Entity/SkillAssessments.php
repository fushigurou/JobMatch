<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Enum\UserLevel;
use App\Repository\SkillAssessmentsRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SkillAssessmentsRepository::class)]
#[ApiResource]
class SkillAssessments
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'skillAssessments')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Users $user = null;

    #[ORM\ManyToOne(inversedBy: 'skillAssessments')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Skills $skill = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 5, scale: 2)]
    private ?string $score = null;

    #[ORM\Column(enumType: UserLevel::class)]
    private ?UserLevel $level = null;

    #[ORM\Column]
    private ?\DateTime $assessed_at = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): ?Users
    {
        return $this->user;
    }

    public function setUser(?Users $user): static
    {
        $this->user = $user;

        return $this;
    }

    public function getSkill(): ?Skills
    {
        return $this->skill;
    }

    public function setSkill(?Skills $skill): static
    {
        $this->skill = $skill;

        return $this;
    }

    public function getScore(): ?string
    {
        return $this->score;
    }

    public function setScore(string $score): static
    {
        $this->score = $score;

        return $this;
    }

    public function getLevel(): ?UserLevel
    {
        return $this->level;
    }

    public function setLevel(UserLevel $level): static
    {
        $this->level = $level;

        return $this;
    }

    public function getAssessedAt(): ?\DateTime
    {
        return $this->assessed_at;
    }

    public function setAssessedAt(\DateTime $assessed_at): static
    {
        $this->assessed_at = $assessed_at;

        return $this;
    }
}
