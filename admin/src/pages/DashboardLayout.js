import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import './style/DashboardLayout.css';

function DashboardLayout() {
  const [sidebarActive, setSidebarActive] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const adminData = localStorage.getItem('mydata1');
    if (!adminData) {
      // If no admin data is found, redirect to the login page
      navigate('/login');
    }
    // This effect runs when the component mounts and whenever the location changes.
  }, [location, navigate]);

  const navItems = [
    {
      category: 'Dashboard',
      items: [
        { icon: '📊', text: 'Overview', path: '/dashboard' }
      ]
    },
    {
      category: 'Management',
      items: [
        { icon: '🌾', text: 'Agriculture', path: '/Manage_agriculture' },
        { icon: '🍎', text: 'Fruits', path: '/Manage_fruit' },
        { icon: '🥕', text: 'Vegetables', path: '/Manage_vegetable' },
        { icon: '🌱', text: 'Gardening', path: '/Manage_gardening' },
        { icon: '🧪', text: 'Fertilizer', path: '/Manage_fertilizer' },
        { icon: '📦', text: 'Product', path: '/Manage_product' },
        { icon: '🔧', text: 'Equipment', path: '/Manage_equipment' },
        { icon: '📜', text: 'Scheme', path: '/Manage_scheme' },
        { icon: '🦠', text: 'Disease', path: '/Manage_disease' },
        { icon: '💰', text: 'Subside', path: '/Manage_subside' }
      ]
    },
    {
      category: 'Customer Interaction',
      items: [
        { icon: '👥', text: 'Users', path: '/Manage_users' },
        { icon: '�', text: 'Support', path: '/Support' },
        { icon: '⭐', text: 'Reviews', path: '/Review' }
      ]
    },
    {
      category: 'Account & Finance',
      items: [
        { icon: '👤', text: 'Profile', path: '/Profile' },
        { icon: '💳', text: 'Payments', path: '/Payment' }
      ]
    }
  ];

  const handleActionClick = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.clear();
    // Navigate to the admin login page
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      <button 
        className="toggle-sidebar"
        onClick={() => setSidebarActive(!sidebarActive)}
      >
        ☰
      </button>

      {/* Sidebar */}
      <div className={`sidebar ${sidebarActive ? 'active' : ''}`}>
        <div className="sidebar-header">
          <Link to="/dashboard" className="brand" onClick={() => setSidebarActive(false)}>
            <span role="img" aria-label="leaf">🌿</span> Tech Farm
          </Link>
        </div>
        <nav className="nav-menu">
          {navItems.map((group, index) => (
            <div key={index} className="nav-group">
              <div className="nav-category">{group.category}</div>
              {group.items.map((item, itemIndex) => (
                <Link
                  key={itemIndex}
                  to={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => setSidebarActive(false)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-text">{item.text}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
            <button onClick={handleLogout} className="logout-button">
                <span className="nav-icon">🚪</span>
                <span className="nav-text">Logout</span>
            </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="main-content">
        {location.pathname === '/' || location.pathname === '/dashboard' ? (
          <section className="get-started">
            <h1 className="welcome-text">Welcome to Tech Farm Dashboard</h1>
            <p className="welcome-subtitle">
              Manage your products, vegetables, and agriculture items all in one place.
            </p>

            <div className="quick-actions">
              <div 
                className="action-card"
                onClick={() => handleActionClick('/Manage_product')}
              >
                <div className="action-icon products-icon">📦</div>
                <h3 className="action-title">Manage Products</h3>
                <p className="action-description">
                  Add, edit, or remove products from your inventory
                </p>
              </div>

              <div 
                className="action-card"
                onClick={() => handleActionClick('/Manage_vegetable')}
              >
                <div className="action-icon vegetables-icon">🥕</div>
                <h3 className="action-title">Manage Vegetables</h3>
                <p className="action-description">
                  Update your vegetable listings and inventory
                </p>
              </div>

              <div 
                className="action-card"
                onClick={() => handleActionClick('/Manage_agriculture')}
              >
                <div className="action-icon agriculture-icon">🌾</div>
                <h3 className="action-title">Manage Agriculture</h3>
                <p className="action-description">
                  Control your agriculture products and supplies
                </p>
              </div>
            </div>
          </section>
        ) : null}
        
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
