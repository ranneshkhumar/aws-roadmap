import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ContentManagement = () => {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLevels = async () => {
      try {
        const response = await api.get('/levels');
        setLevels(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load levels.');
      } finally {
        setLoading(false);
      }
    };
    fetchLevels();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-beige flex items-center justify-center font-sans">
        <p className="text-primary text-lg font-semibold">Loading content...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-beige flex items-center justify-center p-4 font-sans">
        <div className="bg-white border-l-4 border-red-500 p-8 rounded-xl shadow-lg max-w-md text-center">
          <p className="text-gray-600 font-medium mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige p-6 md:p-12 font-sans flex flex-col items-center">
      <div className="max-w-6xl w-full">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-primary-dark mb-2">Content Management</h1>
            <p className="text-text/80 text-lg">Select a level to manage its modules and resources.</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2 bg-white border border-primary text-primary rounded-lg font-bold hover:bg-primary hover:text-white transition"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {levels.map((level) => (
            <div 
              key={level.id}
              onClick={() => navigate(`/admin/content/${level.id}`)}
              className="bg-card rounded-2xl p-8 shadow-sm hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-primary-light/30 flex flex-col items-center text-center group"
            >
              <div className="w-16 h-16 rounded-full bg-primary-soft/50 flex items-center justify-center mb-6 group-hover:bg-primary transition-colors duration-300">
                <span className="text-2xl font-bold text-primary group-hover:text-white">
                  {level.name ? level.name.charAt(0).toUpperCase() : 'L'}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-primary-dark mb-3 group-hover:text-primary transition-colors">
                {level.name || level.title}
              </h2>
              <p className="text-text/70 mb-6 flex-grow">
                {level.description || 'Manage the learning modules for this tier.'}
              </p>
              
              <div className="w-full mt-auto">
                <span className="inline-block w-full py-3 bg-white border-2 border-primary-light text-primary font-bold rounded-xl text-sm group-hover:bg-primary-light/20 transition-colors uppercase tracking-wide">
                  Manage Level
                </span>
              </div>
            </div>
          ))}

          {levels.length === 0 && (
            <div className="col-span-1 md:col-span-3 text-center py-12">
              <p className="text-text/60 font-medium text-lg">No levels found. Please ensure database is seeded.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentManagement;
