import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setUserDetails } from './redux/authSlice';

// Import all necessary pages and components
import SignInPage from './pages/SignInPage.jsx';
import SignUpPage from './pages/SignUpPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx'; // 1. Import your existing component

// SettingsModal Component (Defined in App.jsx)
const SettingsModal = ({ user, isOpen, onClose }) => {
  if (!isOpen) return null;

  const dispatch = useDispatch();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  const handleSave = (e) => {
    e.preventDefault();
    dispatch(setUserDetails({ name, email }));
    onClose();
  };

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={e => e.stopPropagation()}>
        <div className="settings-header">
          <h2>Settings</h2>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input id="name" type="text" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

// AppLayout Component
const AppLayout = ({ openSettingsModal }) => {
  return (
    <div className="app">
      <Header openSettingsModal={openSettingsModal} />
      <div className="main-app">
        <Sidebar />
        <ChatPage />
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const { user, theme, isAuthenticated } = useSelector(state => state.auth);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  // The ProtectedRoute component is no longer defined here.

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        {/* --- 2. USE YOUR IMPORTED PROTECTEDROUTE COMPONENT --- */}
        {/* This wraps the AppLayout, which will be passed as the 'children' prop */}
        <Route
          path="/chat/*"
          element={
            <ProtectedRoute>
              <AppLayout openSettingsModal={() => setIsSettingsOpen(true)} />
            </ProtectedRoute>
          }
        />
        
        {/* Default Redirect */}
        <Route 
          path="*" 
          element={<Navigate to={isAuthenticated ? '/chat' : '/signin'} replace />} 
        />
      </Routes>
      
      <SettingsModal 
        user={user} 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </>
  );
}

export default App;