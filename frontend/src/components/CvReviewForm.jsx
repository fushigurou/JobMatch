import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import tunisia from '../data/Locations';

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
        summarize: (item) => ({
            title: item.job_title || 'Untitled role',
            subtitle: item.company_name || 'Company not set',
            meta: item.is_current ? `${item.start_date || 'Start'} - Present` : [item.start_date, item.end_date].filter(Boolean).join(' - '),
            description: item.description,
        }),
    },
    certificates: {
        title: 'Certificates',
        emptyText: 'No certificates detected.',
        addLabel: 'Add certificate',
        fields: [
            { name: 'title', label: 'Title' },
            { name: 'issuer', label: 'Issuer' },
            { name: 'issued_at', label: 'Issue date', type: 'date' },
        ],
        summarize: (item) => ({
            title: item.title || 'Untitled certificate',
            subtitle: item.issuer || 'Issuer not set',
            meta: item.issued_at,
        }),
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
        ],
        summarize: (item) => ({
            title: item.degree || 'Education',
            subtitle: [item.institution, item.field].filter(Boolean).join(' - ') || 'Institution not set',
            meta: item.is_current ? `${item.start_date || 'Start'} - Present` : [item.start_date, item.end_date].filter(Boolean).join(' - '),
        }),
    },
};

function createId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function cleanText(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function normalizeDate(value) {
    const text = cleanText(value);

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return text;
    }

    if (/^\d{4}-\d{2}$/.test(text)) {
        return `${text}-01`;
    }

    return '';
}

function normalizeSkills(skills) {
    if (!Array.isArray(skills)) {
        return [];
    }

    return skills
        .map((skill) => cleanText(typeof skill === 'string' ? skill : skill?.name))
        .filter(Boolean);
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
        skills: normalizeSkills(data?.skills),
        experiences: normalizeCollection(data, 'experiences'),
        certificates: normalizeCollection(data, 'certificates'),
        education: normalizeCollection(data, 'education'),
    };
}

export default function CvReviewForm({ data, onSave, isSaving = false }) {
    const [formData, setFormData] = useState(() => normalizeInitialData(data));
    const [skillDraft, setSkillDraft] = useState('');
    const [editingCards, setEditingCards] = useState({});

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

    const handleAddSkill = () => {
        const nextSkill = skillDraft.trim();

        if (!nextSkill || formData.skills.includes(nextSkill)) {
            return;
        }

        setFormData((currentData) => ({
            ...currentData,
            skills: [...currentData.skills, nextSkill],
        }));
        setSkillDraft('');
    };

    const handleRemoveSkill = (skillToRemove) => {
        setFormData((currentData) => ({
            ...currentData,
            skills: currentData.skills.filter((skill) => skill !== skillToRemove),
        }));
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
        const item = emptyCollectionItem(collectionKey);

        setFormData((currentData) => ({
            ...currentData,
            [collectionKey]: [...currentData[collectionKey], item],
        }));
        setEditingCards((currentCards) => ({
            ...currentCards,
            [`${collectionKey}:${item.id}`]: true,
        }));
    };

    const handleRemoveCollectionItem = (collectionKey, index) => {
        setFormData((currentData) => ({
            ...currentData,
            [collectionKey]: currentData[collectionKey].filter((_, itemIndex) => itemIndex !== index),
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSave(formData);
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
            <label className="cv-review-field" key={field.name}>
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
                        {entries.map((item, itemIndex) => {
                            const summary = config.summarize(item);
                            const editKey = `${collectionKey}:${item.id}`;
                            const isEditing = Boolean(editingCards[editKey]);

                            return (
                                <article className="cv-review-card" key={item.id || itemIndex}>
                                    <div className="cv-review-card__summary">
                                        <div>
                                            <strong>{summary.title}</strong>
                                            {summary.subtitle ? <span>{summary.subtitle}</span> : null}
                                            {summary.meta ? <small>{summary.meta}</small> : null}
                                            {summary.description ? <p>{summary.description}</p> : null}
                                        </div>

                                        <div className="cv-review-card__actions">
                                            <button
                                                type="button"
                                                className="cv-review-icon-button"
                                                aria-label={isEditing ? 'Done editing' : 'Edit item'}
                                                onClick={() =>
                                                    setEditingCards((currentCards) => ({
                                                        ...currentCards,
                                                        [editKey]: !isEditing,
                                                    }))
                                                }
                                            >
                                                {isEditing ? <Check size={16} /> : <Pencil size={16} />}
                                            </button>
                                            <button
                                                type="button"
                                                className="cv-review-icon-button cv-review-icon-button--danger"
                                                aria-label="Delete item"
                                                onClick={() => handleRemoveCollectionItem(collectionKey, itemIndex)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {isEditing ? (
                                        <div className="cv-review-grid">
                                            {config.fields.map((field) =>
                                                renderCollectionField(collectionKey, item, itemIndex, field)
                                            )}
                                        </div>
                                    ) : null}
                                </article>
                            );
                        })}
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

                <div className="cv-review-skills">
                    {formData.skills.map((skill) => (
                        <span className="cv-review-skill" key={skill}>
                            {skill}
                            <button
                                type="button"
                                aria-label={`Remove ${skill}`}
                                onClick={() => handleRemoveSkill(skill)}
                            >
                                <X size={14} />
                            </button>
                        </span>
                    ))}
                </div>

                <div className="cv-review-skill-input">
                    <input
                        type="text"
                        value={skillDraft}
                        onChange={(event) => setSkillDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                handleAddSkill();
                            }
                        }}
                        placeholder="Add a skill"
                    />
                    <button type="button" className="cv-review-button" onClick={handleAddSkill}>
                        <Plus size={16} />
                        <span>Add</span>
                    </button>
                </div>
            </section>

            {Object.keys(COLLECTION_CONFIGS).map(renderCollection)}

            <div className="cv-review-footer">
                <button type="submit" className="cv-review-button cv-review-button--primary" disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Save to profile'}
                </button>
            </div>
        </form>
    );
}
