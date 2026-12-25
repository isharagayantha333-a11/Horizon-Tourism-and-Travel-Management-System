import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DestinationsMapModal from './DestinationsMapModal';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  return (
    <>
      <nav className="navbar">
        <div className="navbar-brand">
          <Link to="/" className="logo">
            Horizon <span>Tourism</span>
          </Link>
        </div>
        <div className="navbar-links">
          <Link to="/">Home</Link>
          <button
            onClick={() => setIsMapModalOpen(true)}
            style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}
            className="nav-link-btn"
          >
            Destinations
          </button>
          <div className="nav-item-dropdown">
            <Link to="/#services" className="dropdown-trigger">Services <span className="arrow">▼</span></Link>
            <div className="dropdown-menu">
              <Link to="/accommodations">Accommodation</Link>
              <Link to="/vehicles">Transport</Link>
              <Link to="/tourguides">Tour Guide</Link>
            </div>
          </div>
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button className="nav-btn-logout" onClick={logout}>Logout</button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="nav-btn-login" onClick={() => navigate('/login')}>Login</button>
              <button className="nav-btn-register" onClick={() => navigate('/register')}>Register</button>
            </div>
          )}
        </div>

        <style dangerouslySetInnerHTML={{
          __html: `
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 80px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          position: sticky;
          top: 0;
          z-index: 1000;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        .navbar-brand .logo {
          font-size: 1.5rem;
          font-weight: 800;
          color: #2c3e50;
          text-decoration: none;
        }
        .navbar-brand .logo span {
          color: #3498db;
        }
        .navbar-links {
          display: flex;
          align-items: center;
          gap: 30px;
        }
        .navbar-links a {
          text-decoration: none;
          color: #2c3e50;
          font-weight: 500;
          transition: color 0.3s;
        }
        .navbar-links a:hover {
          color: #3498db;
        }
        /* Dropdown Styles */
        .nav-item-dropdown {
          position: relative;
        }
        .dropdown-trigger {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .arrow {
          font-size: 0.7rem;
          transition: transform 0.3s;
        }
        .dropdown-menu {
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          background: white;
          min-width: 200px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          border-radius: 12px;
          padding: 10px 0;
          display: none;
          flex-direction: column;
          margin-top: 10px;
          border: 1px solid rgba(0,0,0,0.05);
          animation: slideDown 0.3s ease;
          z-index: 1100;
        }
        /* Bridge the gap between trigger and menu for stable hover */
        .dropdown-menu::before {
          content: '';
          position: absolute;
          top: -20px;
          left: 0;
          right: 0;
          height: 20px;
          background: transparent;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        .dropdown-menu a {
          padding: 12px 20px !important;
          font-size: 0.95rem;
          color: #2c3e50;
          display: block;
        }
        .dropdown-menu a:hover {
          background: #f8f9fa;
          color: #3498db !important;
        }
        .nav-item-dropdown:hover .dropdown-menu {
          display: flex;
        }
        .nav-item-dropdown:hover .arrow {
          transform: rotate(180deg);
        }
        .nav-btn-login {
          background: #3498db;
          color: white;
          border: none;
          padding: 10px 25px;
          border-radius: 50px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .nav-btn-login:hover {
          background: #2980b9;
          transform: translateY(-1px);
        }
        .nav-btn-register {
          background: transparent;
          color: #3498db;
          border: 2px solid #3498db;
          padding: 8px 25px;
          border-radius: 50px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .nav-btn-register:hover {
          background: #3498db;
          color: white;
          transform: translateY(-1px);
        }
        .nav-btn-logout {
          background: transparent;
          color: #fb0b0b;
          border: 2px solid #e74c3c;
          padding: 8px 20px;
          border-radius: 50px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .nav-btn-logout:hover {
          background: #e74c3c;
          color: white;
        }
        @media (max-width: 768px) {
          .navbar {
            padding: 15px 20px;
          }
          .navbar-links > a:not(.dropdown-trigger), .navbar-links > button:not(.nav-link-btn) {
            display: none;
          }
          .nav-item-dropdown {
            display: block;
          }
        }
      `}} />
      </nav>
      <DestinationsMapModal isOpen={isMapModalOpen} onClose={() => setIsMapModalOpen(false)} />
    </>
  );
};

export default Navbar;
