import React, { useState, useEffect, useMemo } from "react";
import Axios from 'axios'
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Searchbar from "../component/searchbar";
import { FaTrash, FaPlus, FaMinus, FaShoppingCart, FaExclamationTriangle, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import '../styles/cart.css';

function Cart() {
	const [cartItems, setCartItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [notification, setNotification] = useState(null);
	const user = JSON.parse(localStorage.getItem('mydata'));
	const location = useLocation();
	const navigate = useNavigate();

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
		if (!user || !user.u_email) {
			setError("Please log in to view your cart.");
			setLoading(false);
			return;
		}

		setLoading(true);
		Axios.get('http://localhost:1137/api/cartlist', { params: { u_email: user.u_email } })
			.then(response => {
				const items = response.data.map(item => ({
					...item,
					productqty: parseInt(item.productqty, 10) || 1,
					productinitval: parseFloat(item.productinitval) || 0,
					productcurentval: parseFloat(item.productcurentval) || 0
				}));
				setCartItems(items);
				setLoading(false);
			})
			.catch(err => {
				console.error("Error fetching cart:", err);
				setError("Could not load your cart. Please try again later.");
				setLoading(false);
			});
	}, [user?.u_email]); // This useEffect should be separate

	const updateCartItemOnServer = (item) => {
		// This function would ideally be "debounced" to prevent sending too many requests.
		Axios.post("http://localhost:1137/api/updatecart", {
			cartItemId: item._id,
			newQty: item.productqty,
			newPrice: item.productcurentval,
		}).catch(err => {
			console.error("Failed to update cart item:", err);
			// Here you would ideally show an error to the user and revert the state change.
		});
	};

	const handleQuantityChange = (itemId, newQuantity) => {
		if (newQuantity < 1 || newQuantity > 10) return;

		setCartItems(currentItems =>
			currentItems.map(item => {
				if (item._id === itemId) {
					const updatedItem = {
						...item,
						productqty: newQuantity,
						productcurentval: item.productinitval * newQuantity
					};
					updateCartItemOnServer(updatedItem);
					return updatedItem;
				}
				return item;
			})
		);
	};

	const handleRemoveItem = (cartItemId) => {
		const originalItems = [...cartItems];
		// Optimistically remove from UI
		setCartItems(currentItems => currentItems.filter(item => item._id !== cartItemId));

		Axios.post("http://localhost:1137/api/removecart", { product_id: cartItemId })
			.catch(err => {
				console.error("Failed to remove item:", err);
				alert("Failed to remove item. Please try again.");
				// Revert UI change on failure
				setCartItems(originalItems);
			});
	};

	const subtotal = useMemo(() => {
		return cartItems.reduce((total, item) => total + item.productcurentval, 0);
	}, [cartItems]);

	if (loading) {
		return (
			<>
				<Searchbar />
				<div className="cart-status-container">
					<div className="loading-spinner"></div>
					<p>Loading Your Cart...</p>
				</div>
			</>
		);
	}

	if (error) {
		return (
			<>
				<Searchbar />
				<div className="cart-status-container error">
					<FaExclamationTriangle size={40} />
					<h3>Error</h3>
					<p>{error}</p>
				</div>
			</>
		);
	}

	if (cartItems.length === 0) {
		return (
			<>
				<Searchbar />
				<div className="cart-status-container empty">
					<FaShoppingCart size={50} />
					<h2>Your Cart is Empty</h2>
					<p>Looks like you haven't added anything to your cart yet.</p>
					<Link to="/product" className="agriculture-btn">Start Shopping</Link>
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
			<div className="cart-page-container">
				<h1>Your Shopping Cart</h1>
				<div className="cart-layout">
					<div className="cart-items-list">
						{cartItems.map(item => (
							<div key={item._id} className="cart-item-card">
								<img src={`http://localhost:1137/public/${item.product_image}`} alt={item.product_title} className="cart-item-image" />
								<div className="cart-item-details">
									<Link to="/Mainproduct" state={{ prid: item.product_id }}>
										<h3>{item.product_title}</h3>
									</Link>
									<p className="item-price">₹{item.productinitval.toFixed(2)} / item</p>
									<div className="quantity-control">
										<button onClick={() => handleQuantityChange(item._id, item.productqty - 1)}><FaMinus /></button>
										<span>{item.productqty}</span>
										<button onClick={() => handleQuantityChange(item._id, item.productqty + 1)}><FaPlus /></button>
									</div>
								</div>
								<div className="cart-item-actions">
									<p className="item-total-price">₹{item.productcurentval.toFixed(2)}</p>
									<button onClick={() => handleRemoveItem(item._id)} className="remove-btn"><FaTrash /></button>
								</div>
							</div>
						))}
					</div>
					<div className="cart-summary">
						<h2>Order Summary</h2>
						<div className="summary-row">
							<span>Subtotal ({cartItems.length} items)</span>
							<span>₹{subtotal.toFixed(2)}</span>
						</div>
						<div className="summary-row">
							<span>Shipping</span>
							<span>FREE</span>
						</div>
						<hr />
						<div className="summary-row total">
							<span>Total</span>
							<span>₹{subtotal.toFixed(2)}</span>
						</div>
						<Link to="/Reg" state={{ cartItems: cartItems, totalPrice: subtotal }} className="agriculture-btn checkout-btn">
							Proceed to Checkout
						</Link>
					</div>
				</div>
			</div>
		</>
	);
}

export default Cart