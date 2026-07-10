// backend/src/models/PIDController.js
/**
 * PID Controller Class for Aircraft Autopilot
 * 
 * Used to control:
 * - Pitch (nose up/down)
 * - Roll (wing tilt)
 * - Altitude
 * 
 * PID = Proportional + Integral + Derivative
 */

class PIDController {
  constructor(kp = 1.0, ki = 0.05, kd = 0.1, name = "PID") {
    this.name = name;
    
    // PID Gains
    this.kp = kp;  // Proportional - Reacts to current error
    this.ki = ki;  // Integral - Accumulates past errors (removes steady-state error)
    this.kd = kd;  // Derivative - Predicts future error (damping)

    // Internal state
    this.integral = 0;
    this.previousError = 0;
    this.lastTime = Date.now();
  }

  /**
   * Update PID and return control output
   * @param {number} error - Current error (target - actual)
   * @param {number} dt - Time delta in seconds (optional)
   * @returns {number} Control output (correction force)
   */
  update(error, dt = null) {
    const now = Date.now();
    dt = dt || (now - this.lastTime) / 1000; // Convert ms to seconds
    if (dt <= 0) dt = 0.016; // Default ~60Hz

    // Anti-windup: Limit integral term
    this.integral += error * dt;
    this.integral = Math.max(Math.min(this.integral, 50), -50); // Clamp integral

    // Derivative with low-pass filter effect
    const derivative = (error - this.previousError) / dt;

    // PID Formula
    const output = 
      this.kp * error + 
      this.ki * this.integral + 
      this.kd * derivative;

    this.previousError = error;
    this.lastTime = now;

    return output;
  }

  /**
   * Reset controller state (useful when restarting simulation)
   */
  reset() {
    this.integral = 0;
    this.previousError = 0;
    this.lastTime = Date.now();
  }

  /**
   * Update gains dynamically from frontend
   */
  setGains(kp, ki, kd) {
    this.kp = kp;
    this.ki = ki;
    this.kd = kd;
  }

  /**
   * Get current controller status (for debugging)
   */
  getStatus() {
    return {
      name: this.name,
      kp: this.kp,
      ki: this.ki,
      kd: this.kd,
      integral: this.integral.toFixed(3),
      previousError: this.previousError.toFixed(3)
    };
  }
}

module.exports = PIDController;