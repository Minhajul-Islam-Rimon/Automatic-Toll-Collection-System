import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function RegisterPage() {
  const [vehicleNo, setVehicleNo] = useState('');
  const [owner, setOwner] = useState('');
  const [cardId, setCardId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // Added loading state
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!vehicleNo || !owner || !cardId || !password || !confirmPassword) {
      setError('All fields are required!');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    setError('');
    setLoading(true); // Start loading

    try {
      // API call to register the user
      const response = await axios.post('http://localhost:5000/api/register', {
        vehicleNo,
        owner,
        cardId,
        password,
      });

      // If registration is successful
      if (response.status === 201) {
        alert('Registration successful! You can now log in.');
        navigate('/login');
      }
    } catch (err) {
      if (err.response && err.response.data.message) {
        setError(err.response.data.message); // Show specific backend error message
      } else {
        setError('Error registering vehicle. Please try again.');
      }
    } finally {
      setLoading(false); // Stop loading
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h2>Register Vehicle</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Vehicle Number"
          value={vehicleNo}
          onChange={(e) => setVehicleNo(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <input
          type="text"
          placeholder="Owner Name"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <input
          type="text"
          placeholder="Card ID / RFID"
          value={cardId}
          onChange={(e) => setCardId(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <button type="submit" style={{ width: '100%', padding: '0.5rem' }} disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  );
}

export default RegisterPage;
