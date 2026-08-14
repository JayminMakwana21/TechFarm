import React, { useState } from 'react';
import Searchbar from '../component/searchbar';
import Axios from 'axios';
import { useForm } from 'react-hook-form';

function Contact() {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    mode: 'onBlur'
  });
  const [loading, setLoading] = useState(false);
  const [formMessage, setFormMessage] = useState(null);

  const onSubmit = (data) => {
    setLoading(true);
    setFormMessage(null);

    Axios.post('http://localhost:1137/api/Contact_submit', {
      setnamecontact: data.name,
      setemailcontact: data.email,
      setphonecontact: data.phone,
      setsubjectcontact: data.subject,
      setmessagecontact: data.message,
    })
      .then((response) => {
        setLoading(false);
        if (response.data.message) {
          setFormMessage({ type: 'success', text: 'Your message has been sent successfully! We will get back to you soon.' });
          reset();
        } else {
          setFormMessage({ type: 'error', text: 'Something went wrong. Please try again.' });
        }
      })
      .catch((err) => {
        setLoading(false);
        setFormMessage({ type: 'error', text: 'An error occurred. Please try again later.' });
        console.error("Contact form error:", err);
      });
  };

  return (
    <>
      <Searchbar />
      <div className="contact-page-container">
        {/* Hero Section */}
        <section className="contact-hero">
          <div className="container-modern">
            <h1 className="hero-title">Get In Touch</h1>
            <p className="hero-subtitle">
              We're here to help and answer any question you might have. We look forward to hearing from you.
            </p>
          </div>
        </section>

        {/* Main Content Section */}
        <section className="section-padding">
          <div className="container-modern">
            <div className="contact-grid">
              {/* Left Column: Contact Info */}
              <div className="contact-info-wrapper">
                <h2 className="section-title">Contact Information</h2>
                <p className="section-subtitle">
                  Fill up the form and our team will get back to you within 24 hours.
                </p>
                <div className="info-card">
                  <i className="fa fa-phone info-icon"></i>
                  <div className="info-text">
                    <h6>Phone</h6>
                    <p>+91 12345 67890</p>
                  </div>
                </div>
                <div className="info-card">
                  <i className="fa fa-envelope info-icon"></i>
                  <div className="info-text">
                    <h6>Email</h6>
                    <p>contact@techfarm.com</p>
                  </div>
                </div>
                <div className="info-card">
                  <i className="fa fa-map-marker info-icon"></i>
                  <div className="info-text">
                    <h6>Address</h6>
                    <p>123 AgriTech Avenue, Farmville, India</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Contact Form */}
              <div className="contact-form-wrapper">
                <form onSubmit={handleSubmit(onSubmit)} className="contact-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Name</label>
                      <input
                        id="name"
                        type="text"
                        placeholder="Your Name"
                        {...register("name", { required: "Name is required." })}
                      />
                      {errors.name && <p className="error-text">{errors.name.message}</p>}
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">Email</label>
                      <input
                        id="email"
                        type="email"
                        placeholder="Your Email Address"
                        {...register("email", {
                          required: "Email is required.",
                          pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address." }
                        })}
                      />
                      {errors.email && <p className="error-text">{errors.email.message}</p>}
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="phone">Phone</label>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="Your Phone Number"
                        {...register("phone", {
                          required: "Phone number is required.",
                          pattern: { value: /^[0-9]{10}$/, message: "Invalid phone number." }
                        })}
                      />
                      {errors.phone && <p className="error-text">{errors.phone.message}</p>}
                    </div>
                    <div className="form-group">
                      <label htmlFor="subject">Subject</label>
                      <input
                        id="subject"
                        type="text"
                        placeholder="Subject of your message"
                        {...register("subject", { required: "Subject is required." })}
                      />
                      {errors.subject && <p className="error-text">{errors.subject.message}</p>}
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="message">Message</label>
                    <textarea
                      id="message"
                      rows="6"
                      placeholder="Write your message here..."
                      {...register("message", { required: "Message cannot be empty." })}
                    ></textarea>
                    {errors.message && <p className="error-text">{errors.message.message}</p>}
                  </div>

                  {formMessage && (
                    <div className={`form-message ${formMessage.type}`}>
                      {formMessage.text}
                    </div>
                  )}

                  <div className="submit-btn-container">
                    <button type="submit" className="submit-btn" disabled={loading}>
                      {loading ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Map Section */}
        <section className="section-padding" style={{ paddingTop: 0 }}>
          <div className="container-modern">
            <div className="map-wrapper">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3502.321691486431!2d77.2273218150427!3d28.61291678242255!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce2daa9eb4d0b%3A0x717971125923e5d!2sIndia%20Gate!5e0!3m2!1sen!2sin!4v1633882833302!5m2!1sen!2sin"
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                title="Our Location"
              ></iframe>
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        .contact-page-container {
          background: #f8f9fa;
        }
        .section-padding {
          padding: 80px 20px;
        }
        .container-modern {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 15px;
        }

        /* Hero Section */
        .contact-hero {
          background: linear-gradient(rgba(46, 125, 50, 0.85), rgba(25, 135, 84, 0.75)), url('https://images.unsplash.com/photo-1586769852836-bc069f19e1b6?auto=format&fit=crop&w=1920&q=80');
          background-size: cover;
          background-position: center;
          padding: 100px 20px;
          text-align: center;
          color: white;
        }
        .hero-title {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
        }
        .hero-subtitle {
          font-size: 1.3rem;
          max-width: 700px;
          margin: 0 auto;
          opacity: 0.9;
        }

        /* Main Content */
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1.5fr;
          gap: 50px;
          background: #ffffff;
          padding: 50px;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.08);
        }

        .map-wrapper {
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.08);
          border: 1px solid #e9ecef;
        }

        .section-title {
          font-size: 2.2rem;
          font-weight: 700;
          color: #2E7D32;
          margin-bottom: 1rem;
        }
        .section-subtitle {
          font-size: 1.1rem;
          color: #7F8C8D;
          margin-bottom: 2.5rem;
          line-height: 1.6;
        }

        /* Contact Info */
        .info-card {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }
        .info-icon {
          font-size: 1.5rem;
          color: #4CAF50;
          background: #E8F5E8;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .info-text h6 {
          font-size: 1.1rem;
          font-weight: 600;
          color: #2c3e50;
          margin: 0 0 5px 0;
        }
        .info-text p {
          margin: 0;
          color: #555;
        }

        /* Contact Form */
        .contact-form .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .contact-form .form-group {
          margin-bottom: 20px;
        }
        .contact-form label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #2c3e50;
        }
        .contact-form input,
        .contact-form textarea {
          width: 100%;
          padding: 12px 15px;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.3s ease;
          box-sizing: border-box;
        }
        .contact-form input:focus,
        .contact-form textarea:focus {
          outline: none;
          border-color: #4CAF50;
          box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.1);
        }
        .contact-form .error-text {
          color: #e53e3e;
          font-size: 0.85rem;
          margin-top: 5px;
        }
        .submit-btn-container {
          text-align: right;
        }
        .submit-btn {
          background: linear-gradient(135deg, #4CAF50, #2E7D32);
          color: white;
          border: none;
          padding: 15px 40px;
          font-size: 1.1rem;
          font-weight: 600;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .submit-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 20px rgba(46, 125, 50, 0.2);
        }
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .form-message {
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          text-align: center;
        }
        .form-message.success {
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        .form-message.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        @media (max-width: 992px) {
          .contact-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 768px) {
          .contact-form .form-row {
            grid-template-columns: 1fr;
          }
          .hero-title { font-size: 2.5rem; }
          .section-title { font-size: 2rem; }
          .contact-grid { padding: 30px; }
        }
      `}</style>
    </>
  );
}

export default Contact;
