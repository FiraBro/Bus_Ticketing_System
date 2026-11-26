import api from '../../../services/api';
import { ENDPOINTS } from '../../../services/endpoints';

export const authService = {
  login: async (credentials) => {
    const res = await api.post(ENDPOINTS.LOGIN, credentials);
    return res.data;
  },

  register: async (userData) => {
    const res = await api.post(ENDPOINTS.REGISTER, userData);
    return res.data;
  },

  getMe: async () => {
    const res = await api.get(ENDPOINTS.GET_ME);
    return res.data;
  },

  forgotPassword: async (email) => {
    const res = await api.post(ENDPOINTS.FORGOT_PASSWORD, { email });
    return res.data;
  },

  resetPassword: async (token, password) => {
    const res = await api.post(ENDPOINTS.RESET_PASSWORD(token), { password });
    return res.data;
  },

  changePassword: async (oldPassword, newPassword) => {
    const res = await api.post(ENDPOINTS.CHANGE_PASSWORD, { oldPassword, newPassword });
    return res.data;
  },
};
