import { useEffect, useState } from 'react';
import {
    AlertTriangle,
    Award,
    BriefcaseBusiness,
    Camera,
    ChevronDown,
    ChevronUp,
    Download,
    ExternalLink,
    FileText,
    FolderGit2,
    Globe,
    ImagePlus,
    MapPin,
    Pencil,
    Plus,
    Settings,
    Trash2,
    Upload,
    UserRound,
    X,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import tunisia from '../data/Locations';
import CvParserModal from '../components/CvParserModal';

const SECTION_CATEGORIES = [
    {
        id: 'core',
        title: 'Core',
        description: 'Start with the profile details recruiters expect to see first.',
        sections: [
            { key: 'about', label: 'About', actionLabel: 'Add about', icon: UserRound },
            { key: 'education', label: 'Education', actionLabel: 'Add education', icon: FileText },
            { key: 'experience', label: 'Position', actionLabel: 'Add position', icon: BriefcaseBusiness },
            { key: 'services', label: 'Services', actionLabel: 'Add services', icon: Settings },
            { key: 'career_break', label: 'Career break', actionLabel: 'Add career break', icon: FileText },
            { key: 'skills', label: 'Skills', actionLabel: 'Add skills', icon: FileText },
        ],
    },
    {
        id: 'recommended',
        title: 'Recommended',
        description: 'Strengthen your profile with proof, portfolio work, and JobMatch activity.',
        sections: [
            { key: 'featured', label: 'Featured', actionLabel: 'Add featured', icon: Award },
            {
                key: 'certificates',
                label: 'Licenses & certifications',
                actionLabel: 'Add licenses & certifications',
                icon: Award,
            },
            { key: 'projects', label: 'Projects', actionLabel: 'Add projects', icon: FolderGit2 },
            { key: 'courses', label: 'Courses', actionLabel: 'Add courses', icon: FileText },
            { key: 'recommendations', label: 'Recommendations', actionLabel: 'Add recommendations', icon: UserRound },
            { key: 'resume', label: 'Upload your CV', actionLabel: 'Add your CV', icon: Upload },
            { key: 'applications', label: 'My Applications', actionLabel: 'Add my applications', icon: UserRound },
        ],
    },
    {
        id: 'additional',
        title: 'Additional',
        description: 'Add personality, achievements, and extra signals that make your path clearer.',
        sections: [
            { key: 'volunteer', label: 'Volunteer experience', actionLabel: 'Add volunteer experience', icon: UserRound },
            { key: 'publications', label: 'Publications', actionLabel: 'Add publications', icon: FileText },
            { key: 'patents', label: 'Patents', actionLabel: 'Add patents', icon: Award },
            { key: 'honors_awards', label: 'Honors & awards', actionLabel: 'Add honors & awards', icon: Award },
            { key: 'test_scores', label: 'Test scores', actionLabel: 'Add test scores', icon: FileText },
            { key: 'languages', label: 'Languages', actionLabel: 'Add languages', icon: Globe },
        ],
    },
];

const SECTION_DEFINITIONS = SECTION_CATEGORIES.flatMap((category) => category.sections).reduce(
    (definitions, section) => ({
        ...definitions,
        [section.key]: section,
    }),
    {}
);

const SECTION_FIELDS = {
    about: [
        {
            name: 'summary',
            label: 'About',
            type: 'textarea',
            required: true,
            placeholder: 'Share your story, goals, and the kind of work you want to do.',
        },
    ],
    education: [
        { name: 'school', label: 'School', required: true, placeholder: 'University or school name' },
        { name: 'degree', label: 'Degree', placeholder: 'Bachelor, diploma, bootcamp...' },
        { name: 'field', label: 'Field of study', placeholder: 'Computer science, design...' },
        { name: 'start_date', label: 'Start date', type: 'month' },
        { name: 'end_date', label: 'End date', type: 'month' },
        { name: 'is_current', label: 'I am currently studying here', type: 'checkbox' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Activities, achievements, thesis...' },
    ],
    experience: [
        { name: 'job_title', label: 'Title', required: true, placeholder: 'Frontend Developer' },
        { name: 'company_name', label: 'Company', required: true, placeholder: 'Company name' },
        { name: 'start_date', label: 'Start date', type: 'month' },
        { name: 'end_date', label: 'End date', type: 'month' },
        { name: 'is_current', label: 'I am currently working here', type: 'checkbox' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Responsibilities, wins, tools...' },
    ],
    services: [
        { name: 'title', label: 'Service', required: true, placeholder: 'Web app development' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'What you offer and who it helps.' },
    ],
    career_break: [
        { name: 'title', label: 'Break type', required: true, placeholder: 'Family care, learning, relocation...' },
        { name: 'start_date', label: 'Start date', type: 'month' },
        { name: 'end_date', label: 'End date', type: 'month' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Add context you feel comfortable sharing.' },
    ],
    skills: [
        { name: 'name', label: 'Skill', required: true, placeholder: 'React, Laravel, UI design...' },
        { name: 'category', label: 'Category', placeholder: 'Frameworks, Languages, Tools...' },
        { name: 'level', label: 'Level', placeholder: 'Beginner, intermediate, advanced...' },
    ],
    featured: [
        { name: 'title', label: 'Title', required: true, placeholder: 'Portfolio, case study, demo...' },
        { name: 'url', label: 'Link', type: 'url', placeholder: 'https://...' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Why this work matters.' },
    ],
    certificates: [
        { name: 'title', label: 'Certificate', required: true, placeholder: 'AWS Cloud Practitioner' },
        { name: 'issuer', label: 'Issuer', required: true, placeholder: 'Issuer name' },
        { name: 'issued_at', label: 'Issue date', type: 'month' },
        { name: 'credential_url', label: 'Credential link', type: 'url', placeholder: 'https://...' },
    ],
    projects: [
        { name: 'title', label: 'Project', required: true, placeholder: 'Job matching dashboard' },
        { name: 'technologies', label: 'Technologies', type: 'tags', placeholder: 'React, Symfony, MySQL...' },
        { name: 'start_date', label: 'Start date', type: 'month' },
        { name: 'end_date', label: 'End date', type: 'month' },
        { name: 'is_current', label: 'This project is ongoing', type: 'checkbox' },
        { name: 'project_url', label: 'Project link', type: 'url', placeholder: 'https://...' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Problem, approach, impact.' },
    ],
    courses: [
        { name: 'title', label: 'Course', required: true, placeholder: 'Advanced React Patterns' },
        { name: 'provider', label: 'Provider', placeholder: 'Coursera, GoMyCode, university...' },
        { name: 'completed_at', label: 'Completion date', type: 'month' },
    ],
    recommendations: [
        { name: 'name', label: 'Name', required: true, placeholder: 'Person recommending you' },
        { name: 'relationship', label: 'Relationship', placeholder: 'Manager, teammate, mentor...' },
        { name: 'quote', label: 'Recommendation', type: 'textarea', required: true, placeholder: 'Paste or write the recommendation.' },
    ],
    resume: [
        { name: 'file_name', label: 'CV file', type: 'file', required: true },
        { name: 'file_url', label: 'CV link', type: 'url', placeholder: 'https://...' },
        { name: 'note', label: 'Note', type: 'textarea', placeholder: 'Version, language, or role focus.' },
    ],
    applications: [],
    volunteer: [
        { name: 'organization', label: 'Organization', required: true, placeholder: 'Organization name' },
        { name: 'role', label: 'Role', placeholder: 'Volunteer, coordinator...' },
        { name: 'start_date', label: 'Start date', type: 'month' },
        { name: 'end_date', label: 'End date', type: 'month' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'What you contributed.' },
    ],
    publications: [
        { name: 'title', label: 'Publication', required: true, placeholder: 'Article or paper title' },
        { name: 'publisher', label: 'Publisher', placeholder: 'Publisher or platform' },
        { name: 'published_at', label: 'Publication date', type: 'month' },
        { name: 'url', label: 'Link', type: 'url', placeholder: 'https://...' },
    ],
    patents: [
        { name: 'title', label: 'Patent', required: true, placeholder: 'Patent title' },
        { name: 'patent_office', label: 'Patent office', placeholder: 'Office or country' },
        { name: 'issued_at', label: 'Issue date', type: 'month' },
        { name: 'url', label: 'Link', type: 'url', placeholder: 'https://...' },
    ],
    honors_awards: [
        { name: 'title', label: 'Honor or award', required: true, placeholder: 'Award name' },
        { name: 'issuer', label: 'Issuer', placeholder: 'Issuer name' },
        { name: 'issued_at', label: 'Issue date', type: 'month' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'What it recognized.' },
    ],
    test_scores: [
        { name: 'test_name', label: 'Test', required: true, placeholder: 'IELTS, TOEIC, SAT...' },
        { name: 'score', label: 'Score', required: true, placeholder: 'Score or result' },
        { name: 'date', label: 'Date', type: 'month' },
    ],
    languages: [
        { name: 'language', label: 'Language', required: true, placeholder: 'Arabic, French, English...' },
        {
            name: 'level',
            label: 'Level',
            type: 'select',
            options: ['Native', 'Professional', 'Fluent', 'Intermediate', 'Basic'],
        },
    ],
};

const SINGLE_ENTRY_SECTIONS = new Set(['about', 'resume']);
const RESUME_FILE_FIELD = '_resumeFile';
const RESUME_MAX_BYTES = 10 * 1024 * 1024;
const PROFILE_MEDIA_LIMITS = {
    avatar: 5 * 1024 * 1024,
    cover: 8 * 1024 * 1024,
};

const PROFILE_MEDIA_LABELS = {
    avatar: 'Profile photo',
    cover: 'Cover image',
};

function getDisplayName(user) {
    const youthName = [user?.youth_profile?.first_name, user?.youth_profile?.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();

    if (youthName) {
        return youthName;
    }

    if (user?.company_profile?.name) {
        return user.company_profile.name;
    }

    return user?.email?.split('@')[0] || 'Your profile';
}

function getHeadline(user) {
    if (user?.youth_profile?.title) {
        return user.youth_profile.title;
    }

    if (user?.company_profile?.website) {
        return user.company_profile.website;
    }

    return 'Add your specialization';
}

function getLocation(user) {
    return [
        user?.youth_profile?.city || user?.company_profile?.city,
        user?.youth_profile?.state || user?.company_profile?.state,
    ]
        .filter(Boolean)
        .join(', ');
}

function getAbout(user) {
    return (user?.youth_profile?.about_me || user?.company_profile?.description || '').trim();
}

function getAvatarUrl(user) {
    return user?.youth_profile?.avatar_url || user?.company_profile?.logo_url || '';
}

function getCoverUrl(user) {
    return user?.youth_profile?.cover_url || user?.company_profile?.cover_url || '';
}

function resolveExternalUrl(url) {
    const value = String(url || '').trim();

    if (!value) {
        return '';
    }

    return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function getSocialLinks(user) {
    const links = [
        {
            key: 'linkedin',
            label: 'LinkedIn',
            url: user?.youth_profile?.linkedin_url,
            Icon: BriefcaseBusiness,
        },
        {
            key: 'github',
            label: 'GitHub',
            url: user?.youth_profile?.github_url,
            Icon: FolderGit2,
        },
        {
            key: 'portfolio',
            label: 'Portfolio',
            url: user?.youth_profile?.portfolio_url,
            Icon: Globe,
        },
    ];

    return links
        .map((link) => ({ ...link, url: resolveExternalUrl(link.url) }))
        .filter((link) => link.url);
}

function resolveFileUrl(fileUrl) {
    const normalizedUrl = String(fileUrl || '').trim().replace(/\\/g, '/');

    if (!normalizedUrl) {
        return '';
    }

    if (/^(https?:|data:|blob:)/i.test(normalizedUrl)) {
        return normalizedUrl;
    }

    try {
        const baseUrl = api.defaults.baseURL || window.location.origin;
        return new URL(
            normalizedUrl.startsWith('/') ? normalizedUrl : `/${normalizedUrl}`,
            baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
        ).href;
    } catch {
        return normalizedUrl;
    }
}

function getResumeFileName(entry) {
    return String(entry?.file_name || entry?.original_filename || 'CV.pdf').trim() || 'CV.pdf';
}

function getResumeFileUrl(entry) {
    return resolveFileUrl(entry?.file_url || '');
}

function isStoredResumeUrl(fileUrl) {
    const resolvedUrl = resolveFileUrl(fileUrl);

    if (!resolvedUrl) {
        return false;
    }

    try {
        return new URL(resolvedUrl).pathname.startsWith('/uploads/resumes/');
    } catch {
        return false;
    }
}

function sanitizeDownloadName(fileName) {
    return getResumeFileName({ file_name: fileName }).replace(/[\\/:*?"<>|]+/g, '_');
}

function triggerBlobDownload(blob, fileName) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = objectUrl;
    link.download = sanitizeDownloadName(fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
}

function triggerUrlDownload(fileUrl, fileName) {
    const link = document.createElement('a');

    link.href = fileUrl;
    link.download = sanitizeDownloadName(fileName);
    link.target = '_blank';
    link.rel = 'noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function getProfileDraft(user) {
    return {
        first_name: user?.youth_profile?.first_name || '',
        last_name: user?.youth_profile?.last_name || '',
        title: user?.youth_profile?.title || '',
        state: user?.youth_profile?.state || '',
        city: user?.youth_profile?.city || '',
        linkedin_url: user?.youth_profile?.linkedin_url || '',
        github_url: user?.youth_profile?.github_url || '',
        portfolio_url: user?.youth_profile?.portfolio_url || '',
    };
}

function getInitials(label) {
    return label
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'JM';
}

function createSectionId() {
    return `section_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyEntry(sectionKey) {
    return (SECTION_FIELDS[sectionKey] || []).reduce(
        (entry, field) => ({
            ...entry,
            [field.name]: field.type === 'checkbox'
                ? false
                : field.type === 'tags'
                    ? []
                    : field.type === 'select'
                        ? field.options?.[0] || ''
                        : '',
        }),
        { id: createSectionId() }
    );
}

function normalizeTagList(value) {
    const items = Array.isArray(value) ? value : String(value || '').split(',');

    return items
        .map((item) => String(item || '').trim())
        .filter(Boolean)
        .filter((item, index, list) => list.indexOf(item) === index);
}

function normalizeProfileSections(sections) {
    if (!Array.isArray(sections)) {
        return [];
    }

    return sections
        .filter((section) => section && SECTION_DEFINITIONS[section.key])
        .map((section) => ({
            key: section.key,
            entries: Array.isArray(section.entries)
                ? section.entries.map((entry) => {
                    if (section.key === 'projects') {
                        return {
                            ...entry,
                            technologies: normalizeTagList(entry.technologies),
                            project_url: entry.project_url || entry.url || '',
                        };
                    }

                    if (section.key === 'languages') {
                        return {
                            ...entry,
                            level: entry.level || entry.proficiency || '',
                        };
                    }

                    if (section.key === 'skills') {
                        return {
                            ...entry,
                            category: entry.category || 'Skills',
                        };
                    }

                    return entry;
                })
                : [],
            updated_at: section.updated_at || '',
        }));
}

function formatMonthYear(value) {
    if (!value) {
        return '';
    }

    const normalizedValue = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;
    const date = new Date(normalizedValue);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en', {
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function formatDateRange(startDate, endDate, isCurrent) {
    const start = formatMonthYear(startDate);
    const end = isCurrent ? 'Present' : formatMonthYear(endDate);

    if (start && end) {
        return `${start} - ${end}`;
    }

    return start || end || '';
}

function formatRelativeDate(value) {
    if (!value) {
        return 'Recently';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    const diffInDays = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000));

    if (diffInDays === 0) {
        return 'Today';
    }

    if (diffInDays === 1) {
        return '1 day ago';
    }

    if (diffInDays < 7) {
        return `${diffInDays} days ago`;
    }

    if (diffInDays < 14) {
        return '1 week ago';
    }

    if (diffInDays < 30) {
        return `${Math.floor(diffInDays / 7)} weeks ago`;
    }

    return formatMonthYear(value);
}

function getStatusLabel(status) {
    return String(status || 'pending')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusClass(status) {
    const normalizedStatus = String(status || '').toLowerCase();

    if (normalizedStatus === 'interview') {
        return 'is-interview';
    }

    if (normalizedStatus === 'applied' || normalizedStatus === 'viewed') {
        return 'is-applied';
    }

    if (normalizedStatus === 'hired') {
        return 'is-hired';
    }

    if (normalizedStatus === 'rejected' || normalizedStatus === 'withdrawn') {
        return 'is-muted';
    }

    return 'is-default';
}

function getEntryTitle(sectionKey, entry) {
    const titleFields = {
        education: ['school'],
        experience: ['job_title'],
        services: ['title'],
        career_break: ['title'],
        featured: ['title'],
        certificates: ['title'],
        projects: ['title'],
        courses: ['title'],
        recommendations: ['name'],
        resume: ['file_name'],
        volunteer: ['organization'],
        publications: ['title'],
        patents: ['title'],
        honors_awards: ['title'],
        test_scores: ['test_name'],
        languages: ['language'],
    };

    return (titleFields[sectionKey] || ['title'])
        .map((field) => entry[field])
        .filter(Boolean)
        .join(' ') || SECTION_DEFINITIONS[sectionKey]?.label || 'Section';
}

function getEntrySubtitle(sectionKey, entry) {
    const subtitleParts = {
        education: [entry.degree, entry.field],
        experience: [entry.company_name],
        certificates: [entry.issuer],
        projects: [normalizeTagList(entry.technologies).join(', ')],
        courses: [entry.provider],
        recommendations: [entry.relationship],
        volunteer: [entry.role],
        publications: [entry.publisher],
        patents: [entry.patent_office],
        honors_awards: [entry.issuer],
        test_scores: [entry.score],
        languages: [entry.level || entry.proficiency],
        resume: [entry.file_url],
    };

    return (subtitleParts[sectionKey] || [])
        .filter(Boolean)
        .join(' - ');
}

function getEntryMeta(sectionKey, entry) {
    if (['education', 'experience', 'career_break', 'projects', 'volunteer'].includes(sectionKey)) {
        return formatDateRange(entry.start_date, entry.end_date, entry.is_current);
    }

    if (['certificates', 'patents', 'honors_awards'].includes(sectionKey)) {
        return formatMonthYear(entry.issued_at);
    }

    if (sectionKey === 'courses') {
        return formatMonthYear(entry.completed_at);
    }

    if (sectionKey === 'publications') {
        return formatMonthYear(entry.published_at);
    }

    if (sectionKey === 'test_scores') {
        return formatMonthYear(entry.date);
    }

    return '';
}

function getEntryDescription(sectionKey, entry) {
    if (sectionKey === 'recommendations') {
        return entry.quote;
    }

    if (sectionKey === 'resume') {
        return entry.note;
    }

    return entry.description;
}

function hasEntryContent(sectionKey, entry) {
    return (SECTION_FIELDS[sectionKey] || []).some((field) => {
        if (field.type === 'checkbox') {
            return Boolean(entry[field.name]);
        }

        if (field.type === 'tags') {
            return normalizeTagList(entry[field.name]).length > 0;
        }

        if (field.type === 'select') {
            return false;
        }

        return String(entry[field.name] || '').trim() !== '';
    });
}

function isEntryComplete(sectionKey, entry) {
    return (SECTION_FIELDS[sectionKey] || [])
        .filter((field) => field.required)
        .every((field) => String(entry[field.name] || '').trim() !== '');
}

function cleanEntry(sectionKey, entry) {
    const fields = SECTION_FIELDS[sectionKey] || [];

    return fields.reduce(
        (cleaned, field) => ({
            ...cleaned,
            [field.name]:
                field.type === 'checkbox'
                    ? Boolean(entry[field.name])
                    : field.type === 'tags'
                        ? normalizeTagList(entry[field.name])
                    : String(entry[field.name] || '').trim(),
        }),
        { id: entry.id || createSectionId() }
    );
}

function getLegacyEntries(sectionKey, user) {
    if (sectionKey === 'about') {
        const about = getAbout(user);
        return about ? [{ ...createEmptyEntry(sectionKey), summary: about }] : [];
    }

    if (sectionKey === 'skills') {
        return (Array.isArray(user?.skills) ? user.skills : []).map((skill) => ({
            ...createEmptyEntry(sectionKey),
            id: skill.id || createSectionId(),
            name: skill.name || '',
            category: skill.category || 'Skills',
            level: skill.level || '',
        }));
    }

    if (sectionKey === 'certificates') {
        return (Array.isArray(user?.certificates) ? user.certificates : []).map((certificate) => ({
            ...createEmptyEntry(sectionKey),
            id: certificate.id || createSectionId(),
            title: certificate.title || '',
            issuer: certificate.issuer || '',
            issued_at: certificate.issued_at ? certificate.issued_at.slice(0, 7) : '',
            credential_url: certificate.credential_url || '',
        }));
    }

    if (sectionKey === 'experience') {
        return (Array.isArray(user?.experiences) ? user.experiences : []).map((experience) => ({
            ...createEmptyEntry(sectionKey),
            id: experience.id || createSectionId(),
            job_title: experience.job_title || '',
            company_name: experience.company_name || '',
            start_date: experience.start_date ? experience.start_date.slice(0, 7) : '',
            end_date: experience.end_date ? experience.end_date.slice(0, 7) : '',
            is_current: Boolean(experience.is_current),
            description: experience.description || '',
        }));
    }

    if (sectionKey === 'projects') {
        return (Array.isArray(user?.projects) ? user.projects : []).map((project) => ({
            ...createEmptyEntry(sectionKey),
            id: project.id || createSectionId(),
            title: project.title || '',
            description: project.description || '',
            technologies: normalizeTagList(project.technologies),
            start_date: project.start_date ? project.start_date.slice(0, 7) : '',
            end_date: project.end_date ? project.end_date.slice(0, 7) : '',
            is_current: Boolean(project.is_current),
            project_url: project.project_url || '',
        }));
    }

    if (sectionKey === 'languages') {
        return (Array.isArray(user?.languages) ? user.languages : []).map((language) => ({
            ...createEmptyEntry(sectionKey),
            id: language.id || createSectionId(),
            language: language.language || '',
            level: language.level || language.proficiency || '',
        }));
    }

    if (sectionKey === 'resume' && user?.resume?.original_filename) {
        return [{
            ...createEmptyEntry(sectionKey),
            id: user.resume.id || createSectionId(),
            file_name: user.resume.original_filename,
            file_url: user.resume.file_url || '',
        }];
    }

    return [];
}

function renderApplications(applications) {
    if (!applications.length) {
        return (
            <div className="profile-empty-state profile-empty-state--compact">
                <p className="profile-empty-state__title">No applications yet</p>
                <p className="profile-empty-copy">
                    Apply to an opportunity first, then this section can appear on your profile.
                </p>
            </div>
        );
    }

    return (
        <div className="profile-application-list">
            {applications.map((application) => (
                <div className="profile-application-item" key={application.id}>
                    <span className="profile-application-item__avatar">
                        {application.company_name?.charAt(0)?.toUpperCase() ||
                            application.job_title?.charAt(0)?.toUpperCase() ||
                            'A'}
                    </span>

                    <div className="profile-application-item__body">
                        <strong>{application.job_title || 'Role pending'}</strong>
                        <span>{application.company_name || 'Company not set'}</span>
                    </div>

                    <div className="profile-application-item__meta">
                        <span className={`profile-status-badge ${getStatusClass(application.status)}`}>
                            {getStatusLabel(application.status)}
                        </span>
                        <small>{formatRelativeDate(application.applied_at)}</small>
                    </div>
                </div>
            ))}
        </div>
    );
}

function renderResumeSection(entries, onViewResume, onDownloadResume, fallbackResume) {
    return (
        <div className="profile-list profile-resume-list">
            {entries.map((entry) => {
                const canUseFallback = fallbackResume?.file_url &&
                    (!entry.file_name || fallbackResume.file_name === entry.file_name);
                const resumeEntry = {
                    ...entry,
                    file_name: entry.file_name || fallbackResume?.file_name || '',
                    file_url: entry.file_url || (canUseFallback ? fallbackResume.file_url : ''),
                };
                const fileName = getResumeFileName(resumeEntry);
                const fileUrl = getResumeFileUrl(resumeEntry);
                const description = getEntryDescription('resume', resumeEntry);
                const canOpen = Boolean(fileUrl);

                const handleKeyDown = (event) => {
                    if (!canOpen || !['Enter', ' '].includes(event.key)) {
                        return;
                    }

                    event.preventDefault();
                    onViewResume(resumeEntry);
                };

                return (
                    <div
                        className={`profile-list-item profile-list-item--experience profile-resume-item${canOpen ? ' profile-resume-item--clickable' : ''}`}
                        key={entry.id || fileName}
                        role={canOpen ? 'button' : undefined}
                        tabIndex={canOpen ? 0 : undefined}
                        onClick={canOpen ? () => onViewResume(resumeEntry) : undefined}
                        onKeyDown={handleKeyDown}
                    >
                        <span className="profile-list-item__icon profile-resume-item__icon">
                            {fileName?.charAt(0)?.toUpperCase() || 'C'}
                        </span>

                        <div className="profile-list-item__body">
                            <strong>{fileName}</strong>
                            {canOpen ? <span>Open full PDF in a new tab</span> : <span>File link not attached</span>}
                            {description ? <p>{description}</p> : null}
                        </div>

                        {canOpen ? (
                            <div className="profile-resume-item__actions" onClick={(event) => event.stopPropagation()}>
                                <button
                                    type="button"
                                    className="profile-resume-item__action"
                                    aria-label={`Open ${fileName} in a new tab`}
                                    title="Open PDF"
                                    onClick={() => onViewResume(resumeEntry)}
                                >
                                    <ExternalLink size={16} />
                                </button>
                                <button
                                    type="button"
                                    className="profile-resume-item__action"
                                    aria-label={`Download ${fileName}`}
                                    title="Download PDF"
                                    onClick={() => onDownloadResume(resumeEntry)}
                                >
                                    <Download size={16} />
                                </button>
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
}

function groupSkillsByCategory(entries) {
    return entries.reduce((groups, skill) => {
        const category = String(skill.category || 'Skills').trim() || 'Skills';
        const existingGroup = groups.find((group) => group.category === category);
        const nextSkill = {
            id: skill.id || `${category}-${skill.name}`,
            name: skill.name || '',
            level: skill.level || '',
        };

        if (!nextSkill.name) {
            return groups;
        }

        if (existingGroup) {
            existingGroup.skills.push(nextSkill);
            return groups;
        }

        return [...groups, { category, skills: [nextSkill] }];
    }, []);
}

function getLanguageLevelClass(level) {
    const normalizedLevel = String(level || '').toLowerCase();

    if (normalizedLevel === 'native') {
        return 'is-native';
    }

    if (normalizedLevel === 'professional' || normalizedLevel === 'fluent') {
        return 'is-strong';
    }

    return 'is-muted';
}

function renderProjectsSection(entries) {
    return (
        <div className="profile-list profile-project-list">
            {entries.map((entry) => {
                const technologies = normalizeTagList(entry.technologies);
                const dateRange = formatDateRange(entry.start_date, entry.end_date, entry.is_current);
                const projectUrl = resolveExternalUrl(entry.project_url || entry.url);

                return (
                    <div className="profile-project-item" key={entry.id || entry.title}>
                        <div className="profile-project-item__body">
                            <div className="profile-project-item__title-row">
                                <strong>{entry.title || 'Project'}</strong>
                                {projectUrl ? (
                                    <a
                                        className="profile-project-item__link"
                                        href={projectUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Open ${entry.title || 'project'} link`}
                                    >
                                        <ExternalLink size={16} />
                                    </a>
                                ) : null}
                            </div>

                            {dateRange ? <span className="profile-list-item__meta">{dateRange}</span> : null}

                            {technologies.length ? (
                                <div className="profile-project-tech-list">
                                    {technologies.map((technology) => (
                                        <span className="profile-project-tech" key={technology}>
                                            {technology}
                                        </span>
                                    ))}
                                </div>
                            ) : null}

                            {entry.description ? <p>{entry.description}</p> : null}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function renderLanguagesSection(entries) {
    return (
        <div className="profile-language-list">
            {entries.map((entry) => {
                const level = entry.level || entry.proficiency || 'Intermediate';

                return (
                    <div className="profile-language-item" key={entry.id || entry.language}>
                        <strong>{entry.language || 'Language'}</strong>
                        <span className={`profile-language-badge ${getLanguageLevelClass(level)}`}>
                            {level}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

function renderSectionContent(section, applications, resumeActions) {
    const entries = section.entries || [];

    if (section.key === 'about') {
        return <p className="profile-section-card__paragraph">{entries[0]?.summary}</p>;
    }

    if (section.key === 'skills') {
        const skillGroups = groupSkillsByCategory(entries);

        return (
            <div className="profile-skill-groups">
                {skillGroups.map((group) => (
                    <div className="profile-skill-group" key={group.category}>
                        <small className="profile-skill-group__label">{group.category}</small>
                        <div className="profile-skill-list">
                            {group.skills.map((skill) => (
                                <span className="profile-skill-chip" key={skill.id || skill.name}>
                                    {skill.name}
                                    {skill.level ? <small>{skill.level}</small> : null}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (section.key === 'projects') {
        return renderProjectsSection(entries);
    }

    if (section.key === 'languages') {
        return renderLanguagesSection(entries);
    }

    if (section.key === 'applications') {
        return renderApplications(applications);
    }

    if (section.key === 'resume') {
        return renderResumeSection(
            entries,
            resumeActions.onViewResume,
            resumeActions.onDownloadResume,
            resumeActions.fallbackResume
        );
    }

    return (
        <div className="profile-list">
            {entries.map((entry) => {
                const title = getEntryTitle(section.key, entry);
                const subtitle = getEntrySubtitle(section.key, entry);
                const meta = getEntryMeta(section.key, entry);
                const description = getEntryDescription(section.key, entry);

                return (
                    <div className="profile-list-item profile-list-item--experience" key={entry.id || title}>
                        <span className="profile-list-item__icon">
                            {title?.charAt(0)?.toUpperCase() || 'S'}
                        </span>

                        <div className="profile-list-item__body">
                            <strong>{title}</strong>
                            {subtitle ? <span>{subtitle}</span> : null}
                            {description ? <p>{description}</p> : null}
                        </div>

                        {meta ? <span className="profile-list-item__meta">{meta}</span> : null}
                    </div>
                );
            })}
        </div>
    );
}

const CV_PROFILE_SECTION_KEYS = new Set([
    'about',
    'skills',
    'experience',
    'projects',
    'certificates',
    'education',
    'languages',
]);

function getCvText(value) {
    if (typeof value === 'number') {
        return String(value).trim();
    }

    return typeof value === 'string' ? value.trim() : '';
}

function getCvArray(value) {
    return Array.isArray(value) ? value : [];
}

function toProfileMonth(value) {
    const text = getCvText(value);
    return /^\d{4}-\d{2}/.test(text) ? text.slice(0, 7) : '';
}

function createCvProfileSection(key, entries, timestamp) {
    return {
        key,
        entries,
        updated_at: timestamp,
    };
}

function buildCvProfileSections(existingSections, cvData) {
    const timestamp = new Date().toISOString();
    const nextSections = existingSections.filter((section) => !CV_PROFILE_SECTION_KEYS.has(section.key));
    const about = getCvText(cvData?.about_me);

    if (about) {
        nextSections.push(createCvProfileSection('about', [
            {
                id: createSectionId(),
                summary: about,
            },
        ], timestamp));
    }

    const skillCategories = getCvArray(cvData?.skill_categories);
    const skills = (skillCategories.length
        ? skillCategories.flatMap((category) =>
            getCvArray(category?.skills)
                .map((skill) => ({
                    id: createSectionId(),
                    name: getCvText(typeof skill === 'string' ? skill : skill?.name),
                    category: getCvText(category?.category) || 'Skills',
                    level: '',
                }))
        )
        : getCvArray(cvData?.skills)
            .map((skill) => ({
                id: createSectionId(),
                name: getCvText(typeof skill === 'string' ? skill : skill?.name),
                category: 'Skills',
                level: '',
            })))
        .filter((skill) => skill.name);

    if (skills.length) {
        nextSections.push(createCvProfileSection('skills', skills, timestamp));
    }

    const experiences = getCvArray(cvData?.experiences)
        .map((experience) => ({
            id: createSectionId(),
            job_title: getCvText(experience?.job_title),
            company_name: getCvText(experience?.company_name),
            start_date: toProfileMonth(experience?.start_date),
            end_date: toProfileMonth(experience?.end_date),
            is_current: Boolean(experience?.is_current),
            description: getCvText(experience?.description),
        }))
        .filter((experience) => experience.job_title && experience.company_name);

    if (experiences.length) {
        nextSections.push(createCvProfileSection('experience', experiences, timestamp));
    }

    const projects = getCvArray(cvData?.projects)
        .map((project) => ({
            id: createSectionId(),
            title: getCvText(project?.title),
            description: getCvText(project?.description),
            technologies: normalizeTagList(project?.technologies),
            start_date: toProfileMonth(project?.start_date),
            end_date: toProfileMonth(project?.end_date),
            is_current: Boolean(project?.is_current),
            project_url: getCvText(project?.project_url || project?.url),
        }))
        .filter((project) => project.title);

    if (projects.length) {
        nextSections.push(createCvProfileSection('projects', projects, timestamp));
    }

    const certificates = getCvArray(cvData?.certificates)
        .map((certificate) => ({
            id: createSectionId(),
            title: getCvText(certificate?.title),
            issuer: getCvText(certificate?.issuer),
            issued_at: toProfileMonth(certificate?.issued_at),
            credential_url: getCvText(certificate?.credential_url),
        }))
        .filter((certificate) => certificate.title && certificate.issuer);

    if (certificates.length) {
        nextSections.push(createCvProfileSection('certificates', certificates, timestamp));
    }

    const education = getCvArray(cvData?.education)
        .map((educationEntry) => ({
            id: createSectionId(),
            school: getCvText(educationEntry?.institution || educationEntry?.school),
            degree: getCvText(educationEntry?.degree),
            field: getCvText(educationEntry?.field),
            start_date: toProfileMonth(educationEntry?.start_date),
            end_date: toProfileMonth(educationEntry?.end_date),
            is_current: Boolean(educationEntry?.is_current),
            description: getCvText(educationEntry?.description),
        }))
        .filter((educationEntry) => educationEntry.school);

    if (education.length) {
        nextSections.push(createCvProfileSection('education', education, timestamp));
    }

    const languages = getCvArray(cvData?.languages)
        .map((language) => ({
            id: createSectionId(),
            language: getCvText(language?.language),
            level: getCvText(language?.level || language?.proficiency) || 'Intermediate',
        }))
        .filter((language) => language.language);

    if (languages.length) {
        nextSections.push(createCvProfileSection('languages', languages, timestamp));
    }

    return nextSections;
}

export default function Profile() {
    const { user, setUser } = useAuth();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isCvParserOpen, setIsCvParserOpen] = useState(false);
    const [isAddSectionsOpen, setIsAddSectionsOpen] = useState(false);
    const [profileDraft, setProfileDraft] = useState(() => getProfileDraft(user));
    const [sectionDraft, setSectionDraft] = useState(null);
    const [sectionToRemove, setSectionToRemove] = useState(null);
    const [entryToRemoveIndex, setEntryToRemoveIndex] = useState(null);
    const [expandedCategory, setExpandedCategory] = useState('core');
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isSavingSections, setIsSavingSections] = useState(false);
    const [isSavingMedia, setIsSavingMedia] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [sectionError, setSectionError] = useState('');
    const [mediaError, setMediaError] = useState('');
    const [mediaDialog, setMediaDialog] = useState(null);
    const [mediaFile, setMediaFile] = useState(null);
    const [mediaPreviewUrl, setMediaPreviewUrl] = useState('');

    const displayName = getDisplayName(user);
    const headline = getHeadline(user);
    const location = getLocation(user);
    const avatarUrl = getAvatarUrl(user);
    const coverUrl = getCoverUrl(user);
    const socialLinks = getSocialLinks(user);
    const activeMediaUrl = mediaDialog === 'cover' ? coverUrl : avatarUrl;
    const activeMediaLabel = PROFILE_MEDIA_LABELS[mediaDialog] || 'Profile image';
    const stateOptions = Object.keys(tunisia);
    const cityOptions = profileDraft.state ? tunisia[profileDraft.state] || [] : [];
    const profileSections = normalizeProfileSections(user?.profile_sections);
    const applications = [...(Array.isArray(user?.applications) ? user.applications : [])]
        .sort((left, right) => new Date(right.applied_at || 0) - new Date(left.applied_at || 0))
        .slice(0, 4);
    const savedSectionKeys = new Set(profileSections.map((section) => section.key));
    const sectionToRemoveLabel = SECTION_DEFINITIONS[sectionToRemove]?.label || 'this section';
    const entryToRemoveLabel = SECTION_DEFINITIONS[sectionDraft?.key]?.label || 'section';

    useEffect(() => () => {
        if (mediaPreviewUrl) {
            URL.revokeObjectURL(mediaPreviewUrl);
        }
    }, [mediaPreviewUrl]);

    const refreshProfile = async () => {
        const profileResponse = await api.get('/api/profile');
        setUser(profileResponse.data);
    };

    const upsertProfileSection = (updatedSection) => {
        if (profileSections.some((section) => section.key === updatedSection.key)) {
            return profileSections.map((section) =>
                section.key === updatedSection.key ? updatedSection : section
            );
        }

        return [...profileSections, updatedSection];
    };

    const handleDraftChange = (field, value) => {
        setProfileDraft((currentDraft) => {
            if (field === 'state') {
                return {
                    ...currentDraft,
                    state: value,
                    city: '',
                };
            }

            return {
                ...currentDraft,
                [field]: value,
            };
        });
    };

    const handleOpenEdit = () => {
        setProfileDraft(getProfileDraft(user));
        setProfileError('');
        setIsEditOpen(true);
    };

    const handleCloseEdit = () => {
        setProfileError('');
        setIsEditOpen(false);
    };

    const handleOpenMediaDialog = (type) => {
        setMediaDialog(type);
        setMediaFile(null);
        setMediaPreviewUrl('');
        setMediaError('');
    };

    const handleCloseMediaDialog = () => {
        if (isSavingMedia) {
            return;
        }

        setMediaDialog(null);
        setMediaFile(null);
        setMediaPreviewUrl('');
        setMediaError('');
    };

    const handleMediaFileChange = (event) => {
        const file = event.target.files?.[0];

        if (!file || !mediaDialog) {
            return;
        }

        if (!file.type.startsWith('image/')) {
            setMediaError('Choose an image file.');
            return;
        }

        if (file.size > PROFILE_MEDIA_LIMITS[mediaDialog]) {
            setMediaError(mediaDialog === 'cover'
                ? 'Cover images must be 8 MB or smaller.'
                : 'Profile photos must be 5 MB or smaller.');
            return;
        }

        setMediaFile(file);
        setMediaPreviewUrl(URL.createObjectURL(file));
        setMediaError('');
    };

    const handleSaveMedia = async () => {
        if (!mediaDialog || !mediaFile) {
            setMediaError('Choose an image before saving.');
            return;
        }

        const formData = new FormData();
        formData.append('image', mediaFile);
        setIsSavingMedia(true);
        setMediaError('');

        try {
            await api.post(`/api/profile/media/${mediaDialog}`, formData);
            await refreshProfile();
            setMediaDialog(null);
            setMediaFile(null);
            setMediaPreviewUrl('');
        } catch (error) {
            setMediaError(error.response?.data?.message || 'Unable to save this image right now.');
        } finally {
            setIsSavingMedia(false);
        }
    };

    const handleRemoveMedia = async () => {
        if (!mediaDialog) {
            return;
        }

        setIsSavingMedia(true);
        setMediaError('');

        try {
            await api.delete(`/api/profile/media/${mediaDialog}`);
            await refreshProfile();
            setMediaDialog(null);
            setMediaFile(null);
            setMediaPreviewUrl('');
        } catch (error) {
            setMediaError(error.response?.data?.message || 'Unable to remove this image right now.');
        } finally {
            setIsSavingMedia(false);
        }
    };

    const handleOpenSectionEditor = (sectionKey) => {
        const existingSection = profileSections.find((section) => section.key === sectionKey);
        const legacyEntries = getLegacyEntries(sectionKey, user);
        const initialEntries = existingSection?.entries?.length
            ? existingSection.entries
            : legacyEntries.length
                ? legacyEntries
                : sectionKey === 'applications'
                    ? []
                    : [createEmptyEntry(sectionKey)];

        setSectionDraft({
            key: sectionKey,
            entries: SINGLE_ENTRY_SECTIONS.has(sectionKey) ? [initialEntries[0] || createEmptyEntry(sectionKey)] : initialEntries,
        });
        setEntryToRemoveIndex(null);
        setSectionError('');
        setIsAddSectionsOpen(false);
    };

    const handleCloseSectionEditor = () => {
        setSectionDraft(null);
        setEntryToRemoveIndex(null);
        setSectionError('');
    };

    const handleSectionFieldChange = (entryIndex, fieldName, value) => {
        setSectionDraft((currentDraft) => ({
            ...currentDraft,
            entries: currentDraft.entries.map((entry, index) =>
                index === entryIndex
                    ? {
                        ...entry,
                        [fieldName]: value,
                    }
                    : entry
            ),
        }));
    };

    const handleSectionFileChange = (entryIndex, file) => {
        if (!file) {
            return;
        }

        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            setSectionError('Only PDF CV files can be uploaded.');
            return;
        }

        if (file.size > RESUME_MAX_BYTES) {
            setSectionError('CV files must be 10 MB or smaller.');
            return;
        }

        setSectionDraft((currentDraft) => ({
            ...currentDraft,
            entries: currentDraft.entries.map((entry, index) =>
                index === entryIndex
                    ? {
                        ...entry,
                        file_name: file.name,
                        file_url: '',
                        [RESUME_FILE_FIELD]: file,
                    }
                    : entry
            ),
        }));
        setSectionError('');
    };

    const handleAddDraftEntry = () => {
        setSectionDraft((currentDraft) => ({
            ...currentDraft,
            entries: [...currentDraft.entries, createEmptyEntry(currentDraft.key)],
        }));
    };

    const handleRequestRemoveDraftEntry = (entryIndex) => {
        setEntryToRemoveIndex(entryIndex);
        setSectionError('');
    };

    const handleCancelRemoveDraftEntry = () => {
        setEntryToRemoveIndex(null);
    };

    const handleConfirmRemoveDraftEntry = () => {
        if (entryToRemoveIndex === null) {
            return;
        }

        setSectionDraft((currentDraft) => {
            if (!currentDraft || !currentDraft.entries[entryToRemoveIndex]) {
                return currentDraft;
            }

            const nextEntries = currentDraft.entries.filter((_, index) => index !== entryToRemoveIndex);

            return {
                ...currentDraft,
                entries: nextEntries.length ? nextEntries : [createEmptyEntry(currentDraft.key)],
            };
        });

        setEntryToRemoveIndex(null);
    };

    const persistProfileSections = async (sections) => {
        setIsSavingSections(true);

        try {
            await api.patch('/api/profile/sections', { sections });
            await refreshProfile();
            setSectionDraft(null);
            setSectionError('');
            return true;
        } catch (error) {
            setSectionError(error.response?.data?.message || 'Unable to save this section right now.');
            return false;
        } finally {
            setIsSavingSections(false);
        }
    };

    const uploadResumeEntries = async (entries) => Promise.all(entries.map(async (entry) => {
        const file = entry[RESUME_FILE_FIELD];

        if (!file) {
            return entry;
        }

        const formData = new FormData();
        formData.append('resume', file);

        const response = await api.post('/api/profile/resume', formData);
        const resume = response.data?.resume || {};

        return {
            ...entry,
            file_name: resume.original_filename || file.name,
            file_url: resume.file_url || '',
            [RESUME_FILE_FIELD]: undefined,
        };
    }));

    const handleSaveSection = async () => {
        if (!sectionDraft) {
            return;
        }

        if (sectionDraft.key === 'applications') {
            if (!applications.length) {
                setSectionError('Apply to at least one opportunity before adding My Applications.');
                return;
            }

            const nextSections = upsertProfileSection({
                key: sectionDraft.key,
                entries: [],
                updated_at: new Date().toISOString(),
            });
            await persistProfileSections(nextSections);
            return;
        }

        let entriesForSave = sectionDraft.entries;

        if (sectionDraft.key === 'resume' && entriesForSave.some((entry) => entry[RESUME_FILE_FIELD])) {
            setIsSavingSections(true);
            setSectionError('');

            try {
                entriesForSave = await uploadResumeEntries(entriesForSave);
            } catch (error) {
                setSectionError(error.response?.data?.message || 'Unable to upload this CV right now.');
                setIsSavingSections(false);
                return;
            }
        }

        const cleanedEntries = entriesForSave.map((entry) => cleanEntry(sectionDraft.key, entry));
        const touchedEntries = cleanedEntries.filter((entry) => hasEntryContent(sectionDraft.key, entry));

        if (!touchedEntries.length) {
            const nextSections = profileSections.filter((section) => section.key !== sectionDraft.key);
            await persistProfileSections(nextSections);
            return;
        }

        const hasIncompleteEntry = touchedEntries.some((entry) => !isEntryComplete(sectionDraft.key, entry));

        if (hasIncompleteEntry) {
            setSectionError('Complete the required fields or clear that entry before saving.');
            return;
        }

        const nextSections = upsertProfileSection({
            key: sectionDraft.key,
            entries: touchedEntries,
            updated_at: new Date().toISOString(),
        });

        await persistProfileSections(nextSections);
    };

    const handleRequestRemoveSection = (sectionKey) => {
        if (isSavingSections) {
            return;
        }

        setSectionError('');
        setSectionToRemove(sectionKey);
    };

    const handleCancelRemoveSection = () => {
        if (isSavingSections) {
            return;
        }

        setSectionToRemove(null);
        setSectionError('');
    };

    const handleConfirmRemoveSection = async () => {
        if (!sectionToRemove) {
            return;
        }

        const nextSections = profileSections.filter((section) => section.key !== sectionToRemove);
        const didRemove = await persistProfileSections(nextSections);

        if (didRemove) {
            setSectionToRemove(null);
        }
    };

    const getResumeResource = (entry) => {
        const fileName = getResumeFileName(entry);
        const fileUrl = getResumeFileUrl(entry);

        return {
            fileName,
            fileUrl,
            isStoredFile: isStoredResumeUrl(entry?.file_url),
        };
    };

    const fetchStoredResumeBlob = async () => {
        const response = await api.get('/api/profile/resume/download', {
            responseType: 'blob',
        });

        return response.data instanceof Blob
            ? response.data
            : new Blob([response.data], { type: 'application/pdf' });
    };

    const handleOpenResume = (entry) => {
        const resource = getResumeResource(entry);

        if (!resource.fileUrl) {
            return;
        }

        const openedWindow = window.open(resource.fileUrl, '_blank', 'noopener,noreferrer');

        if (openedWindow) {
            openedWindow.opener = null;
        }
    };

    const handleDownloadResume = async (entry) => {
        const resource = getResumeResource(entry);

        if (!resource.fileUrl) {
            return;
        }

        if (resource.isStoredFile) {
            try {
                const blob = await fetchStoredResumeBlob();
                triggerBlobDownload(blob, resource.fileName);
                return;
            } catch {
                // Fall back to the public URL below if the authenticated blob download fails.
            }
        }

        triggerUrlDownload(resource.fileUrl, resource.fileName);
    };

    const handleSaveProfile = async () => {
        setProfileError('');

        const firstName = profileDraft.first_name.trim();
        const selectedState = profileDraft.state.trim();
        const selectedCity = profileDraft.city.trim();
        const normalizeOptionalField = (value) => value.trim() || null;

        if (!firstName) {
            setProfileError('First name is required.');
            return;
        }

        setIsSavingProfile(true);

        try {
            await api.patch('/api/profile', {
                first_name: firstName,
                last_name: normalizeOptionalField(profileDraft.last_name),
                title: normalizeOptionalField(profileDraft.title),
                state: selectedState || null,
                city: selectedState && selectedCity ? selectedCity : null,
                linkedin_url: normalizeOptionalField(profileDraft.linkedin_url),
                github_url: normalizeOptionalField(profileDraft.github_url),
                portfolio_url: normalizeOptionalField(profileDraft.portfolio_url),
            });

            await refreshProfile();
            setIsEditOpen(false);
        } catch (error) {
            setProfileError(error.response?.data?.message || 'Unable to save profile right now. Please try again.');
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handleSaveCvProfile = async (cvData) => {
        const firstName = getCvText(cvData?.first_name) ||
            getCvText(user?.youth_profile?.first_name) ||
            getCvText(user?.email?.split('@')[0]) ||
            'Member';
        const selectedRegion = getCvText(cvData?.region);
        const selectedCity = getCvText(cvData?.city);
        const normalizedCvData = {
            ...(cvData || {}),
            first_name: firstName,
            region: selectedRegion || null,
            city: selectedRegion && selectedCity ? selectedCity : null,
        };

        await api.patch('/api/profile/cv', {
            cv_data: normalizedCvData,
            sections: buildCvProfileSections(profileSections, normalizedCvData),
        });

        await refreshProfile();
        setIsCvParserOpen(false);
    };

    return (
        <>
            <section className="profile-page">
                <article className="profile-overview-card">
                    <div className={`profile-overview-card__cover${coverUrl ? ' has-image' : ''}`}>
                        {coverUrl ? (
                            <img
                                src={coverUrl}
                                alt=""
                                className="profile-overview-card__cover-image"
                            />
                        ) : null}
                        <button
                            type="button"
                            className="profile-cover-action"
                            onClick={() => handleOpenMediaDialog('cover')}
                        >
                            <ImagePlus size={17} />
                            <span>{coverUrl ? 'Change cover' : 'Add cover'}</span>
                        </button>
                    </div>

                    <div className="profile-overview-card__body">
                        <div className="profile-overview-card__header">
                            <div className="profile-overview-card__identity">
                                <button
                                    type="button"
                                    className="profile-overview-card__avatar-button"
                                    aria-label={avatarUrl ? 'Change profile photo' : 'Add profile photo'}
                                    onClick={() => handleOpenMediaDialog('avatar')}
                                >
                                    <span
                                        className="profile-overview-card__avatar"
                                        style={avatarUrl ? { backgroundImage: `url(${avatarUrl})` } : undefined}
                                    >
                                        {!avatarUrl ? getInitials(displayName) : null}
                                    </span>
                                    <span className="profile-overview-card__avatar-camera">
                                        <Camera size={18} />
                                    </span>
                                </button>

                                <div className="profile-overview-card__identity-copy">
                                    <h1 className="profile-overview-card__name">{displayName}</h1>
                                    <p className="profile-overview-card__title">{headline}</p>

                                    <div className="profile-overview-card__location">
                                        <MapPin size={14} />
                                        <span>{location || 'Add your city and state'}</span>
                                    </div>

                                    {socialLinks.length ? (
                                        <div className="profile-overview-card__socials">
                                            {socialLinks.map(({ key, label, url, Icon }) => (
                                                <a
                                                    className="profile-overview-card__social-link"
                                                    href={url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    key={key}
                                                >
                                                    <Icon size={15} />
                                                    <span>{label}</span>
                                                </a>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                            </div>

                            <div className="profile-overview-card__actions">
                                <button
                                    type="button"
                                    className="profile-icon-button"
                                    aria-label="Profile settings"
                                    onClick={handleOpenEdit}
                                >
                                    <Settings size={18} />
                                </button>

                            </div>
                        </div>
                    </div>
                </article>

                <div className="profile-section-toolbar">
                    <div>
                        <h2>Profile sections</h2>
                        <p>Only saved sections with information appear here.</p>
                    </div>

                    <div className="profile-section-toolbar__actions">
                        <button
                            type="button"
                            className="profile-primary-action profile-primary-action--light"
                            onClick={() => setIsCvParserOpen(true)}
                        >
                            <FileText size={17} />
                            <span>Fill profile from CV</span>
                        </button>

                        <button
                            type="button"
                            className="profile-primary-action"
                            onClick={() => setIsAddSectionsOpen(true)}
                        >
                            <Plus size={17} />
                            <span>Add profile section</span>
                        </button>
                    </div>
                </div>

                {profileSections.length ? (
                    <div className="profile-dynamic-grid">
                        {profileSections.map((section) => {
                            const definition = SECTION_DEFINITIONS[section.key];
                            const Icon = definition?.icon || FileText;

                            return (
                                <article className="profile-section-card" key={section.key}>
                                    <div className="profile-card__header">
                                        <div className="profile-card__title-wrap">
                                            <Icon size={18} />
                                            <h2 className="profile-card__title">{definition?.label || 'Section'}</h2>
                                        </div>

                                        <div className="profile-section-card__actions">
                                            <button
                                                type="button"
                                                className="profile-card__ghost-action"
                                                aria-label={`Edit ${definition?.label || 'section'}`}
                                                onClick={() => handleOpenSectionEditor(section.key)}
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                className="profile-card__ghost-action profile-card__ghost-action--danger"
                                                aria-label={`Remove ${definition?.label || 'section'}`}
                                                onClick={() => handleRequestRemoveSection(section.key)}
                                                disabled={isSavingSections}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {renderSectionContent(section, applications, {
                                        onViewResume: handleOpenResume,
                                        onDownloadResume: handleDownloadResume,
                                        fallbackResume: user?.resume ? {
                                            file_name: user.resume.original_filename,
                                            file_url: user.resume.file_url,
                                        } : null,
                                    })}
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="profile-empty-state profile-empty-state--wide">
                        <p className="profile-empty-state__title">Build your profile one section at a time</p>
                        <p className="profile-empty-copy">
                            Choose a section, add the details, and it will appear here after you save it.
                        </p>
                    </div>
                )}
            </section>

            {isCvParserOpen ? (
                <CvParserModal
                    onClose={() => setIsCvParserOpen(false)}
                    onSave={handleSaveCvProfile}
                />
            ) : null}

            {sectionToRemove ? (
                <div className="profile-modal-backdrop" onClick={handleCancelRemoveSection}>
                    <div
                        className="profile-confirm-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="remove-section-title"
                        aria-describedby="remove-section-copy"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-confirm-modal__header">
                            <div className="profile-confirm-modal__icon" aria-hidden="true">
                                <AlertTriangle size={22} />
                            </div>
                            <h2 id="remove-section-title" className="profile-confirm-modal__title">
                                Remove {sectionToRemoveLabel}?
                            </h2>
                            <p id="remove-section-copy" className="profile-confirm-modal__copy">
                                This will delete the saved information in this section. You can add it again later.
                            </p>
                        </div>

                        {sectionError ? (
                            <div className="profile-modal__error profile-confirm-modal__error">
                                {sectionError}
                            </div>
                        ) : null}

                        <div className="profile-confirm-modal__actions">
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--secondary"
                                onClick={handleCancelRemoveSection}
                                disabled={isSavingSections}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--danger"
                                onClick={handleConfirmRemoveSection}
                                disabled={isSavingSections}
                            >
                                {isSavingSections ? 'Removing...' : 'Remove section'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {mediaDialog ? (
                <div className="profile-modal-backdrop" onClick={handleCloseMediaDialog}>
                    <div
                        className="profile-modal profile-media-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="profile-media-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-modal__header">
                            <div>
                                <h2 id="profile-media-title" className="profile-modal__title">
                                    {activeMediaLabel}
                                </h2>
                            </div>

                            <button
                                type="button"
                                className="profile-modal__close"
                                aria-label={`Close ${activeMediaLabel.toLowerCase()} editor`}
                                onClick={handleCloseMediaDialog}
                                disabled={isSavingMedia}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="profile-modal__body profile-media-modal__body">
                            {mediaError ? <div className="profile-modal__error">{mediaError}</div> : null}

                            <div className={`profile-media-preview profile-media-preview--${mediaDialog}`}>
                                {mediaPreviewUrl || activeMediaUrl ? (
                                    <img
                                        src={mediaPreviewUrl || activeMediaUrl}
                                        alt={activeMediaLabel}
                                        className="profile-media-preview__image"
                                    />
                                ) : (
                                    <div className="profile-media-preview__placeholder">
                                        {mediaDialog === 'cover' ? (
                                            <ImagePlus size={30} />
                                        ) : (
                                            <span>{getInitials(displayName)}</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="profile-media-modal__actions">
                                <input
                                    id="profile-media-input"
                                    className="profile-media-modal__input"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    onChange={handleMediaFileChange}
                                    disabled={isSavingMedia}
                                />
                                <label className="profile-primary-action profile-media-modal__choose" htmlFor="profile-media-input">
                                    <Upload size={17} />
                                    <span>{activeMediaUrl ? 'Change image' : 'Upload image'}</span>
                                </label>

                                {activeMediaUrl ? (
                                    <button
                                        type="button"
                                        className="profile-media-modal__delete"
                                        onClick={handleRemoveMedia}
                                        disabled={isSavingMedia}
                                    >
                                        <Trash2 size={17} />
                                        <span>Remove</span>
                                    </button>
                                ) : null}
                            </div>

                            <p className="profile-media-modal__hint">
                                {mediaDialog === 'cover' ? 'JPG, PNG, WEBP, or GIF up to 8 MB.' : 'JPG, PNG, WEBP, or GIF up to 5 MB.'}
                            </p>
                        </div>

                        <div className="profile-modal__footer">
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--secondary"
                                onClick={handleCloseMediaDialog}
                                disabled={isSavingMedia}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--primary"
                                onClick={handleSaveMedia}
                                disabled={isSavingMedia || !mediaFile}
                            >
                                {isSavingMedia ? 'Saving...' : 'Save image'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {isAddSectionsOpen ? (
                <div className="profile-modal-backdrop" onClick={() => setIsAddSectionsOpen(false)}>
                    <div
                        className="profile-modal profile-add-section-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-section-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-modal__header">
                            <h2 id="add-section-title" className="profile-modal__title">
                                Add to profile
                            </h2>

                            <button
                                type="button"
                                className="profile-modal__close"
                                aria-label="Close add profile section"
                                onClick={() => setIsAddSectionsOpen(false)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="profile-add-section-modal__body">
                            <div className="profile-resume-prompt">
                                <div>
                                    <h3>Set up your profile in minutes with a resume</h3>
                                    <p>Use a recent CV to start your JobMatch profile faster.</p>
                                </div>
                                <button
                                    type="button"
                                    className="profile-primary-action"
                                    onClick={() => handleOpenSectionEditor('resume')}
                                >
                                    <Upload size={17} />
                                    <span>Get started</span>
                                </button>
                            </div>

                            <h3 className="profile-add-section-modal__heading">Manual setup</h3>

                            <div className="profile-section-accordion">
                                {SECTION_CATEGORIES.map((category) => {
                                    const isExpanded = expandedCategory === category.id;

                                    return (
                                        <div className="profile-section-accordion__group" key={category.id}>
                                            <button
                                                type="button"
                                                className="profile-section-accordion__trigger"
                                                onClick={() =>
                                                    setExpandedCategory(isExpanded ? '' : category.id)
                                                }
                                            >
                                                <span>{category.title}</span>
                                                {isExpanded ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
                                            </button>

                                            {isExpanded ? (
                                                <div className="profile-section-accordion__panel">
                                                    <p>{category.description}</p>

                                                    <div className="profile-section-picker">
                                                        {category.sections.map((section) => {
                                                            const isSaved = savedSectionKeys.has(section.key);

                                                            return (
                                                                <button
                                                                    type="button"
                                                                    className="profile-section-picker__item"
                                                                    key={section.key}
                                                                    onClick={() => handleOpenSectionEditor(section.key)}
                                                                >
                                                                    <span>{section.actionLabel}</span>
                                                                    {isSaved ? <small>Edit</small> : <Plus size={16} />}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ) : null}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}

            {sectionDraft ? (
                <div className="profile-modal-backdrop" onClick={handleCloseSectionEditor}>
                    <div
                        className="profile-modal profile-section-editor"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="section-editor-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-modal__header">
                            <div>
                                <h2 id="section-editor-title" className="profile-modal__title">
                                    {savedSectionKeys.has(sectionDraft.key)
                                        ? `Edit ${SECTION_DEFINITIONS[sectionDraft.key]?.label}`
                                        : SECTION_DEFINITIONS[sectionDraft.key]?.actionLabel}
                                </h2>
                                <p className="profile-modal__subtitle">
                                    Empty entries are ignored, so only useful information is saved.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="profile-modal__close"
                                aria-label="Close section editor"
                                onClick={handleCloseSectionEditor}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="profile-modal__body">
                            {sectionError ? <div className="profile-modal__error">{sectionError}</div> : null}

                            {sectionDraft.key === 'applications' ? (
                                <div className="profile-section-editor__system-preview">
                                    {renderApplications(applications)}
                                </div>
                            ) : (
                                sectionDraft.entries.map((entry, entryIndex) => (
                                    <div className="profile-section-editor__entry" key={entry.id || entryIndex}>
                                        {!SINGLE_ENTRY_SECTIONS.has(sectionDraft.key) ? (
                                            <div className="profile-section-editor__entry-header">
                                                <span>Entry {entryIndex + 1}</span>
                                                <button
                                                    type="button"
                                                    className="profile-card__ghost-action profile-card__ghost-action--danger"
                                                    aria-label="Remove entry"
                                                    onClick={() => handleRequestRemoveDraftEntry(entryIndex)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ) : null}

                                        <div className="profile-modal__grid profile-modal__grid--two">
                                            {(SECTION_FIELDS[sectionDraft.key] || []).map((field) => {
                                                if (field.type === 'textarea') {
                                                    return (
                                                        <label className="profile-field profile-field--wide" key={field.name}>
                                                            <span className="profile-field__label">
                                                                {field.label}
                                                                {field.required ? ' *' : ''}
                                                            </span>
                                                            <textarea
                                                                className="profile-field__textarea"
                                                                value={entry[field.name] || ''}
                                                                onChange={(event) =>
                                                                    handleSectionFieldChange(
                                                                        entryIndex,
                                                                        field.name,
                                                                        event.target.value
                                                                    )
                                                                }
                                                                placeholder={field.placeholder}
                                                                rows={4}
                                                            />
                                                        </label>
                                                    );
                                                }

                                                if (field.type === 'checkbox') {
                                                    return (
                                                        <label className="profile-field profile-field--checkbox" key={field.name}>
                                                            <input
                                                                type="checkbox"
                                                                checked={Boolean(entry[field.name])}
                                                                onChange={(event) =>
                                                                    handleSectionFieldChange(
                                                                        entryIndex,
                                                                        field.name,
                                                                        event.target.checked
                                                                    )
                                                                }
                                                            />
                                                            <span>{field.label}</span>
                                                        </label>
                                                    );
                                                }

                                                if (field.type === 'select') {
                                                    return (
                                                        <label className="profile-field" key={field.name}>
                                                            <span className="profile-field__label">
                                                                {field.label}
                                                                {field.required ? ' *' : ''}
                                                            </span>
                                                            <select
                                                                className="profile-field__input"
                                                                value={entry[field.name] || ''}
                                                                onChange={(event) =>
                                                                    handleSectionFieldChange(
                                                                        entryIndex,
                                                                        field.name,
                                                                        event.target.value
                                                                    )
                                                                }
                                                            >
                                                                {(field.options || []).map((option) => (
                                                                    <option key={option} value={option}>
                                                                        {option}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </label>
                                                    );
                                                }

                                                if (field.type === 'tags') {
                                                    return (
                                                        <label className="profile-field profile-field--wide" key={field.name}>
                                                            <span className="profile-field__label">{field.label}</span>
                                                            <input
                                                                type="text"
                                                                className="profile-field__input"
                                                                value={Array.isArray(entry[field.name])
                                                                    ? entry[field.name].join(', ')
                                                                    : entry[field.name] || ''}
                                                                onChange={(event) =>
                                                                    handleSectionFieldChange(
                                                                        entryIndex,
                                                                        field.name,
                                                                        event.target.value
                                                                    )
                                                                }
                                                                placeholder={field.placeholder}
                                                            />
                                                        </label>
                                                    );
                                                }

                                                if (field.type === 'file') {
                                                    return (
                                                        <label className="profile-field" key={field.name}>
                                                            <span className="profile-field__label">
                                                                {field.label}
                                                                {field.required ? ' *' : ''}
                                                            </span>
                                                            <input
                                                                type="file"
                                                                className="profile-field__input"
                                                                accept="application/pdf,.pdf"
                                                                onChange={(event) => {
                                                                    const file = event.target.files?.[0];
                                                                    handleSectionFileChange(entryIndex, file);
                                                                }}
                                                            />
                                                            {entry[field.name] ? (
                                                                <small className="profile-field__hint">{entry[field.name]}</small>
                                                            ) : null}
                                                        </label>
                                                    );
                                                }

                                                return (
                                                    <label className="profile-field" key={field.name}>
                                                        <span className="profile-field__label">
                                                            {field.label}
                                                            {field.required ? ' *' : ''}
                                                        </span>
                                                        <input
                                                            type={field.type || 'text'}
                                                            className="profile-field__input"
                                                            value={entry[field.name] || ''}
                                                            onChange={(event) =>
                                                                handleSectionFieldChange(
                                                                    entryIndex,
                                                                    field.name,
                                                                    event.target.value
                                                                )
                                                            }
                                                            placeholder={field.placeholder}
                                                        />
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))
                            )}

                            {!SINGLE_ENTRY_SECTIONS.has(sectionDraft.key) && sectionDraft.key !== 'applications' ? (
                                <button
                                    type="button"
                                    className="profile-add-entry-button"
                                    onClick={handleAddDraftEntry}
                                >
                                    <Plus size={17} />
                                    <span>Add another {SECTION_DEFINITIONS[sectionDraft.key]?.label.toLowerCase()}</span>
                                </button>
                            ) : null}
                        </div>

                        <div className="profile-modal__footer">
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--secondary"
                                onClick={handleCloseSectionEditor}
                                disabled={isSavingSections}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--primary"
                                onClick={handleSaveSection}
                                disabled={isSavingSections}
                            >
                                {isSavingSections ? 'Saving...' : 'Save section'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {sectionDraft && entryToRemoveIndex !== null ? (
                <div className="profile-modal-backdrop" onClick={handleCancelRemoveDraftEntry}>
                    <div
                        className="profile-confirm-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="remove-entry-title"
                        aria-describedby="remove-entry-copy"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-confirm-modal__header">
                            <div className="profile-confirm-modal__icon" aria-hidden="true">
                                <AlertTriangle size={22} />
                            </div>
                            <h2 id="remove-entry-title" className="profile-confirm-modal__title">
                                Remove this entry?
                            </h2>
                            <p id="remove-entry-copy" className="profile-confirm-modal__copy">
                                This will remove entry {entryToRemoveIndex + 1} from {entryToRemoveLabel}. Save the section to keep the change.
                            </p>
                        </div>

                        <div className="profile-confirm-modal__actions">
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--secondary"
                                onClick={handleCancelRemoveDraftEntry}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--danger"
                                onClick={handleConfirmRemoveDraftEntry}
                            >
                                Remove entry
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {isEditOpen ? (
                <div className="profile-modal-backdrop" onClick={handleCloseEdit}>
                    <div
                        className="profile-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-profile-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-modal__header">
                            <div>
                                <h2 id="edit-profile-title" className="profile-modal__title">
                                    Edit profile
                                </h2>
                                <p className="profile-modal__subtitle">
                                    Update your name, headline, and location.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="profile-modal__close"
                                aria-label="Close edit profile"
                                onClick={handleCloseEdit}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="profile-modal__body">
                            {profileError ? <div className="profile-modal__error">{profileError}</div> : null}

                            <div className="profile-modal__grid profile-modal__grid--two">
                                <label className="profile-field">
                                    <span className="profile-field__label">First name</span>
                                    <input
                                        type="text"
                                        className="profile-field__input"
                                        value={profileDraft.first_name}
                                        onChange={(event) =>
                                            handleDraftChange('first_name', event.target.value)
                                        }
                                        placeholder="First name"
                                        required
                                    />
                                </label>

                                <label className="profile-field">
                                    <span className="profile-field__label">Last name</span>
                                    <input
                                        type="text"
                                        className="profile-field__input"
                                        value={profileDraft.last_name}
                                        onChange={(event) =>
                                            handleDraftChange('last_name', event.target.value)
                                        }
                                        placeholder="Last name"
                                    />
                                </label>
                            </div>

                            <label className="profile-field">
                                <span className="profile-field__label">Speciality / Job title</span>
                                <input
                                    type="text"
                                    className="profile-field__input"
                                    value={profileDraft.title}
                                    onChange={(event) => handleDraftChange('title', event.target.value)}
                                    placeholder="Senior Frontend Developer"
                                />
                            </label>

                            <div className="profile-modal__grid profile-modal__grid--two">
                                <label className="profile-field">
                                    <span className="profile-field__label">State</span>
                                    <div className="profile-field__select-wrap">
                                        <select
                                            className="profile-field__select"
                                            value={profileDraft.state}
                                            onChange={(event) =>
                                                handleDraftChange('state', event.target.value)
                                            }
                                        >
                                            <option value="">Choose a state</option>
                                            {stateOptions.map((state) => (
                                                <option key={state} value={state}>
                                                    {state}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown size={18} className="profile-field__select-icon" />
                                    </div>
                                </label>

                                <label className="profile-field">
                                    <span className="profile-field__label">City</span>
                                    <div className="profile-field__select-wrap">
                                        <select
                                            className="profile-field__select"
                                            value={profileDraft.city}
                                            onChange={(event) => handleDraftChange('city', event.target.value)}
                                            disabled={!profileDraft.state}
                                        >
                                            <option value="">
                                                {profileDraft.state ? 'Choose a city' : 'Choose state first'}
                                            </option>
                                            {cityOptions.map((city) => (
                                                <option key={city} value={city}>
                                                    {city}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown size={18} className="profile-field__select-icon" />
                                    </div>
                                </label>
                            </div>

                            <label className="profile-field">
                                <span className="profile-field__label">LinkedIn URL</span>
                                <input
                                    type="url"
                                    className="profile-field__input"
                                    value={profileDraft.linkedin_url}
                                    onChange={(event) => handleDraftChange('linkedin_url', event.target.value)}
                                    placeholder="https://www.linkedin.com/in/..."
                                />
                            </label>

                            <label className="profile-field">
                                <span className="profile-field__label">GitHub URL</span>
                                <input
                                    type="url"
                                    className="profile-field__input"
                                    value={profileDraft.github_url}
                                    onChange={(event) => handleDraftChange('github_url', event.target.value)}
                                    placeholder="https://github.com/..."
                                />
                            </label>

                            <label className="profile-field">
                                <span className="profile-field__label">Portfolio URL</span>
                                <input
                                    type="url"
                                    className="profile-field__input"
                                    value={profileDraft.portfolio_url}
                                    onChange={(event) => handleDraftChange('portfolio_url', event.target.value)}
                                    placeholder="https://..."
                                />
                            </label>
                        </div>

                        <div className="profile-modal__footer">
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--secondary"
                                onClick={handleCloseEdit}
                                disabled={isSavingProfile}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--primary"
                                onClick={handleSaveProfile}
                                disabled={isSavingProfile}
                            >
                                {isSavingProfile ? 'Saving...' : 'Save changes'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

        </>
    );
}
