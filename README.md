# Wumpus World Game - Full Stack Flask Application

A complete implementation of the classic Wumpus World game using Flask backend and interactive HTML5/CSS3/JavaScript frontend.

## Game Overview

**Objective:** Navigate through a 4x4 grid world to find the gold and return safely to the starting position (0,0) without being caught by the Wumpus or falling into pits.

### Game Elements:
- **🎯 You** - Your character (starts at position 0,0)
- **🐉 Wumpus** - A dangerous creature that eats the player
- **🕳️ Pits** - Holes that kill the player (3 of them)
- **✨ Gold** - Your objective to collect
- **💨 Breeze** - Sensation indicating a nearby pit
- **😤 Stench** - Sensation indicating nearby Wumpus
- **✨ Glitter** - Sensation when gold is in your current cell

## Features

### Backend (Flask):
- Game state management with random world generation
- RESTful API endpoints for all game actions
- Session-based game tracking
- Full game logic implementation (movement, shooting, escape)
- Sensory feedback system

### Frontend (HTML5/CSS3/JavaScript):
- Interactive visual game board
- Real-time game state updates
- Arrow pad for movement control
- Directional arrow shooting
- Keyboard support (Arrow keys or WASD)
- Responsive design
- Game statistics and sensations display
- Visual feedback and animations

## Installation & Setup

### 1. Navigate to the project directory:
```bash
cd c:\Users\Pavan\OneDrive\Desktop\wompus
```

### 2. Create a Python virtual environment (optional but recommended):
```bash
python -m venv venv
venv\Scripts\activate
```

### 3. Install dependencies:
```bash
pip install -r requirements.txt
```

### 4. Run the Flask application:
```bash
python app.py
```

### 5. Open your browser and navigate to:
```
http://localhost:5000
```

## How to Play

1. **Start the Game:** Click "New Game" to initialize the world
2. **Explore:** Use arrow buttons or keyboard (Arrow keys/WASD) to move around
3. **Sense the Environment:** 
   - Look for "Stench" to avoid the Wumpus
   - Look for "Breeze" to avoid pits
   - Look for "Glitter" to find the gold
4. **Use Your Arrow:** Click a direction's "Shoot" button to eliminate the Wumpus
5. **Collect Gold:** Navigate to the gold location and your inventory auto-updates
6. **Escape:** Return to (0,0) and click "Escape" to win!

## Controls

### Movement:
- **Up Arrow Button** or **W** - Move up
- **Down Arrow Button** or **S** - Move down
- **Left Arrow Button** or **A** - Move left
- **Right Arrow Button** or **D** - Move right

### Actions:
- **Shoot Buttons** - Fire your arrow in a direction (use only once!)
- **Escape Button** or **Space** - Escape from starting position with gold
- **New Game Button** - Start a new game

## Game Rules

1. You start at position (0,0) with one arrow
2. Movement ends the turn
3. You can only shoot once per game
4. Falling into a pit = Game Over
5. Being eaten by Wumpus = Game Over
6. You must have the gold and be at (0,0) to escape and win
7. Winning while gold is in your inventory = Victory!

## Project Structure

```
wompus/
├── app.py                 # Flask backend application
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── style.css         # Styling and layout
    └── script.js         # Frontend game logic
```

## Technical Details

### Backend Architecture:
- **WumpusGame Class:** Encapsulates all game logic
  - World generation and placement
  - Sensory system
  - Movement validation
  - Arrow mechanics
  - Win/loss conditions

- **Flask Routes:**
  - `GET /` - Serve main game page
  - `POST /api/new-game` - Initialize new game
  - `POST /api/move` - Execute player movement
  - `POST /api/shoot` - Fire arrow
  - `POST /api/escape` - Attempt escape
  - `GET /api/state` - Get current game state

### Frontend Architecture:
- **WumpusGameUI Class:** Manages UI and game interactions
  - Event listeners for all controls
  - API communication
  - State rendering
  - Button state management
  - Keyboard input handling

## Browser Compatibility

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

**Port Already in Use:**
```bash
# Change the port in app.py (last line):
app.run(debug=True, port=5001)  # Use different port number
```

**Module Not Found:**
```bash
pip install -r requirements.txt
```

**Game Not Loading:**
- Check browser console for JavaScript errors (F12)
- Ensure Flask server is running
- Clear browser cache and refresh

## Future Enhancements

- Multiplayer support
- Difficulty levels (grid size)
- Score tracking
- Sound effects
- Mobile app version
- AI opponent mode
- Custom grid sizes

## License

This is an educational implementation of the classic Wumpus World game.

## Enjoy the Game! 🎮
