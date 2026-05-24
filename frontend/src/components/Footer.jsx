import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-container">
      <div className="footer-content">
        <div className="footer-brand">
          <h3>Food<span>App</span></h3>
          <p>Delivering gourmet meals straight to your doorstep. Crafted with passion, cooked by professionals.</p>
        </div>
        <div className="footer-links">
          <div className="links-column">
            <h4>Company</h4>
            <a href="#about">About Us</a>
            <a href="#careers">Careers</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="links-column">
            <h4>Legal</h4>
            <a href="#terms">Terms of Service</a>
            <a href="#privacy">Privacy Policy</a>
            <a href="#refund">Refund Policy</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} FoodApp. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
