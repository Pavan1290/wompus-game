from flask import Flask, render_template, jsonify, request
from datetime import datetime, timedelta
import random
import secrets

app = Flask(__name__)
app.secret_key = 'wumpus-game-secret-key-v1'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=24)

class WumpusGame:
    def __init__(self, grid_size=4):
        self.grid_size = grid_size
        self.player_pos = (0, 0)
        self.wumpus_pos = None
        self.pits = []
        self.gold_pos = None
        self.game_over = False
        self.player_won = False
        self.arrow_used = False
        self.inventory = {"gold": False, "arrow": True}
        self.visited = set()
        self.visited.add(self.player_pos)
        
        self._initialize_world()
    
    def _initialize_world(self):
        """Randomly place wumpus, gold, and pits"""
        # Wumpus (not at start)
        while True:
            self.wumpus_pos = (random.randint(0, self.grid_size-1), random.randint(0, self.grid_size-1))
            if self.wumpus_pos != (0, 0):
                break
        
        # Gold
        while True:
            self.gold_pos = (random.randint(0, self.grid_size-1), random.randint(0, self.grid_size-1))
            if self.gold_pos != (0, 0) and self.gold_pos != self.wumpus_pos:
                break
        
        # Pits (3 of them)
        while len(self.pits) < 3:
            pit = (random.randint(0, self.grid_size-1), random.randint(0, self.grid_size-1))
            if pit != (0, 0) and pit != self.wumpus_pos and pit != self.gold_pos and pit not in self.pits:
                self.pits.append(pit)
    
    def sense(self):
        """Return current sensations at player position"""
        sensations = []
        x, y = self.player_pos
        
        # Check adjacent cells for wumpus (breeze for pits, stench for wumpus)
        adjacent = [(x-1, y), (x+1, y), (x, y-1), (x, y+1)]
        
        for pos in adjacent:
            if 0 <= pos[0] < self.grid_size and 0 <= pos[1] < self.grid_size:
                if pos == self.wumpus_pos:
                    sensations.append("stench")
                if pos in self.pits:
                    sensations.append("breeze")
        
        if self.player_pos == self.gold_pos:
            sensations.append("glitter")
        
        return list(set(sensations))
    
    def move(self, direction):
        """Move player in specified direction"""
        if self.game_over or self.player_won:
            return False
        
        x, y = self.player_pos
        
        if direction == "up":
            x -= 1
        elif direction == "down":
            x += 1
        elif direction == "left":
            y -= 1
        elif direction == "right":
            y += 1
        
        # Check bounds
        if not (0 <= x < self.grid_size and 0 <= y < self.grid_size):
            return False
        
        self.player_pos = (x, y)
        self.visited.add(self.player_pos)
        
        # Check for hazards
        if self.player_pos in self.pits:
            self.game_over = True
            return True  # Fell into pit
        
        if self.player_pos == self.wumpus_pos:
            self.game_over = True
            return True  # Eaten by wumpus
        
        if self.player_pos == self.gold_pos and not self.inventory["gold"]:
            self.inventory["gold"] = True
        
        return True
    
    def shoot_arrow(self, direction):
        """Shoot arrow in specified direction"""
        if self.arrow_used or self.game_over or self.player_won:
            return False
        
        self.arrow_used = True
        x, y = self.player_pos
        
        # Arrow travels until it hits wumpus or boundary
        while True:
            if direction == "up":
                x -= 1
            elif direction == "down":
                x += 1
            elif direction == "left":
                y -= 1
            elif direction == "right":
                y += 1
            
            if not (0 <= x < self.grid_size and 0 <= y < self.grid_size):
                break
            
            if (x, y) == self.wumpus_pos:
                self.wumpus_pos = None
                return True  # Hit wumpus
        
        return False  # Missed
    
    def escape(self):
        """Try to escape from starting position with gold"""
        if self.player_pos == (0, 0) and self.inventory["gold"]:
            self.player_won = True
            return True
        return False
    
    def get_state(self):
        """Get current game state"""
        visited_list = [(pos[0], pos[1]) for pos in self.visited]
        return {
            "player_pos": list(self.player_pos),
            "visited": visited_list,
            "sensations": self.sense(),
            "inventory": self.inventory,
            "game_over": self.game_over,
            "player_won": self.player_won,
            "arrow_used": self.arrow_used,
            "grid_size": self.grid_size,
            "message": self._get_message()
        }
    
    def _get_message(self):
        """Get current game message"""
        if self.player_won:
            return "🎉 You escaped with the gold! You won!"
        if self.game_over:
            if self.player_pos in self.pits:
                return "💀 You fell into a pit! Game Over."
            elif self.player_pos == self.wumpus_pos:
                return "🐉 You were eaten by the Wumpus! Game Over."
        if self.arrow_used and not self.wumpus_pos:
            return "✓ Your arrow hit the Wumpus!"
        if self.arrow_used and self.wumpus_pos:
            return "✗ Your arrow missed!"
        return "🎮 Welcome to Wumpus World!"

# Game instances per session
games = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/favicon.ico')
def favicon():
    """Return a simple favicon"""
    return '', 204

@app.route('/api/new-game', methods=['POST'])
def new_game():
    """Start a new game"""
    try:
        game_id = secrets.token_hex(8)
        games[game_id] = WumpusGame(grid_size=4)
        
        game_state = games[game_id].get_state()
        return jsonify({"status": "success", "game_id": game_id, "game_state": game_state})
    except Exception as e:
        print(f"Error in new_game: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/move', methods=['POST'])
def move():
    """Move player"""
    try:
        data = request.get_json()
        game_id = data.get('game_id')
        direction = data.get('direction')
        
        if not game_id or not direction:
            return jsonify({"status": "error", "message": "game_id and direction required"}), 400
        
        if game_id not in games:
            return jsonify({"status": "error", "message": "Game not found. Start a new game first."}), 400
        
        game = games[game_id]
        game.move(direction)
        
        return jsonify(game.get_state())
    except Exception as e:
        print(f"Error in move: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/shoot', methods=['POST'])
def shoot():
    """Shoot arrow"""
    try:
        data = request.get_json()
        game_id = data.get('game_id')
        direction = data.get('direction')
        
        if not game_id or not direction:
            return jsonify({"status": "error", "message": "game_id and direction required"}), 400
        
        if game_id not in games:
            return jsonify({"status": "error", "message": "Game not found. Start a new game first."}), 400
        
        game = games[game_id]
        game.shoot_arrow(direction)
        
        return jsonify(game.get_state())
    except Exception as e:
        print(f"Error in shoot: {str(e)}")
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/escape', methods=['POST'])
def escape():
    """Try to escape"""
    try:
        data = request.get_json()
        game_id = data.get('game_id')
        
        if not game_id:
            return jsonify({"status": "error", "message": "game_id required"}), 400
        
        if game_id not in games:
            return jsonify({"status": "error", "message": "Game not found. Start a new game first."}), 400
        
        game = games[game_id]
        game.escape()
        
        return jsonify(game.get_state())
    except Exception as e:
        print(f"Error in escape: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/state', methods=['POST'])
def get_state():
    """Get current game state"""
    try:
        data = request.get_json()
        game_id = data.get('game_id')
        
        if not game_id:
            return jsonify({"status": "error", "message": "game_id required"}), 400
        
        if game_id not in games:
            return jsonify({"status": "error", "message": "Game not found. Start a new game first."}), 400
        
        game = games[game_id]
        return jsonify(game.get_state())
    except Exception as e:
        print(f"Error in get_state: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

# Global error handler
@app.errorhandler(404)
def not_found(error):
    return jsonify({"status": "error", "message": "Not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"status": "error", "message": "Internal server error"}), 500
