import { useRef, useState } from 'react';
import { CheckCircle, FileText, Loader, Upload, XCircle } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';

const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;

function isPdf(file) {
    return file?.type === 'application/pdf' || file?.name?.toLowerCase().endsWith('.pdf');
}

export default function CvUploader({ onDataExtracted }) {
    const inputRef = useRef(null);
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');
    const [fileName, setFileName] = useState('');

    const handleFile = async (file) => {
        if (!file) {
            return;
        }

        if (!isPdf(file)) {
            setStatus('error');
            setMessage('Choose a PDF file.');
            setFileName('');
            return;
        }

        if (file.size >= MAX_CV_SIZE_BYTES) {
            setStatus('error');
            setMessage('PDF files must be under 5 MB.');
            setFileName(file.name);
            return;
        }

        const formData = new FormData();
        formData.append('cv', file);

        setStatus('loading');
        setMessage('');
        setFileName(file.name);

        try {
            const response = await api.post('/api/cv/parse', formData);
            const payload = response.data;

            if (!payload?.success) {
                throw new Error(payload?.error || 'Unable to parse this CV.');
            }

            setStatus('success');
            setMessage('CV parsed successfully — review your information below');
            onDataExtracted(payload.data);
        } catch (error) {
            setStatus('error');
            setMessage(getApiErrorMessage(error, 'Unable to parse this CV.'));
        } finally {
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();

        if (status === 'loading') {
            return;
        }

        handleFile(event.dataTransfer.files?.[0]);
    };

    const renderStateIcon = () => {
        if (status === 'loading') {
            return <Loader size={34} className="cv-uploader__spinner" />;
        }

        if (status === 'success') {
            return <CheckCircle size={34} />;
        }

        if (status === 'error') {
            return <XCircle size={34} />;
        }

        return <Upload size={34} />;
    };

    return (
        <div className="cv-uploader">
            <button
                type="button"
                className={`cv-uploader__dropzone cv-uploader__dropzone--${status}`}
                onClick={() => inputRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                disabled={status === 'loading'}
            >
                <span className="cv-uploader__icon">{renderStateIcon()}</span>
                <span className="cv-uploader__title">
                    {status === 'loading' ? 'Reading your CV with AI...' : 'Upload your PDF CV'}
                </span>
                <span className="cv-uploader__copy">
                    {status === 'idle'
                        ? 'Drag and drop your PDF here, or click to browse.'
                        : message}
                </span>
                {fileName ? (
                    <span className="cv-uploader__file">
                        <FileText size={16} />
                        {fileName}
                    </span>
                ) : null}
            </button>

            <input
                ref={inputRef}
                className="cv-uploader__input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => handleFile(event.target.files?.[0])}
            />
        </div>
    );
}
