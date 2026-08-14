import React, { useEffect, useState } from "react";
import Axios from 'axios';
import './style/ManageUsers.css'; // New CSS file

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8); // Show 8 users per page

  useEffect(() => {
    Axios.get('http://localhost:1137/api/users_fetch')
      .then((response) => {
        // Assuming the API returns users sorted by registration date
        setUsers(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching users:", err);
        setError("Failed to fetch user information.");
        setLoading(false);
      });
  }, []);

  const filteredUsers = users.filter(user =>
    (user.u_firstname && user.u_firstname.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.u_lastname && user.u_lastname.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.u_email && user.u_email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // --- Pagination Logic ---
  const indexOfLastUser = currentPage * itemsPerPage;
  const indexOfFirstUser = indexOfLastUser - itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return <div className="manage-users-page"><p>Loading users...</p></div>;
  }

  if (error) {
    return <div className="manage-users-page"><p className="no-data-message">{error}</p></div>;
  }

  return (
    <div className="manage-users-page">
      <div className="users-header">
        <h2>Manage Users</h2>
        <span className="users-count">
          Showing: {filteredUsers.length} / {users.length} users
        </span>
      </div>

      <div className="users-search-bar">
        <i className="fa fa-search search-icon"></i>
        <input
          type="text"
          placeholder="Search by name or email..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {currentUsers.length > 0 ? (
        <div className="user-grid">
          {currentUsers.map((user) => (
            <div className="user-card" key={user._id}>
              <img src="/resources/assets/images/profile.png" alt="avatar" className="user-avatar" />
              <h4 className="user-name">{user.u_firstname} {user.u_lastname}</h4>
              <p className="user-email"><i className="fa fa-envelope"></i> {user.u_email}</p>
              {user.u_mob && <p className="user-phone"><i className="fa fa-phone"></i> {user.u_mob}</p>}
              <div className="user-details">
                <p><strong>Registered on:</strong> {user.reg_date ? new Date(user.reg_date).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-data-message">
          {searchTerm ? 'No users match your search.' : 'No users found.'}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination-container">
          <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} className="pagination-button">
            &laquo; Previous
          </button>
          <span className="pagination-info">
            Page {currentPage} of {totalPages}
          </span>
          <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} className="pagination-button">
            Next &raquo;
          </button>
        </div>
      )}
    </div>
  );
}

export default ManageUsers;
