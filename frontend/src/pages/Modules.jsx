import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getModulesByLevel } from '../services/moduleService';

const Modules = () => {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const data = await getModulesByLevel(levelId);
        setModules(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load modules.');
      } finally {
        setLoading(false);
      }
    };
    fetchModules();
  }, [levelId]);

  const handleModuleClick = (module) => {
    if (module.locked) {
      setToastMessage('Complete previous module first');
      setTimeout(() => setToastMessage(''), 3000);
    } else {
      navigate(`/modules/${module.id}/resources`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-beige flex items-center justify-center font-sans">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-light border-t-primary rounded-full animate-spin mb-4"></div>
          <p className="text-xl font-semibold text-primary">Loading roadmap...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-beige flex flex-col items-center justify-center p-4 font-sans">
        <div className="bg-white border-l-4 border-red-500 p-8 rounded-xl shadow-lg max-w-md text-center">
          <p className="text-gray-600 font-medium mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige p-4 md:p-8 font-sans relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-6 py-3 rounded-lg shadow-lg z-50 font-medium animate-fade-in-down">
          {toastMessage}
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-primary-dark mb-4 tracking-tight">
            Learning Path
          </h1>
          <p className="text-lg text-text/80">
            Follow the modules below to advance your cloud skills.
          </p>
        </div>

        <div className="flex flex-col items-center">
          {modules.map((module, index) => {
            const isCompleted = module.completed;
            const isLocked = module.locked;
            const isAvailable = !isCompleted && !isLocked;

            return (
              <React.Fragment key={module.id}>
                {/* Module Card */}
                <div 
                  onClick={() => handleModuleClick(module)}
                  className={`w-full max-w-lg p-6 rounded-2xl transition-all duration-300 relative border 
                    ${isCompleted ? 'bg-primary-soft border-primary-light cursor-pointer hover:shadow-lg' : ''}
                    ${isAvailable ? 'bg-card border-primary/20 shadow-md cursor-pointer hover:shadow-xl hover:-translate-y-1' : ''}
                    ${isLocked ? 'bg-card opacity-60 border-gray-200 cursor-not-allowed' : ''}
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-grow pr-4">
                      <h2 className="text-xl md:text-2xl font-bold text-primary-dark mb-2">
                        {module.title}
                      </h2>
                      <p className="text-text/80 text-sm md:text-base mb-4">
                        {module.description}
                      </p>
                      <div className="inline-flex items-center px-3 py-1 bg-white/50 rounded-full border border-primary-soft/50 text-sm font-semibold text-primary-dark">
                        <span className="mr-1 text-accent-gold">★</span> {module.points} Points
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center min-w-[100px]">
                      {isCompleted && (
                        <div className="flex flex-col items-center text-green-700">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-2">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
                            </svg>
                          </div>
                          <span className="text-xs font-bold uppercase tracking-wide">Completed</span>
                        </div>
                      )}
                      
                      {isAvailable && (
                        <div className="flex flex-col items-center text-primary">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-primary-soft mb-2">
                            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"></path>
                            </svg>
                          </div>
                          <span className="text-xs font-bold uppercase tracking-wide">Available</span>
                        </div>
                      )}

                      {isLocked && (
                        <div className="flex flex-col items-center text-gray-500">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2 border border-gray-200">
                            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                            </svg>
                          </div>
                          <span className="text-xs font-bold uppercase tracking-wide">Locked</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Connecting Line and Arrow */}
                {index < modules.length - 1 && (
                  <div className="flex flex-col items-center py-2">
                    <div className="w-1.5 h-10 bg-primary-light/40 rounded-full"></div>
                    <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent border-t-primary-light/40 mt-1"></div>
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {modules.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-lg">
              <p className="text-text/60 font-medium text-lg">No modules found for this level.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modules;
