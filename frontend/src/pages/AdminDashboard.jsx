import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Plus, Trash2, Edit, ChevronDown, Check, X, Clipboard, LayoutGrid, Coffee, DollarSign } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders'); // orders, restaurants, menus
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Restaurant Form State
  const [restName, setRestName] = useState('');
  const [restDesc, setRestDesc] = useState('');
  const [restAddr, setRestAddr] = useState('');
  const [restPhone, setRestPhone] = useState('');
  const [restImg, setRestImg] = useState('');

  // Menu Item Form State
  const [selectedRestId, setSelectedRestId] = useState('');
  const [menuName, setMenuName] = useState('');
  const [menuDesc, setMenuDesc] = useState('');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuImg, setMenuImg] = useState('');
  const [menuCat, setMenuCat] = useState('');

  const [selectedRestForMenuListing, setSelectedRestForMenuListing] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const restRes = await API.get('/restaurants');
      setRestaurants(restRes.data);
      if (restRes.data.length > 0) {
        setSelectedRestId(restRes.data[0].id.toString());
        setSelectedRestForMenuListing(restRes.data[0].id.toString());
        fetchRestaurantMenu(restRes.data[0].id);
      }

      const ordRes = await API.get('/orders/history');
      setOrders(ordRes.data);
    } catch (err) {
      console.error("Failed to load admin dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurantMenu = async (restaurantId) => {
    try {
      const menuRes = await API.get(`/menu/${restaurantId}`);
      setMenuItems(menuRes.data);
    } catch (err) {
      console.error("Failed to load menu items", err);
    }
  };

  useEffect(() => {
    if (selectedRestForMenuListing) {
      fetchRestaurantMenu(selectedRestForMenuListing);
    }
  }, [selectedRestForMenuListing]);

  // Handle Add Restaurant
  const handleAddRestaurant = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!restName || !restAddr || !restPhone) {
      setFormError('Please fill in all required restaurant fields');
      return;
    }

    try {
      const response = await API.post('/restaurants', {
        name: restName,
        description: restDesc,
        address: restAddr,
        phone: restPhone,
        imageUrl: restImg
      });

      setRestaurants(prev => [...prev, response.data]);
      setFormSuccess('Restaurant added successfully!');
      
      // Reset form
      setRestName('');
      setRestDesc('');
      setRestAddr('');
      setRestPhone('');
      setRestImg('');
    } catch (err) {
      console.error("Error adding restaurant", err);
      setFormError(err.response?.data?.message || 'Failed to add restaurant');
    }
  };

  // Handle Add Menu Item
  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!menuName || !menuPrice || !selectedRestId) {
      setFormError('Please fill in all required menu fields');
      return;
    }

    try {
      const response = await API.post('/menu', {
        name: menuName,
        description: menuDesc,
        price: parseFloat(menuPrice),
        imageUrl: menuImg,
        category: menuCat,
        restaurantId: parseInt(selectedRestId)
      });

      if (selectedRestId === selectedRestForMenuListing) {
        setMenuItems(prev => [...prev, response.data]);
      }

      setFormSuccess('Menu item added successfully!');
      
      // Reset form
      setMenuName('');
      setMenuDesc('');
      setMenuPrice('');
      setMenuImg('');
      setMenuCat('');
    } catch (err) {
      console.error("Error adding menu item", err);
      setFormError(err.response?.data?.message || 'Failed to add menu item');
    }
  };

  // Handle Delete Restaurant
  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm("Are you sure? Deleting a restaurant will remove all its menu items!")) return;
    try {
      await API.delete(`/restaurants/${id}`);
      setRestaurants(prev => prev.filter(r => r.id !== id));
      setFormSuccess('Restaurant deleted successfully');
    } catch (err) {
      console.error("Error deleting restaurant", err);
      setFormError('Failed to delete restaurant');
    }
  };

  // Handle Delete Menu Item
  const handleDeleteMenuItem = async (id) => {
    if (!window.confirm("Delete this menu item?")) return;
    try {
      await API.delete(`/menu/${id}`);
      setMenuItems(prev => prev.filter(m => m.id !== id));
      setFormSuccess('Menu item deleted successfully');
    } catch (err) {
      console.error("Error deleting menu item", err);
      setFormError('Failed to delete menu item');
    }
  };

  // Handle Order Status Change
  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/status/${orderId}?status=${newStatus}`);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      setFormSuccess(`Order #${orderId} status updated to ${newStatus}`);
      setTimeout(() => setFormSuccess(''), 3000);
    } catch (err) {
      console.error("Failed to update status", err);
      alert('Failed to update status');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading Admin Panel...</p>
      </div>
    );
  }

  return (
    <div className="admin-container animate-fade-in">
      <div className="admin-header">
        <h2>Administrator Panel</h2>
        <p>Manage store catalogs, view orders, and coordinate deliveries</p>
      </div>

      {formError && <div className="error-banner">{formError}</div>}
      {formSuccess && <div className="success-banner">{formSuccess}</div>}

      {/* Tabs Menu */}
      <nav className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => { setActiveTab('orders'); setFormError(''); setFormSuccess(''); }}
        >
          <Clipboard size={18} />
          <span>Manage Orders</span>
        </button>
        <button
          className={`admin-tab ${activeTab === 'restaurants' ? 'active' : ''}`}
          onClick={() => { setActiveTab('restaurants'); setFormError(''); setFormSuccess(''); }}
        >
          <LayoutGrid size={18} />
          <span>Manage Restaurants</span>
        </button>
        <button
          className={`admin-tab ${activeTab === 'menus' ? 'active' : ''}`}
          onClick={() => { setActiveTab('menus'); setFormError(''); setFormSuccess(''); }}
        >
          <Coffee size={18} />
          <span>Manage Menu Items</span>
        </button>
      </nav>

      {/* Panel 1: Orders */}
      {activeTab === 'orders' && (
        <section className="admin-section orders-admin animate-slide-up">
          <div className="section-title">
            <h3>Recent User Orders</h3>
            <p>Review orders and update delivery progress</p>
          </div>

          {orders.length === 0 ? (
            <div className="glass-card empty-state-card">
              <p>No orders currently placed in the system.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper glass-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>User</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Address</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td className="bold-td">#{order.id}</td>
                      <td>{order.username}</td>
                      <td className="small-td">{formatDate(order.orderDate)}</td>
                      <td>
                        <div className="mini-items-list">
                          {order.orderItems.map((item, idx) => (
                            <span key={item.id}>
                              {item.menuItemName} x{item.quantity}{idx < order.orderItems.length - 1 ? ', ' : ''}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="bold-td font-primary">${order.totalAmount.toFixed(2)}</td>
                      <td className="address-td" title={order.address}>{order.address}</td>
                      <td>
                        <select
                          className={`status-select status-select-${order.status.toLowerCase()}`}
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Panel 2: Restaurants */}
      {activeTab === 'restaurants' && (
        <div className="admin-two-column-layout animate-slide-up">
          {/* Restaurant List */}
          <section className="admin-section list-column">
            <div className="section-title">
              <h3>Restaurant Catalog</h3>
              <p>Delete and view listed restaurant entities</p>
            </div>
            
            <div className="admin-catalog-grid">
              {restaurants.map(rest => (
                <div key={rest.id} className="glass-card catalog-card">
                  <img src={rest.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60'} alt={rest.name} />
                  <div className="catalog-card-body">
                    <h4>{rest.name}</h4>
                    <p>{rest.address}</p>
                    <button onClick={() => handleDeleteRestaurant(rest.id)} className="btn-delete-catalog">
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Restaurant Form */}
          <aside className="admin-section form-column">
            <div className="glass-card form-card">
              <h3>Add Restaurant</h3>
              <form onSubmit={handleAddRestaurant}>
                <div className="input-group">
                  <label className="input-label">Restaurant Name *</label>
                  <input type="text" className="form-input" placeholder="e.g. Sushi House" value={restName} onChange={e => setRestName(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Description</label>
                  <textarea className="form-input text-area-input" placeholder="Enter restaurant details..." value={restDesc} onChange={e => setRestDesc(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Address *</label>
                  <input type="text" className="form-input" placeholder="e.g. 100 Main St" value={restAddr} onChange={e => setRestAddr(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Phone *</label>
                  <input type="text" className="form-input" placeholder="e.g. +1 555-0199" value={restPhone} onChange={e => setRestPhone(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Image URL</label>
                  <input type="text" className="form-input" placeholder="Enter online image path" value={restImg} onChange={e => setRestImg(e.target.value)} />
                </div>

                <button type="submit" className="btn btn-primary btn-block">Add Restaurant</button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Panel 3: Menus */}
      {activeTab === 'menus' && (
        <div className="admin-two-column-layout animate-slide-up">
          {/* Menu Items List */}
          <section className="admin-section list-column">
            <div className="section-title flex-title">
              <div>
                <h3>Menu Items</h3>
                <p>Filter by restaurant and view food products</p>
              </div>
              <div className="filter-dropdown-wrapper">
                <select
                  className="form-input filter-select"
                  value={selectedRestForMenuListing}
                  onChange={e => setSelectedRestForMenuListing(e.target.value)}
                >
                  <option value="">Select Restaurant</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {menuItems.length === 0 ? (
              <div className="glass-card empty-state-card text-center">
                <p>No menu items listed for this restaurant.</p>
              </div>
            ) : (
              <div className="admin-catalog-grid">
                {menuItems.map(item => (
                  <div key={item.id} className="glass-card catalog-card">
                    <img src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'} alt={item.name} />
                    <div className="catalog-card-body">
                      <h4>{item.name}</h4>
                      <p className="font-primary font-bold">${item.price.toFixed(2)}</p>
                      <p className="catalog-item-desc">{item.description}</p>
                      <button onClick={() => handleDeleteMenuItem(item.id)} className="btn-delete-catalog">
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Menu Item Form */}
          <aside className="admin-section form-column">
            <div className="glass-card form-card">
              <h3>Add Menu Item</h3>
              <form onSubmit={handleAddMenuItem}>
                <div className="input-group">
                  <label className="input-label">Select Restaurant *</label>
                  <select className="form-input select-input" value={selectedRestId} onChange={e => setSelectedRestId(e.target.value)}>
                    <option value="">Choose Restaurant</option>
                    {restaurants.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Item Name *</label>
                  <input type="text" className="form-input" placeholder="e.g. Pepperoni Pizza" value={menuName} onChange={e => setMenuName(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Description</label>
                  <textarea className="form-input text-area-input" placeholder="e.g. Fresh tomatoes, sausage, oregano..." value={menuDesc} onChange={e => setMenuDesc(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Price ($) *</label>
                  <input type="number" step="0.01" min="0.0" className="form-input" placeholder="e.g. 14.99" value={menuPrice} onChange={e => setMenuPrice(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Category</label>
                  <input type="text" className="form-input" placeholder="e.g. Pizza, Burger, Sides" value={menuCat} onChange={e => setMenuCat(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Image URL</label>
                  <input type="text" className="form-input" placeholder="Enter online image path" value={menuImg} onChange={e => setMenuImg(e.target.value)} />
                </div>

                <button type="submit" className="btn btn-primary btn-block">Add Menu Item</button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
