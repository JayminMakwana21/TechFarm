import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Axios from 'axios';
import './style/Login.css';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // If user is already logged in, redirect to the dashboard
        if (localStorage.getItem('mydata1')) {
            navigate('/dashboard');
        }
    }, [navigate]);

    const handleLogin = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!email || !password) {
            setError('Please enter both email and password.');
            setLoading(false);
            return;
        }

        Axios.post("http://localhost:1137/api/loginadmin", {
            u_email: email,
            u_password: password,
        }).then((response) => {
            setLoading(false);
            if (response.data.message) {
                setError(response.data.message);
            } else if (response.data.length > 0) {
                // Assuming the API returns an array with user data
                localStorage.setItem('mydata1', JSON.stringify(response.data[0]));
                navigate('/dashboard');
            } else {
                setError('Login failed. Invalid credentials.');
            }
        }).catch(err => {
            setLoading(false);
            setError('Login failed. Please check your credentials and try again.');
            console.error("Login API error:", err);
        });
    };

    return (
        <div className="login-container">
            <div className="login-wrapper">
                <div className="login-welcome-section">
                    <div className="login-logo">
                        <span role="img" aria-label="leaf">🌿</span>
                        <h1>Tech Farm</h1>
                    </div>
                    <h2>Admin Panel</h2>
                    <p>Manage your agricultural ecosystem with precision and ease.</p>
                </div>
                <div className="login-form-section">
                    <form onSubmit={handleLogin} className="login-form">
                        <h3>Admin Login</h3>
                        <p className="form-subtitle">Welcome back! Please enter your details.</p>
                        
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required />
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="password-input-wrapper">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    id="password" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                    placeholder="Enter your password" 
                                    required 
                                />
                                <button 
                                    type="button" 
                                    className="password-toggle-btn" 
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div className="form-options">
                            <Link to="/forgot-password" className="forgot-password-link">Forgot Password?</Link>
                        </div>

                        {error && <p className="error-message">{error}</p>}

                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? <div className="spinner"></div> : 'Sign In'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Login;