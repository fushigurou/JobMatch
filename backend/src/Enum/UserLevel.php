<?php

namespace App\Enum;

enum UserLevel: string
{
    case BEGINNER     = 'beginner';
    case INTERMEDIATE = 'intermediate';
    case ADVANCED     = 'advanced';
    case EXPERT       = 'expert';

    public function getLabel(): string
    {
        return match($this) {
            UserLevel::BEGINNER     => 'Beginner',
            UserLevel::INTERMEDIATE => 'Intermediate',
            UserLevel::ADVANCED     => 'Advanced',
            UserLevel::EXPERT       => 'Expert',
        };
    }

    public function getMinScore(): float
    {
        return match($this) {
            UserLevel::BEGINNER     => 0.00,
            UserLevel::INTERMEDIATE => 40.00,
            UserLevel::ADVANCED     => 70.00,
            UserLevel::EXPERT       => 90.00,
        };
    }

    public function getMaxScore(): float
    {
        return match($this) {
            UserLevel::BEGINNER     => 39.99,
            UserLevel::INTERMEDIATE => 69.99,
            UserLevel::ADVANCED     => 89.99,
            UserLevel::EXPERT       => 100.00,
        };
    }

    public static function fromScore(float $score): self
    {
        return match(true) {
            $score >= 90.00 => self::EXPERT,
            $score >= 70.00 => self::ADVANCED,
            $score >= 40.00 => self::INTERMEDIATE,
            default         => self::BEGINNER,
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}