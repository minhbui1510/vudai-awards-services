import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { PerformanceService } from './performance.service';
import {
  CreatePerformanceDto,
  UpdatePerformanceDto,
} from './dto/cu-performance.dto';

@ApiTags('Performances (Quản lý tiết mục)') // Gom nhóm API trong Swagger
@Controller('performances') // Nên dùng số nhiều cho RESTful API
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  // --- TẠO MỚI ---
  @Post()
  @ApiOperation({ summary: 'Tạo tiết mục mới và gán người tham gia' })
  @ApiBody({ type: CreatePerformanceDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tạo tiết mục thành công.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu gửi lên không hợp lệ.',
  })
  create(@Body() createDto: CreatePerformanceDto) {
    return this.performanceService.create(createDto);
  }

  // --- LẤY DANH SÁCH ---
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả tiết mục' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Trả về danh sách tiết mục kèm thông tin người diễn.',
  })
  findAll() {
    return this.performanceService.findAll();
  }

  // --- LẤY CHI TIẾT ---
  @Get(':id')
  @ApiOperation({ summary: 'Lấy thông tin chi tiết một tiết mục' })
  @ApiParam({ name: 'id', description: 'ID của tiết mục', example: 1 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tìm thấy tiết mục.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy tiết mục với ID này.',
  })
  findOne(@Param('id') id: string) {
    return this.performanceService.findOne(+id);
  }

  // --- CẬP NHẬT ---
  @Patch(':id')
  @ApiOperation({
    summary: 'Cập nhật tiết mục (Tên, mô tả, danh sách người diễn)',
  })
  @ApiParam({ name: 'id', description: 'ID của tiết mục cần sửa' })
  @ApiBody({ type: UpdatePerformanceDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cập nhật thành công.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy tiết mục.',
  })
  update(@Param('id') id: string, @Body() updateDto: UpdatePerformanceDto) {
    return this.performanceService.update(+id, updateDto);
  }

  // --- XÓA ---
  @Delete(':id')
  @ApiOperation({ summary: 'Xóa tiết mục' })
  @ApiParam({ name: 'id', description: 'ID của tiết mục cần xóa' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Xóa thành công.',
  })
  remove(@Param('id') id: string) {
    return this.performanceService.remove(+id);
  }
}
