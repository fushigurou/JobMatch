<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260418094359 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE job_listings (id INT AUTO_INCREMENT NOT NULL, title VARCHAR(255) NOT NULL, type VARCHAR(255) NOT NULL, salary_min NUMERIC(7, 2) DEFAULT NULL, salary_max NUMERIC(7, 2) DEFAULT NULL, region VARCHAR(255) NOT NULL, latitude NUMERIC(10, 8) DEFAULT NULL, longitude VARCHAR(255) DEFAULT NULL, is_featured TINYINT NOT NULL, status VARCHAR(255) NOT NULL, created_at DATETIME NOT NULL, company_id INT NOT NULL, INDEX IDX_FD3C7CF5979B1AD6 (company_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE job_listings ADD CONSTRAINT FK_FD3C7CF5979B1AD6 FOREIGN KEY (company_id) REFERENCES company_profiles (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE job_listings DROP FOREIGN KEY FK_FD3C7CF5979B1AD6');
        $this->addSql('DROP TABLE job_listings');
    }
}
