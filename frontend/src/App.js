// import React from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import Navbar from './components/Navbar';
// import Footer from './components/Footer';
// import LoginPage from './pages/LoginPage';
// import RegisterPage from './pages/RegisterPage';
// import DashboardPage from './pages/DashboardPage';
// import AdminPage from './pages/AdminPage';
// import AdminLoginPage from './pages/AdminLoginPage';
// import SimulationPage from './pages/SimulationPage';
// import ProtectedRoute from './components/ProtectedRoute';
// import './App.css';

// function App() {
//   // Only check localStorage ONCE when loading (for initial redirect)
//   const role = localStorage.getItem('role');

//   return (
//     <Router>
//       <Navbar />
//       <div className="App" style={{ padding: '1rem' }}>
//         <Routes>
//           {/* Public routes */}
//           <Route path="/" element={<LoginPage />} />
//           <Route path="/login" element={<LoginPage />} />
//           <Route path="/register" element={<RegisterPage />} />
//           <Route path="/admin/login" element={<AdminLoginPage />} />
//           <Route path="/simulation" element={<SimulationPage />} />

//           {/* Protected user route */}
//           <Route
//             path="/dashboard"
//             element={
//               <ProtectedRoute roleRequired="user">
//                 <DashboardPage />
//               </ProtectedRoute>
//             }
//           />

//           {/* Protected admin route */}
//           <Route
//             path="/admin"
//             element={
//               <ProtectedRoute roleRequired="admin">
//                 <AdminPage />
//               </ProtectedRoute>
//             }
//           />

//           {/* Catch-all: redirect unknown routes to login */}
//           <Route path="*" element={<Navigate to="/login" />} />
//         </Routes>
//       </div>
//       <Footer />
//     </Router>
//   );
// }

// export default App;






// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';
import SimulationPage from './pages/SimulationPage';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="App" style={{ padding: '1rem' }}>
        <Routes>
          {/* User Auth */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roleRequired="user">
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roleRequired="admin">
                <AdminPage />
              </ProtectedRoute>
            }
          />

          {/* Other */}
          <Route path="/simulation" element={<SimulationPage />} />
        </Routes>
      </div>
      <Footer />
    </Router>
  );
}

export default App;
