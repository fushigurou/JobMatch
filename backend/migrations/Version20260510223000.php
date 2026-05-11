<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260510223000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add cover image fields to profile tables';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE youth_profiles ADD cover_url VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE company_profiles ADD cover_url VARCHAR(255) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE youth_profiles DROP cover_url');
        $this->addSql('ALTER TABLE company_profiles DROP cover_url');
    }
}
