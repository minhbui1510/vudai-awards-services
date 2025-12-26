// src/modules/performance/performance.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'; // Bỏ 'In' nếu không dùng
import { PerformanceEntity } from '../../entities/performance.entity';
import { UserPerformance } from '../../entities/user-performance.entity';
import {
  CreatePerformanceDto,
  UpdatePerformanceDto,
} from './dto/cu-performance.dto';
import { PerformanceResponseDto } from './dto/performance-response.dto';

@Injectable()
export class PerformanceService {
  constructor(
    @InjectRepository(PerformanceEntity)
    private performanceRepo: Repository<PerformanceEntity>,

    @InjectRepository(UserPerformance)
    private userPerformanceRepo: Repository<UserPerformance>,
  ) {}

  // --- HELPER: Hàm nội bộ để lấy Entity (Dùng cho Update/Delete) ---
  private async getEntity(id: number): Promise<PerformanceEntity> {
    const performance = await this.performanceRepo.findOne({
      where: { id },
      relations: ['userPerformances', 'userPerformances.user'],
    });

    if (!performance)
      throw new NotFoundException(`Performance with ID ${id} not found`);
    return performance;
  }

  // 1. Tạo tiết mục mới
  async create(
    createDto: CreatePerformanceDto,
  ): Promise<PerformanceResponseDto> {
    const performance = this.performanceRepo.create({
      name: createDto.name,
      description: createDto.description,
    });
    const savedPerformance = await this.performanceRepo.save(performance);

    if (createDto.userIds && createDto.userIds.length > 0) {
      const userPerformances = createDto.userIds.map((userId) => ({
        userId: userId,
        performanceId: savedPerformance.id,
      }));
      await this.userPerformanceRepo.save(userPerformances);
    }

    // Gọi lại findOne để trả về DTO chuẩn
    return this.findOne(savedPerformance.id);
  }

  // 2. Lấy danh sách (Trả về mảng DTO)
  async findAll(): Promise<PerformanceResponseDto[]> {
    const entities = await this.performanceRepo.find({
      relations: ['userPerformances', 'userPerformances.user'],
      order: { createdAt: 'DESC' },
    });

    // Map từng Entity sang DTO
    return entities.map((entity) => new PerformanceResponseDto(entity));
  }

  // 3. Lấy chi tiết (Trả về 1 DTO)
  async findOne(id: number): Promise<PerformanceResponseDto> {
    const entity = await this.getEntity(id); // Dùng helper để lấy data
    return new PerformanceResponseDto(entity); // Convert sang DTO
  }

  // 4. Cập nhật
  async update(
    id: number,
    updateDto: UpdatePerformanceDto,
  ): Promise<PerformanceResponseDto> {
    // Phải lấy Entity thô để merge, không dùng this.findOne(id) được nữa
    const performance = await this.getEntity(id);

    this.performanceRepo.merge(performance, {
      name: updateDto.name,
      description: updateDto.description,
    });
    await this.performanceRepo.save(performance);

    if (updateDto.userIds) {
      await this.userPerformanceRepo.delete({ performanceId: id });
      if (updateDto.userIds.length > 0) {
        const newUserPerformances = updateDto.userIds.map((userId) => ({
          userId: userId,
          performanceId: id,
        }));
        await this.userPerformanceRepo.save(newUserPerformances);
      }
    }

    return this.findOne(id); // Trả về kết quả mới nhất dạng DTO
  }

  // 5. Xóa
  async remove(id: number): Promise<void> {
    // Lấy entity để xóa (đảm bảo tồn tại trước khi xóa)
    const performance = await this.getEntity(id);
    await this.performanceRepo.remove(performance);
  }
}
