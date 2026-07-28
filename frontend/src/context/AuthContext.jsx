import { createContext, useContext, useEffect, useState } from "react";
import { getMyProfile, loginUser } from "../api/authApi";
import { clearAuthData, getStoredUser, getToken, saveAuthData } from "../utils/tokenUtils";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(false);

  const isAuthenticated = Boolean(getToken() && user);

  const login = async (email, password) => {
    const data = await loginUser({ email, password });

    saveAuthData(data.access_token, data.user);
    setUser(data.user);

    return data.user;
  };

  const logout = () => {
    clearAuthData();
    setUser(null);
  };

  const refreshProfile = async () => {
    if (!getToken()) {
      return;
    }

    try {
      setLoading(true);
      const profile = await getMyProfile();
      localStorage.setItem("user", JSON.stringify(profile));
      setUser(profile);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshProfile,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};