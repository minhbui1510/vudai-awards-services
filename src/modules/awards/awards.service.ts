import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAwardDto } from './dto/create-award.dto';
import { UpdateAwardDto } from './dto/update-award.dto';
import { Award } from '../../entities/award.entity';

@Injectable()
export class AwardsService {
  constructor(
    @InjectRepository(Award)
    private readonly awardRepository: Repository<Award>,
  ) {}

  // 1. CREATE: Tạo giải thưởng mới
  async create(createAwardDto: CreateAwardDto): Promise<Award> {
    const newAward = this.awardRepository.create(createAwardDto);
    return await this.awardRepository.save(newAward);
  }

  // 2. READ ALL: Lấy danh sách tất cả giải thưởng
  async findAll(): Promise<Award[]> {
    return await this.awardRepository.find({
      order: { createdAt: 'DESC' }, // Sắp xếp cái mới tạo lên đầu
    });
  }

  // 3. READ ONE: Lấy chi tiết giải thưởng
  async findOne(id: number): Promise<Award> {
    const award = await this.awardRepository.findOne({
      where: { id },
      // relations: ['votes'], // Bật dòng này nếu muốn lấy kèm danh sách phiếu bầu
    });

    if (!award) {
      throw new NotFoundException(`Award with ID ${id} not found`);
    }
    return award;
  }

  // 4. UPDATE: Cập nhật giải thưởng
  async update(id: number, updateAwardDto: UpdateAwardDto): Promise<Award> {
    const award = await this.findOne(id); // Kiểm tra tồn tại trước

    // Merge dữ liệu mới vào entity cũ
    this.awardRepository.merge(award, updateAwardDto);

    return await this.awardRepository.save(award);
  }

  // 5. DELETE: Xóa giải thưởng
  async remove(id: number): Promise<void> {
    const result = await this.awardRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Award with ID ${id} not found`);
    }
  }
}
