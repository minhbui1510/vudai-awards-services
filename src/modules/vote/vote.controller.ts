import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { VoteService } from './vote.service';
import {
  CreateCandidateVoteDto,
  CreatePerformanceVoteDto,
} from './dto/create-vote.dto';
import {
  CandidateResultDto,
  PerformanceResultDto,
} from './dto/vote-response.dto';

@ApiTags('Votes (Quản lý bình chọn)')
@Controller('votes')
export class VoteController {
  constructor(private readonly voteService: VoteService) {}

  // ==========================================
  // NHÓM 1: BÌNH CHỌN CHO ỨNG VIÊN (USER)
  // ==========================================

  @Post('candidate')
  @ApiOperation({
    summary: 'Bầu chọn cho Ứng viên (User)',
    description: 'Cần truyền awardId vì bầu người phải gắn với giải thưởng.',
  })
  @ApiBody({ type: CreateCandidateVoteDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bầu chọn thành công.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Quá số lượng cho phép.',
  })
  voteForCandidate(@Body() dto: CreateCandidateVoteDto) {
    return this.voteService.voteForCandidate(dto);
  }

  @Get('my-votes/candidate')
  @ApiOperation({ summary: 'Xem danh sách Ứng viên mình đã bầu' })
  @ApiQuery({ name: 'awardId', required: true, example: 1 })
  @ApiQuery({
    name: 'voterId',
    required: true,
    example: 10,
    description: 'ID người xem',
  })
  getMyCandidateVotes(
    @Query('awardId', ParseIntPipe) awardId: number,
    @Query('voterId', ParseIntPipe) voterId: number,
  ) {
    return this.voteService.getMyCandidateVotes(awardId, voterId);
  }

  @Get('results/candidate')
  @ApiOperation({ summary: 'Xem BXH Ứng viên (theo giải thưởng)' })
  @ApiQuery({ name: 'awardId', required: true, example: 1 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Danh sách kết quả',
    type: [CandidateResultDto],
  })
  getCandidateResults(@Query('awardId', ParseIntPipe) awardId: number) {
    return this.voteService.getCandidateResults(awardId);
  }

  // ==========================================
  // NHÓM 2: BÌNH CHỌN CHO TIẾT MỤC (PERFORMANCE)
  // ==========================================

  @Post('performance')
  @ApiOperation({
    summary: 'Bầu chọn cho Tiết mục',
    description: 'Không cần awardId, bầu độc lập.',
  })
  @ApiBody({ type: CreatePerformanceVoteDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bầu chọn thành công.',
  })
  voteForPerformance(@Body() dto: CreatePerformanceVoteDto) {
    return this.voteService.voteForPerformance(dto);
  }

  @Get('my-votes/performance')
  @ApiOperation({ summary: 'Xem danh sách Tiết mục mình đã bầu' })
  @ApiQuery({ name: 'voterId', required: true, example: 10 })
  getMyPerformanceVotes(@Query('voterId', ParseIntPipe) voterId: number) {
    return this.voteService.getMyPerformanceVotes(voterId);
  }

  @Get('results/performance')
  @ApiOperation({ summary: 'Xem BXH Tiết mục được yêu thích nhất' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Danh sách kết quả tiết mục',
    type: [PerformanceResultDto],
  })
  getPerformanceResults() {
    return this.voteService.getPerformanceResults();
  }
}
