// frontend/src/components/TelemetryCharts.jsx
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function TelemetryCharts({ state }) {
  const chartOptions = {
    responsive: true,
    animation: { duration: 0 },
    scales: { y: { grid: { color: '#334155' } }, x: { display: false } }
  };

  const altitudeData = {
    labels: Array(50).fill(''),
    datasets: [
      { label: 'Actual Altitude', data: Array(50).fill(state.altitude), borderColor: '#22d3ee', tension: 0.4 },
      { label: 'Target Altitude', data: Array(50).fill(state.targetAlt), borderColor: '#a5f3fc', borderDash: [5, 5] }
    ]
  };

  const pitchData = {
    labels: Array(50).fill(''),
    datasets: [
      { label: 'Actual Pitch', data: Array(50).fill(state.pitch), borderColor: '#f472b6' },
      { label: 'Target Pitch', data: Array(50).fill(state.targetPitch), borderColor: '#fda4af', borderDash: [5, 5] }
    ]
  };

  const rollData = {
    labels: Array(50).fill(''),
    datasets: [
      { label: 'Actual Roll', data: Array(50).fill(state.roll), borderColor: '#4ade80' },
      { label: 'Target Roll', data: Array(50).fill(state.targetRoll), borderColor: '#86efac', borderDash: [5, 5] }
    ]
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-cyan-400 mb-4">Real-time Telemetry</h2>
      
      <div>
        <h3 className="text-sm text-slate-400 mb-2">Altitude (ft)</h3>
        <Line data={altitudeData} options={chartOptions} />
      </div>

      <div>
        <h3 className="text-sm text-slate-400 mb-2">Pitch Angle (°)</h3>
        <Line data={pitchData} options={chartOptions} />
      </div>

      <div>
        <h3 className="text-sm text-slate-400 mb-2">Roll Angle (°)</h3>
        <Line data={rollData} options={chartOptions} />
      </div>
    </div>
  );
}