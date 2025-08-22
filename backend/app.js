// import React, { useEffect, useRef, useState } from "react";
// import axios from "axios";

// const AUTO_TOLL = 10; // fixed toll in automatic mode

// export default function SimulationPage() {
//   // Controls
//   const [mode, setMode] = useState("automatic"); // 'automatic' | 'manual'
//   const [vehicleNo, setVehicleNo] = useState("");
//   const [amount, setAmount] = useState(AUTO_TOLL);
//   const [deductIfRegistered, setDeductIfRegistered] = useState(false);

//   // UI
//   const [status, setStatus] = useState("Idle");
//   const [error, setError] = useState("");
//   const [signal, setSignal] = useState("red"); // red | yellow | green

//   // Animation
//   const [carX, setCarX] = useState(-280);
//   const [moving, setMoving] = useState(false);
//   const [stoppedAtGate, setStoppedAtGate] = useState(false);
//   const [gateOpen, setGateOpen] = useState(false);

//   const frameRef = useRef(null);
//   const simRef = useRef(null);

//   const adminToken = localStorage.getItem("adminToken");

//   const STOP_X = 220; // stop line before the barrier

//   const nowISO = () => new Date().toISOString();
//   const cancelRAF = () => frameRef.current && cancelAnimationFrame(frameRef.current);

//   const resetScene = () => {
//     cancelRAF();
//     setMoving(false);
//     setStoppedAtGate(false);
//     setGateOpen(false);
//     setCarX(-280);
//     setSignal("red");
//     setStatus("Idle");
//     setError("");
//   };

//   // ---------- Animations ----------
//   const animateToGate = () => {
//     setStatus("Vehicle approaching gate...");
//     setSignal("yellow");
//     setMoving(true);

//     const SPEED = 3;
//     const tick = () => {
//       setCarX(prev => {
//         const next = prev + SPEED;
//         if (next >= STOP_X) {
//           setMoving(false);
//           setStoppedAtGate(true);
//           setStatus("Vehicle stopped at gate. Awaiting toll collection...");
//           return STOP_X;
//         }
//         return next;
//       });
//       frameRef.current = requestAnimationFrame(tick);
//     };
//     frameRef.current = requestAnimationFrame(tick);
//   };

//   const animatePassThrough = () => {
//     // Always drive completely off-screen, responsive to container width
//     const SPEED = 4;
//     const containerWidth = simRef.current ? simRef.current.offsetWidth : 900;
//     const carWidth = 120;
//     const EXIT_X = containerWidth + carWidth + 40;

//     setMoving(true);
//     setStatus("Vehicle passing through...");
//     const tick = () => {
//       setCarX(prev => {
//         const next = prev + SPEED;
//         if (next >= EXIT_X) {
//           cancelRAF();
//           setMoving(false);
//           setStatus("Vehicle passed. Resetting...");
//           setTimeout(() => resetScene(), 1200);
//           return EXIT_X;
//         }
//         return next;
//       });
//       frameRef.current = requestAnimationFrame(tick);
//     };
//     frameRef.current = requestAnimationFrame(tick);
//   };

//   const openGateAndGo = () => {
//     // Cancel any lingering RAF before starting new one
//     cancelRAF();
//     setGateOpen(true);
//     // small delay so the rotation is visible
//     setTimeout(() => animatePassThrough(), 300);
//   };

//   // Fallback: if gate just opened for any reason, ensure car goes
//   useEffect(() => {
//     if (gateOpen && stoppedAtGate) {
//       // kick the pass-through if, for some reason, it didn't start
//       animatePassThrough();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [gateOpen]);

//   // ---------- Controls ----------
//   const handleStart = () => {
//     setError("");
//     if (!vehicleNo.trim()) {
//       setError("Enter a vehicle number first.");
//       return;
//     }
//     if (mode === "manual") {
//       const amt = Number(amount);
//       if (!Number.isFinite(amt) || amt <= 0) {
//         setError("Enter a valid manual toll amount.");
//         return;
//       }
//     }
//     resetScene();
//     setTimeout(() => animateToGate(), 30);
//   };

//   // ---------- API calls ----------
//   const recordTollAutomatic = async () => {
//     try {
//       setStatus(`Collecting toll automatically (৳${AUTO_TOLL})...`);
//       await axios.post("http://localhost:5000/api/recordToll", {
//         vehicleNo,
//         amount: AUTO_TOLL,
//         time: nowISO(),
//       });
//       setSignal("green");
//       setStatus("Automatic toll collected. Opening gate...");
//       openGateAndGo();
//     } catch (err) {
//       setSignal("red");
//       setError(
//         err?.response?.data?.message ||
//         "Automatic toll failed (vehicle may be unregistered). Try Manual."
//       );
//       setStatus("Automatic collection failed.");
//     }
//   };

//   const recordTollManual = async () => {
//     try {
//       const amt = Number(amount);
//       setStatus(`Submitting manual toll (৳${amt})...`);

//       // IMPORTANT: backend must be the new version that allows manual for registered vehicles
//       await axios.post(
//         "http://localhost:5000/api/admin/recordManualToll",
//         {
//           vehicleNo,
//           amount: amt,
//           time: nowISO(),
//           deductIfRegistered, // true = also deduct from balance if registered
//         },
//         { headers: { Authorization: `Bearer ${adminToken}` } }
//       );

//       setSignal("green");
//       setStatus("Manual toll recorded. Opening gate...");
//       openGateAndGo();
//     } catch (err) {
//       setSignal("red");
//       setError(err?.response?.data?.message || "Manual toll failed.");
//       setStatus("Manual collection failed.");
//     }
//   };

//   // Auto-collect on arrival in automatic mode
//   useEffect(() => {
//     if (stoppedAtGate && mode === "automatic") {
//       recordTollAutomatic();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [stoppedAtGate, mode]);

//   // Cleanup
//   useEffect(() => () => cancelRAF(), []);

//   // ---------- Styles ----------
//   const styles = {
//     wrap: { maxWidth: 900, margin: "0 auto", padding: 16 },
//     controls: {
//       display: "flex",
//       gap: 12,
//       alignItems: "flex-end",
//       flexWrap: "wrap",
//       justifyContent: "center",
//       marginBottom: 12,
//     },
//     label: { fontWeight: 700, marginBottom: 6, textAlign: "center" },
//     input: { height: 36, fontSize: 15, padding: "0 10px", minWidth: 180 },
//     select: { height: 40, fontSize: 15, padding: "0 10px", minWidth: 220 },
//     btn: {
//       height: 40, padding: "0 18px", border: "2px solid #111",
//       background: "#fff", borderRadius: 8, fontWeight: 700, cursor: "pointer",
//     },
//     simBox: {
//       position: "relative", height: 300, border: "2px solid #222",
//       borderRadius: 12, overflow: "hidden",
//       background: "linear-gradient(#cce6ff 0 45%, #ddd 45% 100%)",
//     },
//     road: {
//       position: "absolute", left: 0, right: 0, bottom: 0, height: "55%",
//       background: "repeating-linear-gradient(90deg,#666 0 30px,#6b6b6b 30px 60px)",
//       borderTop: "4px solid #444",
//     },
//     lane: {
//       position: "absolute", bottom: 84, left: 0, right: 0, height: 6,
//       background: "repeating-linear-gradient(90deg,transparent 0 32px,#fefefe 32px 64px)",
//     },
//     booth: {
//       position: "absolute", bottom: 115, left: 320, width: 180, height: 110,
//       background: "#fff", border: "3px solid #111", borderRadius: 8, boxShadow: "0 4px 0 rgba(0,0,0,.2)",
//     },
//     boothTop: {
//       position: "absolute", top: -16, left: -10, width: 200, height: 20,
//       background: "#111", color: "#fff", fontSize: 12,
//       display: "flex", alignItems: "center", justifyContent: "center",
//       borderTopLeftRadius: 6, borderTopRightRadius: 6,
//     },
//     stopLine: { position: "absolute", bottom: 102, left: 340, width: 120, height: 6, background: "#ff5252", borderRadius: 4 },
//     gatePivot: { position: "absolute", bottom: 155, left: 480, width: 10, height: 10, background: "#333", borderRadius: "50%", transform: "translate(-5px,0)" },
//     gateBar: {
//       position: "absolute", bottom: 160, left: 480, width: 140, height: 8,
//       background: "repeating-linear-gradient(90deg,#d22 0 16px,#fff 16px 32px)",
//       transformOrigin: "0% 50%",
//       transform: gateOpen ? "rotate(-80deg)" : "rotate(0deg)",
//       transition: "transform .35s ease",
//       borderRadius: 4, boxShadow: "0 2px 0 rgba(0,0,0,.2)",
//     },
//     car: {
//       position: "absolute", bottom: 130, left: carX, width: 120, height: 50,
//       borderRadius: 10, background: "#1e90ff", boxShadow: "0 4px 0 rgba(0,0,0,.25)",
//     },
//     carWindow: { position: "absolute", top: 6, left: 44, width: 42, height: 18, background: "#cfe8ff", borderRadius: 4, border: "2px solid #0b3d6d" },
//     carWheel: (x) => ({ position: "absolute", bottom: -8, left: x, width: 18, height: 18, borderRadius: "50%", background: "#111", border: "3px solid #555" }),
//     signalWrap: {
//       position: "absolute", left: 520, bottom: 170, width: 36, height: 90,
//       background: "#222", borderRadius: 6, display: "flex", flexDirection: "column",
//       alignItems: "center", justifyContent: "space-around", padding: 6,
//     },
//     light: (c, active) => ({ width: 18, height: 18, borderRadius: "50%", background: active ? c : "#555", boxShadow: active ? `0 0 12px ${c}` : "none" }),
//     banner: (type) => ({ marginTop: 8, textAlign: "center", fontWeight: 700, color: type === "ok" ? "#0a8f22" : "#b00020", minHeight: 20 }),
//   };

//   return (
//     <div style={styles.wrap}>
//       <h2 style={{ textAlign: "center", marginTop: 0 }}>Toll Booth Simulation</h2>

//       <div style={styles.controls}>
//         <div>
//           <div style={styles.label}>Mode</div>
//           <select
//             value={mode}
//             onChange={(e) => {
//               const m = e.target.value;
//               setMode(m);
//               if (m === "automatic") {
//                 setAmount(AUTO_TOLL);
//                 setDeductIfRegistered(false);
//               }
//             }}
//             style={styles.select}
//           >
//             <option value="automatic">Automatic (Registered) — ৳10</option>
//             <option value="manual">Manual (Any Vehicle)</option>
//           </select>
//         </div>

//         <div>
//           <div style={styles.label}>Vehicle No</div>
//           <input
//             style={styles.input}
//             placeholder="e.g., DHA-1234"
//             value={vehicleNo}
//             onChange={(e) => setVehicleNo(e.target.value)}
//           />
//         </div>

//         {mode === "manual" ? (
//           <>
//             <div>
//               <div style={styles.label}>Manual Toll Amount</div>
//               <input
//                 style={styles.input}
//                 type="number"
//                 min="1"
//                 value={amount}
//                 onChange={(e) => setAmount(e.target.value)}
//               />
//             </div>
//             <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
//               <input
//                 type="checkbox"
//                 checked={deductIfRegistered}
//                 onChange={(e) => setDeductIfRegistered(e.target.checked)}
//               />
//               Deduct from account if registered
//             </label>
//           </>
//         ) : (
//           <div>
//             <div style={styles.label}>Auto Toll</div>
//             <input style={{ ...styles.input, background: "#f5f5f5" }} value={`৳${AUTO_TOLL}`} readOnly />
//           </div>
//         )}

//         <button
//           style={styles.btn}
//           onClick={handleStart}
//           disabled={moving || (stoppedAtGate && !gateOpen)}
//           title="Start the simulation: car will drive up to the barrier"
//         >
//           Start Vehicle
//         </button>

//         {mode === "manual" && (
//           <button
//             style={styles.btn}
//             onClick={recordTollManual}
//             disabled={!stoppedAtGate || gateOpen || moving}
//             title="Submit manual toll to open gate"
//           >
//             Submit Manual Toll
//           </button>
//         )}

//         <button style={styles.btn} onClick={resetScene} title="Reset the scene">
//           Reset
//         </button>
//       </div>

//       <div style={styles.simBox} ref={simRef}>
//         <div style={styles.booth}>
//           <div style={styles.boothTop}>TOLL PLAZA</div>
//         </div>

//         <div style={styles.stopLine} />

//         <div style={styles.gatePivot} />
//         <div style={styles.gateBar} />

//         <div style={styles.signalWrap}>
//           <div style={styles.light("#e53935", signal === "red")} />
//           <div style={styles.light("#fdd835", signal === "yellow")} />
//           <div style={styles.light("#43a047", signal === "green")} />
//         </div>

//         <div style={styles.car}>
//           <div style={styles.carWindow} />
//           <div style={styles.carWheel(12)} />
//           <div style={styles.carWheel(86)} />
//         </div>

//         <div style={styles.road} />
//         <div style={styles.lane} />
//       </div>

//       <div style={{ textAlign: "center", marginTop: 10 }}>
//         <b>Status:</b> {status}
//       </div>
//       {signal === "green" && <div style={styles.banner("ok")}>✅ Toll collected. Gate open.</div>}
//       {error && <div style={styles.banner("err")}>❌ {error}</div>}
//     </div>
//   );
// }

// backend/app.js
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

// --- MongoDB connection ---
const dbURI = 'mongodb+srv://minhajulislamrimon28:H9N7AEGiwmMQzqcF@cluster0.293hm6g.mongodb.net/tollCollection?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB Atlas');
});
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});
mongoose.connect(dbURI);

// Schemas & Models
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

// -------- Auth & Users --------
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

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ vehicleNo: username });
  if (!user) return res.status(401).json({ message: 'Invalid username or password' });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });
  const token = jwt.sign({ username: user.vehicleNo }, 'secretKey', { expiresIn: '1h' });
  res.json({ token, role: 'user' });
});

// -------- Admin --------
const adminPassword = 'adminSecret'; // demo only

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

// ✅ Manual toll works for ANY vehicle
// If deductIfRegistered=true and the vehicle exists, also deduct from balance.
app.post('/api/admin/recordManualToll', async (req, res) => {
  const { vehicleNo, amount, time, deductIfRegistered = false } = req.body;
  try {
    const existingUser = await User.findOne({ vehicleNo });
    if (existingUser && deductIfRegistered) {
      existingUser.balance -= Number(amount);
      await existingUser.save();
    }
    const toll = new TollHistory({ vehicleNo, amount: Number(amount), time });
    await toll.save();

    return res.json({
      message: existingUser
        ? (deductIfRegistered
            ? 'Manual toll recorded and deducted from registered user.'
            : 'Manual toll recorded for registered vehicle (no deduction).')
        : 'Manual toll recorded for unregistered vehicle',
    });
  } catch (e) {
    console.error('Manual toll error:', e);
    return res.status(500).json({ message: 'Error recording manual toll' });
  }
});

// Record a normal toll (registered vehicles)
app.post('/api/recordToll', async (req, res) => {
  const { vehicleNo, amount, time } = req.body;
  const user = await User.findOne({ vehicleNo });
  if (!user) return res.status(400).json({ message: 'Vehicle not found' });
  user.balance -= Number(amount);
  await user.save();
  const toll = new TollHistory({ vehicleNo, amount: Number(amount), time });
  await toll.save();
  res.json({ message: 'Toll recorded successfully' });
});

// User dashboard data
app.get('/api/user/data', async (req, res) => {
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
      tollHistory: tollHistory.map(t => ({ date: t.time, amount: t.amount })),
    });
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Recharge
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

// Test
app.get('/api/test', (req, res) => {
  res.json({ msg: 'test ok' });
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
