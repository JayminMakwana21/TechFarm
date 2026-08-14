import React, { useEffect, useState } from 'react';
import Axios from 'axios';
import './style/Support.css'; // We'll create this new CSS file

function Support() {
  const [queryList, setQueryList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchQueries = () => {
    setLoading(true);
    Axios.get('http://localhost:1137/api/support_fetch')
      .then((response) => {
        setQueryList(response.data || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching support queries:', error);
        setLoading(false);
        alert('Failed to fetch support queries.');
      });
  };

  useEffect(() => {
    fetchQueries();
  }, []);

  useEffect(() => {
    const results = queryList.filter(
      (query) =>
        (query.setnamecontact &&
          query.setnamecontact.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (query.setemailcontact &&
          query.setemailcontact.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (query.setsubjectcontact &&
          query.setsubjectcontact.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredList(results);
  }, [searchTerm, queryList]);

  const handleDelete = (id) => {
    // Optimistically update the UI for a better user experience
    const originalList = [...queryList];
    setQueryList(queryList.filter((q) => q._id !== id));
    closeConfirmModal();

    Axios.delete(`http://localhost:1137/api/support/${id}`)
      .then(() => {
        // The UI is already updated, but you could show a notification here if desired.
        // showNotification('Query deleted successfully.');
      })
      .catch((error) => {
        console.error('Error deleting query:', error);
        alert('Failed to delete query. Reverting changes.');
        // Revert UI if the API call fails
        setQueryList(originalList);
      });
  };

  const openConfirmModal = (id) => {
    setDeleteId(id);
    setShowConfirm(true);
  };

  const closeConfirmModal = () => {
    setShowConfirm(false);
    setDeleteId(null);
  };

  const confirmAction = () => {
    handleDelete(deleteId);
  };

  return (
    <div className="support-page-container">
      <div className="support-header">
        <h2>Support Queries</h2>
        <span className="query-count">
          Showing: {filteredList.length} / {queryList.length} queries
        </span>
      </div>

      <div className="search-bar-container">
        <i className="fa fa-search search-icon"></i>
        <input
          type="text"
          placeholder="Search by name, email, or subject..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="query-list">
        {loading ? (
          <p>Loading queries...</p>
        ) : filteredList.length > 0 ? (
          filteredList.map((query) => (
            <div className="query-card" key={query._id}>
              <div className="query-card-header">
                <div className="query-author">
                  <span className="author-name">{query.setnamecontact}</span>
                  <a href={`mailto:${query.setemailcontact}`} className="author-email">
                    {query.setemailcontact}
                  </a>
                  <a href={`tel:${query.setphonecontact}`} className="author-phone">
                    {query.setphonecontact}
                  </a>
                </div>
              </div>
              <div className="query-card-body">
                <h5 className="query-subject">{query.setsubjectcontact}</h5>
                <p className="query-message">{query.setmessagecontact}</p>
              </div>
              <div className="query-card-footer">
                <button
                  className="btn btn-delete"
                  onClick={() => openConfirmModal(query._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data-message">
            {searchTerm
              ? 'No queries match your search.'
              : `No queries found.`}
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal-content confirm-modal-content">
            <div className="modal-header">
              <h5>Confirm Deletion</h5>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this query? This action cannot be undone.</p>
            </div>
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={closeConfirmModal}>
                Cancel
              </button>
              <button className="btn btn-delete-confirm" onClick={confirmAction}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Support;