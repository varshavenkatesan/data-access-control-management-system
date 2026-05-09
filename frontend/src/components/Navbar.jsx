import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const styles = {
    navbar: {
      backgroundColor: '#333',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '2rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    },
    brand: {
      color: 'white',
      fontSize: '1.5rem',
      fontWeight: 'bold',
      textDecoration: 'none',
    },
    nav: {
      display: 'flex',
      gap: '2rem',
      alignItems: 'center',
    },
    link: {
      color: 'white',
      textDecoration: 'none',
      fontSize: '1rem',
    },
    userInfo: {
      color: '#ccc',
      fontSize: '0.9rem',
    },
    logoutBtn: {
      padding: '0.5rem 1rem',
      backgroundColor: '#e74c3c',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '0.9rem',
    },
  };

  return (
    <nav style={styles.navbar}>
      <Link to="/" style={styles.brand}>
        Data Access Control System
      </Link>
      <div style={styles.nav}>
        {isAuthenticated ? (
          <>
            <span style={styles.userInfo}>
              {user?.name} ({user?.role})
            </span>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" style={styles.link}>
                Admin Dashboard
              </Link>
            )}
            {user?.role === 'USER' && (
              <Link to="/user" style={styles.link}>
                My Datasets
              </Link>
            )}
            <button style={styles.logoutBtn} onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>
              Login
            </Link>
            <Link to="/register" style={styles.link}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
