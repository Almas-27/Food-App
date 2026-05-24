import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Search, MapPin, Phone, ArrowRight, Star } from 'lucide-react';
import './Home.css';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await API.get('/restaurants');
        setRestaurants(response.data);
      } catch (error) {
        console.error("Error fetching restaurants", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="home-container">
      {/* Hero Banner Section */}
      <header className="hero-section">
        <div className="hero-content animate-slide-up">
          <span className="hero-tag">Hungry? We've Got You Covered</span>
          <h1>Delicious Food Delivered To Your Doorstep</h1>
          <p>Browse menus from the best local restaurants and place your order instantly.</p>
          
          <div className="search-bar-wrapper">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search restaurants, cuisines, dishes..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Restaurant List Section */}
      <main className="restaurant-section">
        <div className="section-header">
          <h2>Browse Restaurants</h2>
          <p>Showing {filteredRestaurants.length} active locations</p>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading restaurants...</p>
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="empty-state glass-card">
            <h3>No Restaurants Found</h3>
            <p>We couldn't find any restaurants matching "{searchQuery}". Try another search term!</p>
          </div>
        ) : (
          <div className="restaurant-grid">
            {filteredRestaurants.map((restaurant) => (
              <article key={restaurant.id} className="glass-card restaurant-card animate-fade-in" onClick={() => navigate(`/menu/${restaurant.id}`)}>
                <div className="card-image-wrapper">
                  <img
                    src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60'}
                    alt={restaurant.name}
                    className="card-image"
                  />
                  <div className="rating-tag">
                    <Star size={14} fill="#ffb03a" color="#ffb03a" />
                    <span>4.5</span>
                  </div>
                </div>
                <div className="card-body">
                  <h3 className="restaurant-title">{restaurant.name}</h3>
                  <p className="restaurant-desc">{restaurant.description}</p>
                  
                  <div className="card-info-item">
                    <MapPin size={16} className="info-icon" />
                    <span>{restaurant.address}</span>
                  </div>
                  
                  <div className="card-info-item">
                    <Phone size={16} className="info-icon" />
                    <span>{restaurant.phone}</span>
                  </div>

                  <div className="card-footer">
                    <span className="view-menu-txt">View Menu</span>
                    <ArrowRight size={16} className="arrow-icon" />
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

export default Home;
