import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getResourcesByModule, completeResource } from '../services/resourceService';
import api from '../services/api';

const Resources = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resourcesRes, quizRes] = await Promise.all([
          getResourcesByModule(moduleId),
          api.get(`/quizzes/module/${moduleId}`).catch(() => ({ data: null }))
        ]);
        
        setResources(resourcesRes);
        if (quizRes.data) {
          setQuizData(quizRes.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load resources.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [moduleId]);

  const handleOpenResource = async (resource) => {
    // Open in new tab immediately for UX
    window.open(`http://localhost:5000/${resource.file_url}`, '_blank');
    
    // Mark as complete if not already
    if (!resource.completed) {
      try {
        await completeResource(resource.id);
        // Update local state
        setResources(prev => prev.map(r => r.id === resource.id ? { ...r, completed: true } : r));
      } catch (err) {
        console.error("Failed to mark resource as complete", err);
      }
    }
  };

  const handleTakeQuiz = () => {
    navigate(`/quiz/${moduleId}`);
  };

  const handleViewReview = () => {
    // Redirect to Quiz Review page, passing the score info if we have it
    navigate(`/quiz-review/${moduleId}`, { state: quizData });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <p className="text-red-500 font-bold text-lg mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-primary text-white rounded-lg">Try Again</button>
      </div>
    );
  }

  const completedCount = resources.filter(r => r.completed).length;
  const totalCount = resources.length;
  const progressPercentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const allCompleted = totalCount > 0 && completedCount === totalCount;
  
  const isQuizAttempted = quizData?.attempted;

  return (
    <div className="px-4 py-8 space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-primary-dark mb-3">Module Resources</h1>
        <p className="text-text/80">
          Review the materials below to master the concepts before taking the quiz.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-primary-dark mb-6">Learning Materials</h2>
        
        <div className="space-y-4 mb-8">
          {resources.map((resource) => (
            <div 
              key={resource.id} 
              className={`flex items-center justify-between p-4 rounded-xl border transition-colors ${resource.completed ? 'bg-primary-soft/10 border-primary-soft' : 'bg-gray-50 border-gray-200'}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${resource.completed ? 'bg-green-500 text-white' : 'border-2 border-gray-300 text-transparent'}`}>
                  {resource.completed ? '✓' : '○'}
                </div>
                <div>
                  <h3 className={`font-bold ${resource.completed ? 'text-primary-dark' : 'text-text'}`}>{resource.title}</h3>
                  <p className="text-xs text-text/60 font-semibold tracking-wider uppercase mt-1">{resource.resource_type}</p>
                </div>
              </div>
              
              <button 
                onClick={() => handleOpenResource(resource)}
                className={`px-4 py-2 text-sm font-bold rounded-lg border-2 transition-colors ${resource.completed ? 'border-primary text-primary hover:bg-primary hover:text-white' : 'bg-primary text-white border-primary hover:bg-primary-dark'}`}
              >
                {resource.completed ? 'Review Again' : 'Open Material'}
              </button>
            </div>
          ))}

          {resources.length === 0 && (
            <p className="text-center text-text/60 italic py-8">No resources available for this module.</p>
          )}
        </div>

        {/* PROGRESS SECTION */}
        {totalCount > 0 && (
          <div className="bg-[#F7F7F5] rounded-xl p-6 border border-gray-200">
            <div className="flex justify-between items-end mb-2">
              <span className="font-bold text-text">Resource Progress</span>
              <span className="text-primary font-bold">{completedCount} / {totalCount} Completed</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
              <div className="bg-primary h-3 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
            </div>

            {/* QUIZ STATUS AREA */}
            <div className="flex flex-col items-center pt-6 border-t border-gray-200/60">
              
              {isQuizAttempted ? (
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 text-green-600 font-bold text-lg mb-2">
                    <span className="text-2xl">✓</span> Quiz Completed
                  </div>
                  <div className="flex justify-center gap-4 text-sm text-text/80 mb-6 font-medium">
                    <div className="bg-white px-3 py-1 rounded shadow-sm border border-gray-100">Score: {quizData.score} / {quizData.total_questions}</div>
                    <div className="bg-white px-3 py-1 rounded shadow-sm border border-gray-100">{Math.round((quizData.score / quizData.total_questions) * 100)}%</div>
                  </div>
                  <button 
                    onClick={handleViewReview}
                    className="px-8 py-3 bg-accent-purple text-white font-bold rounded-xl hover:opacity-90 transition-opacity shadow-md"
                  >
                    View Quiz Review
                  </button>
                </div>
              ) : allCompleted ? (
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 text-green-600 font-bold text-lg mb-4">
                    <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span> Quiz Ready
                  </div>
                  <button 
                    onClick={handleTakeQuiz}
                    className="block px-10 py-3 bg-accent-gold text-primary-dark font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
                  >
                    Take Quiz
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-amber-600 font-bold mb-4 flex items-center justify-center gap-2">
                    <span className="text-xl">⚠</span> Complete all resources before taking the quiz.
                  </div>
                  <button 
                    disabled
                    className="px-10 py-3 bg-gray-300 text-gray-500 font-bold rounded-xl cursor-not-allowed"
                  >
                    Take Quiz (Locked)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
