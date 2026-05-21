import { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import tunisia from '../data/Locations';

const LANGUAGE_LEVELS = ['Native', 'Professional', 'Fluent', 'Intermediate', 'Basic'];

const COLLECTION_CONFIGS = {
    experiences: {
        title: 'Experiences',
        emptyText: 'No experience detected.',
        addLabel: 'Add experience',
        fields: [
            { name: 'job_title', label: 'Job title' },
            { name: 'company_name', label: 'Company' },
            { name: 'start_date', label: 'Start date', type: 'date' },
            { name: 'end_date', label: 'End date', type: 'date' },
            { name: 'is_current', label: 'Current role', type: 'checkbox' },
            { name: 'description', label: 'Description', type: 'textarea', wide: true },
        ],
    },
    certificates: {
        title: 'Certificates',
        emptyText: 'No certificates detected.',
        addLabel: 'Add certificate',
        fields: [
            { name: 'title', label: 'Title' },
            { name: 'issuer', label: 'Issuer' },
            { name: 'issued_at', label: 'Issue date', type: 'date' },
            { name: 'credential_url', label: 'Credential URL', type: 'url', wide: true },
        ],
    },
    education: {
        title: 'Education',
        emptyText: 'No education detected.',
        addLabel: 'Add education',
        fields: [
            { name: 'degree', label: 'Degree' },
            { name: 'institution', label: 'Institution' },
            { name: 'field', label: 'Field' },
            { name: 'start_date', label: 'Start date', type: 'date' },
            { name: 'end_date', label: 'End date', type: 'date' },
            { name: 'is_current', label: 'Currently studying', type: 'checkbox' },
            { name: 'description', label: 'Description', type: 'textarea', wide: true },
        ],
    },
};

function createId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function cleanText(value) {
    return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function normalizeDate(value) {
    const text = cleanText(value);

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return text;
    }

    if (/^\d{4}-\d{2}$/.test(text)) {
        return `${text}-01`;
    }

    if (/^\d{4}$/.test(text)) {
        return `${text}-01-01`;
    }

    return '';
}

function normalizeSkillList(skills) {
    if (!Array.isArray(skills)) {
        return [];
    }

    return skills
        .map((skill) => cleanText(typeof skill === 'string' ? skill : skill?.name))
        .filter(Boolean)
        .filter((skill, index, list) => list.indexOf(skill) === index);
}

function normalizeSkillCategories(data) {
    const categories = Array.isArray(data?.skill_categories) ? data.skill_categories : [];
    const normalizedCategories = categories
        .map((category) => ({
            id: category?.id || createId('skill_category'),
            category: cleanText(category?.category) || 'Skills',
            skills: normalizeSkillList(category?.skills),
        }))
        .filter((category) => category.category || category.skills.length);

    if (normalizedCategories.length) {
        return normalizedCategories;
    }

    const flatSkills = normalizeSkillList(data?.skills);

    return flatSkills.length
        ? [{ id: createId('skill_category'), category: 'Skills', skills: flatSkills }]
        : [{ id: createId('skill_category'), category: 'Skills', skills: [] }];
}

function emptyCollectionItem(collectionKey) {
    const config = COLLECTION_CONFIGS[collectionKey];

    return config.fields.reduce(
        (item, field) => ({
            ...item,
            [field.name]: field.type === 'checkbox' ? false : '',
        }),
        { id: createId(collectionKey) }
    );
}

function normalizeCollection(data, collectionKey) {
    const config = COLLECTION_CONFIGS[collectionKey];
    const entries = Array.isArray(data?.[collectionKey]) ? data[collectionKey] : [];

    return entries.map((entry) => config.fields.reduce(
        (normalized, field) => ({
            ...normalized,
            [field.name]: field.type === 'checkbox'
                ? Boolean(entry?.[field.name])
                : field.type === 'date'
                    ? normalizeDate(entry?.[field.name])
                    : cleanText(entry?.[field.name]),
        }),
        { id: entry?.id || createId(collectionKey) }
    ));
}

function normalizeProjects(data) {
    const entries = Array.isArray(data?.projects) ? data.projects : [];

    return entries.map((project) => ({
        id: project?.id || createId('project'),
        title: cleanText(project?.title),
        description: cleanText(project?.description),
        technologies: normalizeSkillList(project?.technologies),
        start_date: normalizeDate(project?.start_date),
        end_date: normalizeDate(project?.end_date),
        is_current: Boolean(project?.is_current),
        project_url: cleanText(project?.project_url || project?.url),
    }));
}

function normalizeLanguages(data) {
    const entries = Array.isArray(data?.languages) ? data.languages : [];

    return entries.map((language) => {
        const level = cleanText(language?.level || language?.proficiency);

        return {
            id: language?.id || createId('language'),
            language: cleanText(language?.language),
            level: LANGUAGE_LEVELS.includes(level) ? level : 'Intermediate',
        };
    });
}

function normalizeInitialData(data) {
    return {
        first_name: cleanText(data?.first_name),
        last_name: cleanText(data?.last_name),
        title: cleanText(data?.title),
        about_me: cleanText(data?.about_me),
        email: cleanText(data?.email),
        phone: cleanText(data?.phone),
        city: cleanText(data?.city),
        region: cleanText(data?.region),
        linkedin_url: cleanText(data?.linkedin_url),
        github_url: cleanText(data?.github_url),
        portfolio_url: cleanText(data?.portfolio_url),
        skill_categories: normalizeSkillCategories(data),
        experiences: normalizeCollection(data, 'experiences'),
        projects: normalizeProjects(data),
        languages: normalizeLanguages(data),
        certificates: normalizeCollection(data, 'certificates'),
        education: normalizeCollection(data, 'education'),
    };
}

function flattenSkills(skillCategories) {
    return skillCategories.flatMap((category) => category.skills || []);
}

export default function CvReviewForm({ data, onSave, isSaving = false }) {
    const [formData, setFormData] = useState(() => normalizeInitialData(data));
    const [skillDrafts, setSkillDrafts] = useState({});
    const [technologyDrafts, setTechnologyDrafts] = useState({});

    const regionOptions = useMemo(() => {
        const options = Object.keys(tunisia);
        return formData.region && !options.includes(formData.region)
            ? [formData.region, ...options]
            : options;
    }, [formData.region]);

    const cityOptions = useMemo(() => {
        const options = formData.region ? tunisia[formData.region] || [] : [];
        return formData.city && !options.includes(formData.city)
            ? [formData.city, ...options]
            : options;
    }, [formData.city, formData.region]);

    const handleBasicChange = (field, value) => {
        setFormData((currentData) => ({
            ...currentData,
            [field]: value,
            ...(field === 'region' ? { city: '' } : {}),
        }));
    };

    const handleCategoryNameChange = (categoryId, value) => {
        setFormData((currentData) => ({
            ...currentData,
            skill_categories: currentData.skill_categories.map((category) =>
                category.id === categoryId ? { ...category, category: value } : category
            ),
        }));
    };

    const handleAddSkill = (categoryId) => {
        const nextSkill = cleanText(skillDrafts[categoryId]);

        if (!nextSkill) {
            return;
        }

        setFormData((currentData) => ({
            ...currentData,
            skill_categories: currentData.skill_categories.map((category) => {
                if (category.id !== categoryId || category.skills.includes(nextSkill)) {
                    return category;
                }

                return { ...category, skills: [...category.skills, nextSkill] };
            }),
        }));
        setSkillDrafts((currentDrafts) => ({ ...currentDrafts, [categoryId]: '' }));
    };

    const handleRemoveSkill = (categoryId, skillToRemove) => {
        setFormData((currentData) => ({
            ...currentData,
            skill_categories: currentData.skill_categories.map((category) =>
                category.id === categoryId
                    ? { ...category, skills: category.skills.filter((skill) => skill !== skillToRemove) }
                    : category
            ),
        }));
    };

    const handleAddCategory = () => {
        const category = { id: createId('skill_category'), category: '', skills: [] };

        setFormData((currentData) => ({
            ...currentData,
            skill_categories: [...currentData.skill_categories, category],
        }));
    };

    const handleRemoveCategory = (categoryId) => {
        setFormData((currentData) => {
            const nextCategories = currentData.skill_categories.filter((category) => category.id !== categoryId);

            return {
                ...currentData,
                skill_categories: nextCategories.length
                    ? nextCategories
                    : [{ id: createId('skill_category'), category: 'Skills', skills: [] }],
            };
        });
    };

    const handleCollectionFieldChange = (collectionKey, index, field, value) => {
        setFormData((currentData) => ({
            ...currentData,
            [collectionKey]: currentData[collectionKey].map((item, itemIndex) =>
                itemIndex === index ? { ...item, [field]: value } : item
            ),
        }));
    };

    const handleAddCollectionItem = (collectionKey) => {
        setFormData((currentData) => ({
            ...currentData,
            [collectionKey]: [...currentData[collectionKey], emptyCollectionItem(collectionKey)],
        }));
    };

    const handleRemoveCollectionItem = (collectionKey, index) => {
        setFormData((currentData) => ({
            ...currentData,
            [collectionKey]: currentData[collectionKey].filter((_, itemIndex) => itemIndex !== index),
        }));
    };

    const handleAddProject = () => {
        setFormData((currentData) => ({
            ...currentData,
            projects: [
                ...currentData.projects,
                {
                    id: createId('project'),
                    title: '',
                    description: '',
                    technologies: [],
                    start_date: '',
                    end_date: '',
                    is_current: false,
                    project_url: '',
                },
            ],
        }));
    };

    const handleProjectFieldChange = (projectId, field, value) => {
        setFormData((currentData) => ({
            ...currentData,
            projects: currentData.projects.map((project) =>
                project.id === projectId ? { ...project, [field]: value } : project
            ),
        }));
    };

    const handleRemoveProject = (projectId) => {
        setFormData((currentData) => ({
            ...currentData,
            projects: currentData.projects.filter((project) => project.id !== projectId),
        }));
    };

    const handleAddTechnology = (projectId) => {
        const nextTechnology = cleanText(technologyDrafts[projectId]);

        if (!nextTechnology) {
            return;
        }

        setFormData((currentData) => ({
            ...currentData,
            projects: currentData.projects.map((project) => {
                if (project.id !== projectId || project.technologies.includes(nextTechnology)) {
                    return project;
                }

                return { ...project, technologies: [...project.technologies, nextTechnology] };
            }),
        }));
        setTechnologyDrafts((currentDrafts) => ({ ...currentDrafts, [projectId]: '' }));
    };

    const handleRemoveTechnology = (projectId, technologyToRemove) => {
        setFormData((currentData) => ({
            ...currentData,
            projects: currentData.projects.map((project) =>
                project.id === projectId
                    ? {
                        ...project,
                        technologies: project.technologies.filter((technology) => technology !== technologyToRemove),
                    }
                    : project
            ),
        }));
    };

    const handleAddLanguage = () => {
        setFormData((currentData) => ({
            ...currentData,
            languages: [
                ...currentData.languages,
                { id: createId('language'), language: '', level: 'Intermediate' },
            ],
        }));
    };

    const handleLanguageFieldChange = (languageId, field, value) => {
        setFormData((currentData) => ({
            ...currentData,
            languages: currentData.languages.map((language) =>
                language.id === languageId ? { ...language, [field]: value } : language
            ),
        }));
    };

    const handleRemoveLanguage = (languageId) => {
        setFormData((currentData) => ({
            ...currentData,
            languages: currentData.languages.filter((language) => language.id !== languageId),
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSave({
            ...formData,
            skill_categories: formData.skill_categories.map((category) => ({
                category: cleanText(category.category) || 'Skills',
                skills: normalizeSkillList(category.skills),
            })),
            skills: flattenSkills(formData.skill_categories),
        });
    };

    const renderCollectionField = (collectionKey, item, itemIndex, field) => {
        if (field.type === 'checkbox') {
            return (
                <label className="cv-review-checkbox" key={field.name}>
                    <input
                        type="checkbox"
                        checked={Boolean(item[field.name])}
                        onChange={(event) =>
                            handleCollectionFieldChange(collectionKey, itemIndex, field.name, event.target.checked)
                        }
                    />
                    <span>{field.label}</span>
                </label>
            );
        }

        if (field.type === 'textarea') {
            return (
                <label className="cv-review-field cv-review-field--wide" key={field.name}>
                    <span>{field.label}</span>
                    <textarea
                        value={item[field.name] || ''}
                        onChange={(event) =>
                            handleCollectionFieldChange(collectionKey, itemIndex, field.name, event.target.value)
                        }
                        rows={4}
                    />
                </label>
            );
        }

        return (
            <label className={field.wide ? 'cv-review-field cv-review-field--wide' : 'cv-review-field'} key={field.name}>
                <span>{field.label}</span>
                <input
                    type={field.type || 'text'}
                    value={item[field.name] || ''}
                    onChange={(event) =>
                        handleCollectionFieldChange(collectionKey, itemIndex, field.name, event.target.value)
                    }
                />
            </label>
        );
    };

    const renderCollection = (collectionKey) => {
        const config = COLLECTION_CONFIGS[collectionKey];
        const entries = formData[collectionKey];

        return (
            <section className="cv-review-section" key={collectionKey}>
                <div className="cv-review-section__header">
                    <h3>{config.title}</h3>
                    <button
                        type="button"
                        className="cv-review-button cv-review-button--ghost"
                        onClick={() => handleAddCollectionItem(collectionKey)}
                    >
                        <Plus size={16} />
                        <span>{config.addLabel}</span>
                    </button>
                </div>

                {entries.length ? (
                    <div className="cv-review-card-list">
                        {entries.map((item, itemIndex) => (
                            <article className="cv-review-card" key={item.id || itemIndex}>
                                <div className="cv-review-card__summary">
                                    <strong>{config.title.slice(0, -1)} {itemIndex + 1}</strong>
                                    <button
                                        type="button"
                                        className="cv-review-icon-button cv-review-icon-button--danger"
                                        aria-label={`Delete ${config.title.slice(0, -1).toLowerCase()}`}
                                        onClick={() => handleRemoveCollectionItem(collectionKey, itemIndex)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                <div className="cv-review-grid">
                                    {config.fields.map((field) =>
                                        renderCollectionField(collectionKey, item, itemIndex, field)
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="cv-review-empty">{config.emptyText}</p>
                )}
            </section>
        );
    };

    return (
        <form className="cv-review" onSubmit={handleSubmit}>
            <section className="cv-review-section">
                <div className="cv-review-section__header">
                    <h3>Basic Info</h3>
                </div>

                <div className="cv-review-grid">
                    <label className="cv-review-field">
                        <span>First name</span>
                        <input
                            type="text"
                            value={formData.first_name}
                            onChange={(event) => handleBasicChange('first_name', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field">
                        <span>Last name</span>
                        <input
                            type="text"
                            value={formData.last_name}
                            onChange={(event) => handleBasicChange('last_name', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field cv-review-field--wide">
                        <span>Title</span>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(event) => handleBasicChange('title', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field">
                        <span>Email</span>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(event) => handleBasicChange('email', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field">
                        <span>Phone</span>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(event) => handleBasicChange('phone', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field">
                        <span>Region</span>
                        <select
                            value={formData.region}
                            onChange={(event) => handleBasicChange('region', event.target.value)}
                        >
                            <option value="">Choose a region</option>
                            {regionOptions.map((region) => (
                                <option key={region} value={region}>
                                    {region}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="cv-review-field">
                        <span>City</span>
                        <select
                            value={formData.city}
                            onChange={(event) => handleBasicChange('city', event.target.value)}
                            disabled={!formData.region}
                        >
                            <option value="">
                                {formData.region ? 'Choose a city' : 'Choose region first'}
                            </option>
                            {cityOptions.map((city) => (
                                <option key={city} value={city}>
                                    {city}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="cv-review-field cv-review-field--wide">
                        <span>LinkedIn URL</span>
                        <input
                            type="url"
                            value={formData.linkedin_url}
                            onChange={(event) => handleBasicChange('linkedin_url', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field cv-review-field--wide">
                        <span>GitHub URL</span>
                        <input
                            type="url"
                            value={formData.github_url}
                            onChange={(event) => handleBasicChange('github_url', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field cv-review-field--wide">
                        <span>Portfolio URL</span>
                        <input
                            type="url"
                            value={formData.portfolio_url}
                            onChange={(event) => handleBasicChange('portfolio_url', event.target.value)}
                        />
                    </label>

                    <label className="cv-review-field cv-review-field--wide">
                        <span>About me</span>
                        <textarea
                            value={formData.about_me}
                            onChange={(event) => handleBasicChange('about_me', event.target.value)}
                            rows={5}
                        />
                    </label>
                </div>
            </section>

            <section className="cv-review-section">
                <div className="cv-review-section__header">
                    <h3>Skills</h3>
                </div>

                <div className="cv-review-category-list">
                    {formData.skill_categories.map((category) => (
                        <article className="cv-review-category" key={category.id}>
                            <div className="cv-review-category__header">
                                <label className="cv-review-field">
                                    <span>Category</span>
                                    <input
                                        type="text"
                                        value={category.category}
                                        onChange={(event) =>
                                            handleCategoryNameChange(category.id, event.target.value)
                                        }
                                        placeholder="Skills"
                                    />
                                </label>
                                <button
                                    type="button"
                                    className="cv-review-icon-button cv-review-icon-button--danger"
                                    aria-label="Delete skill category"
                                    onClick={() => handleRemoveCategory(category.id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="cv-review-skills">
                                {category.skills.map((skill) => (
                                    <span className="cv-review-skill" key={skill}>
                                        {skill}
                                        <button
                                            type="button"
                                            aria-label={`Remove ${skill}`}
                                            onClick={() => handleRemoveSkill(category.id, skill)}
                                        >
                                            <X size={14} />
                                        </button>
                                    </span>
                                ))}
                            </div>

                            <div className="cv-review-skill-input">
                                <input
                                    type="text"
                                    value={skillDrafts[category.id] || ''}
                                    onChange={(event) =>
                                        setSkillDrafts((currentDrafts) => ({
                                            ...currentDrafts,
                                            [category.id]: event.target.value,
                                        }))
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault();
                                            handleAddSkill(category.id);
                                        }
                                    }}
                                    placeholder="Add a skill"
                                />
                                <button
                                    type="button"
                                    className="cv-review-button"
                                    onClick={() => handleAddSkill(category.id)}
                                >
                                    <Plus size={16} />
                                    <span>Add skill</span>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>

                <button type="button" className="cv-review-button cv-review-button--ghost" onClick={handleAddCategory}>
                    <Plus size={16} />
                    <span>Add category</span>
                </button>
            </section>

            {renderCollection('experiences')}

            <section className="cv-review-section">
                <div className="cv-review-section__header">
                    <h3>Projects</h3>
                    <button type="button" className="cv-review-button cv-review-button--ghost" onClick={handleAddProject}>
                        <Plus size={16} />
                        <span>Add project</span>
                    </button>
                </div>

                {formData.projects.length ? (
                    <div className="cv-review-card-list">
                        {formData.projects.map((project) => (
                            <article className="cv-review-card" key={project.id}>
                                <div className="cv-review-card__summary">
                                    <strong>{project.title || 'Project'}</strong>
                                    <button
                                        type="button"
                                        className="cv-review-icon-button cv-review-icon-button--danger"
                                        aria-label="Delete project"
                                        onClick={() => handleRemoveProject(project.id)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="cv-review-grid">
                                    <label className="cv-review-field cv-review-field--wide">
                                        <span>Title</span>
                                        <input
                                            type="text"
                                            value={project.title}
                                            onChange={(event) =>
                                                handleProjectFieldChange(project.id, 'title', event.target.value)
                                            }
                                        />
                                    </label>

                                    <div className="cv-review-field cv-review-field--wide">
                                        <span>Technologies</span>
                                        <div className="cv-review-skills">
                                            {project.technologies.map((technology) => (
                                                <span className="cv-review-skill" key={technology}>
                                                    {technology}
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${technology}`}
                                                        onClick={() => handleRemoveTechnology(project.id, technology)}
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="cv-review-skill-input">
                                            <input
                                                type="text"
                                                value={technologyDrafts[project.id] || ''}
                                                onChange={(event) =>
                                                    setTechnologyDrafts((currentDrafts) => ({
                                                        ...currentDrafts,
                                                        [project.id]: event.target.value,
                                                    }))
                                                }
                                                onKeyDown={(event) => {
                                                    if (event.key === 'Enter') {
                                                        event.preventDefault();
                                                        handleAddTechnology(project.id);
                                                    }
                                                }}
                                                placeholder="Add a technology"
                                            />
                                            <button
                                                type="button"
                                                className="cv-review-button"
                                                onClick={() => handleAddTechnology(project.id)}
                                            >
                                                <Plus size={16} />
                                                <span>Add</span>
                                            </button>
                                        </div>
                                    </div>

                                    <label className="cv-review-field cv-review-field--wide">
                                        <span>Description</span>
                                        <textarea
                                            value={project.description}
                                            onChange={(event) =>
                                                handleProjectFieldChange(project.id, 'description', event.target.value)
                                            }
                                            rows={4}
                                        />
                                    </label>

                                    <label className="cv-review-field">
                                        <span>Start date</span>
                                        <input
                                            type="date"
                                            value={project.start_date}
                                            onChange={(event) =>
                                                handleProjectFieldChange(project.id, 'start_date', event.target.value)
                                            }
                                        />
                                    </label>

                                    <label className="cv-review-field">
                                        <span>End date</span>
                                        <input
                                            type="date"
                                            value={project.end_date}
                                            onChange={(event) =>
                                                handleProjectFieldChange(project.id, 'end_date', event.target.value)
                                            }
                                        />
                                    </label>

                                    <label className="cv-review-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(project.is_current)}
                                            onChange={(event) =>
                                                handleProjectFieldChange(project.id, 'is_current', event.target.checked)
                                            }
                                        />
                                        <span>Current project</span>
                                    </label>

                                    <label className="cv-review-field">
                                        <span>Project URL</span>
                                        <input
                                            type="url"
                                            value={project.project_url}
                                            onChange={(event) =>
                                                handleProjectFieldChange(project.id, 'project_url', event.target.value)
                                            }
                                        />
                                    </label>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="cv-review-empty">No projects detected.</p>
                )}
            </section>

            <section className="cv-review-section">
                <div className="cv-review-section__header">
                    <h3>Languages</h3>
                    <button type="button" className="cv-review-button cv-review-button--ghost" onClick={handleAddLanguage}>
                        <Plus size={16} />
                        <span>Add language</span>
                    </button>
                </div>

                {formData.languages.length ? (
                    <div className="cv-review-language-list">
                        {formData.languages.map((language) => (
                            <div className="cv-review-language-row" key={language.id}>
                                <label className="cv-review-field">
                                    <span>Language</span>
                                    <input
                                        type="text"
                                        value={language.language}
                                        onChange={(event) =>
                                            handleLanguageFieldChange(language.id, 'language', event.target.value)
                                        }
                                    />
                                </label>

                                <label className="cv-review-field">
                                    <span>Level</span>
                                    <select
                                        value={language.level}
                                        onChange={(event) =>
                                            handleLanguageFieldChange(language.id, 'level', event.target.value)
                                        }
                                    >
                                        {LANGUAGE_LEVELS.map((level) => (
                                            <option key={level} value={level}>
                                                {level}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <button
                                    type="button"
                                    className="cv-review-icon-button cv-review-icon-button--danger"
                                    aria-label="Delete language"
                                    onClick={() => handleRemoveLanguage(language.id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="cv-review-empty">No languages detected.</p>
                )}
            </section>

            {renderCollection('certificates')}
            {renderCollection('education')}

            <div className="cv-review-footer">
                <button type="submit" className="cv-review-button cv-review-button--primary" disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Save to profile'}
                </button>
            </div>
        </form>
    );
}
