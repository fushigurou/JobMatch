<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260418082221 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE skill_assessments (id INT AUTO_INCREMENT NOT NULL, score NUMERIC(5, 2) NOT NULL, level VARCHAR(255) NOT NULL, assessed_at DATETIME NOT NULL, user_id INT NOT NULL, skill_id INT NOT NULL, INDEX IDX_F5E275C6A76ED395 (user_id), INDEX IDX_F5E275C65585C142 (skill_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE skill_assessments ADD CONSTRAINT FK_F5E275C6A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE skill_assessments ADD CONSTRAINT FK_F5E275C65585C142 FOREIGN KEY (skill_id) REFERENCES skills (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE skill_assessments DROP FOREIGN KEY FK_F5E275C6A76ED395');
        $this->addSql('ALTER TABLE skill_assessments DROP FOREIGN KEY FK_F5E275C65585C142');
        $this->addSql('DROP TABLE skill_assessments');
    }
}
