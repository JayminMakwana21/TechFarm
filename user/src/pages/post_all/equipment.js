import React from "react";
import Searchbar from "../../component/searchbar";
import { useState, useEffect } from "react";
import Axios from "axios";
import { Link } from "react-router-dom";
import '../../agriculture-theme.css';

function Equipment(){
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    Axios.get('http://localhost:1137/api/equipment_fetch')
      .then((response) => {
        setList(response.data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error fetching equipment:', error)
        setError('Failed to load equipment. Please check if the server is running.')
        setLoading(false)
      })
  }, [])

  return (
    <>
      <Searchbar />
      <div className="container-modern section-padding" style={{ background: '#ECEFF1' }}>
        {/* Hero Section */}
        <div className="equipment-hero" style={{
          background: 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url("https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '80px 20px',
          textAlign: 'center',
          color: 'white',
          marginBottom: '50px',
          borderRadius: '12px'
        }}>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: '700',
            color: '#FFFFFF',
            marginBottom: '16px',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            <i className="fa fa-cogs" style={{ marginRight: '16px', color: '#FFFFFF' }}></i>
            Farm Equipment
          </h1>
          <p style={{fontSize: '1.2rem', color: 'rgba(255, 255, 255, 0.9)', maxWidth: '700px', margin: '0 auto', lineHeight: '1.6', textShadow: '1px 1px 2px rgba(0,0,0,0.5)'}}>
            Modern machinery and tools to boost your agricultural productivity
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', flexDirection: 'column', gap: '20px' }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '4px solid #f3f3f3',
              borderTop: '3px solid var(--agriculture-secondary)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}></div>
            <p style={{ color: '#546E7A', fontSize: '1.1rem' }}>Loading equipment...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="agriculture-card" style={{ padding: '60px 40px', textAlign: 'center', marginTop: '40px', background: '#CFD8DC' }}>
            <i className="fa fa-exclamation-triangle" style={{ fontSize: '3rem', color: '#E53935', marginBottom: '24px' }}></i>
            <h3 style={{ color: '#37474F', marginBottom: '16px', fontSize: '1.8rem' }}>
              Oops! Something went wrong.
            </h3>
            {error}
          </div>
        )}

        {/* Equipment Grid */}
        {!loading && !error && (
          <>
            <div className="product-grid" style={{ marginTop: '50px' }}>
              {list.map((val, index) => (
                <div key={val._id} className="product-card fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <Link to="/Mainproduct" state={{ prid: val._id }} style={{textDecoration: 'none', color: 'inherit'}}>
                  {/* Equipment Image */}
                  <div style={{
                    height: '240px',
                    overflow: 'hidden',
                    position: 'relative',
                    background: 'var(--agriculture-light)',
                    borderRadius: '12px 12px 0 0'
                  }}>
                    <img 
                      src={
                        val.image_file 
                          ? `http://localhost:1137/public/${val.image_file}`
                          : `https://via.placeholder.com/400x240/B0BEC5/37474F?text=${encodeURIComponent(val.title.substring(0, 15))}`
                      }
                      alt={val.title}
                      className="product-image"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.4s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/400x240/B0BEC5/37474F?text=${encodeURIComponent(val.title.substring(0, 15))}`;
                      }}
                    />
                  </div>
                  
                  {/* Equipment Details */}
                  <div className="product-content" style={{padding: '25px'}}>
                    <h4 className="product-title" style={{
                      fontSize: '1.5rem',
                      fontWeight: '600',
                      color: '#2C3E50',
                      marginBottom: '16px',
                      lineHeight: '1.3',
                      height: '65px',
                      overflow: 'hidden'
                    }}>
                      {val.title}
                    </h4>
                    
                    {val.description && (
                      <p className="product-description" style={{
                        color: '#7F8C8D',
                        fontSize: '0.95rem',
                        lineHeight: '1.6',
                        marginBottom: '20px',
                        height: '48px',
                        overflow: 'hidden'
                      }}>
                        {val.description.substring(0, 85)}...
                      </p>
                    )}
                    
                    <div className="product-footer" style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '20px'
                    }}>
                      <div style={{
                        fontSize: '1.4rem',
                        fontWeight: '700',
                        color: '#37474F'
                      }}>
                        ₹{val.price?.toLocaleString()}
                      </div>
                      
                      <div className="btn-agriculture" style={{
                        background: 'linear-gradient(135deg, #78909C, #455A64)',
                        color: 'white',
                        padding: '10px 20px',
                        borderRadius: '30px',
                        fontSize: '1rem',
                        fontWeight: '600',
                        textAlign: 'center',
                        width: '250px' /* or any px/rem you want */
                      }}>
                        <span>View Details</span>
                        <i className="fa fa-arrow-right" style={{ marginLeft: '8px' }}></i>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
              ))}
            </div>

            {list.length === 0 && (
              <div className="agriculture-card" style={{ padding: '60px 40px', textAlign: 'center', marginTop: '40px', background: '#CFD8DC' }}>
                <i className="fa fa-info-circle" style={{ fontSize: '3rem', color: '#546E7A', marginBottom: '24px' }}></i>
                <h3 style={{ color: '#37474F', marginBottom: '16px', fontSize: '1.8rem' }}>
                  No Equipment Found
                </h3>
                <p style={{ color: '#5D4037', fontSize: '1.1rem' }}>
                  There is currently no equipment available. Please check back later.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .section-padding { padding: 60px 20px; }
        .container-modern { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
        .product-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; }
        .product-card { background: #ffffff; border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.07); overflow: hidden; transition: all 0.3s ease-in-out; }
        .product-card:hover { transform: translateY(-10px); box-shadow: 0 20px 40px rgba(69, 90, 100, 0.15); }
        .product-image { transition: transform 0.4s ease; }
        .product-card:hover .product-image { transform: scale(1.05); }
        .btn-agriculture { color: white; border: none; border-radius: 50px; cursor: pointer; transition: all 0.3s ease; }
        .fade-in-up { animation: fadeInUp 0.6s ease-out forwards; opacity: 0; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          .product-grid { grid-template-columns: 1fr; }
          h1 { font-size: 2.2rem !important; }
        }
      `}</style>
    </>
  )
}export default Equipment;