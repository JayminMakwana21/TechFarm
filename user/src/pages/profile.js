import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Axios from 'axios';
import { useForm } from "react-hook-form";
import './styles/Profile.css';
import { FaUser, FaEnvelope, FaPhone, FaBirthdayCake, FaVenusMars, FaSignOutAlt, FaKey, FaCamera, FaCheckCircle } from 'react-icons/fa';
import Searchbar from "../component/searchbar";

function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [formMessage, setFormMessage] = useState(null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('mydata')));
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm({
    mode: 'onBlur'
  });
  const newPasswordValue = watch("new_pass");

  useEffect(() => {
    if (!user) {
      window.location = "/login";
    }
  }, [user]);

  if (!user) return null;

  const logout = () => {
    setShowLogoutPopup(true);
    localStorage.clear();
    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  const onPasswordChange = (data) => {
    setLoading(true);
    setFormMessage(null);

    if (data.new_pass !== data.renew_pass) {
      setFormMessage({ type: 'error', text: 'New passwords do not match.' });
      setLoading(false);
      return;
    }

    Axios.post('http://localhost:1137/api/change_password', {
      u_password: data.current_password,
      u_email: user.u_email,
      new_pass: data.new_pass
    })
      .then((response) => {
        setLoading(false);
        if (response.data.msg) {
          setFormMessage({ type: 'error', text: 'Incorrect current password. Please try again.' });
        } else {
          setFormMessage({ type: 'success', text: 'Password updated successfully!' });
          reset(); // Clear the form
        }
      })
      .catch(err => {
        setLoading(false);
        setFormMessage({ type: 'error', text: 'An error occurred. Please try again.' });
        console.error("Password change error:", err);
      });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCancelUpload = () => {
    setProfilePicFile(null);
    setProfilePicPreview(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!profilePicFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('profile_pic', profilePicFile);
    formData.append('u_email', user.u_email);

    try {
      const response = await Axios.post('http://localhost:1137/api/upload_profile_picture', formData);
      localStorage.setItem('mydata', JSON.stringify(response.data.user));
      setUser(response.data.user);
      alert('Profile picture updated!');
    } catch (error) {
      alert('Failed to upload profile picture.');
    } finally {
      setIsUploading(false);
      setProfilePicFile(null);
      setProfilePicPreview(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      return dateString; // Return original string if formatting fails
    }
  };

  return (
    <>
      {showLogoutPopup && (
        <div className="logout-popup">
          <div className="logout-popup-content">
            <FaCheckCircle className="logout-popup-icon" />
            <span>Logout Successful!</span>
          </div>
        </div>
      )}
      <Searchbar />
      <div className="profile-page-container">
        <div className="profile-layout">
          {/* Left Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-avatar-wrapper">
              <img
                src={profilePicPreview || (user.u_profile_pic ? `http://localhost:1137/public/${user.u_profile_pic}` : "/resource/images/profile.png")}
                alt="Profile"
                className="profile-avatar"
              />
              <label htmlFor="profile-pic-upload" className="profile-pic-edit-btn">
                <FaCamera />
              </label>
              <input id="profile-pic-upload" type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </div>

            {profilePicFile && (
              <div className="profile-pic-actions">
                <button onClick={handleUpload} className="save-pic-btn" disabled={isUploading}>
                  {isUploading ? 'Saving...' : 'Save Picture'}
                </button>
                <button onClick={handleCancelUpload} className="cancel-pic-btn" disabled={isUploading}>
                  Cancel
                </button>
              </div>
            )}

            <h2 className="profile-name">{user.u_firstname}</h2>
            <p className="profile-email">{user.u_email}</p>
            <button className="logout-btn" onClick={logout}>
              <FaSignOutAlt /> Logout
            </button>
          </aside>

          {/* Main Content */}
          <main className="profile-main-content">
            <div className="profile-tabs">
              <button
                className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <FaUser /> Overview
              </button>
              <button
                className={`tab-button ${activeTab === 'password' ? 'active' : ''}`}
                onClick={() => setActiveTab('password')}
              >
                <FaKey /> Change Password
              </button>
            </div>

            <div className="tab-content">
              {/* Overview Pane */}
              <div className={`tab-pane ${activeTab === 'overview' ? 'active' : ''}`}>
                <h3 className="section-title">Profile Details</h3>
                <div className="profile-details-grid">
                  <div className="detail-item">
                    <FaUser className="detail-icon" />
                    <div>
                      <p className="detail-label">Full Name</p>
                      <p className="detail-value">{user.u_firstname}</p>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaEnvelope className="detail-icon" />
                    <div>
                      <p className="detail-label">Email</p>
                      <p className="detail-value">{user.u_email}</p>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaPhone className="detail-icon" />
                    <div>
                      <p className="detail-label">Phone</p>
                      <p className="detail-value">{user.u_mob || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaBirthdayCake className="detail-icon" />
                    <div>
                      <p className="detail-label">Date of Birth</p>
                      <p className="detail-value">{formatDate(user.u_dob)}</p>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaVenusMars className="detail-icon" />
                    <div>
                      <p className="detail-label">Gender</p>
                      <p className="detail-value">{user.u_gender || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Change Password Pane */}
              <div className={`tab-pane ${activeTab === 'password' ? 'active' : ''}`}>
                <h3 className="section-title">Change Password</h3>
                <form onSubmit={handleSubmit(onPasswordChange)} className="profile-form">
                  {formMessage && (
                    <div className={`form-message ${formMessage.type}`}>
                      {formMessage.text}
                    </div>
                  )}
                  <div className="form-group">
                    <label htmlFor="current_password">Current Password</label>
                    <input
                      id="current_password"
                      type="password"
                      {...register("current_password", { required: "Current password is required." })}
                    />
                    {errors.current_password && <p className="error-text">{errors.current_password.message}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="new_pass">New Password</label>
                    <input
                      id="new_pass"
                      type="password"
                      {...register("new_pass", {
                        required: "New password is required.",
                        minLength: { value: 8, message: "Password must be at least 8 characters." }
                      })}
                    />
                    {errors.new_pass && <p className="error-text">{errors.new_pass.message}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="renew_pass">Confirm New Password</label>
                    <input
                      id="renew_pass"
                      type="password"
                      {...register("renew_pass", {
                        required: "Please confirm your new password.",
                        validate: value => value === newPasswordValue || "The new passwords do not match."
                      })}
                    />
                    {errors.renew_pass && <p className="error-text">{errors.renew_pass.message}</p>}
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="submit-btn" disabled={loading}>
                      {loading ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
export default Profile;