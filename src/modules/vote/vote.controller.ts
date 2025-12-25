import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Query, // <-- Đảm bảo đã có cái này
} from '@nestjs/common';
// 👇 Thêm ApiQuery vào dòng này
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { VoteService } from './vote.service';
import { CreateVoteDto } from './dto/create-vote.dto';
import { Vote } from '../../entities/vote.entity';
import { AwardResultDto } from './dto/vote-response.dto';

@ApiTags('Votes')
@Controller('votes')
export class VoteController {
  constructor(private readonly voteService: VoteService) {}

  // --- 1. VOTE ---
  @Post()
  @ApiOperation({ summary: 'Thực hiện bầu chọn' })
  @ApiResponse({ status: 201, description: 'Bầu chọn thành công.', type: Vote })
  @ApiResponse({ status: 400, description: 'Lỗi: Tự bầu, hết lượt bầu.' })
  @ApiResponse({ status: 409, description: 'Lỗi: Đã bầu cho người này rồi.' })
  create(@Body() createVoteDto: CreateVoteDto) {
    return this.voteService.vote(createVoteDto);
  }

  // --- 2. GET MY VOTES (Đoạn thiếu đây) ---
  @Get('my-votes')
  @ApiOperation({ summary: 'Xem danh sách mình đã bầu trong giải này' })
  @ApiQuery({
    name: 'awardId',
    required: true,
    example: 1,
    description: 'ID giải thưởng',
  })
  @ApiQuery({
    name: 'voterId',
    required: true,
    example: 10,
    description: 'ID người bầu (User đang login)',
  })
  getMyVotes(
    @Query('awardId', ParseIntPipe) awardId: number,
    @Query('voterId', ParseIntPipe) voterId: number,
  ) {
    return this.voteService.findMyVotes(awardId, voterId);
  }

  // --- 3. GET RESULTS (BXH) ---
  @Get('results/:awardId')
  @ApiOperation({ summary: 'Xem bảng xếp hạng kết quả của giải thưởng' })
  @ApiResponse({
    status: 200,
    description: 'Danh sách kết quả bầu chọn',
    type: [AwardResultDto], // Khai báo kiểu mảng trong Swagger
  })
  getResults(@Param('awardId', ParseIntPipe) awardId: number) {
    return this.voteService.getAwardResults(awardId);
  }
}
