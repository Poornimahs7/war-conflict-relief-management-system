import api from "./api";
import { LoginCredentials, RegisterData, User } from "../types";

export const authService = {
  login: async (credentials: LoginCredentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  register: async (data: RegisterData) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  updateProfile: async (data: { full_name: string }) => {
    const response = await api.put("/auth/profile", data);
    return response.data;
  },
};
