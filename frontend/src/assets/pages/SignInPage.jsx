import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../redux/authSlice';
import Input from '../components/Input';
import Button from '../components/Button';

const SignInPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, isAuthenticated } = useSelector(state => state.auth);

  const handleSubmit = (e) => {
    e.preventDefault();
    // --- THIS IS THE FIX ---
    // The backend expects a 'username' field, not 'email'.
    dispatch(loginUser({ username: username, password: password }));
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chat');
    }
  }, [isAuthenticated, navigate]);

  const handleInputChange = () => {
    if (error) dispatch(clearError());
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="auth-left-content">
          <h1>SecureChat</h1>
          <p>Connect with your friends and colleagues through our secure messaging platform with end-to-end encryption.</p>
          <div className="auth-features">
            <div className="auth-feature">
              <i className="fas fa-shield-alt"></i>
              <span>Bank-level security</span>
            </div>
            <div className="auth-feature">
              <i className="fas fa-comments"></i>
              <span>Unlimited messaging</span>
            </div>
            <div className="auth-feature">
              <i className="fas fa-bolt"></i>
              <span>Lightning fast delivery</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <form className="auth-form" onSubmit={handleSubmit}>
            <h2>Sign In</h2>
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              {/* Also updated the label for consistency */}
              <label htmlFor="username">Username</label>
              <Input
                type="text"
                id="username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); handleInputChange(); }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <Input
                type="password"
                id="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); handleInputChange(); }}
                required
              />
            </div>

            <Button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Signing In...</> : 'Sign In'}
            </Button>

            <div className="auth-switch">
              Don't have an account? <Link to="/signup">Sign Up</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;