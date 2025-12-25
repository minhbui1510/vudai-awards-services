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
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from '../../entities/user.entity';

@ApiTags('Users') // Gom nhóm API trong giao diện Swagger
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // --- 1. CREATE ---
  @Post()
  @ApiOperation({ summary: 'Tạo người dùng mới' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: 'Tạo thành công.', type: User })
  @ApiResponse({ status: 400, description: 'Dữ liệu đầu vào không hợp lệ.' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  // --- 2. GET ALL ---
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả người dùng' })
  @ApiResponse({
    status: 200,
    description: 'Danh sách người dùng.',
    type: [User],
  })
  findAll() {
    return this.userService.findAll();
  }

  // --- 3. GET ONE ---
  @Get(':id')
  @ApiOperation({ summary: 'Lấy thông tin chi tiết 1 người dùng' })
  @ApiParam({ name: 'id', description: 'ID của người dùng', example: 1 })
  @ApiResponse({ status: 200, description: 'Tìm thấy người dùng.', type: User })
  @ApiResponse({ status: 404, description: 'Không tìm thấy người dùng.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  // --- 4. UPDATE ---
  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin người dùng' })
  @ApiParam({ name: 'id', description: 'ID người dùng cần sửa', example: 1 })
  @ApiResponse({ status: 200, description: 'Cập nhật thành công.', type: User })
  @ApiResponse({ status: 404, description: 'Không tìm thấy người dùng.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(id, updateUserDto);
  }

  // --- 5. DELETE ---
  @Delete(':id')
  @ApiOperation({ summary: 'Xóa người dùng' })
  @ApiParam({ name: 'id', description: 'ID người dùng cần xóa', example: 1 })
  @ApiResponse({ status: 200, description: 'Xóa thành công.' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy người dùng.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }
}
