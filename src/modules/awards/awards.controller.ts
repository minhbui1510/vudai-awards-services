import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AwardsService } from './awards.service';
import { CreateAwardDto } from './dto/create-award.dto';
import { UpdateAwardDto } from './dto/update-award.dto';
import { Award } from '../../entities/award.entity';

@ApiTags('Awards') // Gom nhóm API
@Controller('awards')
export class AwardsController {
  constructor(private readonly awardsService: AwardsService) {}

  // --- 1. CREATE ---
  @Post()
  @ApiOperation({ summary: 'Tạo giải thưởng mới' })
  @ApiBody({ type: CreateAwardDto })
  @ApiResponse({ status: 201, description: 'Tạo thành công.', type: Award })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ.' })
  create(@Body() createAwardDto: CreateAwardDto) {
    return this.awardsService.create(createAwardDto);
  }

  // --- 2. GET ALL ---
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách giải thưởng' })
  @ApiResponse({
    status: 200,
    description: 'Danh sách giải thưởng.',
    type: [Award],
  })
  findAll() {
    return this.awardsService.findAll();
  }

  // --- 3. GET ONE ---
  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết giải thưởng' })
  @ApiParam({ name: 'id', description: 'ID giải thưởng', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Tìm thấy giải thưởng.',
    type: Award,
  })
  @ApiResponse({ status: 404, description: 'Không tìm thấy giải thưởng.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.awardsService.findOne(id);
  }

  // --- 4. UPDATE ---
  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật giải thưởng' })
  @ApiParam({ name: 'id', description: 'ID giải thưởng', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Cập nhật thành công.',
    type: Award,
  })
  @ApiResponse({ status: 404, description: 'Không tìm thấy giải thưởng.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAwardDto: UpdateAwardDto,
  ) {
    return this.awardsService.update(id, updateAwardDto);
  }

  // --- 5. DELETE ---
  @Delete(':id')
  @ApiOperation({ summary: 'Xóa giải thưởng' })
  @ApiParam({ name: 'id', description: 'ID giải thưởng', example: 1 })
  @ApiResponse({ status: 200, description: 'Xóa thành công.' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy giải thưởng.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.awardsService.remove(id);
  }
}
