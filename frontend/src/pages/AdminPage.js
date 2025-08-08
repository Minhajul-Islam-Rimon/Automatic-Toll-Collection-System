import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

function AdminPage() {
  const [vehicleLogs, setVehicleLogs] = useState([]);
  const [totalToll, setTotalToll] = useState(0);
  const [manualToll, setManualToll] = useState({ vehicleNo: '', amount: '', time: '' });
  const [selectedDate, setSelectedDate] = useState(null);
  const [error, setError] = useState('');
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    if (!token) {
      window.location.href = '/admin/login';
      return;
    }
    const fetchVehicleLogs = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/vehicleLogs', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setVehicleLogs(response.data.vehicleLogs);
        setTotalToll(response.data.totalToll);
      } catch (err) {
        setError('Error fetching vehicle logs');
      }
    };
    fetchVehicleLogs();
  }, [token]);

  const handleManualTollSubmit = async (e) => {
    e.preventDefault();
    try {
      // Use selectedDate for manualToll.time
      const manualTollData = {
        ...manualToll,
        time: selectedDate ? selectedDate.toLocaleString() : ''
      };
      const response = await axios.post(
        'http://localhost:5000/api/admin/recordManualToll',
        manualTollData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert(response.data.message);
      setManualToll({ vehicleNo: '', amount: '', time: '' });
      setSelectedDate(null);
    } catch (err) {
      setError('Error recording manual toll');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('role');
    window.location.href = '/admin/login';
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <button onClick={handleLogout} style={{ float: 'right' }}>Logout</button>
      <p>Total Toll Collected: ₹{totalToll}</p>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>Vehicle Logs</h3>
      <table border="1">
        <thead>
          <tr>
            <th>Vehicle No</th>
            <th>Amount</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {vehicleLogs.map((log, index) => (
            <tr key={index}>
              <td>{log.vehicleNo}</td>
              <td>₹{log.amount}</td>
              <td>{log.time}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Record Manual Toll</h3>
      <form onSubmit={handleManualTollSubmit}>
        <input
          type="text"
          placeholder="Vehicle No"
          value={manualToll.vehicleNo}
          onChange={(e) => setManualToll({ ...manualToll, vehicleNo: e.target.value })}
        />
        <input
          type="number"
          placeholder="Amount"
          value={manualToll.amount}
          onChange={(e) => setManualToll({ ...manualToll, amount: e.target.value })}
        />
        <DatePicker
          selected={selectedDate}
          onChange={(date) => setSelectedDate(date)}
          showTimeSelect
          dateFormat="Pp"
          placeholderText="Select date and time"
        />
        <button type="submit">Record Manual Toll</button>
      </form>
    </div>
  );
}

export default AdminPage;
