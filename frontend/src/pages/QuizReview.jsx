import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getQuizReview } from '../services/quizService';

const QuizReview = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const reviewData = await getQuizReview(moduleId);
        setData(reviewData);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to load quiz review.');
      } finally {
        setLoading(false);
      }
    };
    fetchReview();
  }, [moduleId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <p className="text-amber-500 font-bold text-lg mb-4">{error || "No quiz attempt found for this module."}</p>
        <button onClick={() => navigate('/dashboard')} className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">
          Go to Dashboard
        </button>
      </div>
    );
  }

  const { score, total_questions, percentage, results } = data;

  return (
    <div className="px-4 py-8 max-w-4xl mx-auto space-y-8">
      <div className="bg-primary text-white rounded-3xl p-8 shadow-md text-center relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-3 tracking-tight">Quiz Review</h1>
          <p className="text-primary-soft text-lg font-medium">Review your performance for this module.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center">
          <span className="text-text/60 font-bold uppercase tracking-wider text-sm mb-2">Score</span>
          <span className="text-4xl font-bold text-primary-dark">{score} <span className="text-xl text-text/40">/ {total_questions}</span></span>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center">
          <span className="text-text/60 font-bold uppercase tracking-wider text-sm mb-2">Percentage</span>
          <span className="text-4xl font-bold text-primary-dark">{percentage}%</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-primary-dark mb-8 pb-4 border-b border-gray-100">Detailed Review</h2>
        <div className="space-y-12">
          {results && results.map((item, index) => (
            <div key={index} className="relative">
              <div className="flex items-start mb-5">
                <div className="w-10 h-10 rounded-full bg-primary-soft text-primary-dark font-bold flex items-center justify-center mr-4">{index + 1}</div>
                <h3 className="text-xl font-bold text-text">{item.question}</h3>
              </div>
              
              <div className="ml-14 p-5 rounded-xl bg-gray-50 border border-gray-100 mb-5">
                <div className="flex flex-col sm:flex-row gap-4 mb-2">
                  <div className="flex-1">
                    <span className="text-xs text-text/60 font-bold uppercase block mb-1">Your Answer</span>
                    <span className={`inline-flex px-4 py-1.5 rounded-lg text-sm font-bold border ${item.is_correct ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                      Option {item.selected_answer}
                    </span>
                  </div>
                  {!item.is_correct && (
                    <div className="flex-1">
                      <span className="text-xs text-text/60 font-bold uppercase block mb-1">Correct Answer</span>
                      <span className="inline-flex px-4 py-1.5 rounded-lg text-sm font-bold bg-green-50 text-green-700 border-green-200">
                        Option {item.correct_answer}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="ml-14 p-5 rounded-xl bg-primary-soft/30 border-l-4 border-primary">
                <span className="text-xs text-primary-dark font-bold uppercase block mb-2">Explanation</span>
                <p className="text-text/80 text-sm font-medium">{item.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <button 
          onClick={() => navigate('/dashboard')}
          className="px-10 py-4 bg-primary text-white font-bold text-lg rounded-xl shadow-md hover:bg-primary-dark transition-all"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
};

export default QuizReview;
