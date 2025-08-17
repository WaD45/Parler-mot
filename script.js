class SerpentDuParler {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // Mots disponibles
        this.words = ['POMME', 'CHAT', 'CHIEN', 'MAISON', 'FLEUR', 'SOLEIL', 'LIVRE', 'EAU', 'JEU', 'AMOUR'];
        
        // État du jeu
        this.snake = [{ x: 10, y: 10 }];
        this.dx = 0;
        this.dy = 0;
        this.currentWord = '';
        this.currentLetterIndex = 0;
        this.letters = [];
        this.score = 0;
        this.gameRunning = false;
        
        // Éléments DOM
        this.startScreen = document.getElementById('startScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.targetWordElement = document.getElementById('targetWord');
        this.collectedElement = document.getElementById('collected');
        this.scoreElement = document.getElementById('scoreValue');
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverTitle = document.getElementById('gameOverTitle');
        this.gameOverMessage = document.getElementById('gameOverMessage');
        
        this.initEventListeners();
    }
    
    initEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.startGame());
        
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch(e.key) {
                case 'ArrowUp':
                    if (this.dy !== 1) {
                        this.dx = 0;
                        this.dy = -1;
                    }
                    break;
                case 'ArrowDown':
                    if (this.dy !== -1) {
                        this.dx = 0;
                        this.dy = 1;
                    }
                    break;
                case 'ArrowLeft':
                    if (this.dx !== 1) {
                        this.dx = -1;
                        this.dy = 0;
                    }
                    break;
                case 'ArrowRight':
                    if (this.dx !== -1) {
                        this.dx = 1;
                        this.dy = 0;
                    }
                    break;
            }
        });
    }
    
    startGame() {
        this.hideAllScreens();
        this.gameScreen.classList.remove('hidden');
        
        // Réinitialiser le jeu
        this.snake = [{ x: 10, y: 10 }];
        this.dx = 0;
        this.dy = 0;
        this.currentWord = this.words[Math.floor(Math.random() * this.words.length)];
        this.currentLetterIndex = 0;
        this.letters = [];
        this.score = 0;
        this.gameRunning = true;
        
        // Mettre à jour l'affichage
        this.targetWordElement.textContent = this.currentWord;
        this.collectedElement.textContent = '';
        this.scoreElement.textContent = this.score;
        
        // Générer les lettres initiales
        this.generateLetters();
        
        // Démarrer la boucle de jeu
        this.gameLoop();
    }
    
    generateLetters() {
        this.letters = [];
        const wordLetters = this.currentWord.split('');
        
        // Créer plusieurs instances de chaque lettre pour plus de variété
        wordLetters.forEach((letter, index) => {
            for (let i = 0; i < 2; i++) {
                let position;
                do {
                    position = {
                        x: Math.floor(Math.random() * (this.tileCount - 2)) + 1,
                        y: Math.floor(Math.random() * (this.canvas.height / this.gridSize - 2)) + 1,
                        letter: letter,
                        isTarget: index === this.currentLetterIndex
                    };
                } while (this.isPositionOccupied(position.x, position.y));
                
                this.letters.push(position);
            }
        });
        
        // Ajouter quelques lettres distractrices
        const distractorLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l => !wordLetters.includes(l));
        for (let i = 0; i < 5; i++) {
            let position;
            do {
                position = {
                    x: Math.floor(Math.random() * (this.tileCount - 2)) + 1,
                    y: Math.floor(Math.random() * (this.canvas.height / this.gridSize - 2)) + 1,
                    letter: distractorLetters[Math.floor(Math.random() * distractorLetters.length)],
                    isTarget: false
                };
            } while (this.isPositionOccupied(position.x, position.y));
            
            this.letters.push(position);
        }
    }
    
    isPositionOccupied(x, y) {
        // Vérifier si la position est occupée par le serpent
        for (let segment of this.snake) {
            if (segment.x === x && segment.y === y) {
                return true;
            }
        }
        
        // Vérifier si la position est occupée par une autre lettre
        for (let letter of this.letters) {
            if (letter.x === x && letter.y === y) {
                return true;
            }
        }
        
        return false;
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        this.update();
        this.draw();
        
        setTimeout(() => this.gameLoop(), 150);
    }
    
    update() {
        // Ne pas bouger si le serpent n'a pas de direction
        if (this.dx === 0 && this.dy === 0) {
            return;
        }
        
        // Déplacer le serpent
        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };
        
        // Vérifier les collisions avec les murs
        if (head.x < 0 || head.x >= this.tileCount || 
            head.y < 0 || head.y >= this.canvas.height / this.gridSize) {
            this.gameOver(false);
            return;
        }
        
        // Vérifier les collisions avec le corps du serpent
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver(false);
                return;
            }
        }
        
        this.snake.unshift(head);
        
        // Vérifier les collisions avec les lettres
        let letterCollected = false;
        for (let i = this.letters.length - 1; i >= 0; i--) {
            const letter = this.letters[i];
            if (head.x === letter.x && head.y === letter.y) {
                if (letter.letter === this.currentWord[this.currentLetterIndex]) {
                    // Bonne lettre collectée
                    this.currentLetterIndex++;
                    this.score += 10;
                    letterCollected = true;
                    this.letters.splice(i, 1);
                    
                    // Mettre à jour l'affichage
                    this.collectedElement.textContent = this.currentWord.substring(0, this.currentLetterIndex);
                    this.scoreElement.textContent = this.score;
                    
                    // Vérifier si le mot est complet
                    if (this.currentLetterIndex >= this.currentWord.length) {
                        this.gameOver(true);
                        return;
                    }
                    
                    // Mettre à jour les lettres cibles
                    this.updateTargetLetters();
                    
                } else {
                    // Mauvaise lettre collectée
                    this.letters.splice(i, 1);
                    // Le serpent perd un segment s'il en a plus d'un
                    if (this.snake.length > 1) {
                        this.snake.pop();
                    } else {
                        this.gameOver(false);
                        return;
                    }
                    // Réinitialiser la progression du mot et régénérer toutes les lettres
                    this.currentLetterIndex = 0;
                    this.collectedElement.textContent = '';
                    this.generateLetters();
                }
                break;
            }
        }
        
        // Si aucune lettre n'a été collectée, maintenir la taille du serpent
        if (!letterCollected) {
            this.snake.pop();
        }
    }
    
    updateTargetLetters() {
        // Mettre à jour quelles lettres sont des cibles
        this.letters.forEach(letter => {
            letter.isTarget = letter.letter === this.currentWord[this.currentLetterIndex];
        });
    }
    
    draw() {
        // Effacer le canvas
        this.ctx.fillStyle = '#f7fafc';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Dessiner le serpent
        this.ctx.fillStyle = '#48bb78';
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // Tête du serpent
                this.ctx.fillStyle = '#38a169';
            } else {
                this.ctx.fillStyle = '#48bb78';
            }
            this.ctx.fillRect(segment.x * this.gridSize, segment.y * this.gridSize, 
                            this.gridSize - 2, this.gridSize - 2);
        });
        
        // Dessiner les lettres
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        this.letters.forEach(letter => {
            // Couleur de fond selon si c'est une lettre cible ou non
            if (letter.isTarget) {
                this.ctx.fillStyle = '#fed7d7'; // Rouge clair pour les lettres cibles
            } else {
                this.ctx.fillStyle = '#e2e8f0'; // Gris clair pour les autres lettres
            }
            
            this.ctx.fillRect(letter.x * this.gridSize, letter.y * this.gridSize, 
                            this.gridSize, this.gridSize);
            
            // Texte de la lettre
            if (letter.isTarget) {
                this.ctx.fillStyle = '#c53030'; // Rouge foncé pour les lettres cibles
            } else {
                this.ctx.fillStyle = '#4a5568'; // Gris foncé pour les autres lettres
            }
            
            this.ctx.fillText(letter.letter, 
                            letter.x * this.gridSize + this.gridSize / 2,
                            letter.y * this.gridSize + this.gridSize / 2);
        });
    }
    
    gameOver(won) {
        this.gameRunning = false;
        this.hideAllScreens();
        this.gameOverScreen.classList.remove('hidden');
        
        if (won) {
            this.gameOverTitle.textContent = 'Félicitations !';
            this.gameOverMessage.textContent = `Tu as formé le mot "${this.currentWord}" !`;
        } else {
            this.gameOverTitle.textContent = 'Jeu terminé !';
            this.gameOverMessage.textContent = 'Essaie encore !';
        }
        
        this.finalScoreElement.textContent = this.score;
    }
    
    hideAllScreens() {
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
    }
}

// Initialiser le jeu quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    new SerpentDuParler();
});

