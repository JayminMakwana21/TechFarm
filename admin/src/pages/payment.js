import React, { useEffect, useState } from "react";
import Axios from 'axios';
import './style/Payment.css'; // New CSS file

function Payment() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); // Show 5 orders per page

  useEffect(() => {
    Axios.get('http://localhost:1137/api/payment_info')
      .then((response) => {
        const groupedOrders = groupPaymentsByOrderId(response.data);
        // Sort by most recent date
        const sortedOrders = Object.values(groupedOrders).sort((a, b) => parseDate(b.purchase_date) - parseDate(a.purchase_date));
        setOrders(sortedOrders);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching payment info:", err);
        setError("Failed to fetch payment information.");
        setLoading(false);
      });
  }, []);

  const parseDate = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') return new Date(0);
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      // Assumes DD/MM/YYYY format and creates a valid Date object
      return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    // Fallback for other formats or invalid strings
    const parsed = Date.parse(dateStr);
    return isNaN(parsed) ? new Date(0) : new Date(parsed);
  };

  const groupPaymentsByOrderId = (payments) => {
    if (!payments || payments.length === 0) {
      return {};
    }

    return payments.reduce((acc, payment) => {
      const { order_id } = payment;
      if (!acc[order_id]) {
        acc[order_id] = {
          order_id: order_id,
          purchase_date: payment.purchase_date,
          u_email: payment.u_email,
          shipping_address: {
            name: payment.p_name,
            mob: payment.p_mob,
            houseno: payment.p_houseno,
            area: payment.p_setarea,
            landmark: payment.p_setlamdmark,
            district: payment.p_setdistrict,
            state: payment.p_setstate,
            pincode: payment.p_pincode,
          },
          items: [],
          total_price: 0,
        };
      }

      const itemPrice = payment.price_of_product || 0;
      const itemQuantity = payment.number_of_products || 0;

      acc[order_id].items.push({
        id: payment._id,
        product_id: payment.product_id,
        title: payment.product_title,
        quantity: itemQuantity,
        price: itemPrice,
        image: payment.post_img,
      });

      acc[order_id].total_price += itemQuantity * itemPrice;

      return acc;
    }, {});
  };

  const filteredOrders = orders.filter(order =>
    (order.order_id && order.order_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (order.u_email && order.u_email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (order.shipping_address.name && order.shipping_address.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // --- Pagination Logic ---
  const indexOfLastOrder = currentPage * itemsPerPage;
  const indexOfFirstOrder = indexOfLastOrder - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(value || 0);
  };

  if (loading) {
    return <div className="payment-page-container"><p>Loading payments...</p></div>;
  }

  if (error) {
    return <div className="payment-page-container"><p className="no-data-message">{error}</p></div>;
  }

  return (
    <div className="payment-page-container">
      <div className="payment-header">
        <h2>Payment History</h2>
        <span className="payment-count">
          Showing: {filteredOrders.length} / {orders.length} orders
        </span>
      </div>

      <div className="payment-search-bar">
        <i className="fa fa-search search-icon"></i>
        <input
          type="text"
          placeholder="Search by Order ID, Email, or Name..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {currentOrders.length > 0 ? (
        <div className="order-list">
          {currentOrders.map((order) => (
            <div className="order-card" key={order.order_id}>
              <div className="order-card-header">
                <span className="order-id">{order.order_id}</span>
                <div className="order-details-header">
                  <span><i className="fa fa-calendar"></i> {order.purchase_date}</span>
                  <span><i className="fa fa-envelope"></i> {order.u_email}</span>
                </div>
              </div>
              <div className="order-card-body">
                <div className="order-items-list">
                  <h4>Items ({order.items.length})</h4>
                  {order.items.map(item => (
                    <div className="order-item" key={item.id}>
                      <img
                        src={`http://localhost:1137/public/${item.image}`}
                        alt={item.title}
                        className="order-item-image"
                        onError={(e) => { e.target.src = '/resources/assets/images/product_placeholder.png'; }}
                      />
                      <div className="order-item-details">
                        <div className="order-item-title">{item.title}</div>
                        <div className="order-item-meta">
                          {item.quantity} x {formatCurrency(item.price)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="shipping-details">
                  <h5>Shipping Address</h5>
                  <p><strong>{order.shipping_address.name}</strong></p>
                  <p>{order.shipping_address.houseno}, {order.shipping_address.area}</p>
                  {order.shipping_address.landmark && <p>Landmark: {order.shipping_address.landmark}</p>}
                  <p>{order.shipping_address.district}, {order.shipping_address.state} - {order.shipping_address.pincode}</p>
                  <p><strong>Phone:</strong> {order.shipping_address.mob}</p>
                </div>
              </div>
              <div className="order-card-footer">
                <div className="order-total">
                  <span>Total:</span>
                  {formatCurrency(order.total_price)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-data-message">
          {searchTerm ? 'No orders match your search.' : 'No payment records found.'}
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

export default Payment;