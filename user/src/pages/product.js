import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Axios from 'axios'
import Searchbar from "../component/searchbar";
import '../agriculture-theme.css';
import '../styles/product.css';

function Product() {
  const [list, Setlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    Axios.get('http://localhost:1137/api/product_fetch')
      .then((response) => {
        Setlist(response.data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error fetching products:', error)
        setError('Failed to load products. Please check if the server is running.')
        setLoading(false)
        // Set fallback data
        const fallbackProducts = [
          {
            _id: 1,
            title: "Organic Fertilizer Premium",
            price: 299,
            image_file: null,
            description: "High-quality organic fertilizer for better crop yield"
          },
          {
            _id: 2,
            title: "Pest Control Solution",
            price: 459,
            image_file: null,
            description: "Eco-friendly pest control for all crops"
          },
          {
            _id: 3,
            title: "Soil Testing Kit",
            price: 899,
            image_file: null,
            description: "Professional soil analysis kit for farmers"
          }
        ]
        Setlist(fallbackProducts)
      })
  }, [])

  return (
    <>
      <Searchbar />
      <div className="agriculture-container">
        {/* Hero Section */}
        <div className="products-hero">
          <h1>
            Agricultural Products
          </h1>
          <p>
            Discover premium quality products to enhance your farming experience
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading products...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="error-container">
            <i className="fas fa-exclamation-triangle"></i>
            {error}
          </div>
        )}

        {/* Products Grid */}
        <div className="products-container">
          <div className="products-grid">
            {list.map((val) => (
              <div key={val._id} className="agriculture-card product-card">
                
                <Link to="/Mainproduct" state={{ prid: val._id }} className="product-card-link">
                  {/* Product Image */}
                  <div className="product-image-container">
                    <img 
                      src={
                        val.image_file 
                          ? `http://localhost:1137/public/${val.image_file}`
                          : `https://via.placeholder.com/320x250/4CAF50/white?text=${encodeURIComponent(val.title.substring(0, 15))}`
                      }
                      alt={val.title}
                      className="product-image"
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/320x250/4CAF50/white?text=${encodeURIComponent(val.title.substring(0, 15))}`;
                      }}
                    />
                    
                    {/* Price Badge */}
                    <div className="price-badge">
                      ₹{val.price}
                    </div>
                  </div>
                  
                  {/* Product Details */}
                  <div className="product-details">
                    <h3 className="product-title">
                      {val.title}
                    </h3>
                    
                    {val.description && (
                      <p className="product-description">
                        {val.description.substring(0, 80)}...
                      </p>
                    )}
                    
                    <div className="product-actions">
                      <div className="product-price">
                        ₹{val.price}
                      </div>
                      
                      <div className="agriculture-btn product-view-btn">
                        View Product
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

    </>
  )
} export default Product