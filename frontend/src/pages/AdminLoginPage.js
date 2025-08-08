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
//       const { token, role } = response.data;
//       if (token && role === 'admin') {

//         localStorage.setItem('adminToken', token);
//          localStorage.setItem('authToken', token); 
//         localStorage.setItem('role', 'admin');
//         localStorage.removeItem('authToken'); // Remove user token if present
//         navigate('/admin');
//       }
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










// src/pages/AdminLoginPage.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/api/admin/login', { password });
      const { token } = response.data;
      if (token) {
        localStorage.setItem('adminToken', token);
        localStorage.setItem('role', 'admin');
        localStorage.removeItem('authToken');
        navigate('/admin');
      }
    } catch (err) {
      setError('Invalid admin password. Please try again.');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h2>Admin Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="Enter Admin Password"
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
export default AdminLoginPage;

