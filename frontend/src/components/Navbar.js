// import React from 'react';
// import { Link } from 'react-router-dom';

// function Navbar() {
//   const handleLogout = () => {
//     localStorage.removeItem('userToken');
//     localStorage.removeItem('adminToken');
//     localStorage.removeItem('authToken');
//     localStorage.removeItem('role');
//     window.location.href = '/login';
//   };

//   return (
//     <nav style={{ padding: '1rem', backgroundColor: '#222', color: '#fff' }}>
//       <h2>ATCS</h2>
//       <ul style={{ listStyle: 'none', display: 'flex', gap: '1rem' }}>
//         <li><Link to="/login" style={{ color: '#fff' }}>Login</Link></li>
//         <li><Link to="/register" style={{ color: '#fff' }}>Register</Link></li>
//         <li><Link to="/dashboard" style={{ color: '#fff' }}>Dashboard</Link></li>
//         <li><Link to="/admin/login" style={{ color: '#fff' }}>Admin</Link></li>
//         <li><Link to="/simulation" style={{ color: '#fff' }}>Simulation</Link></li>
//         <li>
//           <button
//             onClick={handleLogout}
//             style={{ color: '#fff', background: 'transparent', border: 'none' }}
//           >
//             Logout
//           </button>
//         </li>
//       </ul>
//     </nav>
//   );
// }

// export default Navbar;








// src/components/Navbar.js
import React from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  return (
    <nav style={{ padding: '1rem', backgroundColor: '#222', color: '#fff' }}>
      <h2>ATCS</h2>
      <ul style={{ listStyle: 'none', display: 'flex', gap: '1rem' }}>
        <li><Link to="/login" style={{ color: '#fff' }}>Login</Link></li>
        <li><Link to="/register" style={{ color: '#fff' }}>Register</Link></li>
        <li><Link to="/dashboard" style={{ color: '#fff' }}>Dashboard</Link></li>
        <li><Link to="/admin/login" style={{ color: '#fff' }}>Admin</Link></li>
        <li><Link to="/simulation" style={{ color: '#fff' }}>Simulation</Link></li>
        <li>
          <button
            onClick={handleLogout}
            style={{ color: '#fff', background: 'transparent', border: 'none' }}
          >
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;

