import React, { useState, useEffect, useRef } from 'react';
import { LucideActivity } from 'lucide-react';
import boatImage from '../../Assets/boat.png';

const VIEWPORT_RADIUS = 6;

const GameMap = ({ worldData, setWorldData, apiUrl }) => {
  const [boatPos, setBoatPos] = useState({ row: 0, col: 0 });
  const [boatFacingLeft, setBoatFacingLeft] = useState(false);
  const [logs, setLogs] = useState(["System Online.", "Connected to Backend."]);
  const [hoverCell, setHoverCell] = useState(null);
  const [hoveredCellId, setHoveredCellId] = useState(null);
  const [isFishing, setIsFishing] = useState(false);
  const [showCurrents, setShowCurrents] = useState(false);
  const hoverTimeoutRef = useRef(null);
  const isInitialSpawn = useRef(true);
  
  const [discoveredPOIs, setDiscoveredPOIs] = useState(new Set());
  const [caughtFish, setCaughtFish] = useState(new Set());
  const [foundResources, setFoundResources] = useState(new Set());
  const [tasks, setTasks] = useState([
    { id: 1, type: 'poi', target: 'archaeology', description: 'Discover 3 archaeological sites', progress: 0, targetCount: 3, completed: false },
    { id: 2, type: 'poi', target: 'biology', description: 'Discover 5 reef sanctuaries', progress: 0, targetCount: 5, completed: false },
    { id: 3, type: 'fish', target: 'Glass_Squid', description: 'Catch a Glass Squid', progress: 0, targetCount: 1, completed: false },
    { id: 4, type: 'fish', target: 'Abyssal_Ray', description: 'Catch an Abyssal Ray', progress: 0, targetCount: 1, completed: false },
    { id: 5, type: 'resource', target: 'Neuralite', description: 'Find Neuralite deposits', progress: 0, targetCount: 1, completed: false },
    { id: 6, type: 'resource', target: 'Manganese_Nodule', description: 'Find Manganese Nodules', progress: 0, targetCount: 1, completed: false },
  ]);

  useEffect(() => {
    const keys = Object.keys(worldData);
    if (keys.length > 0) {
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      const randomCell = worldData[randomKey];
      setBoatPos({ row: randomCell.row, col: randomCell.col });
      addLog(`Spawned at sector ${randomCell.row}, ${randomCell.col}`);
      setTimeout(() => {
        isInitialSpawn.current = false;
      }, 100);
    }
  }, []);

  useEffect(() => {
    if (isInitialSpawn.current) return;
    
    const currentCell = worldData[`${boatPos.row},${boatPos.col}`];
    if (currentCell?.data?.poi) {
      const poiId = `${boatPos.row},${boatPos.col}`;
      setDiscoveredPOIs(prev => {
        if (!prev.has(poiId)) {
          addLog(`Discovered: ${currentCell.data.poi.label}`);
          const poiCategory = currentCell.data.poi.category?.toLowerCase() || '';
          setTasks(prevTasks => prevTasks.map(task => {
            if (task.type === 'poi' && !task.completed) {
              const matches = poiCategory.includes(task.target.toLowerCase());
              if (matches) {
                const newProgress = task.progress + 1;
                return {
                  ...task,
                  progress: newProgress,
                  completed: newProgress >= task.targetCount
                };
              }
            }
            return task;
          }));
          
          const newSet = new Set(prev);
          newSet.add(poiId);
          return newSet;
        }
        return prev;
      });
    }
    
    if (currentCell?.data?.resource) {
      const resourceType = currentCell.data.resource.type;
      if (resourceType) {
        setFoundResources(prev => {
          if (!prev.has(resourceType)) {
            addLog(`Found resource: ${resourceType.replace(/_/g, ' ')}`);
            setTasks(prevTasks => prevTasks.map(task => {
              if (task.type === 'resource' && !task.completed && task.target === resourceType) {
                return {
                  ...task,
                  progress: 1,
                  completed: true
                };
              }
              return task;
            }));
            
            const newSet = new Set(prev);
            newSet.add(resourceType);
            return newSet;
          }
          return prev;
        });
      }
    }
  }, [boatPos, worldData]);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const addLog = (msg) => setLogs(prev => [`> ${msg}`, ...prev].slice(0, 10));

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isFishing) return;

      let dRow = 0, dCol = 0;
      if (e.key === 'w' || e.key === 'ArrowUp') dRow = -1;
      if (e.key === 's' || e.key === 'ArrowDown') dRow = 1;
      if (e.key === 'a' || e.key === 'ArrowLeft') dCol = -1;
      if (e.key === 'd' || e.key === 'ArrowRight') dCol = 1;

      if (dRow !== 0 || dCol !== 0) {
        const newR = boatPos.row + dRow;
        const newC = boatPos.col + dCol;
        if (worldData[`${newR},${newC}`]) {
          if (dCol < 0) {
            setBoatFacingLeft(false);
          } else if (dCol > 0) {
            setBoatFacingLeft(true);
          }
          setBoatPos({ row: newR, col: newC });
        }
      }
      if (e.key === ' ' || e.code === 'Space') attemptFish();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [boatPos, worldData, isFishing]);

  // Fishing Logic
  const attemptFish = async () => {
    if (isFishing) return;
    setIsFishing(true);
    addLog("Deploying line...");

    try {
      const response = await fetch(`${apiUrl}/api/fish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row: boatPos.row, col: boatPos.col })
      });

      const result = await response.json();

      if (result.status === 'success') {
        addLog(result.message);
        
        // Track caught fish
        if (result.loot?.species) {
          const fishSpecies = result.loot.species;
          setCaughtFish(prev => {
            if (!prev.has(fishSpecies)) {
              addLog(`New species catalogued: ${fishSpecies.replace(/_/g, ' ')}`);
              
              // Update fish catch tasks
              setTasks(prevTasks => prevTasks.map(task => {
                if (task.type === 'fish' && !task.completed && task.target === fishSpecies) {
                  return {
                    ...task,
                    progress: 1,
                    completed: true
                  };
                }
                return task;
              }));
              
              const newSet = new Set(prev);
              newSet.add(fishSpecies);
              return newSet;
            }
            return prev;
          });
        }

        if (result.new_sim) {
          const id = `${boatPos.row},${boatPos.col}`;
          setWorldData(prev => ({
            ...prev,
            [id]: {
              ...prev[id],
              fish_list: result.updated_fish_list || prev[id].fish_list,
              simulation: result.new_sim
            }
          }));
        }
      } else {
        addLog(result.message);
      }
    } catch (err) {
      addLog("Error: Comms Link Failed");
    }
    setTimeout(() => setIsFishing(false), 500);
  };

  const currentCell = worldData[`${boatPos.row},${boatPos.col}`];
  
  const calculateBobbingIntensity = () => {
    if (!currentCell) return { amplitude: 5, speed: 2 };
    
    const depth = currentCell.depth || 1000;
    const currentMagnitude = currentCell.vector?.magnitude || 0;
    const depthFactor = Math.min((depth - 200) / 6800, 1.0);
    const currentFactor = Math.min(currentMagnitude / 1.0, 1.0);
    const amplitude = 5 + (depthFactor * 6) + (currentFactor * 4);
    const speed = 2.0 - (currentFactor * 0.5);
    
    return { amplitude, speed };
  };
  
  const bobbingParams = calculateBobbingIntensity();
  
  const gridCells = [];

  for (let r = boatPos.row - VIEWPORT_RADIUS; r <= boatPos.row + VIEWPORT_RADIUS; r++) {
    for (let c = boatPos.col - VIEWPORT_RADIUS; c <= boatPos.col + VIEWPORT_RADIUS; c++) {
      const id = `${r},${c}`;
      const cell = worldData[id];

      if (cell) {
        let poiIcon = null;
        const isHovered = hoveredCellId === id;
        const poiId = cell.visuals.poi ? `${r},${c}` : null;
        const isDiscovered = poiId && discoveredPOIs.has(poiId);
        
        if (cell.visuals.poi && (isDiscovered || isHovered)) {
          const poiCategory = cell.visuals.poi.category?.toLowerCase() || '';
          if (poiCategory.includes('archaeology') || poiCategory.includes('wreck')) {
            poiIcon = '⚓';
          } else if (poiCategory.includes('biology') || poiCategory.includes('reef')) {
            poiIcon = '🪸';
          } else {
            poiIcon = '📍';
          }
        }
        
        const hasFish = cell.fish_list && cell.fish_list.length > 0;
        
        const renderVectorArrow = () => {
          if (!cell.vector) return null;
          
          const { rotation, magnitude } = cell.vector;
          const intensity = Math.min(magnitude / 1.0, 1.0);
          const r = Math.floor(100 + (155 * intensity));
          const g = Math.floor(200 + (55 * intensity));
          const b = Math.floor(255);
          const arrowColor = `rgb(${r}, ${g}, ${b})`;
          
          const arrowLength = 12 + (magnitude * 8);
          const arrowWidth = 2 + (magnitude * 1.5);
          const centerX = 25;
          const centerY = 25;
          const arrowTipX = centerX;
          const arrowTipY = centerY - arrowLength;
          const arrowBaseX = centerX;
          const arrowBaseY = centerY;
          const headSize = 4;
          const headX1 = arrowTipX - headSize;
          const headY1 = arrowTipY + headSize;
          const headX2 = arrowTipX + headSize;
          const headY2 = arrowTipY + headSize;
          
          return (
            <svg
              className="vector-arrow"
              width="50"
              height="50"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                pointerEvents: 'none',
                opacity: 0.8
              }}
            >
              <line
                x1={arrowBaseX}
                y1={arrowBaseY}
                x2={arrowTipX}
                y2={arrowTipY}
                stroke={arrowColor}
                strokeWidth={arrowWidth}
                strokeLinecap="round"
              />
              <polygon
                points={`${arrowTipX},${arrowTipY} ${headX1},${headY1} ${headX2},${headY2}`}
                fill={arrowColor}
              />
            </svg>
          );
        };
        
        gridCells.push(
          <div key={id} className="cell"
               style={{ 
                 backgroundColor: cell.visuals.color,
                 transition: 'all 0.2s ease-out'
               }}
               onMouseEnter={() => {
                 if (hoverTimeoutRef.current) {
                   clearTimeout(hoverTimeoutRef.current);
                 }
                 setHoverCell(cell);
                 setHoveredCellId(id);
               }}
               onMouseLeave={() => {
                 hoverTimeoutRef.current = setTimeout(() => {
                   setHoverCell(null);
                   setHoveredCellId(null);
                 }, 50);
               }}>
            {showCurrents && renderVectorArrow()}
            {poiIcon && <div className="cell-overlay" style={{fontSize:'1.1rem'}}>{poiIcon}</div>}
            {hasFish && <div className="cell-overlay" style={{opacity:0.6, fontSize:'0.9rem', alignItems:'flex-end', paddingBottom:'5px'}}>🐟</div>}
            {r === boatPos.row && c === boatPos.col && (
              <div 
                className="player-boat" 
                style={{
                  '--bob-amplitude': `${bobbingParams.amplitude}px`,
                  '--bob-speed': `${bobbingParams.speed}s`,
                  animation: `floatDynamic var(--bob-speed) infinite ease-in-out`
                }}
              >
                <img 
                  src={boatImage} 
                  alt="Boat" 
                  className="boat-image" 
                  style={{
                    transform: boatFacingLeft ? 'scaleX(-1)' : 'scaleX(1)',
                    transition: 'transform 0.2s ease-out'
                  }}
                />
              </div>
            )}
          </div>
        );
      } else {
        gridCells.push(<div key={id} className="cell" style={{backgroundColor: '#000'}} />);
      }
    }
  }

  return (
    <div className="game-layout">
      <div className="sidebar sidebar-left">
        <h2 style={{color: '#fff', borderBottom: '1px solid #333', paddingBottom: '10px'}}>NAV-SYSTEM</h2>
        
        <div className="stat-box"><div className="stat-label">Coordinates</div><div className="stat-value">{boatPos.row}, {boatPos.col}</div></div>
        <div className="stat-box"><div className="stat-label">Depth</div><div className="stat-value">{currentCell ? Math.round(currentCell.depth) : '---'}m</div></div>
        
        <div style={{marginTop: '20px', borderTop: '2px solid #333', paddingTop: '15px'}}>
          <h3 style={{color: '#00d2ff', fontSize: '1rem', marginBottom: '10px', textTransform: 'uppercase'}}>MISSIONS</h3>
          <div style={{maxHeight: '200px', overflowY: 'auto'}}>
            {tasks.map(task => (
              <div 
                key={task.id} 
                className="stat-box" 
                style={{
                  marginBottom: '8px',
                  opacity: task.completed ? 0.6 : 1,
                  borderColor: task.completed ? '#4ade80' : '#333'
                }}
              >
                <div className="stat-label" style={{
                  textDecoration: task.completed ? 'line-through' : 'none',
                  color: task.completed ? '#4ade80' : '#888'
                }}>
                  {task.completed ? '✓ ' : '○ '}{task.description}
                </div>
                {!task.completed && task.targetCount > 1 && (
                  <div className="stat-value" style={{fontSize: '0.85rem', color: '#00d2ff'}}>
                    {task.progress} / {task.targetCount}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="log-box" style={{marginTop: '20px'}}>{logs.map((log, i) => <div key={i}>{log}</div>)}</div>
        
        <div style={{marginTop: '20px', padding: '10px'}}>
          <button
            onClick={() => setShowCurrents(!showCurrents)}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: showCurrents ? '#00d2ff' : '#333',
              color: showCurrents ? '#000' : '#00d2ff',
              border: '1px solid #00d2ff',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              transition: 'all 0.3s ease-out'
            }}
            onMouseEnter={(e) => {
              if (!showCurrents) {
                e.target.style.backgroundColor = '#444';
              }
            }}
            onMouseLeave={(e) => {
              if (!showCurrents) {
                e.target.style.backgroundColor = '#333';
              }
            }}
          >
            {showCurrents ? '✓ Show Currents' : 'Show Currents'}
          </button>
        </div>
      </div>

      <div className="viewport">
        <div className="grid-container">{gridCells}</div>
      </div>

      <div className="sidebar sidebar-right" style={{
        opacity: hoverCell ? 1 : 0.7,
        transition: 'opacity 0.3s ease-out'
      }}>
        {hoverCell ? (
          <div style={{
            animation: 'fadeIn 0.3s ease-out'
          }}>
            <h2 style={{color: '#00d2ff', borderBottom: '1px solid #333', paddingBottom: '10px', textTransform: 'uppercase'}}>SECTOR SCAN</h2>
            <div className="stat-box">
              <div className="stat-label">Location</div>
              <div className="stat-value">{hoverCell.row}, {hoverCell.col}</div>
            </div>
            
            <div className="stat-box">
              <div className="stat-label">Biome</div>
              <div className="stat-value" style={{textTransform: 'capitalize'}}>{hoverCell.biome || 'Unknown'}</div>
            </div>
            
            <div className="stat-box">
              <div className="stat-label">Depth</div>
              <div className="stat-value">{Math.round(hoverCell.depth)}m</div>
            </div>
            
            {hoverCell.data?.temperature_c && (
              <div className="stat-box">
                <div className="stat-label">Temperature</div>
                <div className="stat-value">{hoverCell.data.temperature_c.toFixed(1)}°C</div>
              </div>
            )}
            
            {hoverCell.data?.pressure_atm && (
              <div className="stat-box">
                <div className="stat-label">Pressure</div>
                <div className="stat-value">{hoverCell.data.pressure_atm.toFixed(1)} atm</div>
              </div>
            )}
            
            {hoverCell.vector && (
              <>
                <div className="stat-box">
                  <div className="stat-label">Current Speed</div>
                  <div className="stat-value">{(hoverCell.vector.magnitude * 100).toFixed(1)} cm/s</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Current Direction</div>
                  <div className="stat-value">{Math.round(hoverCell.vector.rotation)}°</div>
                </div>
              </>
            )}
            
            {hoverCell.data?.hazards && hoverCell.data.hazards.length > 0 && (
              <div className="stat-box" style={{borderColor: '#ff4444'}}>
                <div className="stat-label" style={{color: '#ff4444'}}>⚠️ Hazards</div>
                <div className="stat-value" style={{fontSize: '0.9rem'}}>
                  {hoverCell.data.hazards.map((h, i) => (
                    <div key={i}>{h.replace(/_/g, ' ')}</div>
                  ))}
                </div>
              </div>
            )}
            
            {hoverCell.data?.poi && (
              <div className="stat-box" style={{borderColor: '#ffae00'}}>
                <div className="stat-label" style={{color: '#ffae00'}}>📍 Point of Interest</div>
                <div className="stat-value" style={{fontSize: '0.9rem'}}>
                  <div style={{fontWeight: 'bold'}}>{hoverCell.data.poi.label}</div>
                  <div style={{opacity: 0.8, marginTop: '5px'}}>{hoverCell.data.poi.category}</div>
                  {hoverCell.data.poi.description && (
                    <div style={{opacity: 0.7, marginTop: '5px', fontSize: '0.85rem'}}>{hoverCell.data.poi.description}</div>
                  )}
                </div>
              </div>
            )}
            
            {hoverCell.data?.resource && (
              <div className="stat-box" style={{borderColor: '#4ade80'}}>
                <div className="stat-label" style={{color: '#4ade80'}}>💎 Resource</div>
                <div className="stat-value" style={{fontSize: '0.9rem'}}>
                  <div style={{fontWeight: 'bold'}}>{hoverCell.data.resource.type?.replace(/_/g, ' ')}</div>
                  {hoverCell.data.resource.value_category && (
                    <div style={{
                      opacity: 0.8, 
                      marginTop: '5px',
                      textTransform: 'capitalize',
                      color: hoverCell.data.resource.value_category === 'high' ? '#4ade80' :
                             hoverCell.data.resource.value_category === 'medium' ? '#ffae00' : '#888'
                    }}>
                      {hoverCell.data.resource.value_category} value
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="stat-box">
              <div className="stat-label">Biodiversity</div>
              <div className="stat-value">{hoverCell.simulation.score.toFixed(2)}</div>
            </div>
            
            <div className="stat-box">
              <div className="stat-label">Ecosystem Status</div>
              <div className="stat-value" style={{
                color: hoverCell.simulation.status === 'Stable' ? '#4ade80' : 
                       hoverCell.simulation.status === 'Unbalanced' ? '#ffae00' : '#ff4444'
              }}>{hoverCell.simulation.status}</div>
            </div>
            
            {hoverCell.simulation.warnings && hoverCell.simulation.warnings.length > 0 && (
              <div className="stat-box" style={{borderColor: '#ffae00'}}>
                <div className="stat-label" style={{color: '#ffae00'}}>⚠️ Warnings</div>
                <div className="stat-value" style={{fontSize: '0.9rem'}}>
                  {hoverCell.simulation.warnings.map((w, i) => (
                    <div key={i}>{w}</div>
                  ))}
                </div>
              </div>
            )}
            
            {hoverCell.fish_list && hoverCell.fish_list.length > 0 && (
              <div className="stat-box">
                <div className="stat-label">Fish Species</div>
                <div className="stat-value" style={{fontSize: '0.85rem'}}>
                  {hoverCell.fish_list.length} species present
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <h2 style={{color: '#00d2ff', borderBottom: '1px solid #333', paddingBottom: '10px', textTransform: 'uppercase'}}>SECTOR SCAN</h2>
            <div style={{color: '#888', marginTop: '20px', textAlign: 'center', padding: '20px'}}>
              Hover over a cell to view details
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameMap;