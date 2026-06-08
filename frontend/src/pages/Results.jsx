import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Safely extract the state that was passed during navigation from the Quiz page
  const data = location.state; 

  if (!data) {
    return (
      <div className="min-h-screen bg-beige flex flex-col items-center justify-center p-6 font-sans">
        <div className="bg-white p-10 rounded-3xl shadow-lg max-w-md text-center border border-gray-100">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-primary-dark mb-4">No quiz results found</h2>
          <p className="text-text/70 mb-8">You haven't completed any quizzes recently or you navigated here directly.</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark hover:shadow-lg transition-all duration-300"
          >
            Return To Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { score, total_questions, percentage, points_awarded, module_completed, results } = data;

  return (
    <div className="min-h-screen bg-beige p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* Success Banner */}
        <div className="bg-primary text-white rounded-3xl p-8 md:p-12 mb-8 shadow-md text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-accent-gold opacity-20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="w-20 h-20 bg-white text-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">Quiz Completed</h1>
            <p className="text-primary-soft text-lg md:text-xl font-medium">
              {module_completed ? "Congratulations! You've completed the module." : "Great effort! Keep practicing to master this module."}
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Score Card */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-primary-light/30 flex flex-col items-center text-center">
            <div className="text-text/60 font-bold uppercase tracking-wider text-sm mb-2">Score</div>
            <div className="text-4xl md:text-5xl font-bold text-primary-dark">
              {score} <span className="text-2xl text-text/40">/ {total_questions}</span>
            </div>
          </div>

          {/* Percentage Card */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-primary-light/30 flex flex-col items-center text-center">
            <div className="text-text/60 font-bold uppercase tracking-wider text-sm mb-2">Percentage</div>
            <div className="text-4xl md:text-5xl font-bold text-primary-dark">
              {percentage}%
            </div>
          </div>

          {/* Points Card */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-primary-light/30 flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-accent-gold opacity-10 rounded-bl-full"></div>
            <div className="text-text/60 font-bold uppercase tracking-wider text-sm mb-2">Points Awarded</div>
            <div className="text-4xl md:text-5xl font-bold text-accent-gold flex items-center gap-1">
              <span>+</span>{points_awarded}
            </div>
          </div>
        </div>

        {/* Detailed Review Section */}
        <div className="bg-white rounded-3xl p-6 md:p-10 shadow-lg border border-gray-100">
          <h2 className="text-2xl md:text-3xl font-bold text-primary-dark mb-8 pb-4 border-b border-gray-100">
            Detailed Review
          </h2>
          
          <div className="space-y-12">
            {results && results.map((item, index) => (
              <div key={index} className="relative">
                {/* Question Header */}
                <div className="flex items-start mb-5">
                  <div className="w-10 h-10 rounded-full bg-primary-soft text-primary-dark font-bold text-lg flex items-center justify-center flex-shrink-0 mr-4 mt-0.5 border border-primary-light/50">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold text-text leading-relaxed">
                      {item.question}
                    </h3>
                  </div>
                </div>

                {/* Answers & Badges */}
                <div className="ml-14 p-5 rounded-xl bg-gray-50 border border-gray-100 mb-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 mb-2">
                    <div className="flex-1">
                      <span className="text-xs text-text/60 font-bold uppercase tracking-widest block mb-1.5">Your Answer</span>
                      <span className={`inline-flex items-center px-4 py-1.5 rounded-lg text-sm font-bold border ${
                        item.is_correct 
                          ? 'bg-green-50 text-green-700 border-green-200' 
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        Option {item.selected_answer}
                      </span>
                    </div>

                    {!item.is_correct && (
                      <div className="flex-1 border-t sm:border-t-0 sm:border-l border-gray-200 pt-3 sm:pt-0 sm:pl-8">
                        <span className="text-xs text-text/60 font-bold uppercase tracking-widest block mb-1.5">Correct Answer</span>
                        <span className="inline-flex items-center px-4 py-1.5 rounded-lg text-sm font-bold bg-green-50 text-green-700 border border-green-200">
                          Option {item.correct_answer}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Explanation */}
                <div className="ml-14 p-5 rounded-xl bg-primary-soft/30 border-l-4 border-l-primary">
                  <span className="text-xs text-primary-dark font-bold uppercase tracking-widest block mb-2.5 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    Explanation
                  </span>
                  <p className="text-text/80 text-sm md:text-base leading-relaxed font-medium">
                    {item.explanation}
                  </p>
                </div>
                
                {index < results.length - 1 && (
                  <div className="ml-14 mt-12 h-px bg-gray-100"></div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-14 text-center">
            <button 
              onClick={() => navigate('/dashboard')}
              className="px-10 py-4 bg-primary text-white font-bold text-lg rounded-xl shadow-md hover:bg-primary-dark hover:shadow-lg transition-all duration-300 w-full sm:w-auto"
            >
              Continue Learning
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;
