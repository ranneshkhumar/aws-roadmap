import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuizByModule, submitQuiz } from '../services/quizService';
import { getResourcesByModule } from '../services/resourceService';

const Quiz = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const fetchQuizAndVerify = async () => {
      try {
        const [quizData, resourcesData] = await Promise.all([
          getQuizByModule(moduleId),
          getResourcesByModule(moduleId)
        ]);

        if (quizData.attempted) {
          // If already attempted, they should be in the review page
          navigate(`/quiz-review/${moduleId}`, { state: quizData, replace: true });
          return;
        }

        // Check if all resources are completed
        const uncompletedResources = resourcesData.filter(r => !r.completed);
        if (uncompletedResources.length > 0) {
          setAccessDenied(true);
          setLoading(false);
          return;
        }

        setQuiz(quizData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load quiz for this module.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuizAndVerify();
  }, [moduleId, navigate]);

  const handleOptionChange = (questionId, optionValue) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionValue,
    }));
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitting(true);
    
    const formattedAnswers = Object.entries(answers).map(([question_id, selected_answer]) => ({
      question_id,
      selected_answer
    }));

    try {
      const response = await submitQuiz({
        quiz_id: quiz.quiz_id,
        answers: formattedAnswers
      });
      
      // Navigate to results page passing the response data
      navigate('/results', { state: { ...response, moduleId } });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit quiz. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="px-4 py-16 text-center max-w-lg mx-auto">
        <div className="bg-white border-l-4 border-amber-500 p-8 rounded-xl shadow-lg">
          <div className="text-amber-500 text-4xl mb-4">⚠</div>
          <h2 className="text-xl font-bold text-text mb-4">Access Denied</h2>
          <p className="text-gray-600 font-medium mb-6">You must complete all module resources before taking this quiz.</p>
          <button 
            onClick={() => navigate(`/modules/${moduleId}/resources`)} 
            className="px-6 py-2 bg-primary text-white rounded-lg font-semibold"
          >
            Go Back to Resources
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-16 text-center max-w-lg mx-auto">
        <div className="bg-white border-l-4 border-red-500 p-8 rounded-xl shadow-lg">
          <p className="text-gray-600 font-medium mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-primary text-white rounded-lg font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalQuestions = quiz?.questions?.length || 0;
  const answeredQuestions = Object.keys(answers).length;
  const isComplete = totalQuestions > 0 && answeredQuestions === totalQuestions;

  return (
    <div className="px-4 py-8 max-w-3xl mx-auto w-full">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-primary-dark mb-4">{quiz.title}</h1>
        <p className="text-lg text-text/80">Answer all questions to complete the module and earn points.</p>
      </div>

      <div className="mb-12 space-y-6">
        {quiz.questions.map((q, index) => (
          <div key={q.id} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-primary-dark mb-6">
              <span className="text-primary mr-2">{index + 1}.</span> {q.question}
            </h3>
            <div className="space-y-3">
              {[
                { key: 'A', text: q.option_a },
                { key: 'B', text: q.option_b },
                { key: 'C', text: q.option_c },
                { key: 'D', text: q.option_d },
              ].map((opt) => (
                <label 
                  key={opt.key} 
                  className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                    answers[q.id] === opt.key 
                      ? 'bg-primary-soft/30 border-primary shadow-sm' 
                      : 'bg-white border-transparent hover:border-gray-200 shadow-sm'
                  }`}
                >
                  <div className={`flex items-center justify-center w-6 h-6 rounded-full border-2 mr-4 flex-shrink-0 ${
                    answers[q.id] === opt.key ? 'border-primary' : 'border-gray-300'
                  }`}>
                    {answers[q.id] === opt.key && <div className="w-3 h-3 rounded-full bg-primary" />}
                  </div>
                  <input 
                    type="radio" 
                    name={`question-${q.id}`} 
                    value={opt.key}
                    checked={answers[q.id] === opt.key}
                    onChange={() => handleOptionChange(q.id, opt.key)}
                    className="hidden"
                  />
                  <span className="text-text font-medium text-lg">{opt.text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-6 rounded-2xl shadow-md border border-gray-100 sticky bottom-6 z-10">
        <div className="mb-4 sm:mb-0 text-text font-semibold text-lg">
          Answered: <span className={isComplete ? "text-green-600" : "text-primary"}>{answeredQuestions}</span> / {totalQuestions}
        </div>
        <button 
          onClick={handleSubmit}
          disabled={!isComplete || submitting}
          className={`px-8 py-3 font-bold text-lg rounded-xl shadow-md transition-all duration-300 ${
            !isComplete || submitting
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-accent-gold text-primary-dark hover:shadow-lg hover:-translate-y-1'
          }`}
        >
          {submitting ? 'Submitting...' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
};

export default Quiz;
