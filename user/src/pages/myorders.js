import React, { useState, useEffect } from "react";
import Axios from "axios";
import Searchbar from "../component/searchbar";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./styles/myorder.css";
import { FaCheckCircle, FaTimesCircle, FaBoxOpen, FaCalendarAlt, FaRupeeSign, FaFileInvoice, FaExclamationTriangle, FaSpinner, FaShippingFast } from 'react-icons/fa';

function Myorders() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  let user = JSON.parse(localStorage.getItem("mydata")); 
  const navigate = useNavigate();
  const location = useLocation();
  const u_email = user?.u_email;

  useEffect(() => {
    if (location.state?.notification) {
      setNotification(location.state.notification);
      
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);

      // Clean up the location state and the timer
      const { notification, ...rest } = location.state;
      navigate(location.pathname, { state: rest, replace: true });
      
      return () => clearTimeout(timer);
    }
  }, [location, navigate]);

  useEffect(() => {
    if (u_email) {
      setLoading(true);
      setError(null);
      Axios.get("http://localhost:1137/api/myorders", {
        params: { u_email: u_email },
      })
        .then((response) => {
          if (Array.isArray(response.data) && response.data.length > 0) {
            // The backend now returns grouped orders, so we can use the data directly.
            setList(response.data);
          } else {
            // Handle empty or invalid response
            setList([]);
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching orders:", error);
          setError("Could not fetch your orders. Please try again later.");
          setLoading(false);
        });
    } else {
      setError("You must be logged in to see your orders.");
      setLoading(false);
    }
  }, [u_email]);

  const handleProductClick = (productId) => {
    // Navigate to the main product page with the correct state key
    navigate("/Mainproduct", { state: { prid: productId } });
  };

  const getStatusIcon = (status) => {
    const lowerStatus = status?.toLowerCase();
    switch (lowerStatus) {
      case 'processing':
        return <FaSpinner className="status-icon-processing" title="Processing" />;
      case 'shipped':
        return <FaShippingFast title="Shipped" />;
      case 'delivered':
        return <FaCheckCircle title="Delivered" />;
      case 'cancelled':
        return <FaTimesCircle title="Cancelled" />;
      default:
        return <FaBoxOpen title="Order Placed" />;
    }
  };
  if (loading) {
    return (
      <>
        <Searchbar />
        <div className="orders-container">
          <div className="status-container">
            <div className="loading-spinner"></div>
            <p>Loading your orders...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Searchbar />
        <div className="orders-container">
          <div className="status-container error">
            <FaExclamationTriangle size={40} />
            <h3>An Error Occurred</h3>
            <p>{error}</p>
            <Link to="/" className="agriculture-btn">
              Go to Homepage
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Searchbar />
      {notification && (
        <div className={`notification-banner ${notification.type}`}>
          {notification.type === 'success' ? <FaCheckCircle /> : <FaTimesCircle />}
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="close-btn">
            &times;
          </button>
        </div>
      )}
      <h1 className="orders-title">My Orders</h1>

      <div className="orders-container">
        {list.length > 0 ? list.map((order) => (
          <div className="order-group-card" key={order.order_id}>
            <header className="order-group-header">
              <div className="header-info">
                <FaBoxOpen />
                <div>
                  <strong>Order ID:</strong>
                  <span>{order.order_id}</span>
                </div>
              </div>
              <div className="header-info">
                <FaCalendarAlt />
                <div>
                  <strong>Placed on:</strong>
                  <span>{order.purchase_date}</span>
                </div>
              </div>
              <div className="header-info">
                <FaRupeeSign />
                <div>
                  <strong>Total:</strong>
                  <span>{(order.total_price || 0).toFixed(2)}</span>
                </div>
              </div>
              <div className="header-info status-info">
                {getStatusIcon(order.status)}
                <div>
                  <strong>Status:</strong>
                  <span className={`status-badge status-${order.status?.toLowerCase()}`}>{order.status || 'Processing'}</span>
                </div>
              </div>
              <Link to="/Recipe" state={{ orderId: order.order_id }} className="invoice-link">
                <FaFileInvoice /> View Invoice
              </Link>
            </header>
            <div className="order-items-container">
              {Array.isArray(order.items) && order.items.map((item) => (
                <div className="order-item-card" key={item._id || item.product_id} onClick={() => handleProductClick(item.product_id)}>
                  <img src={`http://localhost:1137/public/${item.post_img}`} alt={item.product_title} className="order-item-image" />
                  <div className="order-item-details">
                    <h4 className="item-title">{item.product_title}</h4>
                    <p className="item-info">Qty: {item.number_of_products}</p>
                    <p className="item-info">Price: ₹{(item.price_of_product || 0).toFixed(2)} per item</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )) : (
          <div className="no-orders-container">
            <h3>You have no orders yet.</h3>
            <p>All your future orders will appear here.</p>
            <Link to="/product" className="agriculture-btn">Start Shopping</Link>
          </div>
        )}
      </div>
    </>
  );
} export default Myorders;