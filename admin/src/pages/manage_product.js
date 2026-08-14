import React, { useEffect, useState } from "react";
import Axios from 'axios';
import { useNavigate } from "react-router-dom";
import './style/ManageProduct.css'; // Ensure you create this CSS file

function Manage_product() {
  const navigate = useNavigate();

  const [list, setList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredList, setFilteredList] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '', // Mapped to post_decrisption
    subtitle: '',
    subdescription: '', // Mapped to post_subdecrisption
    price: '',
    quantity: '', // Mapped to post_quantity
    file: null,
  });
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const results = list.filter((item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredList(results);
  }, [searchTerm, list]);

  const fetchProducts = () => {
    Axios.get('http://localhost:1137/api/product_fetch').then((response) => {
      setList(response.data);
    });
  };

  const openEditModal = (id) => {
    Axios.post('http://localhost:1137/api/get_product_fetch', { id: id }).then(response => {
      setEditProduct(response.data[0]);
      setModalOpen('edit');
    });
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditProduct(null);
    setImagePreview(null);
    setShowConfirm(false);
    setUploadData({
      title: '',
      description: '',
      subtitle: '',
      subdescription: '',
      price: '',
      quantity: '',
      file: null,
    });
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

    Axios.delete(`http://localhost:1137/api/products/${deleteId}`)
      .then(() => {
        showNotification("Product item deleted successfully!");
        setDeleteId(null);
      })
      .catch(() => {
        showNotification("Error during deletion. Please try again.", false);
        setList(originalList);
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

  const onupdate = (e) => {
    e.preventDefault();
    const price = e.target.price.value;
    const quantity = e.target.quantity.value;

    if (parseFloat(price) < 0 || parseInt(quantity, 10) < 0) {
      showNotification("Price and quantity cannot be negative.", false);
      return;
    }

    Axios.post('http://localhost:1137/api/updated_product', {
      id: editProduct._id,
      title: e.target.title.value,
      description: e.target.description.value,
      extradescription: e.target.extradescription.value,
      price: e.target.price.value,
      quantity: e.target.quantity.value,
      subtitle: e.target.subtitle.value,
      subdescription: e.target.subdescription.value
    }).then(() => {
      showNotification("Product updated successfully!");
      closeModal();
      fetchProducts();
    }).catch(() => {
      showNotification("Error updating product. Please try again.", false);
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadData(prev => ({ ...prev, file }));
      
      // Create image preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const postNewProduct = () => {
    const { title, description, subtitle, subdescription, price, quantity, file } = uploadData;
    if (!title || !description || !price || !quantity) {
      showNotification("Please fill all required fields.", false);
      return;
    }
    if (parseFloat(price) < 0 || parseInt(quantity, 10) < 0) {
      showNotification("Price and quantity cannot be negative.", false);
      return;
    }
    setUploading(true);
    const current = new Date();
    const upload_date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`; // This should be handled by server
    const type = 6; // type for product

    let data = new FormData();
    if (file) {
      data.append('P_image', file);
    }
    data.append('P_title', title);
    data.append('P_description', description);
    data.append('P_subtitle', subtitle || '');
    data.append('P_subdescription', subdescription || '');
    data.append('P_price', price);
    data.append('P_quantity', quantity);
    data.append('upload_date', upload_date); // Server should generate this
    data.append('type', type);

    Axios.post('http://localhost:1137/api/upload_product', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(response => {
      if (response.data.message) {
        showNotification("Product uploaded successfully!");
        fetchProducts();
        closeModal();
      }
    }).catch(() => {
      showNotification("Failed to upload product. Please try again.", false);
    }).finally(() => {
      setUploading(false);
    });
  };

  return (
    <div className="manage-product-page">
          <div className="header-row flex-row-space-between">
            <h2>Manage Product</h2>
            <div className="button-count-container">
              <button className="add-product-btn" onClick={() => setModalOpen('upload')}>
                + Upload Product
              </button>
              <span className="product-count">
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
                <table className="product-table">
                  <thead>
                  <tr>
                    <th>No.</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Subtitle</th>
                    <th>Sub-Description</th>
                    <th>Price</th>
                    <th>Quantity</th>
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
                          <td><input type="text" readOnly value={val.title} className="input-title" /></td>
                          <td><textarea readOnly rows={4} className="textarea-description" value={val.description || ''} /></td>
                          <td><input type="text" readOnly value={val.subtitle || ''} className="input-title" /></td>
                          <td><textarea readOnly rows={4} className="textarea-description" value={val.sub_description || ''} /></td>
                          <td>₹{val.price}</td>
                          <td>{val.quantity}</td>
                          <td>{val.upload_date}</td>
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
                        <td colSpan="9" className="text-center p-5">
                          {searchTerm ? "No products match your search." : "No products found."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Edit Modal */}
          {modalOpen === "edit" && editProduct && (
            <div className="modal-overlay" onClick={closeModal}>
              <div className="modal-content modal-scrollable product-upload-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h5>Edit Product</h5>
                  <button className="close-btn" onClick={closeModal}>&times;</button>
                </div>
                <div className="modal-body">
                  <form className="edit-form" onSubmit={onupdate} >
                    <input type="hidden" name="id" value={editProduct._id} />
                    <label>Title:</label>
                    <input type="text" name="title" defaultValue={editProduct.title} required />
                    <label>Description:</label>
                    <textarea name="description" defaultValue={editProduct.description} required rows={3} />
                    <label>Extra Description:</label>
                    <textarea name="extradescription" defaultValue={editProduct.extra_description} rows={3} />
                    <label>Subtitle:</label>
                    <input type="text" name="subtitle" defaultValue={editProduct.subtitle} />
                    <label>Sub-Description:</label>
                    <textarea name="subdescription" defaultValue={editProduct.sub_description} rows={3} />
                    <label>Price:</label>
                    <input type="number" name="price" defaultValue={editProduct.price} required min="0" step="0.01" />
                    <label>Quantity:</label>
                    <input type="number" name="quantity" defaultValue={editProduct.quantity} required min="0" step="1" />
                    <div className="modal-buttons">
                      <button type="button" onClick={closeModal}>Cancel</button>
                      <button type="submit">Update</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Upload Modal */}
          {modalOpen === "upload" && (
            <div className="modal-overlay" onClick={closeModal}>
              <div className="modal-content modal-scrollable product-upload-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <div className="modal-title-section">
                    <h5>Upload New Product</h5>
                    <p className="modal-subtitle">Add a new product to your inventory</p>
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

                        <div className="form-group">
                          <label className="form-label required">Price<span className="required-asterisk">*</span></label>
                          <input type="number" className="form-input" placeholder="0.00" value={uploadData.price} onChange={(e) => setUploadData((prev) => ({ ...prev, price: e.target.value }))} min="0" step="0.01" />
                        </div>

                        <div className="form-group">
                          <label className="form-label required">Quantity<span className="required-asterisk">*</span></label>
                          <input type="number" className="form-input" placeholder="0" value={uploadData.quantity} onChange={(e) => setUploadData((prev) => ({ ...prev, quantity: e.target.value }))} min="0" step="1" />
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
                      onClick={postNewProduct} 
                      disabled={uploading || !uploadData.title || !uploadData.description || !uploadData.price || !uploadData.quantity}
                    >
                      {uploading ? (
                        <>
                          <span className="loading-spinner"></span>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <span className="upload-icon">⬆</span>
                          Upload Product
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

export default Manage_product;
