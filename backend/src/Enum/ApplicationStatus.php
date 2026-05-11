<?php

namespace App\Enum;

enum ApplicationStatus: string
{
    case APPLIED    = 'applied';
    case VIEWED     = 'viewed';
    case INTERVIEW  = 'interview';
    case HIRED      = 'hired';
    case REJECTED   = 'rejected';
    case WITHDRAWN  = 'withdrawn';

    public function getLabel(): string
    {
        return match($this) {
            ApplicationStatus::APPLIED    => 'Applied',
            ApplicationStatus::VIEWED     => 'Viewed',
            ApplicationStatus::INTERVIEW  => 'Interview',
            ApplicationStatus::HIRED      => 'Hired',
            ApplicationStatus::REJECTED   => 'Rejected',
            ApplicationStatus::WITHDRAWN  => 'Withdrawn',
        };
    }

    public function getBadgeColor(): string
    {
        return match($this) {
            ApplicationStatus::APPLIED    => 'blue',
            ApplicationStatus::VIEWED     => 'purple',
            ApplicationStatus::INTERVIEW  => 'orange',
            ApplicationStatus::HIRED      => 'green',
            ApplicationStatus::REJECTED   => 'red',
            ApplicationStatus::WITHDRAWN  => 'gray',
        };
    }

    public function isActiveForYouth(): bool
    {
        return match($this) {
            ApplicationStatus::APPLIED,
            ApplicationStatus::VIEWED,
            ApplicationStatus::INTERVIEW  => true,
            ApplicationStatus::HIRED,
            ApplicationStatus::REJECTED,
            ApplicationStatus::WITHDRAWN  => false,
        };
    }

    public function isSetByCompany(): bool
    {
        return match($this) {
            ApplicationStatus::VIEWED,
            ApplicationStatus::INTERVIEW,
            ApplicationStatus::HIRED,
            ApplicationStatus::REJECTED   => true,
            ApplicationStatus::APPLIED,
            ApplicationStatus::WITHDRAWN  => false,
        };
    }

    public function isSetByYouth(): bool
    {
        return match($this) {
            ApplicationStatus::APPLIED,
            ApplicationStatus::WITHDRAWN  => true,
            ApplicationStatus::VIEWED,
            ApplicationStatus::INTERVIEW,
            ApplicationStatus::HIRED,
            ApplicationStatus::REJECTED   => false,
        };
    }

    public function isSetBySystem(): bool
    {
        return match($this) {
            ApplicationStatus::VIEWED     => true,
            ApplicationStatus::APPLIED,
            ApplicationStatus::INTERVIEW,
            ApplicationStatus::HIRED,
            ApplicationStatus::REJECTED,
            ApplicationStatus::WITHDRAWN  => false,
        };
    }

    public function canTransitionTo(ApplicationStatus $new): bool
    {
        return match($this) {
            ApplicationStatus::APPLIED    => in_array($new, [
                                                ApplicationStatus::VIEWED,
                                                ApplicationStatus::WITHDRAWN,
                                            ]),
            ApplicationStatus::VIEWED     => in_array($new, [
                                                ApplicationStatus::INTERVIEW,
                                                ApplicationStatus::REJECTED,
                                                ApplicationStatus::WITHDRAWN,
                                            ]),
            ApplicationStatus::INTERVIEW  => in_array($new, [
                                                ApplicationStatus::HIRED,
                                                ApplicationStatus::REJECTED,
                                                ApplicationStatus::WITHDRAWN,
                                            ]),
            ApplicationStatus::HIRED,
            ApplicationStatus::REJECTED,
            ApplicationStatus::WITHDRAWN  => false,
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}