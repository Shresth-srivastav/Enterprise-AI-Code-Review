
import api from "./api";

const authService = {
  // Register a new user.
  async register(username, fullName, email, password, confirmPassword) {
    const response = await api.post("/auth/register/", {
      username,
      full_name: fullName,
      email,
      password,
      confirm_password: confirmPassword,
    });

    return response.data;
  },

  // Get currently authenticated user's profile.
  async getCurrentUser() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  // Login user and store JWT tokens.
  async login(username, password) {
    const response = await api.post("/auth/token/", {
      username,
      password,
    });

    const { access, refresh } = response.data;

    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);

    return response.data;
  },

  // Refresh the access token.
  async refreshToken() {
    const refresh = localStorage.getItem("refresh_token");

    if (!refresh) {
      throw new Error("Refresh token not found.");
    }

    const response = await api.post("/auth/token/refresh/", {
      refresh,
    });

    const { access, refresh: newRefresh } = response.data;

    localStorage.setItem("access_token", access);

    if (newRefresh) {
      localStorage.setItem("refresh_token", newRefresh);
    }

    return response.data;
  },

  // Logout user.
  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },

  // Check whether an access token exists.
  isAuthenticated() {
    return Boolean(localStorage.getItem("access_token"));
  },
};

export default authService;
