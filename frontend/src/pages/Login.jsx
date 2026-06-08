import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await api.post('/auth/login', { email, password });
      
      // Expected Response Structure: { message: "...", token: "...", user: { ... } }
      const { token, user } = response.data;
      
      // Update global auth state (also persists to localStorage)
      login(user, token);

      // Role-based redirection logic
      if (['CORE', 'CREW', 'CLOUD_ENTHUSIAST'].includes(user.role)) {
        navigate('/dashboard');
      } else {
        // Default fallback if role is unrecognized
        navigate('/dashboard');
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        setErrorMsg(error.response.data.message);
      } else {
        setErrorMsg('An unexpected error occurred during login. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-xl border border-primary-soft/30">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-dark">Welcome Back</h1>
          <p className="text-text/70 mt-2">Sign in to your account</p>
        </div>
        
        {/* Error Message Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm text-center font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-primary-dark mb-2">
              Email Address
            </label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-primary-soft focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white transition-all"
              placeholder="you@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-primary-dark mb-2">
              Password
            </label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-primary-soft focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white transition-all"
              placeholder="••••••••"
            />
          </div>
          
          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 font-semibold rounded-lg shadow-md transition-all transform ${
              isLoading 
                ? 'bg-primary-soft text-text cursor-not-allowed opacity-80' 
                : 'bg-primary text-white hover:bg-primary-dark hover:shadow-lg active:scale-[0.98]'
            }`}
          >
            {isLoading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-text/70">
            Don't have an account? <span className="text-accent-purple font-semibold cursor-pointer hover:underline">Sign up</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
