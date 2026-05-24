import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, LogOut, User as UserIcon, ChefHat, ClipboardList, LayoutDashboard } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar-container">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          <ChefHat size={32} className="brand-icon" />
          <span>Food<span>App</span></span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Home</Link>
          
          {user && (
            <>
              <Link to="/orders" className="nav-link">
                <ClipboardList size={18} />
                <span>Orders</span>
              </Link>

              {isAdmin() && (
                <Link to="/admin" className="nav-link admin-link">
                  <LayoutDashboard size={18} />
                  <span>Admin Panel</span>
                </Link>
              )}

              <Link to="/cart" className="nav-link cart-link-btn">
                <ShoppingCart size={18} />
                <span>Cart</span>
                {getCartCount() > 0 && <span className="cart-badge">{getCartCount()}</span>}
              </Link>

              <div className="user-profile-menu">
                <UserIcon size={18} className="profile-icon" />
                <span className="profile-name">{user.username}</span>
                <button onClick={handleLogout} className="logout-btn" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          )}

          {!user && (
            <div className="navbar-auth-buttons">
              <Link to="/login" className="btn btn-secondary nav-auth-btn">Login</Link>
              <Link to="/register" className="btn btn-primary nav-auth-btn">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
