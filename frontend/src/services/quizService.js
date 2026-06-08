import api from './api';

export const getQuizByModule = async (moduleId) => {
  const response = await api.get(`/quizzes/module/${moduleId}`);
  return response.data;
};

export const submitQuiz = async (quizData) => {
  const response = await api.post(`/quizzes/submit`, quizData);
  return response.data;
};

export const getQuizReview = async (moduleId) => {
  const response = await api.get(`/quizzes/review/${moduleId}`);
  return response.data;
};
