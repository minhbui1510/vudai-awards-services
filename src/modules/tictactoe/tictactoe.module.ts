import { Module } from '@nestjs/common';
import { TictactoeService } from './tictactoe.service';
import { TictactoeGateway } from './tictactoe.gateway';

@Module({
    providers: [TictactoeService, TictactoeGateway],
})
export class TictactoeModule { }
