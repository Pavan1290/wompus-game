class WumpusGameUI {
    constructor() {
        this.gameState = null;
        this.gameId = null;
        this.gridSize = 4;
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.startNewGame();
    }

    setupEventListeners() {
        // Movement buttons
        document.getElementById('btn-up').addEventListener('click', () => this.move('up'));
        document.getElementById('btn-down').addEventListener('click', () => this.move('down'));
        document.getElementById('btn-left').addEventListener('click', () => this.move('left'));
        document.getElementById('btn-right').addEventListener('click', () => this.move('right'));

        // Shoot buttons
        document.getElementById('btn-shoot-up').addEventListener('click', () => this.shoot('up'));
        document.getElementById('btn-shoot-down').addEventListener('click', () => this.shoot('down'));
        document.getElementById('btn-shoot-left').addEventListener('click', () => this.shoot('left'));
        document.getElementById('btn-shoot-right').addEventListener('click', () => this.shoot('right'));

        // Action buttons
        document.getElementById('btn-escape').addEventListener('click', () => this.escape());
        document.getElementById('btn-new-game').addEventListener('click', () => this.startNewGame());

        // Modal restart button
        document.getElementById('modalRestartBtn').addEventListener('click', () => this.startNewGame());

        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    handleKeyboard(e) {
        if (!this.gameState || this.gameState.game_over || this.gameState.player_won) return;

        switch(e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                e.preventDefault();
                this.move('up');
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                e.preventDefault();
                this.move('down');
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                e.preventDefault();
                this.move('left');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                e.preventDefault();
                this.move('right');
                break;
            case ' ':
                e.preventDefault();
                this.escape();
                break;
        }
    }

    async startNewGame() {
        try {
            const response = await fetch('/api/new-game', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.status === 'error') {
                console.error('Error starting game:', data.message);
                alert('Error starting game: ' + data.message);
                return;
            }
            
            this.gameId = data.game_id;
            this.gameState = data.game_state;
            this.clearGameLog();
            this.addLog('🎮 New game started! Find the gold and escape!', 'action');
            this.render();
            this.closeModal();
        } catch (error) {
            console.error('Error starting game:', error);
            alert('Failed to start game: ' + error.message);
        }
    }

    async move(direction) {
        if (!this.gameState || !this.gameId || this.gameState.game_over || this.gameState.player_won) return;

        try {
            const response = await fetch('/api/move', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ game_id: this.gameId, direction })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.gameState = await response.json();
            
            // Log the movement
            const directionEmoji = {up: '⬆️', down: '⬇️', left: '⬅️', right: '➡️'}[direction];
            this.addLog(`${directionEmoji} Moved ${direction}`, 'action');
            
            // Check for hazards
            if (this.gameState.game_over) {
                this.addLog('💀 You died! Game over.', 'danger');
            }
            
            this.render();
        } catch (error) {
            console.error('Error moving:', error);
            alert('Error moving: ' + error.message);
        }
    }

    async shoot(direction) {
        if (!this.gameState || !this.gameId || this.gameState.arrow_used || this.gameState.game_over || this.gameState.player_won) return;

        try {
            const response = await fetch('/api/shoot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ game_id: this.gameId, direction })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.gameState = await response.json();
            
            // Log the shot
            const directionEmoji = {up: '⬆️', down: '⬇️', left: '⬅️', right: '➡️'}[direction];
            if (!this.gameState.message.includes('missed')) {
                this.addLog(`🎯 ${directionEmoji} Arrow hit the Wumpus!`, 'success');
            } else {
                this.addLog(`😤 ${directionEmoji} Arrow missed...`, 'danger');
            }
            
            this.render();
        } catch (error) {
            console.error('Error shooting:', error);
            alert('Error shooting: ' + error.message);
        }
    }

    async escape() {
        if (!this.gameState || !this.gameId) return;
        
        try {
            const response = await fetch('/api/escape', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ game_id: this.gameId })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.gameState = await response.json();
            
            // Check if escaped successfully
            if (this.gameState.player_won) {
                this.addLog('🎉 You escaped with the gold! You won!', 'success');
                this.showWinModal();
            } else {
                if (this.gameState.player_pos[0] !== 0 || this.gameState.player_pos[1] !== 0) {
                    this.addLog('❌ Not at starting position!', 'danger');
                } else {
                    this.addLog('❌ You don\'t have the gold!', 'danger');
                }
            }
            
            this.render();
        } catch (error) {
            console.error('Error escaping:', error);
            alert('Error escaping: ' + error.message);
        }
    }

    render() {
        this.renderGrid();
        this.renderStats();
        this.renderSensations();
        this.updateButtonStates();
        this.updateMessage();
    }

    renderGrid() {
        const grid = document.getElementById('grid');
        grid.innerHTML = '';

        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';

                const posStr = JSON.stringify([i, j]);
                const isVisited = this.gameState.visited.some(v => JSON.stringify(v) === posStr);
                const isCurrent = this.gameState.player_pos[0] === i && this.gameState.player_pos[1] === j;

                if (isVisited) cell.classList.add('visited');
                if (isCurrent) cell.classList.add('current');

                const content = document.createElement('div');
                content.className = 'cell-content';
                content.textContent = isCurrent ? '🎯' : '⬜';

                cell.appendChild(content);
                grid.appendChild(cell);
            }
        }
    }

    renderStats() {
        const [x, y] = this.gameState.player_pos;
        document.getElementById('position').textContent = `(${x}, ${y})`;
        document.getElementById('gold').textContent = this.gameState.inventory.gold ? '✅ Yes' : '❌ No';
        document.getElementById('arrow').textContent = !this.gameState.arrow_used ? '✅ Ready' : '❌ Used';
        document.getElementById('visited').textContent = this.gameState.visited.length;
    }

    renderSensations() {
        const sensationsDiv = document.getElementById('sensations');
        sensationsDiv.innerHTML = '';

        const sensations = this.gameState.sensations;
        
        if (sensations.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'sensation empty';
            empty.textContent = '🌫️ No sensations...';
            sensationsDiv.appendChild(empty);
        } else {
            sensations.forEach(sensation => {
                const div = document.createElement('div');
                div.className = `sensation ${sensation}`;
                
                const emoji = {
                    'stench': '😤',
                    'breeze': '💨',
                    'glitter': '✨'
                }[sensation] || '❓';
                
                const text = {
                    'stench': 'Stench - Wumpus nearby!',
                    'breeze': 'Breeze - Pit nearby!',
                    'glitter': 'Glitter - Gold here!'
                }[sensation] || sensation;
                
                div.textContent = `${emoji} ${text}`;
                sensationsDiv.appendChild(div);
            });
        }
    }

    updateMessage() {
        const messageDiv = document.getElementById('message');
        messageDiv.textContent = this.gameState.message;
        
        if (this.gameState.player_won) {
            messageDiv.className = 'message success';
            this.showWinModal();
        } else if (this.gameState.game_over) {
            messageDiv.className = 'message danger';
            this.showLoseModal();
        } else {
            messageDiv.className = 'message primary';
        }
    }

    updateButtonStates() {
        const isGameActive = !this.gameState.game_over && !this.gameState.player_won;

        document.getElementById('btn-up').disabled = !isGameActive;
        document.getElementById('btn-down').disabled = !isGameActive;
        document.getElementById('btn-left').disabled = !isGameActive;
        document.getElementById('btn-right').disabled = !isGameActive;

        const canShoot = isGameActive && !this.gameState.arrow_used;
        document.getElementById('btn-shoot-up').disabled = !canShoot;
        document.getElementById('btn-shoot-down').disabled = !canShoot;
        document.getElementById('btn-shoot-left').disabled = !canShoot;
        document.getElementById('btn-shoot-right').disabled = !canShoot;

        document.getElementById('btn-escape').disabled = !isGameActive;
    }

    addLog(message, type = '') {
        const gameLog = document.getElementById('gameLog');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        gameLog.appendChild(entry);
        gameLog.scrollTop = gameLog.scrollHeight;
    }

    clearGameLog() {
        const gameLog = document.getElementById('gameLog');
        gameLog.innerHTML = '';
    }

    showWinModal() {
        const modal = document.getElementById('gameOverModal');
        const title = document.getElementById('modalTitle');
        const message = document.getElementById('modalMessage');
        
        title.textContent = '🎉 You Won!';
        message.textContent = 'You successfully escaped with the gold! Congratulations!';
        modal.classList.remove('hidden');
    }

    showLoseModal() {
        const modal = document.getElementById('gameOverModal');
        const title = document.getElementById('modalTitle');
        const message = document.getElementById('modalMessage');
        
        title.textContent = '💀 Game Over';
        message.textContent = this.gameState.message;
        modal.classList.remove('hidden');
    }

    closeModal() {
        const modal = document.getElementById('gameOverModal');
        modal.classList.add('hidden');
    }
}

// Start the game when page loads
window.addEventListener('DOMContentLoaded', () => {
    new WumpusGameUI();
});
