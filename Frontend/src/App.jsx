import React, { useState } from 'react';
import MainMenu from './MainMenu';
import GameMap from './GameMap';
import './App.css';

const API_URL = 'http://localhost:5001';

function App() {
  const [gameState, setGameState] = useState('menu');
  const [worldData, setWorldData] = useState({});
  const [error, setError] = useState(null);

  const fetchWorld = async () => {
    setGameState('loading');
    setError(null);

    try {
      console.log("Fetching from:", `${API_URL}/api/init`);
      const response = await fetch(`${API_URL}/api/init`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server response error:", errorText);
        throw new Error(`Server Error: ${response.status} - ${errorText.substring(0, 100)}`);
      }

      const contentType = response.headers.get("content-type");
      console.log("Content-Type:", contentType);
      
      const responseText = await response.text();
      console.log("Response received, length:", responseText.length);
      
      if (!contentType || !contentType.includes("application/json")) {
        console.error("Non-JSON response (first 200 chars):", responseText.substring(0, 200));
        throw new Error(`Invalid response format. Expected JSON, got: ${contentType}`);
      }
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        console.error("Response preview (first 500 chars):", responseText.substring(0, 500));
        console.error("Response preview (last 200 chars):", responseText.substring(Math.max(0, responseText.length - 200)));
        throw new Error(`Failed to parse JSON: ${parseError.message}`);
      }
      console.log("Data Received:", Object.keys(data).length, "sectors");

      if (Object.keys(data).length === 0) {
        throw new Error("Received empty map data. Check server console for CSV errors.");
      }

      setWorldData(data);
      setGameState('playing');

    } catch (err) {
      console.error("Fetch error details:", err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Connection Failed: ${errorMessage}. Is server.py running on Port 5001?`);
      setGameState('menu');
    }
  };

  return (
    <div className="app">
      {gameState === 'menu' && <MainMenu onStart={fetchWorld} error={error} />}

      {gameState === 'loading' && (
        <div className="menu-screen">
          <h1 className="title">PREPARING YOUR VESSEL...</h1>
          <div style={{color: '#00d2ff'}}>Loading the ocean depths</div>
        </div>
      )}

      {gameState === 'playing' && (
        <GameMap
          worldData={worldData}
          setWorldData={setWorldData}
          apiUrl={API_URL}
        />
      )}
    </div>
  );
}

export default App;