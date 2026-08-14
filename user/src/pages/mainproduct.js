import React, { useEffect, useState } from "react";
import { Link, useLocation } from 'react-router-dom';
import Searchbar from "../component/searchbar";
import Axios from 'axios'
import Addreview from "./addreview";
import { FaBolt, FaShoppingCart, FaSignInAlt, FaExclamationTriangle, FaAlignLeft, FaStar } from 'react-icons/fa';
import Showreview from "./showreview";
import '../agriculture-theme.css'; // Keep for global styles
import '../styles/mainproduct.css'; // Import new component-specific styles

function Mainproduct() {
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartMessage, setCartMessage] = useState('');
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);
  const [cartItemCount, setCartItemCount] = useState(0);

  const handleReviewAdded = () => {
    setReviewRefreshKey(oldKey => oldKey + 1);
    // You could also show a success message here
  };
  
  const location = useLocation();
  const _id = location.state?.prid;

  const fetchCartCount = () => {
    const user = JSON.parse(localStorage.getItem('mydata'));
    if (user && user.u_email) {
      // This assumes you have an endpoint that returns the cart item count.
      Axios.get('http://localhost:1137/api/cart/count', { params: { u_email: user.u_email } })
        .then(response => {
          if (response.data && typeof response.data.count !== 'undefined') {
            setCartItemCount(response.data.count);
          }
        })
        .catch(err => {
          // It's okay to fail silently here, the count just won't show.
          console.error("Error fetching cart count:", err);
        });
    }
  };

  useEffect(() => {
    if (!_id) {
      setError("No product ID provided.");
      setLoading(false);
      return;
    }
    setLoading(true);
    // Use the correct POST endpoint that fetches from the 'products' collection
    Axios.post('http://localhost:1137/api/get_product_fetch', { id: _id })
      .then((response) => {
        if (response.data && response.data.length > 0) {
          setProduct(response.data[0]);
        } else {
          setError("Product not found.");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching product:", err);
        setError("Failed to load product details. Please try again later.");
        setLoading(false);
      });
    fetchCartCount();
  }, [_id]);

  const handleQuantityChange = (amount) => {
    setQuantity(prev => {
      const newQuantity = prev + amount;
      if (newQuantity < 1) return 1;
      if (newQuantity > 10) return 10; // Max quantity limit
      return newQuantity;
    });
  };

  const addtocart = () => {
    const user = JSON.parse(localStorage.getItem('mydata'));
    if (!user) {
      setCartMessage("Please log in to add items to your cart.");
      return;
    }

    const cartData = {
      _id: product._id,
      initval: product.price, // Use 'price' from Product schema
      num: quantity,
      u_email: user.u_email,
      currentval: product.price * quantity,
      product_title: product.title, // Use 'title' from Product schema
      product_image: product.image_file // Use 'image_file' from Product schema
    };

    Axios.post('http://localhost:1137/api/addtocart', cartData)
      .then((response) => {
        if (response.data.msg) {
          setCartMessage(response.data.msg);
        } else {
          setCartMessage("Product added to cart successfully!");
        }
        fetchCartCount(); // Re-fetch cart count after adding an item
        setTimeout(() => setCartMessage(''), 3000); // Message disappears after 3 seconds
      })
      .catch(err => {
        console.error("Error adding to cart:", err);
        setCartMessage("Could not add product to cart.");
        setTimeout(() => setCartMessage(''), 3000);
      });
  };

  if (loading) {
    return (
      <>
        <Searchbar />
        <div className="status-container">
          <div className="loading-spinner"></div>
          <p>Loading Product...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Searchbar />
        <div className="status-container error-container">
          <FaExclamationTriangle />
          <h3>Error</h3>
          <p>{error}</p>
          <Link to="/product" className="agriculture-btn">Back to Products</Link>
        </div>
      </>
    );
  }

  if (!product) {
    return <Searchbar />; // Or a "Product not found" component
  }

  const user = JSON.parse(localStorage.getItem('mydata'));
  const totalPrice = product.price * quantity;

  return (
    <>
      <Searchbar />
      <div className="agriculture-container" style={{ background: '#F8F9FA', padding: '50px 20px' }}>
        <div className="product-main-card" style={{
          maxWidth: '1200px',
          margin: '0 auto',
          background: 'white',
          borderRadius: '20px',
          boxShadow: '0 15px 40px rgba(0,0,0,0.1)',
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: '50px',
          padding: '40px',
          overflow: 'hidden'
        }}>
          {/* Left Column: Image */}
          <div className="product-image-gallery" style={{
            borderRadius: '15px',
            overflow: 'hidden',
            boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
          }}>
            <img
              src={`http://localhost:1137/public/${product.image_file}`}
              alt={product.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.4s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/600x600/4CAF50/white?text=${encodeURIComponent(product.title)}`;
              }}
            />
          </div>

          {/* Right Column: Details */}
          <div className="product-details-main">
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: '700',
              color: 'var(--agriculture-primary)',
              lineHeight: '1.3',
              marginBottom: '20px'
            }}>{product.title}</h1>
            
            <div className="price-section" style={{
              background: 'var(--agriculture-light)',
              padding: '20px',
              borderRadius: '12px',
              marginBottom: '30px'
            }}>
              <p style={{
                fontSize: '2.2rem',
                fontWeight: 'bold',
                color: 'var(--agriculture-secondary)',
                margin: 0
              }}>₹{totalPrice.toFixed(2)}</p>
              <p style={{
                fontSize: '1rem',
                color: '#777',
                margin: '5px 0 0 0'
              }}>(₹{product.price} / item)</p>
            </div>

            <div className="quantity-selector" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              marginBottom: '30px'
            }}>
              <label style={{ fontSize: '1.1rem', fontWeight: '600', color: '#333' }}>Quantity:</label>
              <div style={{ display: 'flex', alignItems: 'center', border: '2px solid var(--agriculture-light)', borderRadius: '25px' }}>
                <button onClick={() => handleQuantityChange(-1)} className="quantity-btn" style={{ background: 'transparent', border: 'none', padding: '10px 15px', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--agriculture-primary)' }}>-</button>
                <span className="quantity-display" style={{ padding: '0 15px', fontSize: '1.2rem', fontWeight: 'bold' }}>{quantity}</span>
                <button onClick={() => handleQuantityChange(1)} className="quantity-btn" style={{ background: 'transparent', border: 'none', padding: '10px 15px', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--agriculture-primary)' }}>+</button>
              </div>
            </div>

            <div className="action-buttons" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              {user ? (
                <>
                  <Link to="/Reg" state={{ product: product, quantity: quantity, totalPrice: totalPrice }}>
                    <button className="agriculture-btn btn-buy-now">
                      <FaBolt /> Buy Now
                    </button>
                  </Link>
                  <button className="agriculture-btn btn-add-to-cart" onClick={addtocart}>
                    <FaShoppingCart /> Add to Cart
                  </button>
                  <Link to="/Cart">
                    <button className="agriculture-btn btn-go-to-cart">
                      <FaShoppingCart /> Go to Cart
                      {cartItemCount > 0 && <span className="cart-count-badge">{cartItemCount}</span>}
                    </button>
                  </Link>
                </>
              ) : (
                <Link to="/login">
                  <button className="agriculture-btn btn-login-purchase">
                    <FaSignInAlt /> Login to Purchase
                  </button>
                </Link>
              )}
            </div>
            {cartMessage && (
              <div className="cart-message" style={{
                marginTop: '20px',
                padding: '12px 20px',
                borderRadius: '8px',
                background: cartMessage.includes('successfully') ? 'var(--agriculture-light)' : '#fff3cd',
                color: cartMessage.includes('successfully') ? 'var(--agriculture-primary)' : '#856404',
                fontWeight: '600',
                animation: 'fadeIn 0.5s',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '15px'
              }}>
                <span>{cartMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Description & Reviews Section */}
        <div className="product-info-container" style={{ maxWidth: '1200px', margin: '50px auto 0' }}>
          {/* Description Section */}
          <div className="info-section" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 15px 40px rgba(0,0,0,0.1)', padding: '40px', marginBottom: '40px' }}>
            <h2 className="section-title">
              <FaAlignLeft /> Description
            </h2>
            <div className="description-content" style={{ lineHeight: '1.8', color: '#555', paddingTop: '20px' }}>
              <p style={{ marginBottom: '20px' }}>{product.description || ''}</p>
              {product.extra_description && <p>{product.extra_description}</p>}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="info-section" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 15px 40px rgba(0,0,0,0.1)', padding: '40px' }}>
            <h2 className="section-title">
              <FaStar /> Reviews
            </h2>
            <div className="reviews-content" style={{ paddingTop: '20px' }}>
              <Showreview prid={_id} key={reviewRefreshKey} />
              {user && <Addreview prid={_id} onReviewAdded={handleReviewAdded} />}
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 992px) {
          .product-main-card {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}

export default Mainproduct