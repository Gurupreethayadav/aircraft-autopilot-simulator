// frontend/src/utils.js

/**
 * Utility functions for Aircraft Autopilot Stability Simulator
 */

/**
 * Format telemetry data for display
 */
export const formatTelemetry = (state) => {
  return {
    time: state.time.toFixed(1),
    pitch: state.pitch.toFixed(2),
    roll: state.roll.toFixed(2),
    altitude: Math.round(state.altitude),
    targetPitch: state.targetPitch.toFixed(2),
    targetRoll: state.targetRoll.toFixed(2),
    targetAlt: Math.round(state.targetAlt)
  };
};

/**
 * Generate random wind gust for testing (if no dataset is loaded)
 */
export const generateRandomDisturbance = () => {
  return {
    time: Date.now() / 1000,
    pitch_gust: (Math.random() - 0.5) * 6,   // -3 to +3 degrees
    roll_gust: (Math.random() - 0.5) * 5,    // -2.5 to +2.5 degrees
    altitude_draft: (Math.random() - 0.5) * 40  // -20 to +20 ft
  };
};

/**
 * Calculate PID performance metrics
 */
export const calculateMetrics = (stateHistory) => {
  if (!stateHistory || stateHistory.length < 2) return null;

  const pitchErrors = stateHistory.map(s => Math.abs(s.pitch - s.targetPitch));
  const rollErrors = stateHistory.map(s => Math.abs(s.roll - s.targetRoll));
  const altErrors = stateHistory.map(s => Math.abs(s.altitude - s.targetAlt));

  return {
    pitchRMSE: Math.sqrt(
      pitchErrors.reduce((sum, err) => sum + err * err, 0) / pitchErrors.length
    ).toFixed(3),
    rollRMSE: Math.sqrt(
      rollErrors.reduce((sum, err) => sum + err * err, 0) / rollErrors.length
    ).toFixed(3),
    altRMSE: Math.sqrt(
      altErrors.reduce((sum, err) => sum + err * err, 0) / altErrors.length
    ).toFixed(1),
    maxPitchDeviation: Math.max(...pitchErrors).toFixed(2),
    maxRollDeviation: Math.max(...rollErrors).toFixed(2)
  };
};

/**
 * Convert degrees to radians
 */
export const degToRad = (degrees) => {
  return (degrees * Math.PI) / 180;
};

/**
 * Convert radians to degrees
 */
export const radToDeg = (radians) => {
  return (radians * 180) / Math.PI;
};

/**
 * Clamp value between min and max
 */
export const clamp = (value, min, max) => {
  return Math.max(min, Math.min(max, value));
};

/**
 * Generate a simple disturbance dataset for testing
 */
export const generateDemoDataset = (duration = 60) => {
  const data = [];
  for (let t = 0; t <= duration; t += 0.5) {
    data.push({
      time: t,
      pitch_gust: Math.sin(t * 0.8) * 3 + (Math.random() - 0.5) * 2,
      roll_gust: Math.cos(t * 0.6) * 2.5 + (Math.random() - 0.5) * 1.5,
      altitude_draft: Math.sin(t * 0.4) * 25 + (Math.random() - 0.5) * 15
    });
  }
  return data;
};

export default {
  formatTelemetry,
  generateRandomDisturbance,
  calculateMetrics,
  degToRad,
  radToDeg,
  clamp,
  generateDemoDataset
};