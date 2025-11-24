# Sail and Seek - Deep Sea Exploration Game

TOP 5 SUBMISSION AT WEC PROGRAMMING 2025

A peaceful ocean exploration game built with React frontend and Flask backend. Navigate the depths, discover hidden locations, observe marine life, and complete missions at your own pace.

## Prerequisites

Before setting up, ensure you have the following installed:

- **Python 3.7+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 16+ and npm** - [Download Node.js](https://nodejs.org/)
- **Git** (optional, for cloning) - [Download Git](https://git-scm.com/downloads)

To verify installations:
```bash
python3 --version  # Should show Python 3.7 or higher
node --version     # Should show v16 or higher
npm --version      # Should show version number
```

## Project Structure

```
WEC 2025/
├── Backend/          # Python Flask server
│   ├── server.py     # Main Flask application
│   ├── logic.py      # Game logic and calculations
│   ├── world_data.csv # World map data
│   └── requirements.txt
└── Frontend/         # React application
    ├── src/
    │   ├── App.jsx
    │   ├── GameMap.jsx
    │   ├── MainMenu.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Localhost Setup Instructions

### Step 1: Clone or Download the Project

If you have the project files, navigate to the project directory:
```bash
cd "WEC 2025"
```

### Step 2: Set Up the Backend (Python Flask Server)

1. **Open a terminal/command prompt** and navigate to the Backend directory:
   ```bash
   cd Backend
   ```

2. **Create a virtual environment** (recommended to avoid dependency conflicts):
   ```bash
   # On macOS/Linux:
   python3 -m venv venv
   source venv/bin/activate
   
   # On Windows:
   python -m venv venv
   venv\Scripts\activate
   ```
   
   You should see `(venv)` at the start of your terminal prompt when activated.

3. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
   
   This installs Flask, pandas, flask-cors, and other required packages.

4. **Start the Flask server**:
   ```bash
   python server.py
   ```
   
   You should see output like:
   ```
   Loading world_data.csv...
   -> Updated Logic Depth Range: 200.0m to 7000.0m
   -> Success! Loaded X sectors.
   SERVER RUNNING ON PORT 5001
   * Running on http://127.0.0.1:5001
   ```
   
   **Keep this terminal window open** - the server must be running for the game to work.

### Step 3: Set Up the Frontend (React Application)

1. **Open a NEW terminal/command prompt** (keep the backend server running in the first terminal)

2. **Navigate to the Frontend directory**:
   ```bash
   cd Frontend
   ```
   
   (If you're in the Backend directory, go back first: `cd ..` then `cd Frontend`)

3. **Install Node.js dependencies**:
   ```bash
   npm install
   ```
   
   This may take a few minutes. It installs React, Vite, and other frontend dependencies.

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   
   You should see output like:
   ```
   VITE v5.x.x  ready in xxx ms
   
   ➜  Local:   http://localhost:5173/
   ➜  Network: use --host to expose
   ```
   
   The frontend will automatically open in your browser, or you can manually navigate to the URL shown (usually `http://localhost:5173`).

### Step 4: Play the Game

1. **Verify both servers are running**:
   - Backend: Terminal showing "SERVER RUNNING ON PORT 5001"
   - Frontend: Terminal showing Vite dev server URL

2. **Open your web browser** and go to the frontend URL (e.g., `http://localhost:5173`)

3. **Click "Set Sail"** on the main menu to start the game

4. **Enjoy exploring!** Use WASD or Arrow Keys to move, SPACE to fish, and hover over cells for information.

## Quick Start (TL;DR)

```bash
# Terminal 1 - Backend
cd Backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python server.py

# Terminal 2 - Frontend (in a new terminal)
cd Frontend
npm install
npm run dev
```

Then open `http://localhost:5173` (or the URL shown) in your browser.

## For Hackathon Judges

**What to expect:**
- The game loads a procedurally generated ocean map with dynamic colors based on depth and biome
- Players can explore, discover Points of Interest (POIs), catch fish, and complete missions
- The game features real-time ecosystem simulation with biodiversity tracking
- All data is loaded from CSV files and processed through a Flask API

**Demo Checklist:**
1. ✅ Both servers running (backend on port 5001, frontend on port 5173)
2. ✅ Game loads and shows the main menu
3. ✅ Click "Set Sail" to start
4. ✅ Use WASD/Arrow Keys to move the boat
5. ✅ Hover over cells to see detailed information
6. ✅ Press SPACE to catch fish
7. ✅ Discover POIs by entering their grid cells
8. ✅ Complete missions shown in the left sidebar
9. ✅ Toggle current arrows with the button in the left sidebar

**Technical Highlights:**
- React frontend with Vite for fast development
- Flask REST API backend
- Real-time data processing from CSV files
- Dynamic color generation based on environmental factors
- Ecosystem simulation with food web analysis

## How to Play

1. **Start the Backend**: Make sure `server.py` is running on port 5001
2. **Start the Frontend**: Run `npm run dev` in the Frontend directory
3. **Set Sail**: Click "Set Sail" on the main menu
4. **Controls**:
   - **WASD** or **Arrow Keys**: Move your boat
   - **SPACE**: Cast your line and catch fish
   - **Mouse Hover**: View detailed cell information
   - **Toggle Button**: Show/hide current arrows

## API Endpoints

- `GET /api/init` - Initialize and load world data
- `POST /api/fish` - Attempt to fish in a sector
  - Body: `{"row": <int>, "col": <int>}`
  - Returns: Fishing result with caught fish and updated ecosystem status

## Troubleshooting

### Common Issues

**"Connection Failed" error:**
- Make sure the backend server is running on port 5001
- Check that you see "SERVER RUNNING ON PORT 5001" in the backend terminal
- Verify the backend terminal didn't crash (look for error messages)

**"Empty Map Data" error:**
- Ensure `world_data.csv` exists in the `Backend/` directory
- Check the backend terminal for CSV loading errors

**Frontend won't start:**
- Make sure Node.js is installed: `node --version`
- Try deleting `node_modules` and `package-lock.json`, then run `npm install` again
- Check that port 5173 (or the port shown) isn't already in use

**Backend won't start:**
- Make sure Python 3.7+ is installed: `python3 --version`
- Verify the virtual environment is activated (you should see `(venv)` in your terminal)
- Check that all dependencies installed: `pip list` should show flask, pandas, flask-cors
- If port 5001 is in use, you can change it in `server.py` (line 262) and update `API_URL` in `Frontend/src/App.jsx` (line 7)

**CORS Errors:**
- The backend has CORS enabled by default
- Ensure both servers are running simultaneously
- Make sure you're accessing the frontend URL (not the backend URL directly)

**Game loads but shows blank map:**
- Check browser console (F12) for errors
- Verify backend is receiving requests (check backend terminal for API calls)
- Try refreshing the page

### Getting Help

If you encounter issues:
1. Check both terminal windows for error messages
2. Open browser developer tools (F12) and check the Console tab
3. Verify all prerequisites are installed correctly
4. Make sure you're in the correct directories when running commands

## References & Acknowledgements

### Technologies Used
This project was built using the following open-source libraries and frameworks:
* **Frontend Framework:** [React](https://react.dev/)
* **Build Tool:** [Vite](https://vitejs.dev/)
* **Backend Framework:** [Flask](https://flask.palletsprojects.com/)
* **Data Manipulation:** [Pandas](https://pandas.pydata.org/)
* **API Communication:** [Flask-CORS](https://flask-cors.readthedocs.io/)

### Data Sources
* **World Data:** The `world_data.csv` file was **Sourced from WEC 2025**.

### Assets
* **Icons:** **[Chat GPT]**

## License

This project is created for **WEC 2025**.
