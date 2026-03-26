import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';

const Login = () => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const role = await login(credentials.email, credentials.password);
            if (role === 'CURATOR') navigate('/curator');
            else if (role === 'MENTOR') navigate('/mentor');
            else navigate('/student');
        } catch (err) {
            setError(err.response?.data?.detail || 'TERMINAL ACCESS DENIED. CHECK DATA PACKETS.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            {/* Ambient Background Glows */}
            <div className="ambient-leak cyan"></div>
            <div className="ambient-leak violet"></div>

            <div className="auth-card">
                <div style={{fontSize: '50px', marginBottom: '20px', filter: 'drop-shadow(0 0 10px var(--glow-cyan))'}}>⟡</div>
                <h1 className="auth-title">AUTHORIZE</h1>
                <p className="auth-subtitle">Initialize focus interface login</p>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>USER NODE (USERNAME / EMAIL)</label>
                        <input 
                            type="text" 
                            name="email" 
                            className="auth-input" 
                            value={credentials.email} 
                            onChange={handleChange} 
                            required 
                            placeholder="agent_username or email"
                        />
                    </div>
                    <div className="input-group">
                        <label>ENCRYPTION KEY (PASSWORD)</label>
                        <input 
                            type="password" 
                            name="password" 
                            className="auth-input" 
                            value={credentials.password} 
                            onChange={handleChange} 
                            required 
                            placeholder="••••••••"
                        />
                    </div>
                    
                    <button type="submit" className="auth-submit" disabled={loading}>
                        {loading ? 'SYNCING...' : 'INITIATE SESSION'}
                    </button>
                </form>

                <div className="auth-links">
                    NEW AGENT DETECTED?
                    <Link to="/register" className="auth-link">REGISTER NODE</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
