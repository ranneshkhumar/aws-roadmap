import api from './api';

export const createModule = async (moduleData) => {
  const response = await api.post('/modules', moduleData);
  return response.data;
};

export const updateModule = async (id, moduleData) => {
  const response = await api.put(`/modules/${id}`, moduleData);
  return response.data;
};

export const deleteModule = async (id) => {
  const response = await api.delete(`/modules/${id}`);
  return response.data;
};

export const uploadResource = async (formData) => {
  const response = await api.post('/resources/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const deleteResource = async (id) => {
  const response = await api.delete(`/resources/${id}`);
  return response.data;
};

export const createQuiz = async (quizData) => {
  const response = await api.post('/quizzes', quizData);
  return response.data;
};

export const createQuestion = async (questionData) => {
  const response = await api.post('/quizzes/question', questionData);
  return response.data;
};
