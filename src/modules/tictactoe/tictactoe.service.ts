import { Injectable } from '@nestjs/common';

export interface GameState {
    id: string;
    board: (string | null)[];
    isXNext: boolean;
    winner: string | null;
    isDraw: boolean;
    players: {
        X: { userId: string; userName: string; socketId: string };
        O: { userId: string; userName: string; socketId: string };
    };
}

@Injectable()
export class TictactoeService {
    private games = new Map<string, GameState>();
    private waitingPlayer: { userId: string; userName: string; socketId: string } | null = null;

    // Map socketId -> User info
    private socketUsers = new Map<string, { userId: string; userName: string }>();

    constructor() { }

    registerPlayer(socketId: string, userId: string, userName: string) {
        this.socketUsers.set(socketId, { userId, userName });
    }

    handleDisconnect(socketId: string) {
        const user = this.socketUsers.get(socketId);
        this.socketUsers.delete(socketId);

        if (user) {
            // Check if this user was waiting
            if (this.waitingPlayer && this.waitingPlayer.socketId === socketId) {
                this.waitingPlayer = null;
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

    createPrivateGame(player1: { userId: string; userName: string; socketId: string }, player2: { userId: string; userName: string; socketId: string }): {
        roomId: string;
        state: GameState;
    } {
        // Ensure neither is waiting anymore
        if (this.waitingPlayer?.userId === player1.userId) this.waitingPlayer = null;
        if (this.waitingPlayer?.userId === player2.userId) this.waitingPlayer = null;

        const roomId = `room_private_${Date.now()}`;
        const newState: GameState = {
            id: roomId,
            board: Array(9).fill(null),
            isXNext: true,
            winner: null,
            isDraw: false,
            players: {
                X: player1,
                O: player2,
            },
        };

        this.games.set(roomId, newState);
        return { roomId, state: newState };
    }

    getCurrentState(roomId: string) {
        return this.games.get(roomId);
    }

    joinMatchmaking(socketId: string, userId: string, userName: string): {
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

        // 2. Check waiting player
        if (this.waitingPlayer) {
            // Prevent matching with self
            if (this.waitingPlayer.userId === userId) {
                // Update socket info if changed
                this.waitingPlayer.socketId = socketId;
                return { status: 'waiting' };
            }

            // Create Match
            const roomId = `room_${Date.now()}`;
            const newState: GameState = {
                id: roomId,
                board: Array(9).fill(null),
                isXNext: true,
                winner: null,
                isDraw: false,
                players: {
                    X: this.waitingPlayer,
                    O: { userId, userName, socketId },
                },
            };

            this.games.set(roomId, newState);
            const opponentSocketId = this.waitingPlayer.socketId;
            this.waitingPlayer = null;

            return {
                roomId,
                status: 'matched',
                role: 'O',
                state: newState,
                opponentSocketId,
                opponentRole: 'X'
            };
        } else {
            this.waitingPlayer = { userId, userName, socketId };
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

        const newBoard = [...game.board];
        newBoard[index] = playerSymbol;

        const winner = this.calculateWinner(newBoard);
        const isDraw = !winner && newBoard.every((cell) => cell !== null);

        const newState: GameState = {
            ...game,
            board: newBoard,
            isXNext: !game.isXNext,
            winner,
            isDraw,
        };

        this.games.set(roomId, newState);
        return newState;
    }

    leaveGame(userId: string) {
        if (this.waitingPlayer?.userId === userId) {
            this.waitingPlayer = null;
            return { status: 'ok' };
        }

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
            board: Array(9).fill(null),
            isXNext: true,
            winner: null,
            isDraw: false,
            players: {
                X: newX,
                O: newO,
            },
        };

        this.games.set(roomId, newState);
        return newState;
    }

    private calculateWinner(squares: (string | null)[]) {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6],
        ];
        for (const [a, b, c] of lines) {
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
                return squares[a];
            }
        }
        return null;
    }
}
