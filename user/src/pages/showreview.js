import React, { useEffect, useState } from "react";
import axios from 'axios';
import '../styles/showreview.css'; // Import new styles

function Showreview({ prid }) {
  const [list, Setlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (prid) {
      setLoading(true);
      axios.get('http://localhost:1137/api/showreview', {
        params: { _id: prid }
      }).then((response) => {
        Setlist(response.data);
        setLoading(false);
      }).catch(error => {
        console.error("Error fetching reviews:", error);
        setLoading(false);
      });
    }
  }, [prid]);

  if (loading) {
    return <div className="loading-spinner" style={{ margin: '40px auto' }}></div>;
  }

  return (
    <div className="show-review-container">
      <h3 className="reviews-title">Product Reviews</h3>
      {list.length > 0 ? (
        <ul className="review-list">
          {list.map((val) => (
            <li key={val._id} className="review-card">
              <img src="/resource/images/profile.png" alt="User Avatar" className="review-avatar" />
              <div className="review-content">
                <div className="review-header">
                  <span className="review-author">{val.u_firstname}</span>
                  <span className="review-date">{val.upload_date}</span>
                </div>
                <p className="review-text">{val.reviews}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-reviews-message">Be the first to review this product!</p>
      )}
    </div>
  );
}

export default Showreview;