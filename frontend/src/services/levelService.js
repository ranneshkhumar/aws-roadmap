import api from './api';

export const getLevels = async () => {
  const response = await api.get('/levels');
  return response.data;
};
