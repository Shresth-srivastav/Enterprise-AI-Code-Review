
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    authService.isAuthenticated()
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch the currently authenticated user's profile.
  const fetchCurrentUser = async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
      return userData;
    } catch (error) {
      setUser(null);
      throw error;
    }
  };

  // Restore authentication and profile when the app loads.
  useEffect(() => {
    const initializeAuth = async () => {
      if (!authService.isAuthenticated()) {
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        await fetchCurrentUser();
        setIsAuthenticated(true);
      } catch (error) {
        authService.logout();
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Register a new user.
  const register = async (
    username,
    fullName,
    email,
    password,
    confirmPassword
  ) => {
    return await authService.register(
      username,
      fullName,
      email,
      password,
      confirmPassword
    );
  };

  // Login user and load profile.
  const login = async (username, password) => {
    await authService.login(username, password);

    setIsAuthenticated(true);

    try {
      await fetchCurrentUser();
    } catch (error) {
      authService.logout();
      setIsAuthenticated(false);
      setUser(null);
      throw error;
    }
  };

  // Logout user.
  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    register,
    login,
    logout,
    fetchCurrentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
