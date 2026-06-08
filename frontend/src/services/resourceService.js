import api from './api';

export const getResourcesByModule = async (moduleId) => {
  const response = await api.get(`/learning/resources/${moduleId}`);
  return response.data;
};

export const completeResource = async (resourceId) => {
  const response = await api.post(`/learning/resources/${resourceId}/complete`);
  return response.data;
};
