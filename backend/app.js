// const express = require('express');
// const cors = require('cors');
// const bodyParser = require('body-parser');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const mongoose = require('mongoose');

// const app = express();
// const port = 5000;

// // Middleware
// app.use(cors());
// app.use(bodyParser.json());

// // MongoDB Atlas connection URI with the updated password
// const dbURI = 'mongodb+srv://minhajulislamrimon28:H9N7AEGiwmMQzqcF@cluster0.293hm6g.mongodb.net/tollCollection?retryWrites=true&w=majority&appName=Cluster0';

// // Connect to MongoDB Atlas
// mongoose.connect(dbURI)
//   .then(() => {
//     console.log('Connected to MongoDB Atlas');
//   })
//   .catch((error) => {
//     console.error('Error connecting to MongoDB Atlas:', error);
//   });

// // Define user schema
// const userSchema = new mongoose.Schema({
//   vehicleNo: String,
//   owner: String,
//   cardId: String,
//   password: String,
//   balance: { type: Number, default: 0 }
// });

// // Define toll history schema
// const tollHistorySchema = new mongoose.Schema({
//   vehicleNo: String,
//   amount: Number,
//   time: String,
// });

// // Models
// const User = mongoose.model('User', userSchema);
// const TollHistory = mongoose.model('TollHistory', tollHistorySchema);

// // Register Route
// app.post('/api/register', async (req, res) => {
//   const { vehicleNo, owner, cardId, password } = req.body;

//   // Basic validation
//   if (!vehicleNo || !owner || !cardId || !password) {
//     return res.status(400).json({ message: 'All fields are required' });
//   }

//   try {
//     const existingUser = await User.findOne({ vehicleNo });
//     if (existingUser) {
//       return res.status(400).json({ message: 'Vehicle already registered' });
//     }
//   // Hash password
//   const hashedPassword = await bcrypt.hash(password, 10);
  
//   const newUser = new User({ vehicleNo, owner, cardId, password: hashedPassword });
//   await newUser.save();

//   res.status(201).json({ message: 'User registered successfully' });
//   } catch (err) {
//     console.error('Error registering vehicle:', err); // Log the error in the backend for debugging
//     res.status(500).json({ message: 'Error registering vehicle. Please try again.' });
//   }
// });

// // Login Route
// app.post('/api/login', async (req, res) => {
//   const { username, password } = req.body;

//   const user = await User.findOne({ vehicleNo: username });

//   if (!user) {
//     return res.status(401).json({ message: 'Invalid username or password' });
//   }

//   const isMatch = await bcrypt.compare(password, user.password);

//   if (!isMatch) {
//     return res.status(401).json({ message: 'Invalid username or password' });
//   }

//   const token = jwt.sign({ username: user.vehicleNo }, 'secretKey', { expiresIn: '1h' });
//   res.json({ token, role: 'user' });
// });

// // Admin Login Route
// const adminPassword = 'adminSecret'; // Replace with a better approach (e.g., hashed password, env variables)

// // Admin login
// app.post('/api/admin/login', (req, res) => {
//   const { password } = req.body;

//   if (password !== adminPassword) {
//     return res.status(401).json({ message: 'Invalid admin password' });
//   }

//   // Return a success message or a JWT for admin
//   const token = jwt.sign({ role: 'admin' }, 'adminSecretKey', { expiresIn: '1h' });

//   res.json({ token });
// });

// // Admin Route to get total toll and vehicle history
// app.get('/api/admin', async (req, res) => {
//   try {
//     const tollHistory = await TollHistory.find();
//     const totalToll = tollHistory.reduce((total, log) => total + log.amount, 0);
//     res.json({ totalToll, vehicleLogs: tollHistory });
//   } catch (err) {
//     console.error('Error fetching admin data:', err);
//     res.status(500).json({ message: 'Error fetching admin data' });
//   }
// });

// // Route to record toll payment (update balance and toll history)
// app.post('/api/recordToll', async (req, res) => {
//   const { vehicleNo, amount, time } = req.body;

//   const user = await User.findOne({ vehicleNo });

//   if (!user) {
//     return res.status(400).json({ message: 'Vehicle not found' });
//   }

//   // Update balance
//   user.balance -= amount;
//   await user.save();

//   // Record toll payment in history
//   const toll = new TollHistory({ vehicleNo, amount, time });
//   await toll.save();

//   res.json({ message: 'Toll recorded successfully' });
// });

// // Fetch Vehicle Logs for Admin Dashboard
// app.get('/api/admin/vehicleLogs', async (req, res) => {
//   try {
//     const tollHistory = await TollHistory.find();
//     const totalToll = tollHistory.reduce((total, log) => total + log.amount, 0);
//     res.json({ totalToll, vehicleLogs: tollHistory });
//   } catch (err) {
//     console.error('Error fetching vehicle logs:', err);
//     res.status(500).json({ message: 'Error fetching vehicle logs' });
//   }
// });

// // Manually Record Toll for Unregistered Vehicles
// app.post('/api/admin/recordManualToll', async (req, res) => {
//   const { vehicleNo, amount, time } = req.body;

//   // Check if the vehicle is registered
//   const existingUser = await User.findOne({ vehicleNo });

//   // If vehicle is not registered, manually record the toll
//   if (!existingUser) {
//     const toll = new TollHistory({ vehicleNo, amount, time });
//     await toll.save();

//     return res.json({ message: 'Manual toll recorded for unregistered vehicle' });
//   }

//   return res.status(400).json({ message: 'Vehicle is registered. Use the normal toll recording method.' });
// });
// // ------ USER DASHBOARD DATA ENDPOINT ------
// app.get('/api/user/data', async (req, res) => {
//   // Expect Bearer token in Authorization header
//   const authHeader = req.headers.authorization;
//   if (!authHeader) return res.status(401).json({ message: 'No token' });

//   const token = authHeader.split(' ')[1];
//   try {
//     const decoded = jwt.verify(token, 'secretKey');
//     const user = await User.findOne({ vehicleNo: decoded.username });
//     if (!user) return res.status(404).json({ message: 'User not found' });
//     const tollHistory = await TollHistory.find({ vehicleNo: decoded.username });
//     res.json({
//       balance: user.balance,
//       tollHistory: tollHistory.map(t => ({
//         date: t.time,    // or format as needed
//         amount: t.amount
//       }))
//     });
//   } catch (err) {
//     res.status(401).json({ message: 'Invalid token' });
//   }
// });

// // Recharge user account
// app.post('/api/user/recharge', async (req, res) => {
//   const { vehicleNo, amount } = req.body;
//   if (!vehicleNo || !amount) {
//     return res.status(400).json({ message: 'VehicleNo and amount required' });
//   }
//   try {
//     const user = await User.findOne({ vehicleNo });
//     if (!user) return res.status(404).json({ message: 'User not found' });

//     user.balance += Number(amount);
//     await user.save();
//     res.json({ message: 'Balance updated', balance: user.balance });
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });


// // Start the server
// app.listen(port, () => {
//   console.log(`Server running on port ${port}`);
// });








const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Atlas connection URI
const dbURI = 'mongodb+srv://minhajulislamrimon28:H9N7AEGiwmMQzqcF@cluster0.293hm6g.mongodb.net/tollCollection?retryWrites=true&w=majority&appName=Cluster0';

// Connect to MongoDB Atlas
mongoose.connect(dbURI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB Atlas:', error);
  });

// Schemas and Models
const userSchema = new mongoose.Schema({
  vehicleNo: String,
  owner: String,
  cardId: String,
  password: String,
  balance: { type: Number, default: 0 }
});
const tollHistorySchema = new mongoose.Schema({
  vehicleNo: String,
  amount: Number,
  time: String,
});
const User = mongoose.model('User', userSchema);
const TollHistory = mongoose.model('TollHistory', tollHistorySchema);

// User registration
app.post('/api/register', async (req, res) => {
  const { vehicleNo, owner, cardId, password } = req.body;
  if (!vehicleNo || !owner || !cardId || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    const existingUser = await User.findOne({ vehicleNo });
    if (existingUser) {
      return res.status(400).json({ message: 'Vehicle already registered' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ vehicleNo, owner, cardId, password: hashedPassword });
    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Error registering vehicle:', err);
    res.status(500).json({ message: 'Error registering vehicle. Please try again.' });
  }
});

// User login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ vehicleNo: username });
  if (!user) return res.status(401).json({ message: 'Invalid username or password' });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });
  const token = jwt.sign({ username: user.vehicleNo }, 'secretKey', { expiresIn: '1h' });
  res.json({ token, role: 'user' });
});

// --- ADMIN ---
// You should use env vars and hashing in real deployment
const adminPassword = 'adminSecret';

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password !== adminPassword) {
    return res.status(401).json({ message: 'Invalid admin password' });
  }
  const token = jwt.sign({ role: 'admin' }, 'adminSecretKey', { expiresIn: '1h' });
  res.json({ token });
});

app.get('/api/admin/vehicleLogs', async (req, res) => {
  try {
    const tollHistory = await TollHistory.find();
    const totalToll = tollHistory.reduce((total, log) => total + log.amount, 0);
    res.json({ totalToll, vehicleLogs: tollHistory });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching vehicle logs' });
  }
});

app.post('/api/admin/recordManualToll', async (req, res) => {
  const { vehicleNo, amount, time } = req.body;
  const existingUser = await User.findOne({ vehicleNo });
  if (!existingUser) {
    const toll = new TollHistory({ vehicleNo, amount, time });
    await toll.save();
    return res.json({ message: 'Manual toll recorded for unregistered vehicle' });
  }
  return res.status(400).json({ message: 'Vehicle is registered. Use the normal toll recording method.' });
});

// --- USER DASHBOARD DATA ENDPOINT ---
app.get('/api/user/data', async (req, res) => {
  // Expect Bearer token in Authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, 'secretKey');
    const user = await User.findOne({ vehicleNo: decoded.username });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const tollHistory = await TollHistory.find({ vehicleNo: decoded.username });
    res.json({
      balance: user.balance,
      vehicleNo: user.vehicleNo,
      tollHistory: tollHistory.map(t => ({
        date: t.time,
        amount: t.amount
      }))
    });
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Recharge endpoint (updates the user's balance in the database)
app.post('/api/user/recharge', async (req, res) => {
  const { vehicleNo, amount } = req.body;
  if (!vehicleNo || !amount) {
    return res.status(400).json({ message: 'VehicleNo and amount required' });
  }
  try {
    const user = await User.findOne({ vehicleNo });
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.balance += Number(amount);
    await user.save();
    res.json({ message: 'Balance updated', balance: user.balance });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Record a normal toll (for registered vehicles)
app.post('/api/recordToll', async (req, res) => {
  const { vehicleNo, amount, time } = req.body;
  const user = await User.findOne({ vehicleNo });
  if (!user) return res.status(400).json({ message: 'Vehicle not found' });
  user.balance -= amount;
  await user.save();
  const toll = new TollHistory({ vehicleNo, amount, time });
  await toll.save();
  res.json({ message: 'Toll recorded successfully' });
});

// (Optional) Admin summary
app.get('/api/admin', async (req, res) => {
  try {
    const tollHistory = await TollHistory.find();
    const totalToll = tollHistory.reduce((total, log) => total + log.amount, 0);
    res.json({ totalToll, vehicleLogs: tollHistory });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching admin data' });
  }
});

app.get('/api/test', (req, res) => {
  res.json({ msg: 'test ok' });
});


// Start the server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
