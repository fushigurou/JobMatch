<?php

namespace App\Enum;

enum UserRole: string
{
    case USER = 'user';
    case YOUTH   = 'youth';
    case COMPANY = 'company';
    case ADMIN   = 'admin';
    case GOVERNMENT = 'government';


    public function getLabel(): string
    {
        return match($this) {
            UserRole::USER      => 'User',
            UserRole::YOUTH      => 'Youth',
            UserRole::COMPANY    => 'Company',
            UserRole::ADMIN      => 'Admin',
            UserRole::GOVERNMENT => 'Government',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

}
