import { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import CvReviewForm from './CvReviewForm';
import CvUploader from './CvUploader';
import { getApiErrorMessage } from '../services/api';
import '../style/CvParser.css';

export default function CvParserModal({ onClose, onSave }) {
    const [step, setStep] = useState('upload');
    const [extractedData, setExtractedData] = useState(null);
    const [saveError, setSaveError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleDataExtracted = (data) => {
        setExtractedData(data);
        setSaveError('');
        setStep('review');
    };

    const handleSave = async (formData) => {
        setIsSaving(true);
        setSaveError('');

        try {
            await onSave(formData);
            setIsSaving(false);
            onClose();
        } catch (error) {
            setSaveError(getApiErrorMessage(error, 'Unable to save profile data.'));
            setIsSaving(false);
        }
    };

    return (
        <div className="cv-parser-modal-backdrop" onClick={isSaving ? undefined : onClose}>
            <div
                className="cv-parser-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cv-parser-title"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="cv-parser-modal__header">
                    <div>
                        <h2 id="cv-parser-title" className="cv-parser-modal__title">
                            Fill profile from CV
                        </h2>
                        <p className="cv-parser-modal__subtitle">
                            {step === 'upload' ? 'Upload a PDF CV.' : 'Review the extracted profile data.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="cv-parser-modal__close"
                        aria-label="Close CV parser"
                        onClick={onClose}
                        disabled={isSaving}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="cv-parser-modal__body">
                    {step === 'review' ? (
                        <button
                            type="button"
                            className="cv-parser-modal__back"
                            onClick={() => setStep('upload')}
                            disabled={isSaving}
                        >
                            <ArrowLeft size={16} />
                            <span>Back</span>
                        </button>
                    ) : null}

                    {saveError ? <div className="cv-parser-modal__error">{saveError}</div> : null}

                    {step === 'upload' ? (
                        <CvUploader onDataExtracted={handleDataExtracted} />
                    ) : (
                        <CvReviewForm data={extractedData} onSave={handleSave} isSaving={isSaving} />
                    )}
                </div>
            </div>
        </div>
    );
}
