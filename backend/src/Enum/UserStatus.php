<?php

namespace App\Enum;

enum UserStatus: string
{
    case ACTIVE = 'active';
    case PENDING = 'pending';
    case BANNED = 'banned';
}
