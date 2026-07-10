// frontend/src/components/ControlPanel.jsx
import { useState } from 'react';

export default function ControlPanel({ socket, isRunning, setIsRunning, datasetLoaded }) {
  const [gains, setGains] = useState({
    pitch: { kp: 2.5, ki: 0.8, kd: 0.6 },
    roll: { kp: 2.8, ki: 0.7, kd: 0.65 },
    altitude: { kp: 0.15, ki: 0.02, kd: 0.08 }
  });

  const handleGainChange = (type, param, value) => {
    const newGains = { ...gains };
    newGains[type][param] = parseFloat(value);
    setGains(newGains);
    socket.emit('updateGains', { type, ...newGains[type] });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold text-cyan-400">Control Panel</h2>

      <div>
        <button
          onClick={() => socket.emit('loadDataset')}
          className="w-full bg-slate-700 hover:bg-slate-600 py-3 rounded-lg mb-4"
        >
          Load Disturbance Dataset
        </button>

        <button
          onClick={() => {
            if (isRunning) {
              socket.emit('stopSimulation');
              setIsRunning(false);
            } else {
              socket.emit('startSimulation');
              setIsRunning(true);
            }
          }}
          className={`w-full py-4 text-lg font-bold rounded-lg transition-all ${
            isRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-500'
          }`}
        >
          {isRunning ? 'STOP SIMULATION' : 'START SIMULATION'}
        </button>
      </div>

      {/* PID Tuning */}
      {['pitch', 'roll', 'altitude'].map((type) => (
        <div key={type} className="bg-slate-800 p-5 rounded-xl">
          <h3 className="capitalize font-medium mb-4 text-cyan-300">{type} PID Controller</h3>
          <div className="space-y-4">
            {['kp', 'ki', 'kd'].map((param) => (
              <div key={param}>
                <label className="block text-sm text-slate-400 mb-1">
                  {param.toUpperCase()} = {gains[type][param]}
                </label>
                <input
                  type="range"
                  min={param === 'ki' ? 0 : 0}
                  max={param === 'kp' ? 10 : 2}
                  step="0.01"
                  value={gains[type][param]}
                  onChange={(e) => handleGainChange(type, param, e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}