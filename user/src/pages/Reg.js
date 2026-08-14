import React, { useState, useMemo, useEffect } from "react";
import Axios from "axios"
import { Form } from 'semantic-ui-react';
import { useForm } from "react-hook-form";
import './reg.css';
import { useLocation, Link, useNavigate } from "react-router-dom";
import { FaUser, FaMapMarkerAlt, FaPhone, FaShoppingCart, FaLock } from 'react-icons/fa';
import Searchbar from "../component/searchbar";


const current = new Date();
const upload_date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;


const FirstComponent = ({ register, errors }) => {

  return (
    <Form className="address-form">
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="name"><FaUser /> Full Name</label>
          <input id="name" type="text" {...register("p_name", { required: "Full name is required." })} placeholder="Enter your full name" />
          {errors.p_name && <p className="error-text">{errors.p_name.message}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="mobile"><FaPhone /> Mobile Number</label>
          <input id="mobile" type="tel" {...register("p_mob", { required: "A valid 10-digit mobile number is required.", minLength: { value: 10, message: "Must be 10 digits" }, maxLength: { value: 10, message: "Must be 10 digits" } })} placeholder="10-digit mobile number" />
          {errors.p_mob && <p className="error-text">{errors.p_mob.message}</p>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="pincode"><FaMapMarkerAlt /> Pincode</label>
          <input id="pincode" type="tel" {...register("p_pincode", { required: "A valid 6-digit pincode is required.", minLength: { value: 6, message: "Must be 6 digits" }, maxLength: { value: 6, message: "Must be 6 digits" } })} placeholder="6-digit pincode" />
          {errors.p_pincode && <p className="error-text">{errors.p_pincode.message}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="state">State</label>
          <select id="inputState" {...register("p_setstate", { required: "Please select a state." })}>
                          <option value="">Select State</option>
                          <option value="Andra Pradesh">Andra Pradesh</option>
                          <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                          <option value="Assam">Assam</option>
                          <option value="Bihar">Bihar</option>
                          <option value="Chhattisgarh">Chhattisgarh</option>
                          <option value="Goa">Goa</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="Haryana">Haryana</option>
                          <option value="Himachal Pradesh">Himachal Pradesh</option>
                          <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                          <option value="Jharkhand">Jharkhand</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Kerala">Kerala</option>
                          <option value="Madya Pradesh">Madya Pradesh</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Manipur">Manipur</option>
                          <option value="Meghalaya">Meghalaya</option>
                          <option value="Mizoram">Mizoram</option>
                          <option value="Nagaland">Nagaland</option>
                          <option value="Orissa">Orissa</option>
                          <option value="Punjab">Punjab</option>
                          <option value="Rajasthan">Rajasthan</option>
                          <option value="Sikkim">Sikkim</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Telangana">Telangana</option>
                          <option value="Tripura">Tripura</option>
                          <option value="Uttaranchal">Uttaranchal</option>
                          <option value="Uttar Pradesh">Uttar Pradesh</option>
                          <option value="West Bengal">West Bengal</option>
                          <option disabled >UNION Territories</option>
                          <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                          <option value="Chandigarh">Chandigarh</option>
                          <option value="Dadar and Nagar Haveli">Dadar and Nagar Haveli</option>
                          <option value="Daman and Diu">Daman and Diu</option>
                          <option value="Delhi">Delhi</option>
                          <option value="Lakshadeep">Lakshadeep</option>
                          <option value="Pondicherry">Pondicherry</option>
          </select>
          {errors.p_setstate && <p className="error-text">{errors.p_setstate.message}</p>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="houseno">Flat, House no., Building, Company, Apartment</label>
        <input id="houseno" type="text" {...register("p_houseno", { required: "This field is required." })} placeholder="e.g., B-12, Tech Park" />
        {errors.p_houseno && <p className="error-text">{errors.p_houseno.message}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="area">Area, Street, Sector, Village</label>
        <input id="area" type="text" {...register("p_setarea", { required: "This field is required." })} placeholder="e.g., Silicon Valley" />
        {errors.p_setarea && <p className="error-text">{errors.p_setarea.message}</p>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="landmark">Landmark</label>
          <input id="landmark" type="text" {...register("p_setlamdmark")} placeholder="e.g., Near Green Fields" />
        </div>
        <div className="form-group">
          <label htmlFor="district">Town/City</label>
          <input id="district" type="text" {...register("p_setdistrict", { required: "Town/City is required." })} placeholder="e.g., Bangalore" />
          {errors.p_setdistrict && <p className="error-text">{errors.p_setdistrict.message}</p>}
        </div>
      </div>
    </Form>
  );
};

export const Reg = () => {
  const location = useLocation();
  const { product, quantity, totalPrice, cartItems } = location.state || {};
  const user = JSON.parse(localStorage.getItem('mydata'));
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    mode: 'onBlur' // Validate fields when the user moves away from them
  });
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [defaultAddressId, setDefaultAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  useEffect(() => {
    if (user?.u_email) {
      Axios.get('http://localhost:1137/api/get-addresses', { params: { u_email: user.u_email } })
        .then(response => {
          const { addresses, defaultAddressId: serverDefaultId } = response.data;
          if (addresses && addresses.length > 0) {
            setSavedAddresses(addresses);
            setDefaultAddressId(serverDefaultId);

            let addressToSelect = null;
            if (serverDefaultId) {
              addressToSelect = addresses.find(addr => addr._id === serverDefaultId);
            }

            // If no default is set, or the default was not found, select the first one.
            if (!addressToSelect) {
              addressToSelect = addresses[0];
            }

            setSelectedAddressId(addressToSelect._id);
            reset(addressToSelect); // Pre-fill form
          } else {
            // No saved addresses, show the new address form
            setShowNewAddressForm(true);
          }
        })
        .catch(err => {
          console.log("Error fetching addresses, showing new address form.");
          setShowNewAddressForm(true);
        });
    }
  }, [user?.u_email, reset]);

  const orderDetails = useMemo(() => {
    // Handle checkout from cart
    if (cartItems && cartItems.length > 0) {
      return {
        items: cartItems.map(item => ({
          _id: item.product_id, // This is the product's _id
          title: item.product_title,
          image_file: item.product_image,
          quantity: item.productqty,
          price: item.productinitval,
          cartItemId: item._id // To remove from cart after purchase
        })),
        total: totalPrice,
        description: `${cartItems.length} items from Tech-Farm`
      };
    }

    // Handle "Buy Now" for a single product
    if (product) {
      return {
        items: [{
          _id: product._id, // This is the product's _id
          title: product.title,
          image_file: product.image_file,
          quantity: quantity,
          price: product.price
        }],
        total: totalPrice,
        description: product.title
      };
    }

    return null;
  }, [product, quantity, totalPrice, cartItems]);

  const handleSelectAddress = (address) => {
    setSelectedAddressId(address._id);
    reset(address);
    setShowNewAddressForm(false);
  };

  const handleAddNewAddress = () => {
    setSelectedAddressId(null);
    reset({ p_name: '', p_mob: '', p_pincode: '', p_houseno: '', p_setarea: '', p_setlamdmark: '', p_setstate: '', p_setdistrict: '' });
    setShowNewAddressForm(true);
  };

  const handleDeleteAddress = (addressId) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    Axios.post('http://localhost:1137/api/delete-address', { u_email: user.u_email, addressId: addressId })
      .then(response => {
        if (response.data.success) {
          const { addresses, defaultAddressId: newDefaultId } = response.data;
          setSavedAddresses(addresses);
          setDefaultAddressId(newDefaultId);
          if (selectedAddressId === addressId || addresses.length === 0) {
            handleAddNewAddress();
          }
        }
      })
      .catch(err => {
        console.error("Failed to delete address:", err);
        alert("Could not delete address. Please try again.");
      });
  };

  const handleSetDefaultAddress = (addressId) => {
    Axios.post('http://localhost:1137/api/set-default-address', { u_email: user.u_email, addressId: addressId })
      .then(response => {
        if (response.data.success) {
          setDefaultAddressId(addressId);
        }
      })
      .catch(err => {
        console.error("Failed to set default address:", err);
        alert("Could not set default address. Please try again.");
      });
  };

  const onSubmit = (data) => {
    if (!orderDetails || isProcessing) return;

    if (showNewAddressForm && saveNewAddress) {
      Axios.post('http://localhost:1137/api/add-address', { u_email: user.u_email, address: data })
        .then(response => {
          if (response.data.success && response.data.newAddress) {
            const newAddress = response.data.newAddress;
            setSavedAddresses(prev => [...prev, newAddress]);
            // If this is the first address being saved, make it the default.
            if (savedAddresses.length === 0) {
              handleSetDefaultAddress(newAddress._id);
            }
          }
        })
        .catch(err => console.error("Could not save new address:", err)); // Fail silently, order should still proceed
    }

    setIsProcessing(true);

    const { p_name, p_mob, p_pincode, p_houseno, p_setarea, p_setlamdmark, p_setstate, p_setdistrict } = data;
    const famt = parseInt(orderDetails.total, 10);
    const options = {
      "key": "rzp_test_znsgOy5truI7Xv",
      "amount": famt * 100,
      "name": "Tech-Farm",
      "description": orderDetails.description,
      "currency": "INR",
      "handler": function (response) {
        const orderData = {
          items: orderDetails.items,
          totalPrice: orderDetails.total,
          upload_date: upload_date,
          p_name, p_mob, p_pincode, p_houseno, p_setarea, p_setlamdmark, p_setstate, p_setdistrict,
          u_email: user.u_email
        };

        Axios.post('http://localhost:1137/api/verify', orderData)
          .then((response) => {
            if (response.data.success) {
              navigate("/myorders", { state: { notification: { type: 'success', message: response.data.message || 'Payment successful! Your order has been placed.' } } });
            } else {
              navigate("/Cart", { state: { notification: { type: 'error', message: response.data.message || "Payment verification failed. Please contact support." } } });
            }
          }).catch(err => {
            console.error("Verification API error:", err);
            navigate("/Cart", { state: { notification: { type: 'error', message: "An error occurred during payment verification." } } });
          }).finally(() => {
            setIsProcessing(false);
          });
      },
      "modal": {
        "ondismiss": function() {
          setIsProcessing(false); // Re-enable button if user closes the modal
        }
      },
      "theme": {
        "color": "#528FF0"
      }
    };

    const rzp1 = new window.Razorpay(options);
    rzp1.open();
  };

  if (!orderDetails) {
    return (
      <div className="reg-page-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>Order data not found. Please go back to the cart and try again.</p>
          <Link to="/cart" className="agriculture-btn">Return to Cart</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Searchbar />
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="reg-page-container">
          <div className="reg-layout">
            <div className="shipping-address-section">
              <h2 className="section-title">Shipping Information</h2>
              {savedAddresses.length > 0 && (
                <div className="saved-addresses">
                  <h4>Select a saved address:</h4>
                  {savedAddresses.map(address => (
                    <div key={address._id} className="address-option">
                      <input
                        type="radio"
                        id={address._id}
                        name="savedAddress"
                        value={address._id}
                        checked={selectedAddressId === address._id && !showNewAddressForm}
                        onChange={() => handleSelectAddress(address)}
                      />
                      <label htmlFor={address._id}>
                        <strong>{address.p_name}</strong>
                        {address._id === defaultAddressId && <span className="default-address-badge">Default</span>}
                        <br />
                        {address.p_houseno}, {address.p_setarea}<br />
                        {address.p_setdistrict}, {address.p_setstate} - {address.p_pincode}<br />
                        Phone: {address.p_mob}
                      </label>
                      <div className="address-actions">
                        {address._id !== defaultAddressId && (
                          <button type="button" onClick={() => handleSetDefaultAddress(address._id)} className="set-default-btn">Set as Default</button>
                        )}
                        <button type="button" onClick={() => handleDeleteAddress(address._id)} className="delete-address-btn">Delete</button>
                      </div>
                    </div>
                  ))}
                  <div className="address-option">
                    <input
                      type="radio"
                      id="new-address"
                      name="savedAddress"
                      checked={showNewAddressForm}
                      onChange={handleAddNewAddress}
                    />
                    <label htmlFor="new-address">
                      <strong>Add a new address</strong>
                    </label>
                  </div>
                </div>
              )}

              {(showNewAddressForm || savedAddresses.length === 0) && (
                <div className="new-address-form">
                  <FirstComponent register={register} errors={errors} />
                  <div className="form-group save-address-checkbox">
                    <input type="checkbox" id="saveAddress" checked={saveNewAddress} onChange={(e) => setSaveNewAddress(e.target.checked)} />
                    <label htmlFor="saveAddress">Save this address for future use</label>
                  </div>
                </div>
              )}
            </div>

            <div className="order-summary-section">
              <div className="order-summary-card">
                <h2 className="section-title"><FaShoppingCart /> Order Summary</h2>
                <div className="summary-items">
                  {orderDetails.items.map(item => (
                    <div key={item._id} className="summary-item">
                      <img src={`http://localhost:1137/public/${item.image_file}`} alt={item.title} className="summary-item-image" />
                      <div className="summary-item-details">
                        <p className="item-title">{item.title}</p>
                        <p className="item-qty">Qty: {item.quantity}</p>
                      </div>
                      <p className="item-price">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <div className="summary-totals">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>₹{orderDetails.total.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping</span>
                    <span className="free-shipping">FREE</span>
                  </div>
                  <hr />
                  <div className="summary-row total">
                    <span>Total</span>
                    <span>₹{orderDetails.total.toFixed(2)}</span>
                  </div>
                </div>
                <button type="submit" className="payment-btn" disabled={isProcessing}>
                  {isProcessing ? (
                    <><span className="loading-spinner-sm"></span> Processing...</>
                  ) : (
                    <><FaLock /> Proceed to Payment</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
export default Reg;