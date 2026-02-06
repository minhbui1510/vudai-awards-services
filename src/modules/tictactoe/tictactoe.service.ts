import { Injectable } from '@nestjs/common';

export interface GameState {
    id: string;
    board: (string | null)[];
    isXNext: boolean;
    winner: string | null;
    isDraw: boolean;
    winningLine: number[] | null;
    size: number;
    players: {
        X: { userId: string; userName: string; socketId: string };
        O: { userId: string; userName: string; socketId: string };
    };
}

@Injectable()
export class TictactoeService {
    private games = new Map<string, GameState>();
    // Map of size -> Waiting Player
    private waitingPlayers = new Map<number, { userId: string; userName: string; socketId: string }>();

    // Map socketId -> User info
    private socketUsers = new Map<string, { userId: string; userName: string }>();

    constructor() { }

    registerPlayer(socketId: string, userId: string, userName: string) {
        this.socketUsers.set(socketId, { userId, userName });

        // Auto-heal: If this user is in waiting list with an old socket ID, update it!
        for (const [size, waiting] of this.waitingPlayers.entries()) {
            if (waiting.userId === userId) {
                waiting.socketId = socketId;
                this.waitingPlayers.set(size, waiting);
            }
        }
    }

    cleanGhostMatch(roomId: string, ghostSocketId: string) {
        this.games.delete(roomId);
        // Ensure ghost is removed from queues
        for (const [size, waiting] of this.waitingPlayers.entries()) {
            if (waiting.socketId === ghostSocketId) {
                this.waitingPlayers.delete(size);
            }
        }
        this.socketUsers.delete(ghostSocketId);
    }

    handleDisconnect(socketId: string) {
        const user = this.socketUsers.get(socketId);
        this.socketUsers.delete(socketId);

        if (user) {
            // Check if this user was waiting in any queue
            for (const [size, waiting] of this.waitingPlayers.entries()) {
                if (waiting.socketId === socketId) {
                    this.waitingPlayers.delete(size);
                    break;
                }
            }
            // Check if this user was in a game
            return this.leaveGame(user.userId);
        }
        return null;
    }

    getOnlineUsers() {
        // Return unique list of users
        const users = Array.from(this.socketUsers.values());
        const uniqueUsers = new Map<string, { userId: string; userName: string }>();
        users.forEach(u => uniqueUsers.set(u.userId, u));
        return Array.from(uniqueUsers.values());
    }

    getSocketIdByUserId(userId: string): string | undefined {
        for (const [socketId, user] of this.socketUsers.entries()) {
            if (user.userId === userId) {
                return socketId;
            }
        }
        return undefined;
    }

    isUserBusy(userId: string): boolean {
        // Check if user is in an active game
        for (const game of this.games.values()) {
            if (!game.winner && !game.isDraw) {
                if (game.players.X.userId === userId || game.players.O.userId === userId) {
                    return true;
                }
            }
        }
        return false;
    }

    getUserInfo(userId: string): { userId: string; userName: string; socketId: string } | undefined {
        for (const [socketId, user] of this.socketUsers.entries()) {
            if (user.userId === userId) {
                return { ...user, socketId };
            }
        }
        return undefined;
    }

    createPrivateGame(player1: { userId: string; userName: string; socketId: string }, player2: { userId: string; userName: string; socketId: string }, size: number = 3): {
        roomId: string;
        state: GameState;
    } {
        // Ensure neither is waiting anymore
        this.removeWaitingPlayer(player1.userId);
        this.removeWaitingPlayer(player2.userId);

        const roomId = `room_private_${Date.now()}`;
        const newState: GameState = {
            id: roomId,
            board: Array(size * size).fill(null),
            isXNext: true,
            winner: null,
            isDraw: false,
            winningLine: null,
            size,
            players: {
                X: player1,
                O: player2,
            },
        };

        this.games.set(roomId, newState);
        return { roomId, state: newState };
    }

    removeWaitingPlayer(userId: string) {
        for (const [s, waiting] of this.waitingPlayers.entries()) {
            if (waiting.userId === userId) {
                this.waitingPlayers.delete(s);
            }
        }
    }

    getCurrentState(roomId: string) {
        return this.games.get(roomId);
    }

    joinMatchmaking(socketId: string, userId: string, userName: string, size: number = 3): {
        roomId?: string;
        status: 'waiting' | 'matched';
        role?: 'X' | 'O';
        state?: GameState;
        opponentSocketId?: string;
        opponentRole?: 'X' | 'O';
    } {
        // 1. Check if allow rejoin? For now, if they rejoin, we assume they are new or lost connection.
        // If they are in a game, maybe we should return that game?
        for (const game of this.games.values()) {
            if (!game.winner && !game.isDraw) {
                if (game.players.X.userId === userId) {
                    // Update socket Id
                    game.players.X.socketId = socketId;
                    return { roomId: game.id, status: 'matched', role: 'X', state: game };
                }
                if (game.players.O.userId === userId) {
                    game.players.O.socketId = socketId;
                    return { roomId: game.id, status: 'matched', role: 'O', state: game };
                }
            }
        }

        // 2. Check waiting player for this specific size
        const waitingPlayer = this.waitingPlayers.get(size);

        if (waitingPlayer) {
            // Prevent matching with self
            if (waitingPlayer.userId === userId) {
                // Update socket info if changed
                waitingPlayer.socketId = socketId;
                this.waitingPlayers.set(size, waitingPlayer); // ensure updated
                return { status: 'waiting' };
            }

            // Create Match
            const roomId = `room_${Date.now()}`;
            const newState: GameState = {
                id: roomId,
                board: Array(size * size).fill(null),
                isXNext: true,
                winner: null,
                isDraw: false,
                winningLine: null,
                size,
                players: {
                    X: waitingPlayer,
                    O: { userId, userName, socketId },
                },
            };

            this.games.set(roomId, newState);
            const opponentSocketId = waitingPlayer.socketId;
            this.waitingPlayers.delete(size);

            return {
                roomId,
                status: 'matched',
                role: 'O',
                state: newState,
                opponentSocketId,
                opponentRole: 'X'
            };
        } else {
            // Add to waiting list for this size
            // First remove from other sizes if they switched (optional, but good practice)
            this.removeWaitingPlayer(userId);
            this.waitingPlayers.set(size, { userId, userName, socketId });
            return { status: 'waiting' };
        }
    }

    makeMove(roomId: string, userId: string, index: number) {
        const game = this.games.get(roomId);
        if (!game) throw new Error('Game not found');

        const playerSymbol = game.players.X.userId === userId ? 'X' : game.players.O.userId === userId ? 'O' : null;
        if (!playerSymbol) throw new Error('Not part of this game');

        if (game.winner || game.isDraw || game.board[index]) {
            return game;
        }

        if ((game.isXNext && playerSymbol !== 'X') || (!game.isXNext && playerSymbol !== 'O')) {
            throw new Error('Not your turn');
        }

        // Rule for 3x3: First move of BOTH players cannot be in the center (index 4)
        if (game.size === 3 && index === 4) {
            const movesCount = game.board.filter(cell => cell !== null).length;
            // X goes first (0 moves), O goes second (1 move)
            if (movesCount < 2) {
                throw new Error('Không được đánh vào ô giữa ở lượt đầu tiên!');
            }
        }

        const newBoard = [...game.board];
        newBoard[index] = playerSymbol;

        const result = this.calculateWinner(newBoard, game.size); // Changed to get object
        const winner = result ? result.winner : null;
        const winningLine = result ? result.line : null;

        const isDraw = !winner && newBoard.every((cell) => cell !== null);

        const newState: GameState = {
            ...game,
            board: newBoard,
            isXNext: !game.isXNext,
            winner,
            winningLine, // Set winningLine
            isDraw,
        };

        this.games.set(roomId, newState);
        return newState;
    }

    leaveGame(userId: string) {
        this.removeWaitingPlayer(userId);

        for (const [roomId, game] of this.games.entries()) {
            if (!game.winner && !game.isDraw) {
                if (game.players.X.userId === userId || game.players.O.userId === userId) {
                    const updatedState: GameState = { ...game, winner: 'opponent_left' as any };
                    this.games.set(roomId, updatedState);

                    const opponentSocketId = game.players.X.userId === userId ? game.players.O.socketId : game.players.X.socketId;

                    // Auto delete after delay
                    setTimeout(() => {
                        if (this.games.has(roomId)) {
                            this.games.delete(roomId);
                        }
                    }, 60000);

                    return { status: 'ok', roomId, state: updatedState, opponentSocketId };
                }
            } else if (game.players.X.userId === userId || game.players.O.userId === userId) {
                // Game finished, user leaving
                const opponentSocketId = game.players.X.userId === userId ? game.players.O.socketId : game.players.X.socketId;
                this.games.delete(roomId); // Delete immediately if finished
                return { status: 'ok', roomId, opponentSocketId }; // No state update needed necessarily, but good to know
            }
        }
        return { status: 'ok' };
    }

    resetGame(roomId: string) {
        const game = this.games.get(roomId);
        if (!game) throw new Error('Game not found');

        if (game.winner === 'opponent_left') {
            throw new Error('Opponent has left, cannot reset');
        }

        const isAlreadyReset = game.board.every(cell => cell === null) && !game.winner && !game.isDraw;
        if (isAlreadyReset) {
            return game;
        }

        let newX = game.players.O;
        let newO = game.players.X;

        if (game.winner) {
            if (game.winner === 'X') {
                newX = game.players.O;
                newO = game.players.X;
            } else if (game.winner === 'O') {
                newX = game.players.X;
                newO = game.players.O;
            }
        }

        const newState: GameState = {
            ...game,
            board: Array(game.size * game.size).fill(null),
            isXNext: true,
            winner: null,
            isDraw: false,
            winningLine: null, // Reset winningLine
            players: {
                X: newX,
                O: newO,
            },
        };

        this.games.set(roomId, newState);
        return newState;
    }

    private calculateWinner(squares: (string | null)[], size: number): { winner: string, line: number[] } | null {
        const winCondition = size === 5 ? 5 : 3;

        // Rows
        for (let r = 0; r < size; r++) {
            for (let c = 0; c <= size - winCondition; c++) {
                const start = r * size + c;
                if (squares[start]) {
                    let win = true;
                    const line = [start];
                    for (let k = 1; k < winCondition; k++) {
                        if (squares[start + k] !== squares[start]) {
                            win = false;
                            break;
                        }
                        line.push(start + k);
                    }
                    if (win) return { winner: squares[start]!, line };
                }
            }
        }

        // Columns
        for (let c = 0; c < size; c++) {
            for (let r = 0; r <= size - winCondition; r++) {
                const start = r * size + c;
                if (squares[start]) {
                    let win = true;
                    const line = [start];
                    for (let k = 1; k < winCondition; k++) {
                        if (squares[start + k * size] !== squares[start]) {
                            win = false;
                            break;
                        }
                        line.push(start + k * size);
                    }
                    if (win) return { winner: squares[start]!, line };
                }
            }
        }

        // Diagonals (Top-Left to Bottom-Right)
        for (let r = 0; r <= size - winCondition; r++) {
            for (let c = 0; c <= size - winCondition; c++) {
                const start = r * size + c;
                if (squares[start]) {
                    let win = true;
                    const line = [start];
                    for (let k = 1; k < winCondition; k++) {
                        if (squares[start + k * size + k] !== squares[start]) {
                            win = false;
                            break;
                        }
                        line.push(start + k * size + k);
                    }
                    if (win) return { winner: squares[start]!, line };
                }
            }
        }

        // Diagonals (Top-Right to Bottom-Left)
        for (let r = 0; r <= size - winCondition; r++) {
            for (let c = winCondition - 1; c < size; c++) {
                const start = r * size + c;
                if (squares[start]) {
                    let win = true;
                    const line = [start];
                    for (let k = 1; k < winCondition; k++) {
                        if (squares[start + k * size - k] !== squares[start]) {
                            win = false;
                            break;
                        }
                        line.push(start + k * size - k);
                    }
                    if (win) return { winner: squares[start]!, line };
                }
            }
        }

        return null;
    }
}
