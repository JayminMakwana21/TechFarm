
import React, { useState } from 'react';
import Axios from "axios";
import { Link } from 'react-router-dom';
import { useForm } from "react-hook-form";
import Searchbar from '../component/searchbar';
import './styles/Registration.css'; // Import the new CSS file

function Registration() {
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    mode: 'onBlur'
  });
  const [loading, setLoading] = useState(false);

  const passwordValue = watch("password");

  const onSubmit = (data) => {
    setLoading(true);
    // The data object from react-hook-form already contains all registered fields
    Axios.post('http://localhost:1137/api/registration1', { 
        u_firstname: data.firstName, 
        u_lastname: data.lastname, 
        u_mob: data.phone, 
        u_dob: data.dob, 
        u_gender: data.gender, 
        u_email: data.email, 
        u_password: data.password 
    }).then((response) => {
      setLoading(false);
      if (response.data.msg) {
        alert(response.data.msg);
      } else {
        alert("Registration successful! Please login.");
        window.location = "/login";
      }
    }).catch(err => {
        setLoading(false);
        alert("Registration failed. The email might already be in use. Please try again.");
        console.error("Registration error:", err);
    });
  }

  return (

    <>
      <Searchbar />
      <div className="registration-page-container">
        <div className="registration-form-wrapper">
          <div className="registration-header">
            <h1>Create an Account</h1>
            <p>Join Tech-Farm to access a world of agricultural innovation.</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="registration-form">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <input 
                  id="firstName"
                  type="text" 
                  placeholder="Enter your first name" 
                  {...register("firstName", { required: "First name is required", maxLength: { value: 20, message: "First name is too long" } })}
                />
                {errors.firstName && <p className="error-text">{errors.firstName.message}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="lastname">Last Name</label>
                <input 
                  id="lastname"
                  type="text" 
                  placeholder="Enter your last name" 
                  {...register("lastname", { required: "Last name is required", maxLength: { value: 20, message: "Last name is too long" } })}
                />
                {errors.lastname && <p className="error-text">{errors.lastname.message}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input 
                  id="phone"
                  type="tel" 
                  placeholder="10-digit mobile number" 
                  {...register("phone", { required: "A valid 10-digit mobile number is required.", pattern: { value: /^[0-9]{10}$/, message: "Invalid phone number" } })}
                />
                {errors.phone && <p className="error-text">{errors.phone.message}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="dob">Date of Birth</label>
                <input 
                  id="dob"
                  type="date" 
                  {...register("dob", { required: "Date of birth is required." })}
                />
                {errors.dob && <p className="error-text">{errors.dob.message}</p>}
              </div>

              <div className="form-group full-width">
                <label>Gender</label>
                <div className="gender-group">
                  <label htmlFor="male">
                    <input type="radio" id="male" value="male" {...register("gender", { required: "Please select a gender." })} />
                    Male
                  </label>
                  <label htmlFor="female">
                    <input type="radio" id="female" value="female" {...register("gender", { required: "Please select a gender." })} />
                    Female
                  </label>
                  <label htmlFor="other">
                    <input type="radio" id="other" value="other" {...register("gender", { required: "Please select a gender." })} />
                    Other
                  </label>
                </div>
                {errors.gender && <p className="error-text">{errors.gender.message}</p>}
              </div>

              <div className="form-group full-width">
                <label htmlFor="email">Email Address</label>
                <input 
                  id="email"
                  type="email" 
                  placeholder="Enter your email address" 
                  {...register("email", { required: "Email is required", pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" } })}
                />
                {errors.email && <p className="error-text">{errors.email.message}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input 
                  id="password"
                  type="password" 
                  placeholder="Create a strong password" 
                  {...register("password", { required: "Password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })}
                />
                {errors.password && <p className="error-text">{errors.password.message}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input 
                  id="confirmPassword"
                  type="password" 
                  placeholder="Re-enter your password" 
                  {...register("confirmPassword", { required: "Please confirm your password", validate: value => value === passwordValue || "The passwords do not match" })}
                />
                {errors.confirmPassword && <p className="error-text">{errors.confirmPassword.message}</p>}
              </div>
            </div>

            <div className="submit-btn-container">
              <button type='submit' className="submit-btn" disabled={loading}>
                {loading ? 'Registering...' : 'Create Account'}
              </button>
            </div>

            <p className="login-link">
              Already have an account? <Link to="/login">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
        </>
        );
}
        export default Registration;