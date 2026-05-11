<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260503145000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Rename region columns to state on youth_profiles, company_profiles, and job_listings';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE youth_profiles CHANGE region state VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE company_profiles CHANGE region state VARCHAR(255) NOT NULL');
        $this->addSql('ALTER TABLE job_listings CHANGE region state VARCHAR(255) NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE youth_profiles CHANGE state region VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE company_profiles CHANGE state region VARCHAR(255) NOT NULL');
        $this->addSql('ALTER TABLE job_listings CHANGE state region VARCHAR(255) NOT NULL');
    }
}
