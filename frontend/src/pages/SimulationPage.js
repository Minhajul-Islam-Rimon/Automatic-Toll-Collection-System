// // src/pages/SimulationPage.js
// import React from 'react';

// function SimulationPage() {
//   return (
//     <div>
//       <h2>Toll Booth Simulation</h2>
//       <p>Coming soon: Live vehicle animation and detection</p>
//     </div>
//   );
// }

// export default SimulationPage;


// src/pages/SimulationPage.js
// src/pages/SimulationPage.js
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

const AUTO_TOLL = 10; // automatic mode fixed toll

export default function SimulationPage() {
  // Controls
  const [mode, setMode] = useState("automatic"); // 'automatic' | 'manual'
  const [vehicleNo, setVehicleNo] = useState("");
  const [amount, setAmount] = useState(AUTO_TOLL);
  const [deductIfRegistered, setDeductIfRegistered] = useState(false);

  // UI status
  const [status, setStatus] = useState("Idle");
  const [error, setError] = useState("");
  const [signal, setSignal] = useState("red"); // 'red' | 'yellow' | 'green'

  // Animation state
  const [carX, setCarX] = useState(-280);
  const [moving, setMoving] = useState(false);
  const [stoppedAtGate, setStoppedAtGate] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);

  // Refs
  const frameRef = useRef(null);
  const simRef = useRef(null);

  const adminToken = localStorage.getItem("adminToken");

  // Layout constants
  const STOP_X = 220; // where the car stops before the gate

  // Helpers
  const nowISO = () => new Date().toISOString();

  const cancelRAF = () => frameRef.current && cancelAnimationFrame(frameRef.current);

  const resetScene = () => {
    cancelRAF();
    setMoving(false);
    setStoppedAtGate(false);
    setGateOpen(false);
    setCarX(-280);
    setSignal("red");
    setStatus("Idle");
    setError("");
  };

  // --- Animations ---
  const animateToGate = () => {
    setStatus("Vehicle approaching gate...");
    setSignal("yellow");
    setMoving(true);
    const SPEED = 3;

    const tick = () => {
      setCarX((prev) => {
        const next = prev + SPEED;
        if (next >= STOP_X) {
          setMoving(false);
          setStoppedAtGate(true);
          setStatus("Vehicle stopped at gate. Awaiting toll collection...");
          return STOP_X;
        }
        return next;
      });
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  };

  const animatePassThrough = () => {
    // Drive fully past the right edge based on container width
    const SPEED = 4;
    const containerWidth = simRef.current ? simRef.current.offsetWidth : 900;
    const carWidth = 120;
    const EXIT_X = containerWidth + carWidth + 40; // off-screen

    setStatus("Vehicle passing through...");
    const tick = () => {
      setCarX((prev) => {
        const next = prev + SPEED;
        if (next >= EXIT_X) {
          cancelRAF();
          setStatus("Vehicle passed. Resetting...");
          setTimeout(() => resetScene(), 1200);
          return EXIT_X;
        }
        return next;
      });
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  };

  const openGateAndGo = () => {
    setGateOpen(true);
    setTimeout(() => animatePassThrough(), 300);
  };

  // --- Controls handlers ---
  const handleStart = () => {
    setError("");
    if (!vehicleNo.trim()) {
      setError("Enter a vehicle number first.");
      return;
    }
    if (mode === "manual") {
      const amt = Number(amount);
      if (!Number.isFinite(amt) || amt <= 0) {
        setError("Enter a valid manual toll amount.");
        return;
      }
    }
    resetScene();
    setTimeout(() => animateToGate(), 30);
  };

  // --- API calls ---
  const recordTollAutomatic = async () => {
    try {
      setStatus(`Collecting toll automatically (৳${AUTO_TOLL})...`);
      await axios.post("http://localhost:5000/api/recordToll", {
        vehicleNo,
        amount: AUTO_TOLL,
        time: nowISO(),
      });
      setSignal("green");
      setStatus("Automatic toll collected. Opening gate...");
      openGateAndGo();
    } catch (err) {
      setSignal("red");
      setError(
        err?.response?.data?.message ||
          "Automatic toll failed (vehicle may be unregistered). Try Manual."
      );
      setStatus("Automatic collection failed.");
    }
  };

  const recordTollManual = async () => {
    try {
      const amt = Number(amount);
      setStatus(`Submitting manual toll (৳${amt})...`);
      await axios.post(
        "http://localhost:5000/api/admin/recordManualToll",
        {
          vehicleNo,
          amount: amt,
          time: nowISO(),
          // backend must support this; if false, it won't deduct from balance even if registered
          deductIfRegistered,
        },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setSignal("green");
      setStatus("Manual toll recorded. Opening gate...");
      openGateAndGo();
    } catch (err) {
      setSignal("red");
      setError(err?.response?.data?.message || "Manual toll failed.");
      setStatus("Manual collection failed.");
    }
  };

  // Auto collect for automatic mode when car arrives
  useEffect(() => {
    if (stoppedAtGate && mode === "automatic") {
      recordTollAutomatic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stoppedAtGate, mode]);

  // Cleanup on unmount
  useEffect(() => () => cancelRAF(), []);

  // --- Styles ---
  const styles = {
    wrap: { maxWidth: 900, margin: "0 auto", padding: 16 },
    controls: {
      display: "flex",
      gap: 12,
      alignItems: "flex-end",
      flexWrap: "wrap",
      justifyContent: "center",
      marginBottom: 12,
    },
    label: { fontWeight: 700, marginBottom: 6 },
    input: { height: 36, fontSize: 15, padding: "0 10px", minWidth: 180 },
    select: { height: 40, fontSize: 15, padding: "0 10px", minWidth: 180 },
    btn: {
      height: 40,
      padding: "0 18px",
      border: "2px solid #111",
      background: "#fff",
      borderRadius: 8,
      fontWeight: 700,
      cursor: "pointer",
    },
    simBox: {
      position: "relative",
      height: 300,
      border: "2px solid #222",
      borderRadius: 12,
      overflow: "hidden",
      background: "linear-gradient(#cce6ff 0 45%, #ddd 45% 100%)",
    },
    road: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: "55%",
      background:
        "repeating-linear-gradient(90deg, #666 0 30px, #6b6b6b 30px 60px)",
      borderTop: "4px solid #444",
    },
    lane: {
      position: "absolute",
      bottom: 84,
      left: 0,
      right: 0,
      height: 6,
      background:
        "repeating-linear-gradient(90deg, transparent 0 32px, #fefefe 32px 64px)",
    },
    booth: {
      position: "absolute",
      bottom: 115,
      left: 320,
      width: 180,
      height: 110,
      background: "#fff",
      border: "3px solid #111",
      borderRadius: 8,
      boxShadow: "0 4px 0 rgba(0,0,0,.2)",
    },
    boothTop: {
      position: "absolute",
      top: -16,
      left: -10,
      width: 200,
      height: 20,
      background: "#111",
      color: "#fff",
      fontSize: 12,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
    },
    stopLine: {
      position: "absolute",
      bottom: 102,
      left: 340,
      width: 120,
      height: 6,
      background: "#ff5252",
      borderRadius: 4,
    },
    gatePivot: {
      position: "absolute",
      bottom: 155,
      left: 480,
      width: 10,
      height: 10,
      background: "#333",
      borderRadius: "50%",
      transform: "translate(-5px, 0)",
    },
    gateBar: {
      position: "absolute",
      bottom: 160,
      left: 480,
      width: 140,
      height: 8,
      background:
        "repeating-linear-gradient(90deg, #d22 0 16px, #fff 16px 32px)",
      transformOrigin: "0% 50%",
      transform: gateOpen ? "rotate(-80deg)" : "rotate(0deg)",
      transition: "transform .35s ease",
      borderRadius: 4,
      boxShadow: "0 2px 0 rgba(0,0,0,.2)",
    },
    car: {
      position: "absolute",
      bottom: 130,
      left: carX,
      width: 120,
      height: 50,
      borderRadius: 10,
      background: "#1e90ff",
      boxShadow: "0 4px 0 rgba(0,0,0,.25)",
    },
    carWindow: {
      position: "absolute",
      top: 6,
      left: 44,
      width: 42,
      height: 18,
      background: "#cfe8ff",
      borderRadius: 4,
      border: "2px solid #0b3d6d",
    },
    carWheel: (x) => ({
      position: "absolute",
      bottom: -8,
      left: x,
      width: 18,
      height: 18,
      borderRadius: "50%",
      background: "#111",
      border: "3px solid #555",
    }),
    signalWrap: {
      position: "absolute",
      left: 520,
      bottom: 170,
      width: 36,
      height: 90,
      background: "#222",
      borderRadius: 6,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-around",
      padding: 6,
    },
    light: (c, active) => ({
      width: 18,
      height: 18,
      borderRadius: "50%",
      background: active ? c : "#555",
      boxShadow: active ? `0 0 12px ${c}` : "none",
    }),
    banner: (type) => ({
      marginTop: 8,
      textAlign: "center",
      fontWeight: 700,
      color: type === "ok" ? "#0a8f22" : "#b00020",
      minHeight: 20,
    }),
  };

  return (
    <div style={styles.wrap}>
      <h2 style={{ textAlign: "center", marginTop: 0 }}>Toll Booth Simulation</h2>

      {/* Controls */}
      <div style={styles.controls}>
        <div>
          <div style={styles.label}>Mode</div>
          <select
            value={mode}
            onChange={(e) => {
              const m = e.target.value;
              setMode(m);
              // lock amount in automatic
              if (m === "automatic") {
                setAmount(AUTO_TOLL);
                setDeductIfRegistered(false);
              }
            }}
            style={styles.select}
          >
            <option value="automatic">Automatic (Registered) — ৳10</option>
            <option value="manual">Manual (Any Vehicle)</option>
          </select>
        </div>

        <div>
          <div style={styles.label}>Vehicle No</div>
          <input
            style={styles.input}
            placeholder="e.g., DHA-1234"
            value={vehicleNo}
            onChange={(e) => setVehicleNo(e.target.value)}
          />
        </div>

        {mode === "manual" ? (
          <>
            <div>
              <div style={styles.label}>Manual Toll Amount</div>
              <input
                style={styles.input}
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={deductIfRegistered}
                onChange={(e) => setDeductIfRegistered(e.target.checked)}
              />
              Deduct from account if registered
            </label>
          </>
        ) : (
          <div>
            <div style={styles.label}>Auto Toll</div>
            <input
              style={{ ...styles.input, background: "#f5f5f5" }}
              value={`৳${AUTO_TOLL}`}
              readOnly
            />
          </div>
        )}

        <button
          style={styles.btn}
          onClick={handleStart}
          disabled={moving || (stoppedAtGate && !gateOpen)}
          title="Start the simulation: car will drive up to the barrier"
        >
          Start Vehicle
        </button>

        {mode === "manual" && (
          <button
            style={styles.btn}
            onClick={recordTollManual}
            disabled={!stoppedAtGate || gateOpen || moving}
            title="Submit manual toll to open gate"
          >
            Submit Manual Toll
          </button>
        )}

        <button style={styles.btn} onClick={resetScene} title="Reset the scene">
          Reset
        </button>
      </div>

      {/* Simulation Canvas */}
      <div style={styles.simBox} ref={simRef}>
        {/* Booth */}
        <div style={styles.booth}>
          <div style={styles.boothTop}>TOLL PLAZA</div>
        </div>

        {/* Stop Line */}
        <div style={styles.stopLine} />

        {/* Gate */}
        <div style={styles.gatePivot} />
        <div style={styles.gateBar} />

        {/* Traffic Signal */}
        <div style={styles.signalWrap}>
          <div style={styles.light("#e53935", signal === "red")} />
          <div style={styles.light("#fdd835", signal === "yellow")} />
          <div style={styles.light("#43a047", signal === "green")} />
        </div>

        {/* Car */}
        <div style={styles.car}>
          <div style={styles.carWindow} />
          <div style={styles.carWheel(12)} />
          <div style={styles.carWheel(86)} />
        </div>

        {/* Road */}
        <div style={styles.road} />
        <div style={styles.lane} />
      </div>

      {/* Status + banners */}
      <div style={{ textAlign: "center", marginTop: 10 }}>
        <b>Status:</b> {status}
      </div>

      {signal === "green" && (
        <div style={styles.banner("ok")}>✅ Toll collected. Gate open.</div>
      )}
      {error && <div style={styles.banner("err")}>❌ {error}</div>}
    </div>
  );
}
