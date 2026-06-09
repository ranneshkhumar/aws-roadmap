import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { createQuiz, createQuestion } from '../../services/adminService';

const QuizManagement = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Create Quiz Form State
  const [quizTitle, setQuizTitle] = useState('');
  const [creatingQuiz, setCreatingQuiz] = useState(false);

  // Add Question Form State
  const [questionData, setQuestionData] = useState({
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
    explanation: ''
  });
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const fetchQuestions = async (quizId) => {
    try {
      const response = await api.get(`/quizzes/admin/${quizId}/questions`);
      setQuestions(response.data);
    } catch (err) {
      console.error('Failed to fetch questions:', err);
    }
  };

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/module/${moduleId}`);
      // If quiz doesn't exist, this might return 404. We'll handle it below.
      setQuiz(response.data);
      if (response.data && response.data.quiz_id) {
        fetchQuestions(response.data.quiz_id);
      }
      setError(null);
    } catch (err) {
      if (err.response?.status === 404) {
        // No quiz found, which is an expected state to create one
        setQuiz(null);
        setError(null);
      } else {
        setError(err.response?.data?.message || 'Failed to load quiz.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [moduleId]);

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    setCreatingQuiz(true);
    try {
      await createQuiz({ module_id: moduleId, title: quizTitle });
      fetchQuiz(); // Re-fetch to get the new quiz object
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create quiz.');
    } finally {
      setCreatingQuiz(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!quiz?.quiz_id) return;
    
    setAddingQuestion(true);
    try {
      if (editingQuestionId) {
        await api.put(`/quizzes/question/${editingQuestionId}`, questionData);
        showToast('Question updated successfully');
      } else {
        await createQuestion({ ...questionData, quiz_id: quiz.quiz_id });
        showToast('Question added successfully');
      }
      // Reset form
      setQuestionData({
        question: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A',
        explanation: ''
      });
      setEditingQuestionId(null);
      fetchQuestions(quiz.quiz_id); // Re-fetch to show new question
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add/update question.');
    } finally {
      setAddingQuestion(false);
    }
  };

  const handleEditClick = (q) => {
    setEditingQuestionId(q.id);
    setQuestionData({
      question: q.question,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_answer: q.correct_answer,
      explanation: q.explanation
    });
    // Scroll to top where the form is
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteQuestion = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await api.delete(`/quizzes/question/${id}`);
        showToast('Question deleted successfully');
        if (quiz?.quiz_id) {
          fetchQuestions(quiz.quiz_id);
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete question.');
      }
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-primary font-bold">Loading quiz data...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-beige p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-dark">Quiz Management</h1>
            <p className="text-text/70">Manage the assessment for this module.</p>
          </div>
          <button 
            onClick={() => navigate(-1)}
            className="mt-4 md:mt-0 px-4 py-2 bg-white text-primary border border-primary rounded-lg font-bold hover:bg-gray-50 transition"
          >
            Back
          </button>
        </div>

        {!quiz ? (
          /* CREATE QUIZ SECTION */
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-primary-dark">No Quiz Found</h2>
              <p className="text-text/70 mt-2">This module currently does not have an active quiz. Create one to get started.</p>
            </div>
            
            <form onSubmit={handleCreateQuiz} className="max-w-md mx-auto space-y-4">
              <div>
                <label className="block text-sm font-bold text-text mb-1">Quiz Title</label>
                <input 
                  required
                  type="text"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="e.g. AWS Fundamentals Quiz"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <button 
                type="submit"
                disabled={creatingQuiz}
                className="w-full py-3 bg-primary text-white font-bold rounded-lg shadow-sm hover:bg-primary-dark transition"
              >
                {creatingQuiz ? 'Creating...' : 'Create Quiz'}
              </button>
            </form>
          </div>
        ) : (
          /* MANAGE QUIZ & QUESTIONS SECTION */
          <div>
            <div className="bg-primary text-white rounded-2xl p-8 mb-8 shadow-md flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">{quiz.title}</h2>
                <p className="text-primary-soft font-medium">Add questions to build out the assessment.</p>
              </div>
              <div className="text-center bg-white/20 p-4 rounded-xl">
                <p className="text-sm font-bold uppercase tracking-wider text-primary-soft mb-1">Total Questions</p>
                <p className="text-3xl font-bold">{questions?.length || 0}</p>
              </div>
            </div>

            {/* ADD QUESTION FORM */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8">
              <h3 className="text-xl font-bold text-primary-dark mb-6 border-b border-gray-100 pb-4">
                {editingQuestionId ? 'Edit Question' : 'Add New Question'}
              </h3>
              <form onSubmit={handleAddQuestion} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-text mb-2">Question Text</label>
                  <textarea 
                    required
                    rows="2"
                    value={questionData.question}
                    onChange={(e) => setQuestionData({...questionData, question: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Enter the question here..."
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">Option A</label>
                    <input 
                      required
                      type="text"
                      value={questionData.option_a}
                      onChange={(e) => setQuestionData({...questionData, option_a: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">Option B</label>
                    <input 
                      required
                      type="text"
                      value={questionData.option_b}
                      onChange={(e) => setQuestionData({...questionData, option_b: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">Option C</label>
                    <input 
                      required
                      type="text"
                      value={questionData.option_c}
                      onChange={(e) => setQuestionData({...questionData, option_c: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">Option D</label>
                    <input 
                      required
                      type="text"
                      value={questionData.option_d}
                      onChange={(e) => setQuestionData({...questionData, option_d: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">Correct Answer</label>
                    <select
                      value={questionData.correct_answer}
                      onChange={(e) => setQuestionData({...questionData, correct_answer: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                    >
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">Explanation</label>
                    <textarea 
                      required
                      rows="2"
                      value={questionData.explanation}
                      onChange={(e) => setQuestionData({...questionData, explanation: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Why is this answer correct?"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuestionId(null);
                        setQuestionData({
                          question: '',
                          option_a: '',
                          option_b: '',
                          option_c: '',
                          option_d: '',
                          correct_answer: 'A',
                          explanation: ''
                        });
                      }}
                      className="mr-4 px-6 py-3 font-bold rounded-xl shadow-sm transition bg-gray-200 text-text hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  )}
                  <button 
                    type="submit"
                    disabled={addingQuestion}
                    className={`px-8 py-3 font-bold rounded-xl shadow-sm transition ${
                      addingQuestion ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-primary text-white hover:bg-primary-dark hover:-translate-y-1'
                    }`}
                  >
                    {addingQuestion ? (editingQuestionId ? 'Saving...' : 'Adding...') : (editingQuestionId ? 'Save Changes' : 'Add Question')}
                  </button>
                </div>
              </form>
            </div>

            {/* QUESTION BANK */}
            {questions && questions.length > 0 && (
              <div className="bg-card rounded-2xl p-8 shadow-sm border border-primary-light/30">
                <h3 className="text-xl font-bold text-primary-dark mb-6">Question Bank</h3>
                <div className="space-y-6">
                  {questions.map((q, idx) => (
                    <div key={q.id} className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition">
                      <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                        <p className="font-bold text-lg text-text"><span className="text-primary mr-2">Q{idx + 1}.</span> {q.question}</p>
                        <div className="flex space-x-3 mt-4 md:mt-0 md:ml-4 flex-shrink-0">
                          <button
                            onClick={() => handleEditClick(q)}
                            className="px-4 py-2 bg-blue-500 text-white text-sm font-bold rounded-lg hover:bg-blue-600 transition shadow-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="px-4 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600 transition shadow-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-text/80 mb-4">
                        <div className={`p-3 rounded-lg border ${q.correct_answer === 'A' ? 'border-green-500 bg-green-50 font-bold text-green-700' : 'border-gray-200 bg-gray-50'}`}>A: {q.option_a}</div>
                        <div className={`p-3 rounded-lg border ${q.correct_answer === 'B' ? 'border-green-500 bg-green-50 font-bold text-green-700' : 'border-gray-200 bg-gray-50'}`}>B: {q.option_b}</div>
                        <div className={`p-3 rounded-lg border ${q.correct_answer === 'C' ? 'border-green-500 bg-green-50 font-bold text-green-700' : 'border-gray-200 bg-gray-50'}`}>C: {q.option_c}</div>
                        <div className={`p-3 rounded-lg border ${q.correct_answer === 'D' ? 'border-green-500 bg-green-50 font-bold text-green-700' : 'border-gray-200 bg-gray-50'}`}>D: {q.option_d}</div>
                      </div>
                      
                      <div className="text-sm bg-blue-50/50 p-4 rounded-lg text-text/80 border border-blue-100">
                        <p className="mb-1"><span className="font-bold text-primary">Correct Answer:</span> Option {q.correct_answer}</p>
                        <p><span className="font-bold text-primary">Explanation:</span> {q.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-primary-dark text-white px-6 py-4 rounded-xl shadow-2xl font-bold z-50 flex items-center space-x-3 transition-opacity">
          <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default QuizManagement;
