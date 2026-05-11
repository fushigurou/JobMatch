<?php

namespace App\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use App\Entity\Users;
use App\Enum\UserRole;
use App\Enum\UserStatus;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsCommand(
    name: 'app:create-user',
    description: 'Create a new user account',
)]
class CreateUserCommand extends Command
{
    private EntityManagerInterface $manager;
    private UserPasswordHasherInterface $hasher;

    public function __construct(
        EntityManagerInterface $manager,
        UserPasswordHasherInterface $hasher
    ) {
        $this->manager = $manager;
        $this->hasher = $hasher;
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->setDescription('Create a new user account');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        // Collect user input
        $email = $io->ask('Email');
        $password = $io->askHidden('Password');
        
        // Role selection - use valid enum values
        $role = $io->choice('Role', UserRole::values());
        
        // Status selection
        $status = $io->choice('Status', ['active', 'pending', 'banned']);
        
        // Email verification
        $emailVerified = $io->confirm('Is email verified?', false);

        // Create and save the user
        $user = new Users();
        $user->setEmail($email);
        $user->setPassword($this->hasher->hashPassword($user, $password));
        $user->setRole(UserRole::from($role));
        $user->setStatus(UserStatus::from($status));
        $user->setEmailVerified($emailVerified);
        $this->manager->persist($user);
        $this->manager->flush();

        $io->success('User created successfully with email: ' . $email);

        return Command::SUCCESS;
    }
}
