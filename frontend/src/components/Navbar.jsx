import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const isCore = user.role === 'CORE';

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo / Brand */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center mr-3">
              <span className="text-white font-bold text-xl">A</span>
            </div>
            <span className="text-xl font-bold text-primary-dark tracking-tight hidden sm:block">
              AWS Roadmap
            </span>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1 sm:space-x-4">
            <NavLink 
              to="/" 
              end
              className={({ isActive }) => 
                `px-3 py-2 rounded-lg text-sm font-bold transition-colors ${
                  isActive 
                    ? 'bg-primary-soft/30 text-primary' 
                    : 'text-text/70 hover:bg-gray-50 hover:text-primary-dark'
                }`
              }
            >
              Dashboard
            </NavLink>

            {isCore ? (
              <NavLink 
                to="/admin/content" 
                className={({ isActive }) => 
                  `px-3 py-2 rounded-lg text-sm font-bold transition-colors ${
                    isActive 
                      ? 'bg-primary-soft/30 text-primary' 
                      : 'text-text/70 hover:bg-gray-50 hover:text-primary-dark'
                  }`
                }
              >
                Manage Content
              </NavLink>
            ) : (
              <NavLink 
                to="/levels" 
                className={({ isActive }) => 
                  `px-3 py-2 rounded-lg text-sm font-bold transition-colors ${
                    isActive 
                      ? 'bg-primary-soft/30 text-primary' 
                      : 'text-text/70 hover:bg-gray-50 hover:text-primary-dark'
                  }`
                }
              >
                Levels
              </NavLink>
            )}

            <div className="h-6 w-px bg-gray-200 mx-2"></div>

            <button 
              onClick={logout}
              className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
