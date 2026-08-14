
import React from 'react'
import { Link } from 'react-router-dom';
import './footer.css'; // Import the new stylesheet

function Footer() {
  const socialLinks = [
    { icon: 'fa-facebook', color: '#1877F2', href: '#' },
    { icon: 'fa-twitter', color: '#1DA1F2', href: '#' },
    { icon: 'fa-instagram', color: '#E4405F', href: '#' },
    { icon: 'fa-linkedin', color: '#0A66C2', href: '#' },
    { icon: 'fa-youtube', color: '#FF0000', href: '#' }
  ];

  const quickLinks = [
    { to: "/", label: "Home", icon: "fa-home" },
    { to: "/Product", label: "Products", icon: "fa-leaf" },
    { to: "/Equipment", label: "Equipment", icon: "fa-cogs" },
    { to: "/Subsidies", label: "Subsidies", icon: "fa-money-bill-wave" },
    { to: "/Sechemes", label: "Schemes", icon: "fa-file-alt" },
    { to: "/About", label: "About Us", icon: "fa-info-circle" }
  ];

  const services = [
    "Crop Management",
    "Soil Analysis",
    "Weather Monitoring",
    "Equipment Rental",
    "Expert Consultation",
    "Market Analysis"
  ];

  const bottomLinks = ['Privacy Policy', 'Terms of Service', 'Cookie Policy'];

  return (
    <>
      <footer className="modern-footer">
        <div className="container-modern">
          <div className="footer-content">
            {/* Company Info */}
            <div className="footer-section">
              <Link to="/" className="footer-brand">
                <i className="fa fa-leaf"></i>
                <span>Tech-Farm</span>
              </Link>
              <p>
                Empowering farmers with modern technology and sustainable solutions 
                for a greener, more productive future in agriculture.
              </p>
              {/* Social Links */}
              <div className="social-links">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    className="social-icon"
                    style={{ background: social.color }}
                    aria-label={social.icon.replace('fa-', '')}
                  >
                    <i className={`fa ${social.icon}`}></i>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-section">
              <h3><i className="fa fa-link"></i> Quick Links</h3>
              <ul className="footer-list">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <Link to={link.to} className="footer-link">
                      <i className={`fa ${link.icon}`}></i>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div className="footer-section">
              <h3><i className="fa fa-cogs"></i> Our Services</h3>
              <ul className="footer-list">
                {services.map((service, index) => (
                  <li key={index} className="service-item">
                    <i className="fa fa-check-circle"></i>
                    {service}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info & Newsletter */}
            <div className="footer-section">
              <h3><i className="fa fa-phone"></i> Contact Us</h3>
              <div className="contact-card">
                <div className="contact-card-header">
                  <i className="fa fa-phone-alt"></i>
                  <span>Help Line</span>
                </div>
                <a href="tel:+917283818506">+91 7283818506</a>
              </div>
              <div className="contact-card">
                <div className="contact-card-header">
                  <i className="fa fa-envelope"></i>
                  <span>Email Support</span>
                </div>
                <a href="mailto:techfarm@gmail.com">techfarm@gmail.com</a>
              </div>
              
              <div className="newsletter-card">
                <h4>📧 Stay Updated</h4>
                <p>Get the latest agricultural tips and updates.</p>
                <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="newsletter-input"
                  />
                  <button type="submit" className="newsletter-btn" aria-label="Subscribe">
                    <i className="fa fa-paper-plane"></i>
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="footer-bottom">
            <div className="copyright-text">
              © {new Date().getFullYear()} Tech-Farm. All Rights Reserved. Made with ❤️ for farmers.
            </div>
            <div className="footer-bottom-links">
              {bottomLinks.map((item, index) => (
                <a key={index} href="#" className="footer-bottom-link">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
      {/* The <style jsx> block is no longer needed as styles are in footer.css */}
    </>
  )
}

export default Footer;