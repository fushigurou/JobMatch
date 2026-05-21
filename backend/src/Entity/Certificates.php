<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Repository\CertificatesRepository;
use Doctrine\ORM\Mapping as ORM;

use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Post;

#[ORM\Entity(repositoryClass: CertificatesRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource(
    operations: [
        new Get(
            security: "is_granted('ROLE_ADMIN') or object.getUser() == user"
        ),
        new Put(
            security: "is_granted('ROLE_ADMIN') or object.getUser() == user"
        ),
        new Patch(
            security: "is_granted('ROLE_ADMIN') or object.getUser() == user"
        ),
        new Delete(
            security: "is_granted('ROLE_ADMIN') or object.getUser() == user"
        ),
        new GetCollection(
            security: "is_granted('ROLE_ADMIN')"
        ),
        new Post(
            security: "is_granted('ROLE_USER')"
        ),
    ]
)]
class Certificates
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'certificates')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Users $user = null;

    #[ORM\Column(length: 255)]
    private ?string $title = null;

    #[ORM\Column(length: 255)]
    private ?string $issuer = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $badge_url = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $issued_at = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $credential_url = null;

    #[ORM\Column]
    private ?\DateTime $created_at = null;

    #[ORM\PrePersist]
    public function onPrePersist(): void
    {
        if ($this->created_at === null) {
            $this->created_at = new \DateTime();
        }
    }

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

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(string $title): static
    {
        $this->title = $title;

        return $this;
    }

    public function getIssuer(): ?string
    {
        return $this->issuer;
    }

    public function setIssuer(string $issuer): static
    {
        $this->issuer = $issuer;

        return $this;
    }

    public function getBadgeUrl(): ?string
    {
        return $this->badge_url;
    }

    public function setBadgeUrl(?string $badge_url): static
    {
        $this->badge_url = $badge_url;

        return $this;
    }

    public function getIssuedAt(): ?\DateTime
    {
        return $this->issued_at;
    }

    public function setIssuedAt(?\DateTime $issued_at): static
    {
        $this->issued_at = $issued_at;

        return $this;
    }

    public function getCredentialUrl(): ?string
    {
        return $this->credential_url;
    }

    public function setCredentialUrl(?string $credential_url): static
    {
        $this->credential_url = $credential_url;

        return $this;
    }

    public function getCreatedAt(): ?\DateTime
    {
        return $this->created_at;
    }

    public function setCreatedAt(\DateTime $created_at): static
    {
        $this->created_at = $created_at;

        return $this;
    }
}
