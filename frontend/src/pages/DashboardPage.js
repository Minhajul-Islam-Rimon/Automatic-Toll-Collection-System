// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';

// function DashboardPage() {
//   const [balance, setBalance] = useState(0);
//   const [amount, setAmount] = useState('');
//   const [tollHistory, setTollHistory] = useState([]);
//   const [vehicleNo, setVehicleNo] = useState('');
//   const navigate = useNavigate();

//   useEffect(() => {
//     const token = localStorage.getItem('authToken');
//     if (!token) {
//       navigate('/login');
//       return;
//     }
//     const fetchData = async () => {
//       try {
//         const response = await axios.get('http://localhost:5000/api/user/data', {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setBalance(response.data.balance);
//         setTollHistory(response.data.tollHistory);
//         setVehicleNo(response.data.vehicleNo); // Save for recharge API
//       } catch (error) {
//         localStorage.removeItem('authToken');
//         localStorage.removeItem('role');
//         navigate('/login');
//       }
//     };
//     fetchData();
//   }, [navigate]);

//   const handleRecharge = async () => {
//   if (amount <= 0) {
//     alert('Please enter a valid amount to recharge.');
//     return;
//   }
//   try {
//     const token = localStorage.getItem('authToken');
//     const response = await axios.post(
//       'http://localhost:5000/api/user/recharge',
//       { vehicleNo: userVehicleNo, amount }, // you need user's vehicleNo!
//       { headers: { Authorization: `Bearer ${token}` } }
//     );
//     setBalance(response.data.balance);  // update with real value from backend
//     setAmount('');
//     alert(`₹${amount} successfully added to your balance.`);
//   } catch (err) {
//     alert('Recharge failed. Try again.');
//   }
// };

//   const handleLogout = () => {
//     localStorage.removeItem('authToken');
//     localStorage.removeItem('role');
//     navigate('/login');
//   };

//   return (
//     <div>
//       <h2>User Dashboard</h2>
//       <p><strong>Balance:</strong> ₹{balance}</p>
//       <div>
//         <h3>Recharge Account</h3>
//         <input
//           type="number"
//           value={amount}
//           onChange={(e) => setAmount(e.target.value)}
//           style={{ padding: '0.5rem' }}
//           placeholder="Enter amount to recharge"
//         />
//         <button onClick={handleRecharge} style={{ padding: '0.5rem 1rem', marginLeft: '1rem' }}>
//           Recharge
//         </button>
//       </div>
//       <div style={{ marginTop: '1rem' }}>
//         <button onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>
//           Logout
//         </button>
//       </div>
//       <h3>Toll History</h3>
//       <ul>
//         {tollHistory.length > 0 ? (
//           tollHistory.map((entry, index) => (
//             <li key={index}>
//               <strong>{entry.date}</strong> | ₹{entry.amount}
//             </li>
//           ))
//         ) : (
//           <p>No toll history available.</p>
//         )}
//       </ul>
//     </div>
//   );
// }

// export default DashboardPage;








import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function DashboardPage() {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [tollHistory, setTollHistory] = useState([]);
  const [vehicleNo, setVehicleNo] = useState('');
  const navigate = useNavigate();

  // Fetch user data and toll history on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/login');
      return;
    }
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/user/data', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBalance(response.data.balance);
        setTollHistory(response.data.tollHistory);
        setVehicleNo(response.data.vehicleNo);
          console.log("Fetched vehicleNo from backend:", response.data.vehicleNo);
      } catch (error) {
        // Remove invalid/expired token and redirect to login
        localStorage.removeItem('authToken');
        localStorage.removeItem('role');
        navigate('/login');
      }
    };
    fetchData();
  }, [navigate]);

const handleRecharge = async () => {
  if (!vehicleNo) {
  alert("Vehicle number not loaded. Try reloading the page or contact admin.");
  return;
}

  if (amount <= 0) {
    alert('Please enter a valid amount to recharge.');
    return;
  }
  try {
    const token = localStorage.getItem('authToken');
    // LOG THE VEHICLENO you are sending!
    console.log('Sending:', { vehicleNo, amount });
    console.log('Type of vehicleNo:', typeof vehicleNo, 'Type of amount:', typeof amount);

    const response = await axios.post(
      'http://localhost:5000/api/user/recharge',
      { vehicleNo, amount },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setBalance(response.data.balance);
    setAmount('');
    alert(`₹${amount} successfully added to your balance.`);
  } catch (err) {
    alert('Recharge failed. Try again.');
  }
};




  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div>
      <h2>User Dashboard</h2>
      <p><strong>Balance:</strong> ₹{balance}</p>
      <div>
        <h3>Recharge Account</h3>
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ padding: '0.5rem' }}
          placeholder="Enter amount to recharge"
        />
        <button onClick={handleRecharge} style={{ padding: '0.5rem 1rem', marginLeft: '1rem' }}>
          Recharge
        </button>
      </div>
      <div style={{ marginTop: '1rem' }}>
        <button onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>
          Logout
        </button>
      </div>
      <h3>Toll History</h3>
      <ul>
        {tollHistory.length > 0 ? (
          tollHistory.map((entry, index) => (
            <li key={index}>
              <strong>{entry.date}</strong> | ₹{entry.amount}
            </li>
          ))
        ) : (
          <p>No toll history available.</p>
        )}
      </ul>
    </div>
  );
}

export default DashboardPage;
