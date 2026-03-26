import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';

const Register = () => {
    const [formData, setFormData] = useState({ 
        fullName: '', 
        email: '', 
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('UNMATCHED ENCRYPTION KEYS. VERIFY PASSWORDS.');
        }

        setLoading(true);

        try {
            await register(formData.email, formData.password, formData.fullName, formData.phone);
            navigate('/student'); 
        } catch (err) {
            setError(err.response?.data?.error || 'REGISTRATION SEQUENCE FAILED. CHECK BIO DATA.');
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
                <div style={{fontSize: '50px', marginBottom: '20px', filter: 'drop-shadow(0 0 10px var(--glow-violet))'}}>✧</div>
                <h1 className="auth-title">NEW AGENT</h1>
                <p className="auth-subtitle">Initialize focus neural link registration</p>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>FULL IDENTITY (NAME)</label>
                        <input 
                            type="text" 
                            name="fullName" 
                            className="auth-input" 
                            value={formData.fullName} 
                            onChange={handleChange} 
                            required 
                            placeholder="Daniyar Seitkali"
                        />
                    </div>
                    <div className="input-group">
                        <label>NODE ADDRESS (EMAIL)</label>
                        <input 
                            type="email" 
                            name="email" 
                            className="auth-input" 
                            value={formData.email} 
                            onChange={handleChange} 
                            required 
                            placeholder="agent@focus.it"
                        />
                    </div>
                    <div className="input-group">
                        <label>COMMS CHANNEL (PHONE)</label>
                        <input 
                            type="text" 
                            name="phone" 
                            className="auth-input" 
                            value={formData.phone} 
                            onChange={handleChange} 
                            placeholder="+7 777 123 45 67"
                        />
                    </div>
                    <div className="input-group">
                        <label>ENCRYPTION KEY (PASSWORD)</label>
                        <input 
                            type="password" 
                            name="password" 
                            className="auth-input" 
                            value={formData.password} 
                            onChange={handleChange} 
                            required 
                            placeholder="••••••••"
                        />
                    </div>
                    <div className="input-group">
                        <label>VERIFY KEY (CONFIRM PASSWORD)</label>
                        <input 
                            type="password" 
                            name="confirmPassword" 
                            className="auth-input" 
                            value={formData.confirmPassword} 
                            onChange={handleChange} 
                            required 
                            placeholder="••••••••"
                        />
                    </div>
                    
                    <button type="submit" className="auth-submit" disabled={loading} style={{background: 'linear-gradient(135deg, var(--neon-violet) 0%, var(--neon-cyan) 100%)', boxShadow: '0 10px 30px var(--glow-violet)'}}>
                        {loading ? 'INITIALIZING...' : 'CREATE NODE'}
                    </button>
                </form>

                <div className="auth-links">
                    ALREADY REGISTERED?
                    <Link to="/login" className="auth-link">AUTHORIZE SESSION</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
