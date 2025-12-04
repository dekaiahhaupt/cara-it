import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for existing session (still useful for client-side persistence of login state)
    const storedSession = localStorage.getItem('cara_session');
    if (storedSession) {
      setUser(JSON.parse(storedSession));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem('cara_session', JSON.stringify(userData));
        return true;
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cara_session');
  };

  const getUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) return await response.json();
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
    return [];
  };

  const addUser = async (newUser) => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });
      return response.ok;
    } catch (error) {
      console.error('Failed to add user:', error);
      return false;
    }
  };

  const removeUser = async (username) => {
    try {
      const response = await fetch(`/api/users/${username}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('Failed to remove user:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, getUsers, addUser, removeUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
