import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, MapPin, Building2 } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import ThemeToggle from '../components/ThemeToggle';
import '../style/Auth.css';

export default function Auth() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [isSignIn, setIsSignIn] = useState(true);
    const [activeRegisterTab, setActiveRegisterTab] = useState('jobseeker');
    const [rememberMe, setRememberMe] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [fullName, setFullName] = useState('');
    const [cin, setCin] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerError, setRegisterError] = useState('');
    const [registerLoading, setRegisterLoading] = useState(false);

    const [companyName, setCompanyName] = useState('');
    const [companyEmail, setCompanyEmail] = useState('');
    const [companyPassword, setCompanyPassword] = useState('');
    const [companyError, setCompanyError] = useState('');
    const [companyLoading, setCompanyLoading] = useState(false);

    const headingTitle = isSignIn ? 'Welcome back' : 'Create an account';
    const headingSubtitle = isSignIn
        ? 'Sign in to find your match'
        : 'Join the Tunisian job platform';

    const handleSignInSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');

        try {
            await login(email, password);
            navigate('/profile');
        } catch (loginError) {
            const status = loginError.response?.status;
            const message = loginError.response?.data?.message || loginError.response?.data?.error;

            setError(status === 401
                ? 'Invalid email or password.'
                : message || 'Unable to sign in right now. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleJobSeekerRegister = async (event) => {
        event.preventDefault();
        setRegisterLoading(true);
        setRegisterError('');

        try {
            console.log({ fullName, cin, registerEmail, registerPassword });
            setEmail(registerEmail);
            setPassword(registerPassword);
            alert('Account created! Please sign in.');
            setIsSignIn(true);
        } catch {
            setRegisterError('Error creating account. Please try again.');
        } finally {
            setRegisterLoading(false);
        }
    };

    const handleCompanyRegister = async (event) => {
        event.preventDefault();
        setCompanyLoading(true);
        setCompanyError('');

        try {
            console.log({ companyName, companyEmail, companyPassword });
            setEmail(companyEmail);
            setPassword(companyPassword);
            alert('Company account created! Please sign in.');
            setIsSignIn(true);
        } catch {
            setCompanyError('Error creating account. Please try again.');
        } finally {
            setCompanyLoading(false);
        }
    };

    const renderInput = ({
        id,
        label,
        type,
        value,
        onChange,
        placeholder,
        icon: Icon,
        autoComplete,
        required = true,
        plain = false,
    }) => (
        <div className="auth-field">
            <label htmlFor={id} className="auth-label">
                {label}
            </label>
            <div className={`auth-input-wrapper ${plain ? 'auth-input-wrapper--plain' : ''}`}>
                {Icon ? <Icon size={18} className="auth-icon" /> : null}
                <input
                    id={id}
                    type={type}
                    className={`auth-input ${plain ? 'auth-input--plain' : ''}`}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    required={required}
                />
            </div>
        </div>
    );

    return (
        <div className="auth-container">
            <ThemeToggle className="auth-theme-toggle" />

            <div className="auth-content">
                <div className="auth-top-section">
                    <div className="auth-logo-container" aria-hidden="true">
                        <MapPin size={38} strokeWidth={2.2} />
                    </div>

                    <h1 className="auth-main-title">{headingTitle}</h1>
                    <p className="auth-main-subtitle">{headingSubtitle}</p>
                </div>

                <div className="auth-card" key={isSignIn ? 'signin' : `register-${activeRegisterTab}`}>
                    {isSignIn ? (
                        <>
                            {error ? <div className="auth-error">{error}</div> : null}

                            <form className="auth-form" onSubmit={handleSignInSubmit}>
                                {renderInput({
                                    id: 'signin-email',
                                    label: 'Email address',
                                    type: 'email',
                                    value: email,
                                    onChange: (event) => setEmail(event.target.value),
                                    placeholder: 'hello@example.tn',
                                    icon: Mail,
                                    autoComplete: 'email',
                                })}

                                {renderInput({
                                    id: 'signin-password',
                                    label: 'Password',
                                    type: 'password',
                                    value: password,
                                    onChange: (event) => setPassword(event.target.value),
                                    placeholder: '••••••••',
                                    icon: Lock,
                                    autoComplete: 'current-password',
                                })}

                                <div className="auth-checkbox-row">
                                    <label className="auth-checkbox" htmlFor="remember-me">
                                        <input
                                            id="remember-me"
                                            type="checkbox"
                                            className="auth-checkbox-input"
                                            checked={rememberMe}
                                            onChange={(event) => setRememberMe(event.target.checked)}
                                        />
                                        <span>Remember me</span>
                                    </label>

                                    <button type="button" className="auth-inline-action">
                                        Forgot password?
                                    </button>
                                </div>

                                <button type="submit" className="auth-primary-button" disabled={loading}>
                                    {loading ? 'Signing in...' : 'Sign in'}
                                </button>
                            </form>

                            <div className="auth-divider">
                                <span>New to JobMatch TN?</span>
                            </div>

                            <button
                                type="button"
                                className="auth-secondary-button"
                                onClick={() => setIsSignIn(false)}
                            >
                                Create an account
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="auth-tabs-container" role="tablist" aria-label="Register type">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeRegisterTab === 'jobseeker'}
                                    className={`auth-tab auth-tab-jobseeker ${
                                        activeRegisterTab === 'jobseeker' ? 'is-active' : ''
                                    }`}
                                    onClick={() => setActiveRegisterTab('jobseeker')}
                                >
                                    <User size={16} className="auth-tab-icon" />
                                    <span>Job Seeker</span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeRegisterTab === 'company'}
                                    className={`auth-tab auth-tab-company ${
                                        activeRegisterTab === 'company' ? 'is-active' : ''
                                    }`}
                                    onClick={() => setActiveRegisterTab('company')}
                                >
                                    <Building2 size={16} className="auth-tab-icon" />
                                    <span>Company</span>
                                </button>
                            </div>

                            {activeRegisterTab === 'jobseeker' ? (
                                <>
                                    {registerError ? <div className="auth-error">{registerError}</div> : null}

                                    <form className="auth-form" onSubmit={handleJobSeekerRegister}>
                                        {renderInput({
                                            id: 'register-name',
                                            label: 'Full Name',
                                            type: 'text',
                                            value: fullName,
                                            onChange: (event) => setFullName(event.target.value),
                                            placeholder: 'Ahlem Trabelsi',
                                            icon: User,
                                            autoComplete: 'name',
                                        })}

                                        {renderInput({
                                            id: 'register-cin',
                                            label: 'CIN Number (ID)',
                                            type: 'text',
                                            value: cin,
                                            onChange: (event) => setCin(event.target.value),
                                            placeholder: '00000000',
                                            autoComplete: 'off',
                                            plain: true,
                                        })}

                                        {renderInput({
                                            id: 'register-email',
                                            label: 'Email address',
                                            type: 'email',
                                            value: registerEmail,
                                            onChange: (event) => setRegisterEmail(event.target.value),
                                            placeholder: 'hello@example.tn',
                                            icon: Mail,
                                            autoComplete: 'email',
                                        })}

                                        {renderInput({
                                            id: 'register-password',
                                            label: 'Password',
                                            type: 'password',
                                            value: registerPassword,
                                            onChange: (event) => setRegisterPassword(event.target.value),
                                            placeholder: '••••••••',
                                            icon: Lock,
                                            autoComplete: 'new-password',
                                        })}

                                        <button
                                            type="submit"
                                            className="auth-primary-button"
                                            disabled={registerLoading}
                                        >
                                            {registerLoading ? 'Creating account...' : 'Create Account'}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <>
                                    {companyError ? <div className="auth-error">{companyError}</div> : null}

                                    <form className="auth-form" onSubmit={handleCompanyRegister}>
                                        {renderInput({
                                            id: 'company-name',
                                            label: 'Company Name',
                                            type: 'text',
                                            value: companyName,
                                            onChange: (event) => setCompanyName(event.target.value),
                                            placeholder: 'TechNova TN',
                                            icon: Building2,
                                            autoComplete: 'organization',
                                        })}

                                        {renderInput({
                                            id: 'company-email',
                                            label: 'Email address',
                                            type: 'email',
                                            value: companyEmail,
                                            onChange: (event) => setCompanyEmail(event.target.value),
                                            placeholder: 'hello@example.tn',
                                            icon: Mail,
                                            autoComplete: 'email',
                                        })}

                                        {renderInput({
                                            id: 'company-password',
                                            label: 'Password',
                                            type: 'password',
                                            value: companyPassword,
                                            onChange: (event) => setCompanyPassword(event.target.value),
                                            placeholder: '••••••••',
                                            icon: Lock,
                                            autoComplete: 'new-password',
                                        })}

                                        <button
                                            type="submit"
                                            className="auth-primary-button"
                                            disabled={companyLoading}
                                        >
                                            {companyLoading ? 'Creating account...' : 'Create Account'}
                                        </button>
                                    </form>
                                </>
                            )}

                            <div className="auth-divider">
                                <span>Already have an account?</span>
                            </div>

                            <button
                                type="button"
                                className={`auth-secondary-button ${
                                    activeRegisterTab === 'company' ? 'auth-secondary-button--emphasis' : ''
                                }`}
                                onClick={() => setIsSignIn(true)}
                            >
                                Sign in instead
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
