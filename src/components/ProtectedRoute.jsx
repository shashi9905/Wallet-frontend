// import { Navigate } from 'react-router-dom';
// import { authService } from '../services/authService';

// function ProtectedRoute({ children }) {
//     const isAuthenticated = authService.isAuthenticated();

//     if (!isAuthenticated) {
//         return <Navigate to="/login" replace />;
//     }

//     return children;
// }

// export default ProtectedRoute;










// new line

// components/ProtectedRoute.jsx
import { Navigate, Outlet } from "react-router-dom";
import { authService } from "../services/authService";

const ProtectedRoute = () => {
  const isAuthenticated = authService.isAuthenticated();

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
