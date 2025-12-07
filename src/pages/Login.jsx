import { useState } from 'react';
import './Login.css';

function Login({ onLogin }) {
    const [isRegistering, setIsRegistering] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Authentication failed');
            }

            if (isRegistering) {
                setIsRegistering(false);
                setError('');
                setPassword('');
                alert('Account created! Please login.');
            } else {
                onLogin(data.user, data.token);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-background"></div>

            <div className="login-container">
                <div className="login-card card">
                    <h1 className="login-title">
                        {isRegistering ? 'Join StreamFlix' : 'Welcome Back'}
                    </h1>
                    <p className="text-muted text-center mb-4">
                        {isRegistering
                            ? 'Create your account to start streaming'
                            : 'Stream and share videos with friends'
                        }
                    </p>

                    {error && (
                        <div style={{
                            padding: 'var(--spacing-md)',
                            background: 'rgba(229, 9, 20, 0.1)',
                            border: '1px solid var(--color-error)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: 'var(--spacing-lg)',
                            color: 'var(--color-error)',
                            textAlign: 'center'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Username</label>
                            <input
                                type="text"
                                className="input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                required
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                className="input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                minLength={6}
                            />
                            {isRegistering && (
                                <small className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                                    Password must be at least 6 characters
                                </small>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            disabled={loading}
                            style={{ width: '100%', marginTop: 'var(--spacing-lg)' }}
                        >
                            {loading ? (
                                <div className="spinner" style={{ width: '20px', height: '20px' }}></div>
                            ) : (
                                isRegistering ? 'Create Account' : 'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="login-divider">
                        <span>or</span>
                    </div>

                    <button
                        className="btn btn-ghost"
                        onClick={() => {
                            setIsRegistering(!isRegistering);
                            setError('');
                        }}
                        style={{ width: '100%' }}
                    >
                        {isRegistering
                            ? 'Already have an account? Sign In'
                            : "Don't have an account? Sign Up"
                        }
                    </button>

                    {!isRegistering && (
                        <div style={{
                            marginTop: 'var(--spacing-xl)',
                            padding: 'var(--spacing-md)',
                            background: 'rgba(70, 211, 105, 0.1)',
                            border: '1px solid var(--color-success)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: 'var(--font-size-sm)',
                            textAlign: 'center'
                        }}>
                            <strong>🎬 Guest Login:</strong><br />
                            Username: <strong>guest</strong> | Password: <strong>guest123</strong><br />
                            <span style={{ fontSize: 'var(--font-size-xs)', opacity: 0.8 }}>
                                (Can watch & upload, but cannot delete videos)
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Login;
