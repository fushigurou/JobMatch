<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260513223521 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add CV social links, categorized user skills, projects, and languages';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE languages (id INT AUTO_INCREMENT NOT NULL, language VARCHAR(100) NOT NULL, level VARCHAR(50) NOT NULL, created_at DATETIME NOT NULL, user_id INT NOT NULL, INDEX IDX_A0D15379A76ED395 (user_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`');
        $this->addSql('CREATE TABLE projects (id INT AUTO_INCREMENT NOT NULL, title VARCHAR(255) NOT NULL, description LONGTEXT DEFAULT NULL, technologies JSON DEFAULT NULL, start_date DATE DEFAULT NULL, end_date DATE DEFAULT NULL, is_current TINYINT NOT NULL, project_url VARCHAR(255) DEFAULT NULL, created_at DATETIME NOT NULL, user_id INT NOT NULL, INDEX IDX_5C93B3A4A76ED395 (user_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`');
        $this->addSql('ALTER TABLE languages ADD CONSTRAINT FK_A0D15379A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE projects ADD CONSTRAINT FK_5C93B3A4A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE applications ADD CONSTRAINT FK_F7C966F09BEC706D FOREIGN KEY (youth_id) REFERENCES youth_profiles (id)');
        $this->addSql('ALTER TABLE applications ADD CONSTRAINT FK_F7C966F0BE04EA9 FOREIGN KEY (job_id) REFERENCES job_listings (id)');
        $this->addSql('ALTER TABLE certificates CHANGE issued_at issued_at DATETIME DEFAULT NULL');
        $this->addSql('ALTER TABLE certificates ADD CONSTRAINT FK_8D26FB5FA76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE company_profiles ADD CONSTRAINT FK_93A7905DA76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE experiences CHANGE start_date start_date DATE DEFAULT NULL');
        $this->addSql('ALTER TABLE experiences ADD CONSTRAINT FK_82020E70A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE job_listings ADD CONSTRAINT FK_FD3C7CF5979B1AD6 FOREIGN KEY (company_id) REFERENCES company_profiles (id)');
        $this->addSql('ALTER TABLE resumes ADD CONSTRAINT FK_CDB8AD33A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE skill_assessments ADD CONSTRAINT FK_F5E275C6A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE skill_assessments ADD CONSTRAINT FK_F5E275C65585C142 FOREIGN KEY (skill_id) REFERENCES skills (id)');
        $this->addSql('ALTER TABLE user_skills ADD category VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE user_skills ADD CONSTRAINT FK_B0630D4DA76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE user_skills ADD CONSTRAINT FK_B0630D4D5585C142 FOREIGN KEY (skill_id) REFERENCES skills (id)');
        $this->addSql('ALTER TABLE youth_profiles ADD linkedin_url VARCHAR(255) DEFAULT NULL, ADD github_url VARCHAR(255) DEFAULT NULL, ADD portfolio_url VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE youth_profiles ADD CONSTRAINT FK_CFDA7D46A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE languages DROP FOREIGN KEY FK_A0D15379A76ED395');
        $this->addSql('ALTER TABLE projects DROP FOREIGN KEY FK_5C93B3A4A76ED395');
        $this->addSql('DROP TABLE languages');
        $this->addSql('DROP TABLE projects');
        $this->addSql('ALTER TABLE applications DROP FOREIGN KEY FK_F7C966F09BEC706D');
        $this->addSql('ALTER TABLE applications DROP FOREIGN KEY FK_F7C966F0BE04EA9');
        $this->addSql('ALTER TABLE certificates DROP FOREIGN KEY FK_8D26FB5FA76ED395');
        $this->addSql('ALTER TABLE certificates CHANGE issued_at issued_at DATETIME NOT NULL');
        $this->addSql('ALTER TABLE company_profiles DROP FOREIGN KEY FK_93A7905DA76ED395');
        $this->addSql('ALTER TABLE experiences DROP FOREIGN KEY FK_82020E70A76ED395');
        $this->addSql('ALTER TABLE experiences CHANGE start_date start_date DATE NOT NULL');
        $this->addSql('ALTER TABLE job_listings DROP FOREIGN KEY FK_FD3C7CF5979B1AD6');
        $this->addSql('ALTER TABLE resumes DROP FOREIGN KEY FK_CDB8AD33A76ED395');
        $this->addSql('ALTER TABLE skill_assessments DROP FOREIGN KEY FK_F5E275C6A76ED395');
        $this->addSql('ALTER TABLE skill_assessments DROP FOREIGN KEY FK_F5E275C65585C142');
        $this->addSql('ALTER TABLE user_skills DROP FOREIGN KEY FK_B0630D4DA76ED395');
        $this->addSql('ALTER TABLE user_skills DROP FOREIGN KEY FK_B0630D4D5585C142');
        $this->addSql('ALTER TABLE user_skills DROP category');
        $this->addSql('ALTER TABLE youth_profiles DROP FOREIGN KEY FK_CFDA7D46A76ED395');
        $this->addSql('ALTER TABLE youth_profiles DROP linkedin_url, DROP github_url, DROP portfolio_url');
    }
}
