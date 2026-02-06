import { ApiProperty } from '@nestjs/swagger';

export class MatchmakingDto {
    @ApiProperty({ example: 'user_123', description: 'ID của người chơi' })
    userId: string;

    @ApiProperty({ example: 'Nguyễn Văn A', description: 'Tên hiển thị của người chơi' })
    userName: string;
}

export class MoveDto {
    @ApiProperty({ example: 'room_1707145200000', description: 'ID phòng chơi' })
    roomId: string;

    @ApiProperty({ example: 'user_123', description: 'ID người thực hiện nước đi' })
    userId: string;

    @ApiProperty({ example: 4, description: 'Vị trí đánh (0-8)' })
    index: number;
}

export class ResetGameDto {
    @ApiProperty({ example: 'room_1707145200000', description: 'ID phòng chơi' })
    roomId: string;
}

export class PlayerInfoDto {
    @ApiProperty()
    userId: string;

    @ApiProperty()
    userName: string;
}

export class GameStateDto {
    @ApiProperty()
    id: string;

    @ApiProperty({ type: [String], isArray: true, example: [null, 'X', null, null, 'O', null, null, null, null] })
    board: (string | null)[];

    @ApiProperty()
    isXNext: boolean;

    @ApiProperty({ required: false, nullable: true })
    winner: string | null;

    @ApiProperty()
    isDraw: boolean;

    @ApiProperty({
        type: 'object',
        additionalProperties: false,
        properties: {
            X: { type: 'object', properties: { userId: { type: 'string' }, userName: { type: 'string' } } },
            O: { type: 'object', properties: { userId: { type: 'string' }, userName: { type: 'string' } } }
        }
    })
    players: {
        X: PlayerInfoDto;
        O: PlayerInfoDto;
    };
}
