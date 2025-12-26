import { ApiProperty } from '@nestjs/swagger';
import { PerformanceEntity } from '../../../entities/performance.entity';

// 1. DTO con: Chỉ lấy thông tin an toàn của User (Người biểu diễn)
export class PerformerDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  name: string;

  @ApiProperty({ example: 'https://example.com/avatar.jpg', nullable: true })
  avatarUrl: string;

  // KHÔNG bao gồm secret_number tại đây
}

// 2. DTO chính: Phản hồi thông tin tiết mục
export class PerformanceResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Hát đơn ca - Mùa xuân đầu tiên' })
  name: string;

  @ApiProperty({ example: 'Tiết mục mở màn', nullable: true })
  description: string;

  @ApiProperty({ example: '2023-12-25T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({
    type: [PerformerDto],
    description: 'Danh sách người biểu diễn',
  })
  performers: PerformerDto[];

  // Constructor này giúp chuyển đổi từ Entity sang DTO dễ dàng
  constructor(entity: PerformanceEntity) {
    this.id = entity.id;
    this.name = entity.name;
    this.description = entity.description;
    this.createdAt = entity.createdAt;

    // Logic làm phẳng (Flatten):
    // Từ [UserPerformance] -> map lấy ra [User] -> map sang [PerformerDto]
    if (entity.userPerformances) {
      this.performers = entity.userPerformances.map((up) => {
        return {
          id: up.user.id,
          name: up.user.name,
          avatarUrl: up.user.avatarUrl,
        };
      });
    } else {
      this.performers = [];
    }
  }
}
