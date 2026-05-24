import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Plus, Minus, ShoppingBag, ArrowLeft, Star, Clock } from 'lucide-react';
import './Menu.css';

const Menu = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Track quantities locally for each menu item ID (defaults to 1)
  const [quantities, setQuantities] = useState({});
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const fetchRestaurantAndMenu = async () => {
      try {
        const restRes = await API.get(`/restaurants/${restaurantId}`);
        setRestaurant(restRes.data);

        const menuRes = await API.get(`/menu/${restaurantId}`);
        setMenuItems(menuRes.data);
        
        // Initialize quantities
        const initialQuantities = {};
        menuRes.data.forEach(item => {
          initialQuantities[item.id] = 1;
        });
        setQuantities(initialQuantities);
      } catch (error) {
        console.error("Error fetching restaurant menu details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantAndMenu();
  }, [restaurantId]);

  const handleQuantityChange = (itemId, change) => {
    setQuantities(prev => {
      const current = prev[itemId] || 1;
      const next = current + change;
      return {
        ...prev,
        [itemId]: next < 1 ? 1 : next
      };
    });
  };

  const handleAddToCart = async (item) => {
    if (!user) {
      setToastMessage('Please login to add items to cart!');
      setTimeout(() => {
        setToastMessage('');
        navigate('/login');
      }, 2000);
      return;
    }

    const qty = quantities[item.id] || 1;
    const res = await addToCart(item.id, qty);
    
    if (res.success) {
      setToastMessage(`Added ${qty}x ${item.name} to cart!`);
      // Reset quantity back to 1
      setQuantities(prev => ({ ...prev, [item.id]: 1 }));
      setTimeout(() => setToastMessage(''), 3000);
    } else {
      setToastMessage(`Error: ${res.message}`);
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading menu...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="empty-state glass-card container-margin">
        <h3>Restaurant Not Found</h3>
        <button onClick={() => navigate('/')} className="btn btn-primary">Back to Home</button>
      </div>
    );
  }

  // Get unique categories
  const categories = ['All', ...new Set(menuItems.map(item => item.category).filter(Boolean))];

  const filteredMenuItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === selectedCategory);

  return (
    <div className="menu-container animate-fade-in">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="toast-notification">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Back button */}
      <button onClick={() => navigate('/')} className="back-btn-link">
        <ArrowLeft size={16} />
        <span>Back to Restaurants</span>
      </button>

      {/* Restaurant Header */}
      <header className="menu-header glass-card">
        <div className="restaurant-header-img" style={{ backgroundImage: `url(${restaurant.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60'})` }}></div>
        <div className="restaurant-header-info">
          <h1>{restaurant.name}</h1>
          <p className="restaurant-header-desc">{restaurant.description}</p>
          <div className="restaurant-header-meta">
            <span className="meta-tag"><Star size={14} fill="#ffb03a" color="#ffb03a" /> 4.6 (120+ ratings)</span>
            <span className="meta-tag"><Clock size={14} /> 25-35 mins</span>
            <span className="meta-tag">{restaurant.address}</span>
            <span className="meta-tag">{restaurant.phone}</span>
          </div>
        </div>
      </header>

      {/* Category Navigation */}
      <nav className="category-nav">
        {categories.map(category => (
          <button
            key={category}
            className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      {/* Menu Grid */}
      <main className="menu-section">
        {filteredMenuItems.length === 0 ? (
          <div className="empty-state glass-card">
            <h3>No Items Available</h3>
            <p>There are currently no items under the "{selectedCategory}" category.</p>
          </div>
        ) : (
          <div className="menu-items-grid">
            {filteredMenuItems.map(item => (
              <article key={item.id} className="glass-card menu-item-card animate-slide-up">
                <div className="menu-item-image-wrapper">
                  <img
                    src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'}
                    alt={item.name}
                    className="menu-item-image"
                  />
                  {item.category && <span className="item-category-tag">{item.category}</span>}
                </div>
                
                <div className="menu-item-body">
                  <div className="menu-item-header">
                    <h3>{item.name}</h3>
                    <span className="menu-item-price">${item.price.toFixed(2)}</span>
                  </div>
                  <p className="menu-item-desc">{item.description}</p>
                  
                  <div className="menu-item-actions">
                    <div className="qty-selector">
                      <button onClick={() => handleQuantityChange(item.id, -1)} className="qty-btn" type="button">
                        <Minus size={16} />
                      </button>
                      <span className="qty-value">{quantities[item.id] || 1}</span>
                      <button onClick={() => handleQuantityChange(item.id, 1)} className="qty-btn" type="button">
                        <Plus size={16} />
                      </button>
                    </div>

                    <button onClick={() => handleAddToCart(item)} className="btn btn-primary add-to-cart-btn">
                      <ShoppingBag size={16} />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Menu;
