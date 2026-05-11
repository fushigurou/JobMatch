<?php

namespace App\Enum;

enum JobType: string
{
    case FULL_TIME  = 'full_time';
    case PART_TIME  = 'part_time';
    case CONTRACT   = 'contract';
    case FREELANCE  = 'freelance';
    case INTERNSHIP = 'internship';
    case REMOTE     = 'remote';
    case HYBRID     = 'hybrid';

    public function getLabel(): string
    {
        return match($this) {
            JobType::FULL_TIME  => 'Full-time',
            JobType::PART_TIME  => 'Part-time',
            JobType::CONTRACT   => 'Contract',
            JobType::FREELANCE  => 'Freelance',
            JobType::INTERNSHIP => 'Internship',
            JobType::REMOTE     => 'Remote',
            JobType::HYBRID     => 'Hybrid',
        };
    }

    public function getBadgeColor(): string
    {
        return match($this) {
            JobType::FULL_TIME  => 'blue',
            JobType::PART_TIME  => 'purple',
            JobType::CONTRACT   => 'orange',
            JobType::FREELANCE  => 'teal',
            JobType::INTERNSHIP => 'green',
            JobType::REMOTE     => 'gray',
            JobType::HYBRID     => 'gray',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}