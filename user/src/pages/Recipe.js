import React, { useEffect, useState } from "react";
import Axios from "axios";
import { useLocation } from "react-router-dom";
import "./styles/recipe.css"; // Assuming this file exists and has some styles

function Recipe() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const orderId = location.state?.orderId;

  useEffect(() => {
    if (!orderId) {
      setError("No Order ID provided.");
      setLoading(false);
      return;
    }

    setLoading(true);
    Axios.get("http://localhost:1137/api/recipt", { params: { orderId: orderId } })
      .then((response) => {
        if (response.data) {
          setOrder(response.data);
        } else {
          setError("Order not found.");
        }
        setLoading(false);
      })
      .catch(err => {
        setError("Failed to fetch order details.");
        setLoading(false);
      });
  }, [orderId]);

  const Print = () => {
    window.print();
  };

  if (loading) return <div className="receipt-status">Loading Receipt...</div>;
  if (error) return <div className="receipt-status error">{error}</div>;
  if (!order) return <div className="receipt-status">Order not found.</div>;

  return (
    <div className="receipt fade-in">
      <h1 className="receipt-title">Tech-Farm</h1>
      <div className="receipt-card">
        <h3 className="section-title">Receipt Details</h3>
        <div className="receipt-row">
          <span className="label">Order ID:</span>
          <span className="value">{order.order_id}</span>
        </div>
        <div className="receipt-row">
          <span className="label">Purchase Date:</span>
          <span className="value">{order.purchase_date}</span>
        </div>
        <div className="receipt-row">
          <span className="label">Customer:</span>
          <span className="value">{order.p_name}</span>
        </div>
        <div className="receipt-row">
          <span className="label">Shipping To:</span>
          <span className="value">{`${order.p_houseno}, ${order.p_setarea}, ${order.p_setdistrict}, ${order.p_setstate} - ${order.p_pincode}`}</span>
        </div>
      </div>
      
      <div className="receipt-card items-card">
        <h3 className="section-title">Items Ordered</h3>
        {order.items.map(item => (
          <div key={item._id} className="receipt-item">
            <div className="item-details">
              <p className="item-title">{item.product_title}</p>
              <p className="item-qty-price">
                {item.number_of_products} x ₹{item.price_of_product.toFixed(2)}
              </p>
            </div>
            <p className="item-subtotal">₹{(item.number_of_products * item.price_of_product).toFixed(2)}</p>
          </div>
        ))}
        <hr />
        <div className="receipt-total">
          <span className="label">Total Amount:</span>
          <span className="value">₹ {order.total_price.toFixed(2)}</span>
        </div>
      </div>

      <button type="button" onClick={Print} className="print-btn">
        Print
      </button>
    </div>
  );
}

export default Recipe;
