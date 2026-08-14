import React, { useEffect, useState } from "react";
import Axios from 'axios';
import './style/ManageReview.css'; // New CSS file

function Review() {
    const [list, setList] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredList, setFilteredList] = useState([]);

    useEffect(() => {
        Axios.get('http://localhost:1137/api/review_fetch')
            .then((response) => {
                setList(response.data);
            })
            .catch(error => {
                console.error("There was an error fetching the reviews!", error);
            });
    }, []);

    useEffect(() => {
        const results = list.filter(review =>
            (review.u_firstname && review.u_firstname.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (review.u_email && review.u_email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (review.reviews && review.reviews.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        setFilteredList(results);
    }, [searchTerm, list]);

    return (
        <div className="manage-review-page">
            <div className="header-row">
                <h2>Customer Reviews</h2>
                <span className="review-count">
                    Showing: {filteredList.length} / {list.length} reviews
                </span>
            </div>

            <div className="card-header-actions">
                <div className="search-bar-container">
                    <i className="fa fa-search search-icon"></i>
                    <input
                        type="text"
                        placeholder="Search by name, email, or comment..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="review-list">
                {filteredList.length > 0 ? (
                    filteredList.map(review => (
                        <div className="review-card" key={review._id}>
                            <div className="review-card-header">
                                <div className="review-author">
                                    <img src="/resources/assets/images/profile.png" alt="avatar" className="avatar" />
                                    <div className="author-info">
                                        <span className="author-name">{review.u_firstname}</span>
                                        <span className="author-email">{review.u_email}</span>
                                    </div>
                                </div>
                                <div className="review-date">{review.upload_date}</div>
                            </div>
                            <div className="review-card-body">
                                <p>{review.reviews}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="no-data-message">
                        {searchTerm ? 'No reviews match your search.' : 'No reviews found.'}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Review;