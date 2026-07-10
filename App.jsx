import React from 'react';

function App() {
  return (
    <div style={{
      height: "100vh",
      backgroundColor: "#0f172a",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "2.5rem",
      flexDirection: "column"
    }}>
      <h1>✈️ Autopilot Simulator</h1>
      <p style={{ fontSize: "1.2rem", marginTop: "20px" }}>
        If you see this message, the app is working!
      </p>
    </div>
  );
}

export default App;