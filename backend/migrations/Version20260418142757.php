<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260418142757 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE applications ADD status VARCHAR(255) NOT NULL, ADD cover_note LONGTEXT DEFAULT NULL, ADD resume_url VARCHAR(255) DEFAULT NULL, ADD match_score NUMERIC(5, 2) DEFAULT NULL, ADD viewed_at DATETIME DEFAULT NULL, ADD interview_date DATETIME DEFAULT NULL, ADD rejection_reason LONGTEXT DEFAULT NULL, ADD applied_at DATETIME NOT NULL, ADD updated_at DATETIME DEFAULT NULL, ADD youth_id INT NOT NULL, ADD job_id INT NOT NULL');
        $this->addSql('ALTER TABLE applications ADD CONSTRAINT FK_F7C966F09BEC706D FOREIGN KEY (youth_id) REFERENCES youth_profiles (id)');
        $this->addSql('ALTER TABLE applications ADD CONSTRAINT FK_F7C966F0BE04EA9 FOREIGN KEY (job_id) REFERENCES job_listings (id)');
        $this->addSql('CREATE INDEX IDX_F7C966F09BEC706D ON applications (youth_id)');
        $this->addSql('CREATE INDEX IDX_F7C966F0BE04EA9 ON applications (job_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE applications DROP FOREIGN KEY FK_F7C966F09BEC706D');
        $this->addSql('ALTER TABLE applications DROP FOREIGN KEY FK_F7C966F0BE04EA9');
        $this->addSql('DROP INDEX IDX_F7C966F09BEC706D ON applications');
        $this->addSql('DROP INDEX IDX_F7C966F0BE04EA9 ON applications');
        $this->addSql('ALTER TABLE applications DROP status, DROP cover_note, DROP resume_url, DROP match_score, DROP viewed_at, DROP interview_date, DROP rejection_reason, DROP applied_at, DROP updated_at, DROP youth_id, DROP job_id');
    }
}
