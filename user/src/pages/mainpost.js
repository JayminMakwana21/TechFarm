import React, { useEffect, useState } from 'react';
import Searchbar from '../component/searchbar';
import Axios from 'axios';
import { useLocation, Link } from 'react-router-dom';
import './styles/mainpost.css'; // New CSS file

function Mainpost() {
  const [postData, setPostData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const _id = location.state?.pl;

  useEffect(() => {
    if (!_id) {
      setError("No post ID provided.");
      setLoading(false);
      return;
    }

    setLoading(true);
    Axios.get('http://localhost:1137/api/mainpost', { params: { _id: _id } })
      .then((response) => {
        if (response.data && response.data.length > 0) {
          setPostData(response.data[0]);
        } else {
          setError("Post not found.");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching post:", err);
        setError("Failed to load the post. Please try again later.");
        setLoading(false);
      });
  }, [_id]);

  if (loading) {
    return (
      <>
        <Searchbar />
        <div className="status-container">
          <div className="loading-spinner"></div>
          <p>Loading Post...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Searchbar />
        <div className="status-container error-container">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Error</h3>
          <p>{error}</p>
          <Link to="/" className="agriculture-btn">Back to Home</Link>
        </div>
      </>
    );
  }

  if (!postData) {
    return <Searchbar />; // Should be covered by error state, but good fallback
  }

  return (
    <>
      <Searchbar />
      <div className="post-page-container">
        {/* Hero Section */}
        <div className="post-hero">
          <div className="container-modern">
            <h1 className="post-main-title">{postData.post_title}</h1>
            {postData.post_upload_date && (
              <p className="post-date">Published on: {postData.post_upload_date}</p>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="post-content-wrapper">
          <div className="post-card">
            {/* Main Image */}
            {postData.post_file && (
              <div className="post-image-container">
                <img
                  src={`http://localhost:1137/public/${postData.post_file}`}
                  alt={postData.post_title}
                  className="post-image"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}

            {/* Main Description */}
            <div className="post-section">
              <h2 className="post-section-title">Overview</h2>
              <p className="post-text">{postData.post_decrisption}</p>
              {postData.post_extradecrisption && (
                <p className="post-text">{postData.post_extradecrisption}</p>
              )}
            </div>

            {/* Sub-section */}
            {postData.post_subtitle && (
              <div className="post-section">
                <h3 className="post-section-subtitle">{postData.post_subtitle}</h3>
                <p className="post-text">{postData.post_subdecrisption}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default Mainpost