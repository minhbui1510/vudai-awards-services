import { Controller, Get, Post, Body, Sse, MessageEvent, Query } from '@nestjs/common';
import { TictactoeService, GameState } from './tictactoe.service';
import { Observable, map, concat, of } from 'rxjs';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';
import { MatchmakingDto, MoveDto, ResetGameDto, GameStateDto } from './dto/tictactoe.dto';

@ApiTags('Tic-Tac-Toe (SSE)')
@Controller('tictactoe')
export class TictactoeController {
    constructor(private readonly tictactoeService: TictactoeService) { }

    // Matchmaking is now handled via WebSocket gateway
    /*
    @Post('matchmaking')
    @ApiOperation({ summary: 'Tìm kiếm đối thủ hoặc tạo phòng mới' })
    @ApiResponse({ status: 201, description: 'Đã tìm thấy trận hoặc đang chờ.' })
    joinMatchmaking(@Body() body: MatchmakingDto) {
        // Requires socketId now
         return this.tictactoeService.joinMatchmaking(body.userId, body.userName);
    }
    */

    // Heartbeat is not needed for WebSockets
    /*
    @Post('heartbeat')
    @ApiOperation({ summary: 'Gửi tín hiệu giữ kết nối' })
    heartbeat(@Body() body: { userId: string; userName: string }) {
        return this.tictactoeService.keepAlive(body.userId, body.userName);
    }
    */

    @Get('online')
    @ApiOperation({ summary: 'Lấy danh sách người dùng đang online' })
    getOnline() {
        return this.tictactoeService.getOnlineUsers();
    }

    // SSE events are replaced by WebSocket events
    /*
    @Sse('events')
    @ApiOperation({ summary: 'Đăng ký nhận sự kiện real-time qua SSE' })
    @ApiQuery({ name: 'roomId', description: 'ID phòng cần theo dõi' })
    sendEvents(@Query('roomId') roomId: string): Observable<MessageEvent> {
        const initialState = this.tictactoeService.getCurrentState(roomId);
        const updates$ = this.tictactoeService.getUpdates(roomId).pipe(
            map((state: GameState) => ({ data: state } as MessageEvent)),
        );

        if (initialState) {
            return concat(of({ data: initialState } as MessageEvent), updates$);
        }
        return updates$;
    }
    */

    @Post('move')
    @ApiOperation({ summary: 'Thực hiện một nước đi' })
    @ApiResponse({ status: 201, type: GameStateDto })
    makeMove(@Body() body: MoveDto) {
        return this.tictactoeService.makeMove(body.roomId, body.userId, body.index);
    }

    @Post('reset')
    @ApiOperation({ summary: 'Khởi động lại ván đấu' })
    @ApiResponse({ status: 201, type: GameStateDto })
    resetGame(@Body() body: ResetGameDto) {
        return this.tictactoeService.resetGame(body.roomId);
    }

    @Post('leave')
    @ApiOperation({ summary: 'Thoát khỏi phòng hoặc hủy tìm trận' })
    leaveGame(@Body() body: { userId: string }) {
        return this.tictactoeService.leaveGame(body.userId);
    }
}
