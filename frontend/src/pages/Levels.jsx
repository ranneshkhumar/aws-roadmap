import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLevels } from '../services/levelService';

const Levels = () => {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLevels = async () => {
      try {
        const data = await getLevels();
        setLevels(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load levels. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchLevels();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-beige flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-light border-t-primary rounded-full animate-spin mb-4"></div>
          <p className="text-xl font-semibold text-primary">Loading levels...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-beige flex flex-col items-center justify-center p-4">
        <div className="bg-white border-l-4 border-red-500 p-8 rounded-xl shadow-lg max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 font-bold text-2xl">!</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h2>
          <p className="text-gray-600 font-medium mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-md"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-primary-dark mb-4 tracking-tight">
            Select Your Level
          </h1>
          <p className="text-lg text-text/80 max-w-2xl mx-auto">
            Choose a path that matches your current expertise to begin your journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {levels.map((level) => (
            <div 
              key={level.id}
              onClick={() => navigate(`/levels/${level.id}/modules`)}
              className="bg-card rounded-3xl p-8 shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 cursor-pointer border border-primary-soft/40 flex flex-col items-center text-center group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary-light to-primary"></div>
              
              <div className="w-20 h-20 rounded-full bg-primary-soft/30 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <span className="text-3xl font-bold text-primary group-hover:text-white transition-colors duration-300">
                  {level.name ? level.name.charAt(0).toUpperCase() : 'L'}
                </span>
              </div>
              
              <h2 className="text-2xl font-bold text-primary-dark mb-4 group-hover:text-primary transition-colors">
                {level.name || 'Unknown Level'}
              </h2>
              
              <p className="text-text/70 leading-relaxed mb-8 flex-grow text-sm">
                {level.description || 'Master the essential concepts and build a strong foundation for your cloud engineering journey.'}
              </p>
              
              <div className="w-full mt-auto">
                <button className="w-full py-3 bg-accent-gold/20 text-primary-dark font-bold rounded-xl text-sm group-hover:bg-accent-gold group-hover:shadow-md transition-all duration-300 uppercase tracking-wider">
                  Start Path
                </button>
              </div>
            </div>
          ))}
          
          {levels.length === 0 && (
            <div className="col-span-1 md:col-span-3 text-center py-12">
              <div className="inline-block p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
                <p className="text-text/60 font-medium text-lg">No levels available at the moment.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Levels;
