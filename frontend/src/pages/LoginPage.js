// // src/pages/AdminLoginPage.js
// import React, { useState } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';

// function AdminLoginPage() {
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     try {
//       const response = await axios.post('http://localhost:5000/api/admin/login', { password });
//       const { token } = response.data;
//       // Store BOTH adminToken and role
//       localStorage.setItem('adminToken', token);
//       localStorage.setItem('role', 'admin');
//       // Redirect to admin dashboard
//       navigate('/admin');
//     } catch (err) {
//       setError('Invalid admin password. Please try again.');
//     }
//   };

//   return (
//     <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
//       <h2>Admin Login</h2>
//       {error && <p style={{ color: 'red' }}>{error}</p>}
//       <form onSubmit={handleSubmit}>
//         <input
//           type="password"
//           placeholder="Enter Admin Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           style={{ width: '100%', padding: '0.5rem' }}
//         />
//         <button type="submit" style={{ width: '100%', padding: '0.5rem' }}>
//           Login
//         </button>
//       </form>
//     </div>
//   );
// }
// export default AdminLoginPage;










// src/pages/LoginPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/api/login', { username, password });
      const { token, role } = response.data;
      if (token && role === 'user') {
        localStorage.setItem('authToken', token);
        localStorage.setItem('role', 'user');
        localStorage.removeItem('adminToken');
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Vehicle No"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <button type="submit" style={{ width: '100%', padding: '0.5rem' }}>
          Login
        </button>
      </form>
    </div>
  );
}
export default LoginPage;

