// backend/src/server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const csv = require('csv-parser');

const PIDController = require('./models/PIDController');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

let disturbanceData = [];
let simulationInterval = null;
let isRunning = false;

// PID Controllers
const pitchPID = new PIDController(2.5, 0.8, 0.6);
const rollPID = new PIDController(2.8, 0.7, 0.65);
const altPID = new PIDController(0.15, 0.02, 0.08);

let state = {
  time: 0,
  pitch: 0,
  roll: 0,
  altitude: 10000,
  targetPitch: 0,
  targetRoll: 0,
  targetAlt: 10000
};

io.on('connection', (socket) => {
  console.log('Client connected');

  socket.on('loadDataset', () => {
    disturbanceData = [];
    fs.createReadStream('./dataset/disturbance.csv')
      .pipe(csv())
      .on('data', (row) => {
        disturbanceData.push({
          time: parseFloat(row.time),
          pitch_gust: parseFloat(row.pitch_gust || 0),
          roll_gust: parseFloat(row.roll_gust || 0),
          altitude_draft: parseFloat(row.altitude_draft || 0)
        });
      })
      .on('end', () => {
        socket.emit('datasetLoaded', { count: disturbanceData.length });
      });
  });

  socket.on('startSimulation', () => {
    if (simulationInterval) clearInterval(simulationInterval);
    let index = 0;
    isRunning = true;

    simulationInterval = setInterval(() => {
      if (index >= disturbanceData.length || !isRunning) {
        clearInterval(simulationInterval);
        isRunning = false;
        return;
      }

      const dist = disturbanceData[index];

      const pitchError = state.targetPitch - (state.pitch + dist.pitch_gust);
      const rollError = state.targetRoll - (state.roll + dist.roll_gust);
      const altError = state.targetAlt - state.altitude;

      const pitchCorr = pitchPID.update(pitchError);
      const rollCorr = rollPID.update(rollError);
      const altCorr = altPID.update(altError);

      state.pitch += pitchCorr * 0.016 - dist.pitch_gust * 0.4;
      state.roll += rollCorr * 0.016 - dist.roll_gust * 0.4;
      state.altitude += altCorr * 0.8 + dist.altitude_draft * 0.5;
      state.time = dist.time;

      io.emit('telemetry', { ...state });

      index++;
    }, 16); // ~60 FPS
  });

  socket.on('stopSimulation', () => {
    isRunning = false;
    if (simulationInterval) clearInterval(simulationInterval);
  });

  socket.on('updateGains', ({ type, kp, ki, kd }) => {
    if (type === 'pitch') Object.assign(pitchPID, { kp, ki, kd });
    if (type === 'roll') Object.assign(rollPID, { kp, ki, kd });
    if (type === 'altitude') Object.assign(altPID, { kp, ki, kd });
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`🚀 Autopilot Simulator Backend running on http://localhost:${PORT}`);
});