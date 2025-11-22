SAIL AND SEEK - GAME FEATURES
=============================

GAME OVERVIEW
-------------
Sail and Seek is a peaceful ocean exploration game where players navigate the depths,
discover hidden locations, observe marine life, and complete missions at their own pace.

CORE GAMEPLAY FEATURES
----------------------

1. EXPLORATION SYSTEM
   - Grid-based ocean map with procedurally generated world
   - Dynamic viewport that follows the player (13x13 grid visible at once)
   - Random spawn location for varied gameplay experience
   - Smooth cell transitions and hover effects

2. PLAYER MOVEMENT
   - WASD or Arrow Keys for boat movement
   - Boat sprite that flips horizontally based on movement direction
   - Dynamic bobbing animation that increases with depth and current intensity
   - Smooth movement transitions

3. VISUAL SYSTEMS
   - Dynamic color generation based on:
     * Ocean depth (shallow blue to deep midnight blue)
     * Biome type (slope, trench_wall, hydrothermal, etc.)
     * Reef health index (vibrant colors for healthy reefs, desaturated for unhealthy)
   - Vibrant blue color palette for ocean visualization
   - Smooth color transitions between cells

4. FISHING MECHANICS
   - SPACE key to cast fishing line
   - Catch fish from current sector
   - Fish species tracking (unique species discovered)
   - Fish displayed as emoji icons on cells with marine life
   - Fishing results logged to system messages

5. POINTS OF INTEREST (POIs)
   - Three types of POIs with unique icons:
     * Archaeological Sites / Shipwrecks (⚓ Anchor icon)
     * Reef Sanctuaries / Biology Sites (🪸 Coral icon)
     * Other POIs (📍 Marker icon)
   - POI discovery system:
     * POIs appear on hover over their grid cells
     * Permanent discovery when player enters POI grid
     * Each POI tracked individually (unique by coordinates)
   - POI information displayed in right sidebar

6. MISSION SYSTEM
   - Dynamic task generation:
     * Discover specific POIs
     * Catch specific fish species
     * Find certain resources
   - Task progress tracking:
     * Progress counters for multi-target missions
     * Visual completion indicators (checkmarks)
     * Tasks update automatically upon completion
   - Mission display in left sidebar with progress indicators

7. RESOURCE SYSTEM
   - Resources categorized by value:
     * High value resources
     * Medium value resources
     * Low value resources
   - Color-coded value display (green/yellow/red)
   - Resource discovery tracking
   - Resource information in cell details

8. CURRENT SYSTEM
   - Ocean current visualization:
     * Toggle button to show/hide current arrows
     * Arrow direction indicates current flow direction
     * Arrow color intensity based on current magnitude
     * Arrow size scales with current strength
   - Current data affects:
     * Boat bobbing animation intensity
     * Visual representation of water movement

9. CELL INFORMATION SYSTEM
   - Right sidebar with detailed cell data:
     * Location coordinates
     * Biome type
     * Depth measurement
     * Temperature (if available)
     * Pressure (if available)
     * Current speed and direction
     * Ecosystem status
     * Biodiversity score
     * Hazards list
     * POI information
     * Resource information
   - Smooth hover transitions
   - Fade-in animations for information display

10. ECOSYSTEM SIMULATION
    - Biodiversity score calculation:
      * Based on species diversity
      * Considers fish abundance
      * Uses CSV data when available
    - Trophic status tracking:
      * Stable ecosystems
      * Unbalanced ecosystems
      * Empty zones
    - Food web analysis:
      * Predator-prey relationships
      * Starvation warnings for predators without prey
    - Ecosystem warnings displayed in cell information

11. NAVIGATION SYSTEM
    - Left sidebar with:
      * Current coordinates
      * Current depth
      * Mission list with progress
      * System log messages
      * Current toggle button
    - Real-time position updates
    - Depth tracking

12. HAZARD SYSTEM
    - Environmental hazards displayed:
      * Acidic zones
      * Other environmental dangers
    - Hazard information in cell details
    - Visual warnings in sidebar

13. UI/UX FEATURES
    - Main menu with:
      * Game title and description
      * "Set Sail" button
      * Collapsible "How to Play" instructions
      * Error message display
    - Loading screen with vessel preparation message
    - Smooth animations and transitions
    - Responsive hover effects
    - Color-coded information displays

14. DATA VISUALIZATION
    - Fish icons on cells with marine life
    - POI icons (only on hover or when discovered)
    - Current arrows (toggleable)
    - Color-coded value indicators
    - Progress bars for missions

15. BACKEND FEATURES
    - CSV data loading and processing
    - Dynamic color calculation
    - Ecosystem analysis
    - Food web rule processing
    - NaN value handling in JSON responses
    - CORS support for frontend communication

TECHNICAL FEATURES
------------------
- React frontend with Vite
- Flask backend with RESTful API
- Real-time data synchronization
- Efficient state management
- Smooth animations using CSS
- Deterministic procedural generation
- JSON data serialization with NaN handling

CONTROLS
--------
- WASD / Arrow Keys: Move boat
- SPACE: Cast fishing line
- Mouse Hover: View cell information
- Toggle Button: Show/hide current arrows

