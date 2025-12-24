import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "./AuthProvider";

/**
 * PrivateRoute Component
 * This component protects private routes by checking authentication status.
 * - Shows a loading message while checking user status.
 * - If authenticated, renders the child component.
 * - If not authenticated, redirects to the login page, preserving the original path.
 */
const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext); // Get user and loading state from AuthContext
  const location = useLocation(); // Get current route location

  // Show loading screen while checking authentication status
  if (loading) {
    return (
      <div className="h-[60%] w-screen flex justify-center items-center">
        <span className="text-3xl">Loading...</span>
      </div>
    );
  }

  // If user is authenticated, allow access to the protected route
  if (user) {
    return children;
  }

  // If user is not authenticated, redirect to login page
  // and preserve the current location to navigate back after login
  return <Navigate to="/login" state={location.pathname} replace />;
};

export default PrivateRoute;
