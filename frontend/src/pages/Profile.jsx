import { useEffect, useState } from 'react';
import {
    Award,
    BriefcaseBusiness,
    Camera,
    ChevronDown,
    ChevronUp,
    FileText,
    ImagePlus,
    LogOut,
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
            { key: 'projects', label: 'Projects', actionLabel: 'Add projects', icon: BriefcaseBusiness },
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
            { key: 'languages', label: 'Languages', actionLabel: 'Add languages', icon: FileText },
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
        { name: 'role', label: 'Role', placeholder: 'Designer, developer, team lead...' },
        { name: 'url', label: 'Project link', type: 'url', placeholder: 'https://...' },
        { name: 'start_date', label: 'Start date', type: 'month' },
        { name: 'end_date', label: 'End date', type: 'month' },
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
        { name: 'proficiency', label: 'Proficiency', placeholder: 'Native, fluent, professional...' },
    ],
};

const SINGLE_ENTRY_SECTIONS = new Set(['about', 'resume']);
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

function getProfileDraft(user) {
    return {
        first_name: user?.youth_profile?.first_name || '',
        last_name: user?.youth_profile?.last_name || '',
        title: user?.youth_profile?.title || '',
        state: user?.youth_profile?.state || '',
        city: user?.youth_profile?.city || '',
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
            [field.name]: field.type === 'checkbox' ? false : '',
        }),
        { id: createSectionId() }
    );
}

function normalizeProfileSections(sections) {
    if (!Array.isArray(sections)) {
        return [];
    }

    return sections
        .filter((section) => section && SECTION_DEFINITIONS[section.key])
        .map((section) => ({
            key: section.key,
            entries: Array.isArray(section.entries) ? section.entries : [],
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
        projects: [entry.role],
        courses: [entry.provider],
        recommendations: [entry.relationship],
        volunteer: [entry.role],
        publications: [entry.publisher],
        patents: [entry.patent_office],
        honors_awards: [entry.issuer],
        test_scores: [entry.score],
        languages: [entry.proficiency],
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

function renderSectionContent(section, applications) {
    const entries = section.entries || [];

    if (section.key === 'about') {
        return <p className="profile-section-card__paragraph">{entries[0]?.summary}</p>;
    }

    if (section.key === 'skills') {
        return (
            <div className="profile-skill-list">
                {entries.map((skill) => (
                    <span className="profile-skill-chip" key={skill.id || skill.name}>
                        {skill.name}
                        {skill.level ? <small>{skill.level}</small> : null}
                    </span>
                ))}
            </div>
        );
    }

    if (section.key === 'applications') {
        return renderApplications(applications);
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

const CV_PROFILE_SECTION_KEYS = new Set(['about', 'skills', 'experience', 'certificates', 'education']);

function getCvText(value) {
    if (typeof value === 'number') {
        return String(value).trim();
    }

    return typeof value === 'string' ? value.trim() : '';
}

function getCvOptionalText(value) {
    const text = getCvText(value);
    return text || null;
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

    const skills = getCvArray(cvData?.skills)
        .map((skill) => getCvText(typeof skill === 'string' ? skill : skill?.name))
        .filter(Boolean)
        .map((skill) => ({
            id: createSectionId(),
            name: skill,
            level: '',
        }));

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

    const certificates = getCvArray(cvData?.certificates)
        .map((certificate) => ({
            id: createSectionId(),
            title: getCvText(certificate?.title),
            issuer: getCvText(certificate?.issuer),
            issued_at: toProfileMonth(certificate?.issued_at),
            credential_url: '',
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
            description: '',
        }))
        .filter((educationEntry) => educationEntry.school);

    if (education.length) {
        nextSections.push(createCvProfileSection('education', education, timestamp));
    }

    return nextSections;
}

export default function Profile() {
    const { user, logout, setUser } = useAuth();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isCvParserOpen, setIsCvParserOpen] = useState(false);
    const [isAddSectionsOpen, setIsAddSectionsOpen] = useState(false);
    const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
    const [profileDraft, setProfileDraft] = useState(() => getProfileDraft(user));
    const [sectionDraft, setSectionDraft] = useState(null);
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
    const activeMediaUrl = mediaDialog === 'cover' ? coverUrl : avatarUrl;
    const activeMediaLabel = PROFILE_MEDIA_LABELS[mediaDialog] || 'Profile image';
    const stateOptions = Object.keys(tunisia);
    const cityOptions = profileDraft.state ? tunisia[profileDraft.state] || [] : [];
    const profileSections = normalizeProfileSections(user?.profile_sections);
    const applications = [...(Array.isArray(user?.applications) ? user.applications : [])]
        .sort((left, right) => new Date(right.applied_at || 0) - new Date(left.applied_at || 0))
        .slice(0, 4);
    const savedSectionKeys = new Set(profileSections.map((section) => section.key));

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
        setSectionError('');
        setIsAddSectionsOpen(false);
    };

    const handleCloseSectionEditor = () => {
        setSectionDraft(null);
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

    const handleAddDraftEntry = () => {
        setSectionDraft((currentDraft) => ({
            ...currentDraft,
            entries: [...currentDraft.entries, createEmptyEntry(currentDraft.key)],
        }));
    };

    const handleRemoveDraftEntry = (entryIndex) => {
        setSectionDraft((currentDraft) => {
            const nextEntries = currentDraft.entries.filter((_, index) => index !== entryIndex);

            return {
                ...currentDraft,
                entries: nextEntries.length ? nextEntries : [createEmptyEntry(currentDraft.key)],
            };
        });
    };

    const persistProfileSections = async (sections) => {
        setIsSavingSections(true);

        try {
            await api.patch('/api/profile/sections', { sections });
            await refreshProfile();
            setSectionDraft(null);
            setSectionError('');
        } catch (error) {
            setSectionError(error.response?.data?.message || 'Unable to save this section right now.');
        } finally {
            setIsSavingSections(false);
        }
    };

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

        const cleanedEntries = sectionDraft.entries.map((entry) => cleanEntry(sectionDraft.key, entry));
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

    const handleRemoveSection = async (sectionKey) => {
        const nextSections = profileSections.filter((section) => section.key !== sectionKey);
        await persistProfileSections(nextSections);
    };

    const handleOpenLogoutConfirm = () => {
        setIsLogoutConfirmOpen(true);
    };

    const handleCloseLogoutConfirm = () => {
        setIsLogoutConfirmOpen(false);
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

        await api.patch('/api/profile', {
            first_name: firstName,
            last_name: getCvOptionalText(cvData?.last_name),
            title: getCvOptionalText(cvData?.title),
            about_me: getCvOptionalText(cvData?.about_me),
            state: selectedRegion || null,
            city: selectedRegion && selectedCity ? selectedCity : null,
        });

        await api.patch('/api/profile/sections', {
            sections: buildCvProfileSections(profileSections, cvData),
        });

        await refreshProfile();
        setIsCvParserOpen(false);
    };

    return (
        <>
            <section className="profile-page">
                <article className="profile-overview-card">
                    <div
                        className={`profile-overview-card__cover${coverUrl ? ' has-image' : ''}`}
                        style={coverUrl ? { backgroundImage: `linear-gradient(90deg, rgba(18, 34, 65, 0.12), rgba(18, 34, 65, 0.02)), url(${coverUrl})` } : undefined}
                    >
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
                                </div>
                            </div>

                            <div className="profile-overview-card__actions">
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

                                <button
                                    type="button"
                                    className="profile-icon-button"
                                    aria-label="Profile settings"
                                    onClick={handleOpenEdit}
                                >
                                    <Settings size={18} />
                                </button>

                                <button
                                    type="button"
                                    className="profile-logout-button"
                                    onClick={handleOpenLogoutConfirm}
                                >
                                    <LogOut size={16} />
                                    <span>Logout</span>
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
                                                onClick={() => handleRemoveSection(section.key)}
                                                disabled={isSavingSections}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {renderSectionContent(section, applications)}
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
                                                    onClick={() => handleRemoveDraftEntry(entryIndex)}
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
                                                                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                                                onChange={(event) => {
                                                                    const file = event.target.files?.[0];
                                                                    handleSectionFieldChange(
                                                                        entryIndex,
                                                                        field.name,
                                                                        file?.name || ''
                                                                    );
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

            {isLogoutConfirmOpen ? (
                <div className="profile-modal-backdrop" onClick={handleCloseLogoutConfirm}>
                    <div
                        className="profile-confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-confirm-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-confirm-modal__header">
                            <h2 id="logout-confirm-title" className="profile-confirm-modal__title">
                                Are you sure?
                            </h2>
                            <p className="profile-confirm-modal__copy">
                                You are about to log out of your account.
                            </p>
                        </div>

                        <div className="profile-confirm-modal__actions">
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--secondary"
                                onClick={handleCloseLogoutConfirm}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="profile-modal__button profile-modal__button--danger"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
}
