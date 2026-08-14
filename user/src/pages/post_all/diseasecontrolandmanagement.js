import React from "react";
import Axios from "axios";
import { useState, useEffect } from "react";
// import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import Searchbar from "../../component/searchbar";

function Diseasecontrolandmanagement() {
   const [list, setList] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   useEffect(() => {
      Axios.get('http://localhost:1137/api/disease_fetch')
         .then((response) => {
            setList(response.data);
            setLoading(false);
         })
         .catch((error) => {
            console.error('Error fetching disease posts:', error);
            setError('Failed to load disease control posts. Please try again later.');
            setLoading(false);
         });
   }, []);

   if (loading) {
      return (
         <>
            <Searchbar />
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
               <div className="loading-spinner"></div>
            </div>
            <style jsx>{`
               .loading-spinner {
                  width: 50px;
                  height: 50px;
                  border: 4px solid #f3f3f3;
                  border-top: 4px solid #E53935; /* A warning red color */
                  border-radius: 50%;
                  animation: spin 1s linear infinite;
               }
               @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
               }
            `}</style>
         </>
      );
   }

   if (error) {
      return (
         <>
            <Searchbar />
            <div style={{ textAlign: 'center', padding: '50px' }}>
               <h3>Oops! Something went wrong.</h3>
               <p>{error}</p>
            </div>
         </>
      );
   }

   return (
      <>
         <Searchbar />
         <div className="container-modern section-padding" style={{ background: '#FFEBEE' }}>
            {/* Hero Section */}
            <div className="text-center mb-4">
               <div className="fade-in-up">
                  <h1 style={{
                     fontSize: '3rem',
                     fontWeight: '700',
                     color: '#C62828',
                     marginBottom: '16px'
                  }}>
                     <i className="fa fa-bug" style={{ marginRight: '16px', color: '#E53935' }}></i>
                     Disease Control & Management
                  </h1>
                  <p style={{
                     fontSize: '1.2rem',
                     color: '#7F8C8D',
                     maxWidth: '700px',
                     margin: '0 auto',
                     lineHeight: '1.6'
                  }}>
                     Identify, prevent, and manage crop diseases with our comprehensive guides and solutions.
                  </p>
               </div>
            </div>

            {/* Posts Grid */}
            <div className="product-grid" style={{ marginTop: '50px' }}>
               {list.map((val, index) => (
                  <div
                     key={val._id}
                     className="product-card fade-in-up"
                     style={{ animationDelay: `${index * 0.1}s` }}
                  >
                     <Link
                        to="/Mainpost"
                        state={{ pl: val._id }}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                     >
                        <div style={{
                           position: 'relative',
                           overflow: 'hidden',
                           borderRadius: '12px 12px 0 0',
                           height: '240px'
                        }}>
                           <img
                              src={`http://localhost:1137/public/${val.post_file}`}
                              alt={val.post_title}
                              className="product-image"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => { e.target.src = 'https://via.placeholder.com/400x240/FFEBEE/C62828?text=Disease'; }}
                           />
                        </div>
                        <div className="product-content" style={{ padding: '25px' }}>
                           <h4 className="product-title" style={{ fontSize: '1.3rem', fontWeight: '600', color: '#2C3E50', marginBottom: '16px', lineHeight: '1.4', height: '72px', overflow: 'hidden' }}>
                              {val.post_title}
                           </h4>
                           <p className="product-description" style={{ color: '#7F8C8D', lineHeight: '1.6', marginBottom: '20px', height: '75px', overflow: 'hidden' }}>
                              {val.post_decrisption?.substring(0, 120)}...
                           </p>
                           <div className="product-footer">
                              <div className="btn-agriculture" style={{ width: '100%', padding: '12px 24px', fontSize: '1rem', fontWeight: '600', textAlign: 'center', background: 'linear-gradient(135deg, #EF5350, #C62828)' }}>
                                 <span>Read More</span>
                                 <i className="fa fa-arrow-right" style={{ marginLeft: '8px' }}></i>
                              </div>
                           </div>
                        </div>
                     </Link>
                  </div>
               ))}
            </div>

            {list.length === 0 && !loading && (
               <div className="agriculture-card" style={{ padding: '60px 40px', textAlign: 'center', marginTop: '40px', background: '#FFEBEE' }}>
                  <i className="fa fa-info-circle" style={{ fontSize: '3rem', color: '#EF5350', marginBottom: '24px' }}></i>
                  <h3 style={{ color: '#C62828', marginBottom: '16px', fontSize: '1.8rem' }}>
                     No Articles Found
                  </h3>
                  <p style={{ color: '#5D4037', fontSize: '1.1rem' }}>
                     There are currently no disease control articles available. Please check back later.
                  </p>
               </div>
            )}
         </div>

         <style jsx>{`
            .section-padding { padding: 60px 20px; }
            .container-modern { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
            .product-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; }
            .product-card { background: #ffffff; border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.07); overflow: hidden; transition: all 0.3s ease-in-out; }
            .product-card:hover { transform: translateY(-10px); box-shadow: 0 20px 40px rgba(198, 40, 40, 0.15); }
            .product-image { transition: transform 0.4s ease; }
            .product-card:hover .product-image { transform: scale(1.05); }
            .btn-agriculture { color: white; border: none; border-radius: 50px; cursor: pointer; transition: all 0.3s ease; }
            .fade-in-up { animation: fadeInUp 0.6s ease-out forwards; opacity: 0; }
            @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
            @media (max-width: 768px) {
               .product-grid { grid-template-columns: 1fr; }
               h1 { font-size: 2.2rem !important; }
            }
         `}</style>
      </>
   )
}

export default Diseasecontrolandmanagement;

