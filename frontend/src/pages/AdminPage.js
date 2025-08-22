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

  
// Styles
  const styles = {
    wrapper: {
      maxWidth: 1100,
      margin: '0 auto',
      background: '#fff',
      minHeight: '92vh',
      position: 'relative',
      padding: '40px 0 50px 0',
      boxSizing: 'border-box'
    },
    logoutBtn: {
      position: 'absolute',
      top: 18,
      right: 34,
      background: '#fff',
      color: '#111',
      border: '2px solid #888',
      padding: '0.6rem 2.2rem',
      fontWeight: 600,
      borderRadius: 6,
      cursor: 'pointer',
      zIndex: 5
    },
    heading: {
      textAlign: 'center',
      fontSize: '2.3rem',
      fontWeight: '700',
      margin: 0,
      marginTop: '8px',
      marginBottom: '4px'
    },
    total: {
      textAlign: 'center',
      fontSize: '1.11rem',
      margin: 0,
      marginBottom: '22px',
      fontWeight: 400,
    },
    formWrapper: {
      width: '100%',
      overflowX: 'auto',
      margin: '0 auto 26px auto'
    },
    manualTollForm: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 650,
      margin: '0 auto'
    },
    input: {
      height: 38,
      fontSize: 16,
      padding: '0 14px',
      border: '1px solid #999',
      borderRadius: 4,
      minWidth: 180,
      outline: 'none'
    },
    dateInput: {
      height: 38,
      fontSize: 16,
      minWidth: 180,
      border: '1px solid #999',
      borderRadius: 4,
      padding: '0 10px'
    },
    recordBtn: {
      height: 40,
      minWidth: 150,
      fontSize: 15,
      fontWeight: 700,
      background: '#fff',
      border: '2px solid #111',
      borderRadius: 6,
      cursor: 'pointer'
    },
    logsTitle: {
      marginTop: 26,
      textAlign: 'center',
      fontSize: '1.12rem',
      fontWeight: 'bold'
    },
    tableScroll: {
      width: '100%',
      maxWidth: '790px',
      margin: '18px auto 0 auto',
      overflowX: 'auto',
      background: '#fff'
    },
    table: {
      borderCollapse: 'collapse',
      minWidth: 750,
      width: '100%',
      fontSize: '0.97rem',
      background: '#fff'
    },
    th: {
      border: '1px solid #888',
      background: '#f8f8f8',
      fontWeight: 'bold',
      padding: '7px 0'
    },
    td: {
      border: '1px solid #aaa',
      textAlign: 'center',
      padding: '6px 0'
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Logout Button Absolutely Top-Right */}
      <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>

      {/* Heading and Toll */}
      <div style={styles.heading}>Admin Dashboard</div>
      <div style={styles.total}>Total Toll Collected: ₹{totalToll}</div>
      {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

      {/* Manual Toll Form */}
      <div style={{ textAlign: 'center', margin: '25px 0 10px 0', fontWeight: 700, fontSize: '1.08rem' }}>
        Record Manual Toll
      </div>
      <div style={styles.formWrapper}>
        <form style={styles.manualTollForm} onSubmit={handleManualTollSubmit}>
          <input
            type="text"
            placeholder="Vehicle No"
            style={styles.input}
            value={manualToll.vehicleNo}
            onChange={(e) => setManualToll({ ...manualToll, vehicleNo: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Amount"
            style={styles.input}
            value={manualToll.amount}
            onChange={(e) => setManualToll({ ...manualToll, amount: e.target.value })}
            required
          />
          <DatePicker
            selected={selectedDate}
            onChange={date => setSelectedDate(date)}
            showTimeSelect
            dateFormat="Pp"
            placeholderText="Select date and time"
            customInput={<input style={styles.dateInput} />}
            required
          />
          <button type="submit" style={styles.recordBtn}>Record Manual Toll</button>
        </form>
      </div>

      {/* Vehicle Logs */}
      <div style={styles.logsTitle}>Vehicle Logs</div>
      <div style={styles.tableScroll}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Vehicle No</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Time</th>
            </tr>
          </thead>
          <tbody>
            {vehicleLogs.map((log, index) => (
              <tr key={index}>
                <td style={styles.td}>{log.vehicleNo}</td>
                <td style={styles.td}>₹{log.amount}</td>
                <td style={styles.td}>{log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminPage;
