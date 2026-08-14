import React, { useState, useRef } from "react";
import Axios from "axios";
import Searchbar from "../component/searchbar";
import { Link, useNavigate } from "react-router-dom";
import { Form } from 'semantic-ui-react';
import { useForm } from "react-hook-form";
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import './styles/login.css';

function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();
  const notificationTimeoutRef = useRef(null);

  const showNotification = (message, type = 'error') => {
    // Clear any existing timeout to prevent it from closing a new notification prematurely
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    setNotification({ message, type });
    // Set a new timeout and store its ID
    notificationTimeoutRef.current = setTimeout(() => {
      setNotification(null);
    }, 5000); // Increased to 5s for better readability
  };

  // Add a handler to close the notification manually
  const handleCloseNotification = () => {
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    setNotification(null);
  };

  const signup = () => { // Renamed from singin
    navigate("/Registration");
  }

  const onSubmit = (data) => {
    setLoading(true);
    Axios.post('http://localhost:1137/api/loginuser',
      { u_email: data.email, u_password: data.password }
    ).then((response) => {
      setLoading(false);
      if (response.data.msg) {
        showNotification(response.data.msg, 'error');
      }
      else {
        showNotification("Login Successful!", 'success');
        // Storing password in local storage is a security risk. It has been removed.
        let obj1 = { u_email: response.data[0].u_email, _id: response.data[0]._id, u_firstname: response.data[0].u_firstname, u_lastname: response.data[0].u_lastname, u_dob: response.data[0].u_dob, u_mob: response.data[0].u_mob, u_gender: response.data[0].u_gender, u_profile_pic: response.data[0].u_profile_pic };
        localStorage.setItem('mydata', JSON.stringify(obj1));
        setTimeout(() => {
          navigate("/");
        }, 1500);
      }
    }).catch((error) => {
      setLoading(false);
      showNotification("Login failed. Please try again.", 'error');
    });
  }

  const loginadmin = (data) => {
    setLoading(true);
    Axios.post('http://localhost:1137/api/loginadmin',
      { u_email: data.email, u_password: data.password }).then((response) => {
        setLoading(false);
        if (response.data.msg) {
          showNotification(response.data.msg, 'error');
        }
        else {
          showNotification("Admin Login Successful!", 'success');
          // Storing password in local storage is a security risk. It has been removed.
          let obj2 = { u_email: response.data[0].u_email, _id: response.data[0]._id, u_firstname: response.data[0].u_firstname };
          localStorage.setItem('mydata1', JSON.stringify(obj2));
          window.location.href = "http://localhost:3001/dashboard";
        }
      }).catch((error) => {
        setLoading(false);
        showNotification("Admin login failed. Please try again.", 'error');
      });
  }

  return (
    <>
      <Searchbar />
      {notification && (
        <div className={`notification-popup ${notification.type} show`} role="alert">
          <div className="notification-popup-content">
            {notification.type === 'success' ? <FaCheckCircle className="notification-popup-icon" /> : <FaTimesCircle className="notification-popup-icon" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={handleCloseNotification} className="notification-close-btn">&times;</button>
        </div>
      )}
      <div className="login-page-container">
        <div className="container-modern">
          <div className="login-grid">
            {/* Left Side - Welcome Section */}
            <div className="welcome-section fade-in-up">
                <div className="bg-shape1"></div>
                <div className="bg-shape2"></div>
                <div className="welcome-content">
                  <i className="fa fa-leaf welcome-icon"></i>
                  <h2 className="welcome-title">
                    Welcome Back to
                    <span style={{ color: '#FFC107', display: 'block' }}>Tech-Farm</span>
                  </h2>
                  <p className="welcome-text">
                    Your gateway to modern agriculture solutions and expert farming guidance.
                  </p>
                  <div className="features-list">
                    {[
                      'Access to premium agricultural content',
                      'Connect with expert farmers',
                      'Get personalized farming advice',
                      'Track your farming progress'
                    ].map((feature, index) => (
                      <div key={index} className="feature-item">
                        <i className="fa fa-check-circle" style={{ color: '#FFC107', fontSize: '1.1rem' }}></i>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="modern-form slide-in-right">
                <div className="form-header">
                  <h1>Sign In</h1>
                  <p>Enter your credentials to access your account</p>
                </div>

                <Form onSubmit={handleSubmit(onSubmit)}>
                  <div className="form-group">
                    <label className="form-label">
                      <i className="fa fa-envelope"></i>
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your email address"
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Invalid email address"
                        }
                      })}
                    />
                    {errors.email && (
                      <div className="error-text">
                        <i className="fa fa-exclamation-circle"></i>
                        {errors.email.message}
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <i className="fa fa-lock"></i>
                      Password
                    </label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        placeholder="Enter your password"
                        {...register("password", {
                          required: "Password is required",
                          minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters"
                          }
                        })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="password-toggle-btn"
                      >
                        <i className={`fa fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                      </button>
                    </div>
                    {errors.password && (
                      <div className="error-text">
                        <i className="fa fa-exclamation-circle"></i>
                        {errors.password.message}
                      </div>
                    )}
                  </div>

                  <div className="form-options">
                    <label className="remember-me">
                      <input type="checkbox" />
                      Remember me
                    </label>
                    <Link to="/Forgotpassword" className="forgot-password-link">
                      Forgot Password?
                    </Link>
                  </div>

                  <div className="login-actions">
                    <button type="submit" className="btn-agriculture" disabled={loading}>
                      {loading ? (
                        <>
                          <div className="loading-spinner"></div>
                          Signing In...
                        </>
                      ) : (
                        <>
                          <i className="fa fa-sign-in"></i>
                          Sign In as User
                        </>
                      )}
                    </button>

                    <button type="button" onClick={handleSubmit(loginadmin)} className="btn-agriculture-outline" disabled={loading}>
                      <i className="fa fa-user-shield"></i>
                      Admin Login
                    </button>
                  </div>

                  <div className="signup-section">
                    <p>Don't have an account yet?</p>
                    <button type="button" onClick={signup} className="btn-signup">
                      <i className="fa fa-user-plus"></i>
                      Create New Account
                    </button>
                  </div>
                </Form>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .container-modern > div {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
          
          .modern-form {
            padding: 30px 20px !important;
          }
          
          .fade-in-up div:first-child {
            padding: 40px 30px !important;
          }
          
          h2 {
            font-size: 2rem !important;
          }
          
          h1 {
            font-size: 1.8rem !important;
          }
        }
        
        .form-control:focus {
          border-color: #4CAF50 !important;
          box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.1) !important;
        }
        
        input[type="checkbox"] {
          accent-color: #4CAF50;
        }
      `}</style>
    </>
  );
}

export default Login;