import React, { useState } from 'react';
import { LucideAlertTriangle } from 'lucide-react';

const MainMenu = ({ onStart, error }) => {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <div className="menu-screen">
      <div style={{ marginBottom: '20px' }}>
        <span style={{ fontSize: '80px' }}>⚓</span>
      </div>
      <h1 className="title">SAIL AND SEEK</h1>
      <p style={{ maxWidth: '600px', marginBottom: '30px', lineHeight: '1.6', fontSize: '1.1rem' }}>
        Set sail on a peaceful journey across the ocean depths. Explore hidden reefs, 
        discover ancient shipwrecks, and observe the fascinating marine life that calls 
        these waters home. There's no rush—take your time and enjoy the adventure.
      </p>

      <button className="start-btn" onClick={onStart}>
        Set Sail
      </button>

      {error && (
        <div style={{ marginTop: '20px', color: '#ff4444', background: 'rgba(0,0,0,0.8)', padding: '10px' }}>
          <LucideAlertTriangle size={20} style={{verticalAlign: 'bottom', marginRight: '5px'}}/>
          {error}
        </div>
      )}

      <button
        onClick={() => setShowInstructions(!showInstructions)}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          backgroundColor: 'transparent',
          color: '#00d2ff',
          border: '1px solid #00d2ff',
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '0.9rem',
          transition: 'all 0.3s ease-out'
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = 'rgba(0, 210, 255, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = 'transparent';
        }}
      >
        {showInstructions ? '▼ Hide Instructions' : '▶ How to Play'}
      </button>

      {showInstructions && (
        <div style={{ 
          marginTop: '20px',
          maxWidth: '600px',
          padding: '20px',
          background: 'rgba(0,0,0,0.6)',
          borderRadius: '10px',
          fontSize: '0.9rem',
          lineHeight: '1.8',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{ marginBottom: '15px', color: '#00d2ff', fontWeight: 'bold', fontSize: '1rem' }}>
            How to Play
          </div>
          <div style={{ color: '#ccc' }}>
            <div style={{ marginBottom: '8px' }}><strong>WASD</strong> or <strong>Arrow Keys</strong> - Move your boat</div>
            <div style={{ marginBottom: '8px' }}><strong>SPACE</strong> - Cast your line and catch fish</div>
            <div style={{ marginBottom: '8px' }}><strong>Hover</strong> over cells to see detailed information</div>
            <div style={{ marginBottom: '8px' }}><strong>Explore</strong> to discover Points of Interest (POIs)</div>
            <div>Complete <strong>missions</strong> by finding POIs, catching fish, and collecting resources</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainMenu;