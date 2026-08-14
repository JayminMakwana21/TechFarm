import React, { useState } from "react";
import Axios from 'axios';
import './style/Profile.css'; // New CSS file

function Profile() {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Assuming admin data is stored in localStorage after login
  const admin = JSON.parse(localStorage.getItem('mydata1'));

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  if (!admin) {
    // Handle case where admin is not logged in
    return (
      <div className="profile-container">
        <h2>Please log in to view your profile.</h2>
      </div>
    );
  }

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (newPassword !== confirmPassword) {
      setMessage({ text: "New passwords do not match.", type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
        setMessage({ text: "Password should be at least 6 characters long.", type: 'error' });
        return;
    }

    Axios.post('http://localhost:1137/api/change_password', {
      u_email: admin.u_email,
      u_password: currentPassword,
      new_pass: newPassword
    }).then((response) => {
      if (response.data.msg) {
        setMessage({ text: response.data.msg, type: 'error' });
      } else {
        setMessage({ text: "Password updated successfully!", type: 'success' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    }).catch(error => {
      setMessage({ text: "An error occurred. Please try again.", type: 'error' });
    });
  };

  return (
    <div className="profile-container">
      <div className="profile-grid">
        <div className="profile-card">
          <div className="profile-avatar-wrapper">
            <img src="/resources/assets/images/profile.png" alt="Admin Avatar" className="profile-avatar" />
          </div>
          <h2 className="profile-name">{admin.u_firstname || 'Admin User'}</h2>
          <p className="profile-email">{admin.u_email}</p>
          <div className="profile-role">Administrator</div>
        </div>

        <div className="profile-details-card">
          <div className="profile-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => setActiveTab('password')}
            >
              Change Password
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'overview' && (
              <div className="overview-tab">
                <h3 className="tab-title">Profile Details</h3>
                <div className="detail-row">
                  <span className="detail-label">Full Name</span>
                  <span className="detail-value">{admin.u_firstname || 'Admin User'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email Address</span>
                  <span className="detail-value">{admin.u_email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Role</span>
                  <span className="detail-value">Administrator</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Account Status</span>
                  <span className="detail-value status-active">Active</span>
                </div>
              </div>
            )}

            {activeTab === 'password' && (
              <div className="password-tab">
                <h3 className="tab-title">Change Password</h3>
                <form onSubmit={handlePasswordChange}>
                  <div className="form-group">
                    <label htmlFor="currentPassword">Current Password</label>
                    <input 
                      type="password" 
                      id="currentPassword" 
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="newPassword">New Password</label>
                    <input 
                      type="password" 
                      id="newPassword" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <input 
                      type="password" 
                      id="confirmPassword" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required 
                    />
                  </div>
                  {message.text && (
                    <div className={`form-message ${message.type}`}>
                      {message.text}
                    </div>
                  )}
                  <button type="submit" className="btn-update-password">Update Password</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;