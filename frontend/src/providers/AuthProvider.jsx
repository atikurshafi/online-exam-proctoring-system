import React, { createContext, useEffect, useState } from 'react';

// Create the AuthContext to provide authentication data to other components
export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  // State to hold the authenticated user
  const [user, setUser] = useState(null);
  // State to track loading status during auth operations
  const [loading, setLoading] = useState(true);

  /**
   * Set MongoDB user data
   * @param {Object} userData - MongoDB user object
   */
  const setMongoDBUser = (userData) => {
    // Create a user-like object with standard properties
    const userObject = {
      uid: userData._id || userData.email,
      email: userData.email,
      displayName: userData.name,
      photoURL: userData.imageUrl,
      // Store full MongoDB user data
      mongoData: userData
    };
    setUser(userObject);
    // Save to localStorage for persistence
    localStorage.setItem('mongoUser', JSON.stringify(userData));
    setLoading(false);
  };

  /**
   * Clear MongoDB user data
   */
  const clearMongoDBUser = () => {
    setUser(null);
    localStorage.removeItem('mongoUser');
    setLoading(false);
  };

  /**
   * Sign out the current user
   */
  const logOut = () => {
    setLoading(true);
    clearMongoDBUser();
  };

  /**
   * Load user from localStorage on mount
   */
  useEffect(() => {
    const storedUser = localStorage.getItem('mongoUser');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setMongoDBUser(userData);
      } catch (error) {
        console.error('Error loading user from localStorage:', error);
        localStorage.removeItem('mongoUser');
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  // Auth-related functions and states to be shared via context
  const userInfo = {
    setMongoDBUser,
    clearMongoDBUser,
    logOut,
    loading,
    user,
  };

  return (
    <AuthContext.Provider value={userInfo}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
