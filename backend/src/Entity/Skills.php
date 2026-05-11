<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Repository\SkillsRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SkillsRepository::class)]
#[ApiResource]
class Skills
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private ?string $name = null;

    #[ORM\Column(length: 255)]
    private ?string $category = null;

    /**
     * @var Collection<int, UserSkills>
     */
    #[ORM\OneToMany(targetEntity: UserSkills::class, mappedBy: 'skill', orphanRemoval: true)]
    private Collection $userSkills;

    /**
     * @var Collection<int, SkillAssessments>
     */
    #[ORM\OneToMany(targetEntity: SkillAssessments::class, mappedBy: 'skill', orphanRemoval: true)]
    private Collection $skillAssessments;

    public function __construct()
    {
        $this->userSkills = new ArrayCollection();
        $this->skillAssessments = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    public function getCategory(): ?string
    {
        return $this->category;
    }

    public function setCategory(string $category): static
    {
        $this->category = $category;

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
            $userSkill->setSkill($this);
        }

        return $this;
    }

    public function removeUserSkill(UserSkills $userSkill): static
    {
        if ($this->userSkills->removeElement($userSkill)) {
            // set the owning side to null (unless already changed)
            if ($userSkill->getSkill() === $this) {
                $userSkill->setSkill(null);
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
            $skillAssessment->setSkill($this);
        }

        return $this;
    }

    public function removeSkillAssessment(SkillAssessments $skillAssessment): static
    {
        if ($this->skillAssessments->removeElement($skillAssessment)) {
            // set the owning side to null (unless already changed)
            if ($skillAssessment->getSkill() === $this) {
                $skillAssessment->setSkill(null);
            }
        }

        return $this;
    }
}
