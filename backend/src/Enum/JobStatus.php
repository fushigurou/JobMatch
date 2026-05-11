<?php

namespace App\Enum;

enum JobStatus: string
{
    case DRAFT    = 'draft';
    case ACTIVE   = 'active';
    case PAUSED   = 'paused';
    case CLOSED   = 'closed';
    case FLAGGED  = 'flagged';
    case REJECTED = 'rejected';
    case EXPIRED  = 'expired';

    public function getLabel(): string
    {
        return match($this) {
            JobStatus::DRAFT    => 'Draft',
            JobStatus::ACTIVE   => 'Active',
            JobStatus::PAUSED   => 'Paused',
            JobStatus::CLOSED   => 'Closed',
            JobStatus::FLAGGED  => 'Flagged',
            JobStatus::REJECTED => 'Rejected',
            JobStatus::EXPIRED  => 'Expired',
        };
    }

    public function isVisibleToPublic(): bool
    {
        return match($this) {
            JobStatus::ACTIVE              => true,
            JobStatus::DRAFT,
            JobStatus::PAUSED,
            JobStatus::CLOSED,
            JobStatus::FLAGGED,
            JobStatus::REJECTED,
            JobStatus::EXPIRED             => false,
        };
    }

    public function isAdminActionRequired(): bool
    {
        return match($this) {
            JobStatus::FLAGGED             => true,
            JobStatus::DRAFT,
            JobStatus::ACTIVE,
            JobStatus::PAUSED,
            JobStatus::CLOSED,
            JobStatus::REJECTED,
            JobStatus::EXPIRED             => false,
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}