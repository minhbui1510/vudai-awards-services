import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from '../../entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // 1. CREATE: Tạo người dùng mới
  async create(createUserDto: CreateUserDto): Promise<User> {
    const newUser = this.userRepository.create(createUserDto);
    return await this.userRepository.save(newUser);
  }

  // 2. READ: Lấy danh sách tất cả người dùng
  async findAll(): Promise<User[]> {
    return await this.userRepository.find();
  }

  // 3. READ: Lấy chi tiết 1 người dùng theo ID
  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findWithPassword(id: number): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :id', { id })
      .getOne();

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  // 4. UPDATE: Cập nhật thông tin
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    // Kiểm tra user có tồn tại không trước khi update
    const user = await this.findOne(id);

    // Gộp dữ liệu cũ và mới
    this.userRepository.merge(user, updateUserDto);

    return await this.userRepository.save(user);
  }

  // 5. DELETE: Xóa người dùng
  async remove(id: number): Promise<void> {
    const result = await this.userRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }
}
