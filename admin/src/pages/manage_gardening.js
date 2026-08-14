import React, { useState, useEffect } from "react";
import Axios from 'axios';
import { useNavigate } from "react-router-dom";
import './style/ManageGardening.css';

function Manage_gardening() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredList, setFilteredList] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editGardening, setEditGardening] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    subtitle: '',
    subdescription: '',
    file: null,
  });
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchGardening();
  }, []);

  useEffect(() => {
    const results = list.filter((item) =>
      item.post_title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredList(results);
  }, [searchTerm, list]);

  const fetchGardening = () => {
    Axios.get('http://localhost:1137/api/gardening_fetch').then(response => {
      setList(response.data);
    });
  };

  const openEditModal = (id) => {
    Axios.post('http://localhost:1137/api/get_gardening_fetch', { id: id }).then(response => {
      setEditGardening(response.data[0]);
      setModalOpen(true);
    });
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditGardening(null);
    setImagePreview(null);
    setShowConfirm(false);
    setUploadData({
      title: '',
      description: '',
      subtitle: '',
      subdescription: '',
      file: null,
    });
  };

  const showNotification = (message, isSuccess = true) => {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 24px;
      border-radius: 8px;
      background-color: ${isSuccess ? '#4caf50' : '#f44336'};
      color: white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 30000;
      animation: slideIn 0.3s ease;
    `;
    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 20px;">${isSuccess ? '✓' : '✕'}</span>
        <span>${message}</span>
      </div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
  };

  const initiateDelete = (id) => {
    setDeleteId(id);
    setShowConfirm(true);
  };

  const handleConfirmDelete = () => {
    if (!deleteId) return;

    const originalList = [...list];
    const updatedList = list.filter((item) => item._id !== deleteId);
    setList(updatedList);
    setShowConfirm(false);

    Axios.delete(`http://localhost:1137/api/posts/${deleteId}`)
      .then(() => {
        showNotification("Gardening item deleted successfully!");
        setDeleteId(null);
      })
      .catch(() => {
        showNotification("Error during deletion. Please try again.", false);
        setList(originalList);
      });
  };

  const onupdate = (e) => {
    e.preventDefault();
    Axios.post('http://localhost:1137/api/updated_gardening', {
      id: editGardening._id,
      post_title1: e.target.post_title1.value,
      post_description1: e.target.post_description1.value,
      post_subtitle1: e.target.post_subtitle1.value,
      post_subdescription1: e.target.post_subdescription1.value
    }).then(() => {
      showNotification('Gardening item updated successfully!');
      closeModal();
      fetchGardening();
    }).catch(() => {
      showNotification('Error updating gardening item. Please try again.', false);
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadData(prev => ({ ...prev, file }));
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const postNewGardening = () => {
    const { title, description, subtitle, subdescription, file } = uploadData;
    if (!title || !description) {
      showNotification("Please fill in the title and description.", false);
      return;
    }
    
    setUploading(true);
    const current = new Date();
    const upload_date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;
    const type = 3; // type for gardening

    let data = new FormData();
    if (file) {
      data.append('G_image', file);
    }
    data.append('G_title', title);
    data.append('G_description', description);
    data.append('G_subtitle', subtitle || '');
    data.append('G_subdescription', subdescription || '');
    data.append('upload_date', upload_date);
    data.append('type', type);

    Axios.post('http://localhost:1137/api/upload_gardening', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(response => {
      if (response.data.message) {
        showNotification("Gardening item uploaded successfully!");
        fetchGardening();
        closeModal();
      }
    }).catch(() => {
      showNotification("Failed to upload gardening item. Please try again.", false);
    }).finally(() => {
      setUploading(false);
    });
  };

  return (
    <div className="manage-gardening-page">
          <div className="header-row flex-row-space-between">
            <h2>Manage Gardening</h2>
            <div className="button-count-container">
              <button className="add-gardening-btn" onClick={() => setModalOpen('upload')}>
                + Upload Gardening Item
              </button>
              <span className="gardening-count">
                Showing: {filteredList.length} / {list.length}
              </span>
            </div>
          </div>

          <div className="card-header-actions">
            <div className="search-bar-container">
              <i className="fa fa-search search-icon"></i>
              <input
                type="text"
                placeholder="Search by title..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-body table-responsive-wrapper">
              <div className="table-container">
                <table className="gardening-table">
                  <thead>
                  <tr>
                    <th>No.</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Sub-Title</th>
                    <th>Sub-Description</th>
                    <th>Upload Date</th>
                    <th>Edit</th>
                    <th>Delete</th>
                  </tr>
                  </thead>
                  <tbody>
                    {filteredList.length > 0 ? (
                      filteredList.map((val, index) => (
                        <tr key={val._id}>
                          <td>{index + 1}</td>
                          <td><input type="text" readOnly value={val.post_title} className="input-title" /></td>
                          <td><textarea readOnly rows={4} className="textarea-description" value={val.post_decrisption || ''} /></td>
                          <td><input type="text" readOnly value={val.post_subtitle || ''} className="input-title" /></td>
                          <td><textarea readOnly rows={4} className="textarea-description" value={val.post_subdecrisption || ''} /></td>
                          <td>{val.post_upload_date}</td>
                          <td>
                            <button className="btn btn-edit" onClick={() => openEditModal(val._id)}>
                              Edit
                            </button>
                          </td>
                          <td>
                            <button className="btn btn-delete" onClick={() => initiateDelete(val._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="text-center p-5">
                          {searchTerm ? "No gardening items match your search." : "No gardening items found."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {modalOpen === true && editGardening && (
            <div className="modal-overlay">
              <div className="modal-content modal-scrollable" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h5>Edit Gardening Item</h5>
                  <button className="close-btn" onClick={closeModal}>&times;</button>
                </div>
                <div className="modal-body">
                  <form className="edit-form" onSubmit={onupdate}>
                    <input type="hidden" name="id" value={editGardening._id} />
                    <label>Title:</label>
                    <input type="text" name="post_title1" defaultValue={editGardening.post_title} required />
                    <label>Description:</label>
                    <textarea name="post_description1" defaultValue={editGardening.post_decrisption} required rows={3} />
                    <label>Sub-Title:</label>
                    <input type="text" name="post_subtitle1" defaultValue={editGardening.post_subtitle} />
                    <label>Sub-Description:</label>
                    <textarea name="post_subdescription1" defaultValue={editGardening.post_subdecrisption} rows={3} />
                    <div className="modal-buttons">
                      <button type="button" onClick={closeModal}>Cancel</button>
                      <button type="submit">Update</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {modalOpen === "upload" && (
            <div className="modal-overlay" onClick={closeModal}>
              <div className="modal-content modal-scrollable gardening-upload-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <div className="modal-title-section">
                    <h5>Upload New Gardening Item</h5>
                    <p className="modal-subtitle">Add a new gardening item to your inventory</p>
                  </div>
                  <button className="close-btn" onClick={closeModal} aria-label="Close modal">
                    &times;
                  </button>
                </div>

                <div className="modal-body">
                  <div className="modal-form-container">
                    <div className="form-grid">
                      <div className="form-fields">
                        <div className="form-group">
                          <label className="form-label required">
                            Title<span className="required-asterisk">*</span>
                          </label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Enter title"
                            value={uploadData.title}
                            onChange={(e) => setUploadData((prev) => ({ ...prev, title: e.target.value }))}
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label required">
                            Description<span className="required-asterisk">*</span>
                          </label>
                          <textarea
                            rows="4"
                            className="form-textarea"
                            placeholder="Enter description"
                            value={uploadData.description}
                            onChange={(e) => setUploadData((prev) => ({ ...prev, description: e.target.value }))}
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Subtitle (Optional)</label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Enter subtitle"
                            value={uploadData.subtitle}
                            onChange={(e) => setUploadData((prev) => ({ ...prev, subtitle: e.target.value }))}
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Subdescription (Optional)</label>
                          <textarea
                            rows="3"
                            className="form-textarea"
                            placeholder="Enter subdescription"
                            value={uploadData.subdescription}
                            onChange={(e) => setUploadData((prev) => ({ ...prev, subdescription: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="image-upload-section">
                        <label className="form-label">Image (Optional)</label>
                        <div className="file-upload-container">
                          {!imagePreview ? (
                            <div className="file-upload-area">
                              <div className="upload-icon">📷</div>
                              <p className="upload-text">Click to upload image</p>
                              <p className="upload-subtext">PNG, JPG, JPEG up to 10MB</p>
                              <input
                                type="file"
                                className="file-input"
                                accept="image/*"
                                onChange={handleFileChange}
                              />
                            </div>
                          ) : (
                            <div className="image-preview-container">
                              <img src={imagePreview} alt="Preview" className="image-preview" />
                              <div className="image-overlay">
                                <button
                                  type="button"
                                  className="change-image-btn"
                                  onClick={() => document.querySelector(".file-input").click()}
                                >
                                  Change Image
                                </button>
                                <button
                                  type="button"
                                  className="remove-image-btn"
                                  onClick={() => {
                                    setImagePreview(null);
                                    setUploadData((prev) => ({ ...prev, file: null }));
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                              <input
                                type="file"
                                className="file-input hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={closeModal}
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      onClick={postNewGardening} 
                      disabled={uploading || !uploadData.title || !uploadData.description}
                    >
                      {uploading ? (
                        <>
                          <span className="loading-spinner"></span>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <span className="upload-icon">⬆</span>
                          Upload Item
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Confirmation Modal */}
          {showConfirm && (
            <div className="modal-overlay">
              <div className="modal-content confirm-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h5>Confirm Deletion</h5>
                </div>
                <div className="modal-body">
                  <div className="delete-icon"><i className="fa fa-trash-o"></i></div>
                  <p>Are you sure you want to delete this item? This action cannot be undone.</p>
                </div>
                <div className="modal-buttons">
                  <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                  <button className="btn btn-delete-confirm" onClick={handleConfirmDelete}>Delete</button>
                </div>
              </div>
            </div>
          )}
    </div>
  );
}

export default Manage_gardening;