import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Axios from 'axios';
import './style/ForgotPassword.css';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    const handleForgotPassword = (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', type: '' });

        if (!email) {
            setMessage({ text: 'Please enter your email address.', type: 'error' });
            setLoading(false);
            return;
        }

        // This endpoint is from your user-side app. Ensure it works for admins too.
        Axios.post("http://localhost:1137/api/forgot_password", { u_email: email })
            .then((response) => {
                setLoading(false);
                if (response.data.message) {
                    // Assuming the API sends a success message
                    setMessage({ text: 'If an account with that email exists, a password reset link has been sent.', type: 'success' });
                } else {
                    // Generic message for security (doesn't reveal if email exists)
                    setMessage({ text: 'If an account with that email exists, a password reset link has been sent.', type: 'success' });
                }
            })
            .catch(err => {
                setLoading(false);
                setMessage({ text: 'An error occurred. Please try again.', type: 'error' });
                console.error("Forgot Password API error:", err);
            });
    };

    return (
        <div className="forgot-password-container">
            <div className="forgot-password-wrapper">
                <div className="forgot-password-header">
                    <span role="img" aria-label="leaf">🌿</span>
                    <h2>Forgot Your Password?</h2>
                    <p>No worries! Enter your email and we'll send you a reset link.</p>
                </div>
                <form onSubmit={handleForgotPassword} className="forgot-password-form">
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input 
                            type="email" 
                            id="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            placeholder="Enter your registered email" 
                            required 
                        />
                    </div>

                    {message.text && (
                        <p className={`message ${message.type}`}>
                            {message.text}
                        </p>
                    )}

                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? <div className="spinner"></div> : 'Send Reset Link'}
                    </button>

                    <div className="back-to-login">
                        <Link to="/login">← Back to Login</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ForgotPassword;