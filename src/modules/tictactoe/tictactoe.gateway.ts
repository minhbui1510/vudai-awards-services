import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Namespace, Socket } from 'socket.io';
import { TictactoeService } from './tictactoe.service';

@WebSocketGateway({
  cors: {
    origin: '*', // Adjust in production
  },
  namespace: 'tictactoe',
})
export class TictactoeGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Namespace;

  constructor(private readonly tictactoeService: TictactoeService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    // Optional: Handle initial connection logic if needed
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    const result = this.tictactoeService.handleDisconnect(client.id);
    if (result && result.roomId && result.state) {
      this.server.to(result.roomId).emit('gameUpdate', result.state);
    }
    this.broadcastOnlineUsers();
  }

  @SubscribeMessage('register')
  handleRegister(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; userName: string },
  ) {
    this.tictactoeService.registerPlayer(
      client.id,
      payload.userId,
      payload.userName,
    );
    this.broadcastOnlineUsers();
    return { event: 'registered', data: { status: 'ok' } };
  }

  @SubscribeMessage('joinMatchmaking')
  handleJoinMatchmaking(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; userName: string; size?: number },
  ) {
    // Ensure player is registered first or just use payload
    this.tictactoeService.registerPlayer(
      client.id,
      payload.userId,
      payload.userName,
    );
    this.broadcastOnlineUsers();

    const result = this.tictactoeService.joinMatchmaking(
      client.id,
      payload.userId,
      payload.userName,
      payload.size || 3,
    );

    if (result.status === 'matched' && result.roomId) {
      if (result.opponentSocketId) {
        const opponentSocket = this.server.sockets.get(result.opponentSocketId);
        if (!opponentSocket) {
          console.warn(
            `Matched with ghost player ${result.state?.players.X.userId === payload.userId ? result.state?.players.O.userId : result.state?.players.X.userId}. Cleaning up.`,
          );
          this.tictactoeService.cleanGhostMatch(
            result.roomId,
            result.opponentSocketId,
          );

          this.tictactoeService.joinMatchmaking(
            client.id,
            payload.userId,
            payload.userName,
            payload.size || 3,
          );

          return { event: 'matchmakingData', data: { status: 'waiting' } };
        }

        // Real match
        void client.join(result.roomId);
        void opponentSocket.join(result.roomId);
        opponentSocket.emit('matched', {
          roomId: result.roomId,
          role: result.opponentRole,
          state: result.state,
        });
      }

      client.emit('matched', {
        roomId: result.roomId,
        role: result.role,
        state: result.state,
      });
      this.server.to(result.roomId).emit('gameUpdate', result.state);
    }

    return { event: 'matchmakingData', data: result };
  }

  @SubscribeMessage('move')
  handleMove(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; userId: string; index: number },
  ) {
    try {
      const newState = this.tictactoeService.makeMove(
        payload.roomId,
        payload.userId,
        payload.index,
      );
      this.server.to(payload.roomId).emit('gameUpdate', newState);
    } catch (e) {
      const error = e as Error;
      return { event: 'error', data: { message: error.message } };
    }
  }

  @SubscribeMessage('reset')
  handleReset(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string },
  ) {
    try {
      const newState = this.tictactoeService.resetGame(payload.roomId);
      this.server.to(payload.roomId).emit('gameUpdate', newState);
    } catch (e) {
      const error = e as Error;
      return { event: 'error', data: { message: error.message } };
    }
  }

  @SubscribeMessage('leave')
  handleLeave(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string },
  ) {
    const result = this.tictactoeService.leaveGame(payload.userId);
    if (result.roomId) {
      void client.leave(result.roomId); // The leaver leaves logic
      // Broadcast update to room (so the other person sees winner='opponent_left')
      if (result.state) {
        this.server.to(result.roomId).emit('gameUpdate', result.state);
      }
    }
    return { status: 'ok' };
  }

  @SubscribeMessage('challengeRequest')
  handleChallengeRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      targetUserId: string;
      challengerName: string;
      challengerId: string;
    },
  ) {
    const targetSocketId = this.tictactoeService.getSocketIdByUserId(
      payload.targetUserId,
    );

    if (!targetSocketId) {
      return { event: 'error', data: { message: 'User not found or offline' } };
    }

    if (this.tictactoeService.isUserBusy(payload.targetUserId)) {
      return {
        event: 'challengeDeclined',
        data: { message: 'User is currently in another game' },
      };
    }

    const targetSocket = this.server.sockets.get(targetSocketId);
    if (targetSocket) {
      console.log(
        `Forwarding challenge from ${payload.challengerName} to socket ${targetSocketId}`,
      );
      targetSocket.emit('challengeReceived', {
        challengerId: payload.challengerId,
        challengerName: payload.challengerName,
      });
      return { status: 'sent' };
    } else {
      return { event: 'error', data: { message: 'User connection issue' } };
    }
  }

  @SubscribeMessage('challengeResponse')
  handleChallengeResponse(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: { challengerId: string; accepted: boolean; myId: string },
  ) {
    const challenger = this.tictactoeService.getUserInfo(payload.challengerId);
    const responder = this.tictactoeService.getUserInfo(payload.myId);

    if (!challenger) {
      return { event: 'error', data: { message: 'Challenger went offline' } };
    }
    if (!responder) {
      return { event: 'error', data: { message: 'You are offline?' } };
    }

    const challengerSocket = this.server.sockets.get(challenger.socketId);

    if (!payload.accepted) {
      if (challengerSocket) {
        challengerSocket.emit('challengeDeclined', {
          message: `${responder.userName} declined your challenge.`,
        });
      }
      return { status: 'declined' };
    }

    // Accepted -> Create Private Game
    const gameData = this.tictactoeService.createPrivateGame(
      challenger,
      responder,
    );

    // Notify both players
    if (challengerSocket) {
      void challengerSocket.join(gameData.roomId);
      challengerSocket.emit('matched', {
        roomId: gameData.roomId,
        role: 'X',
        state: gameData.state,
      });
    }
    void client.join(gameData.roomId);
    client.emit('matched', {
      roomId: gameData.roomId,
      role: 'O',
      state: gameData.state,
    });

    return { status: 'game_started', roomId: gameData.roomId };
  }

  @SubscribeMessage('getOnline')
  handleGetOnline() {
    return {
      event: 'onlineUsers',
      data: this.tictactoeService.getOnlineUsers(),
    };
  }

  private broadcastOnlineUsers() {
    this.server.emit('onlineUsers', this.tictactoeService.getOnlineUsers());
  }
}
