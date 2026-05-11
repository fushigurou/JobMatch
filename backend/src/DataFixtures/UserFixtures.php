<?php

namespace App\DataFixtures;

use App\Entity\Users;
use App\Enum\UserRole;
use App\Enum\UserStatus;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;

class UserFixtures extends Fixture
{
    public function __construct(
        private UserPasswordHasherInterface $hasher
    ) {}

    public function load(ObjectManager $manager): void
    {
        // User 1 — youth
        $user1 = new Users();
        $user1->setEmail('ahlem@email.tn');
        $user1->setPassword($this->hasher->hashPassword($user1 instanceof PasswordAuthenticatedUserInterface ? $user1 : null, '123456'));
        $user1->setRole(UserRole::ADMIN);
        $user1->setStatus(UserStatus::ACTIVE);
        $user1->setEmailVerified(true);
        // $user1->setCreatedAt(new \DateTime());
        // $user1->setUpdatedAt(new \DateTime());
        $manager->persist($user1);
        $this->addReference('user_ahlem', $user1);

        // User 2 — company
        $user2 = new Users();
        $user2->setEmail('hr@technova.tn');
        $user2->setPassword($this->hasher->hashPassword($user2 instanceof PasswordAuthenticatedUserInterface ? $user2 : null, '123456'));
        $user2->setRole(UserRole::USER);
        $user2->setStatus(UserStatus::ACTIVE);
        $user2->setEmailVerified(true);
        $manager->persist($user2);
        $this->addReference('user_technova', $user2);

        $manager->flush();
    }
}