// backend/src/controllers/simulationController.js
/**
 * Simulation Controller
 * Handles the main physics loop, disturbance application,
 * and real-time state management for the Aircraft Autopilot Simulator.
 */

const PIDController = require('../models/PIDController');

class SimulationController {
  constructor() {
    // PID Controllers for different axes
    this.pitchPID = new PIDController(2.5, 0.8, 0.6, "Pitch");
    this.rollPID = new PIDController(2.8, 0.7, 0.65, "Roll");
    this.altitudePID = new PIDController(0.15, 0.02, 0.08, "Altitude");

    this.disturbanceData = [];
    this.simulationInterval = null;
    this.isRunning = false;
    this.currentIndex = 0;

    // Aircraft State
    this.state = {
      time: 0,
      pitch: 0,           // degrees
      roll: 0,            // degrees
      altitude: 10000,    // feet
      targetPitch: 0,
      targetRoll: 0,
      targetAlt: 10000,
      pitchError: 0,
      rollError: 0,
      altError: 0
    };
  }

  /**
   * Load disturbance dataset
   */
  loadDataset(data) {
    this.disturbanceData = data.map(item => ({
      time: parseFloat(item.time),
      pitch_gust: parseFloat(item.pitch_gust || 0),
      roll_gust: parseFloat(item.roll_gust || 0),
      altitude_draft: parseFloat(item.altitude_draft || 0)
    }));
    this.currentIndex = 0;
    console.log(`✅ Loaded ${this.disturbanceData.length} disturbance records`);
    return this.disturbanceData.length;
  }

  /**
   * Start the simulation loop
   * @param {Function} emitCallback - Function to emit telemetry via socket
   */
  startSimulation(emitCallback) {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
    }

    this.isRunning = true;
    this.currentIndex = 0;

    this.simulationInterval = setInterval(() => {
      if (!this.isRunning || this.currentIndex >= this.disturbanceData.length) {
        this.stopSimulation();
        return;
      }

      const disturbance = this.disturbanceData[this.currentIndex];

      // Calculate Errors
      const pitchError = this.state.targetPitch - (this.state.pitch + disturbance.pitch_gust);
      const rollError = this.state.targetRoll - (this.state.roll + disturbance.roll_gust);
      const altError = this.state.targetAlt - this.state.altitude;

      // Get PID Corrections
      const pitchCorrection = this.pitchPID.update(pitchError);
      const rollCorrection = this.rollPID.update(rollError);
      const altCorrection = this.altitudePID.update(altError);

      // Update Aircraft State (Physics Integration)
      this.state.pitch += (pitchCorrection * 0.8) - (disturbance.pitch_gust * 0.6);
      this.state.roll += (rollCorrection * 0.8) - (disturbance.roll_gust * 0.6);
      this.state.altitude += (altCorrection * 1.2) + (disturbance.altitude_draft * 0.8);

      // Clamp realistic values
      this.state.pitch = Math.max(-45, Math.min(45, this.state.pitch));
      this.state.roll = Math.max(-60, Math.min(60, this.state.roll));
      this.state.altitude = Math.max(1000, Math.min(35000, this.state.altitude));

      this.state.time = disturbance.time;
      this.state.pitchError = pitchError;
      this.state.rollError = rollError;
      this.state.altError = altError;

      // Emit real-time data to frontend
      emitCallback('telemetry', { ...this.state });

      this.currentIndex++;
    }, 16); // ~60 Hz simulation rate
  }

  /**
   * Stop the simulation
   */
  stopSimulation() {
    this.isRunning = false;
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
    console.log("⛔ Simulation stopped");
  }

  /**
   * Update PID gains dynamically
   */
  updateGains(type, kp, ki, kd) {
    if (type === 'pitch') this.pitchPID.setGains(kp, ki, kd);
    if (type === 'roll') this.rollPID.setGains(kp, ki, kd);
    if (type === 'altitude') this.altitudePID.setGains(kp, ki, kd);
  }

  /**
   * Reset entire simulation
   */
  reset() {
    this.stopSimulation();
    this.currentIndex = 0;
    this.state = {
      time: 0,
      pitch: 0,
      roll: 0,
      altitude: 10000,
      targetPitch: 0,
      targetRoll: 0,
      targetAlt: 10000,
      pitchError: 0,
      rollError: 0,
      altError: 0
    };

    this.pitchPID.reset();
    this.rollPID.reset();
    this.altitudePID.reset();
  }

  /**
   * Get current simulation status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      currentIndex: this.currentIndex,
      totalRecords: this.disturbanceData.length,
      currentTime: this.state.time,
      pitchPID: this.pitchPID.getStatus(),
      rollPID: this.rollPID.getStatus(),
      altitudePID: this.altitudePID.getStatus()
    };
  }
}

module.exports = SimulationController;