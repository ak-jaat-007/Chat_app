import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { signOut, deleteUser, toggleTheme } from '../redux/authSlice';
import { togglePanel, closePanel, clearNotifications } from '../redux/notificationSlice';

const Header = ({ openSettingsModal }) => {
  const dispatch = useDispatch();
  const { user, accessToken, theme } = useSelector(state => state.auth);
  const { notifications, isPanelOpen } = useSelector(state => state.notifications);
  const unreadCount = notifications.length;

  const [isProfileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        dispatch(closePanel());
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dispatch]);

  const handleLogout = () => dispatch(signOut());

  const handleDeleteAccount = async () => {
    if (!accessToken) return;
    if (window.confirm('Are you sure? This action is permanent.')) {
      await dispatch(deleteUser(accessToken));
    }
  };

  const handleSettingsClick = () => {
    openSettingsModal();
    setProfileDropdownOpen(false);
  };

  return (
    <header className="app-header">
      <div className="logo">SecureChat</div>
      <div className="header-actions">

        <button 
          onClick={() => dispatch(toggleTheme())} 
          className="action-btn" 
          title="Toggle Theme" 
          style={{ fontSize: '1.2rem' }}
        >
          <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`}></i>
        </button>

        <div className="credits">
          <i className="fas fa-star"></i> 100
        </div>

        <div className="notifications" ref={notificationRef}>
          <button 
            className="notifications-btn" 
            onClick={() => dispatch(togglePanel())}
            title="Notifications"
          >
            <i className="fas fa-bell"></i>
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </button>

          {isPanelOpen && (
            <div className="notification-panel open">
              <div className="notification-header">
                <h3>Notifications</h3>
                <button 
                  className="clear-notifications"
                  onClick={() => dispatch(clearNotifications())}
                >
                  Clear All
                </button>
              </div>
              <div className="notification-list">
                {notifications.length > 0 ? (
                  notifications.map(note => (
                    <div key={note.id} className="notification-item">
                      <div className="notification-content">{note.text}</div>
                      <div className="notification-time">{note.time}</div>
                    </div>
                  ))
                ) : (
                  <p style={{ textAlign: 'center', color: '#888', fontSize: '0.9rem' }}>
                    No new notifications.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="user-profile" ref={profileRef}>
          <div onClick={() => setProfileDropdownOpen(prev => !prev)}>
            <div className="user-avatar">{user?.name?.charAt(0) || 'U'}</div>
            <span>{user?.name || 'User'}</span>
            <i className={`fas fa-chevron-down ${isProfileDropdownOpen ? 'fa-rotate-180' : ''}`}></i>
          </div>

          {isProfileDropdownOpen && (
            <div className="profile-dropdown open">
              <div className="dropdown-item" onClick={handleSettingsClick}>
                <i className="fas fa-cog"></i> Settings
              </div>
              <div 
                className="dropdown-item" 
                style={{ color: 'var(--error-color)' }} 
                onClick={handleDeleteAccount}
              >
                <i className="fas fa-trash-alt"></i> Delete Account
              </div>
              <div className="dropdown-divider"></div>
              <div className="dropdown-item" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i> Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
