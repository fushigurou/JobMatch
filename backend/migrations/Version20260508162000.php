<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260508162000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add dynamic profile sections to youth profiles';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE youth_profiles ADD profile_sections JSON DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE youth_profiles DROP profile_sections');
    }
}
