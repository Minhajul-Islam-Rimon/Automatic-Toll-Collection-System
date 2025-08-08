// // src/components/ProtectedRoute.js
// import React from 'react';
// import { Navigate } from 'react-router-dom';

// function ProtectedRoute({ children, roleRequired }) {
//   const role = localStorage.getItem('role');
//   const authToken = localStorage.getItem('authToken');
//   const adminToken = localStorage.getItem('adminToken');

//   if (roleRequired === 'admin') {
//     if (role !== 'admin' || !adminToken) {
//       return <Navigate to="/admin/login" />;
//     }
//   } else if (roleRequired === 'user') {
//     if (role !== 'user' || !authToken) {
//       return <Navigate to="/login" />;
//     }
//   }
//   return children;
// }
// export default ProtectedRoute;



// src/components/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, roleRequired }) {
  const userToken = localStorage.getItem('authToken');
  const adminToken = localStorage.getItem('adminToken');
  const role = localStorage.getItem('role');

  // Check for admin routes
  if (roleRequired === 'admin') {
    if (!adminToken || role !== 'admin') {
      return <Navigate to="/admin/login" replace />;
    }
    return children;
  }

  // Check for user routes
  if (roleRequired === 'user') {
    if (!userToken || role !== 'user') {
      return <Navigate to="/login" replace />;
    }
    return children;
  }

  // If no roleRequired, just render
  return children;
}

export default ProtectedRoute;

