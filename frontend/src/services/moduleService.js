import api from './api';

export const getModulesByLevel = async (levelId) => {
  const response = await api.get(`/learning/modules/${levelId}`);
  return response.data;
};
