
import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Inject, forwardRef } from '@nestjs/common';
import { TaiXiuService } from './tai-xiu.service';

@WebSocketGateway({
    namespace: 'tai-xiu',
    cors: {
        origin: '*',
    },
})
export class TaiXiuGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(TaiXiuGateway.name);

    constructor(
        @Inject(forwardRef(() => TaiXiuService))
        private readonly taiXiuService: TaiXiuService
    ) { }

    afterInit(server: Server) {
        this.logger.log('Tai Xiu Gateway Initialized');
    }

    async handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
        const status = await this.taiXiuService.getGameStatus();
        client.emit('game_status', status);
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }

    // Helper to broadcast to all clients
    broadcast(event: string, data: any) {
        this.server.emit(event, data);
    }
}
