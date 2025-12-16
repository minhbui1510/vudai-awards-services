import { Module } from '@nestjs/common';
import {TypeOrmModule} from "@nestjs/typeorm";
import {ConfigModule, ConfigService} from "@nestjs/config";

@Module({
  imports: [
    // 1. Cấu hình để đọc file .env
    ConfigModule.forRoot({
      isGlobal: true, // Để dùng được ConfigService ở khắp nơi
    }),

    // 2. Cấu hình TypeORM kết nối Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [__dirname + '/../**/*.entity{.ts,.js}'], // Tự động load các file entity
        autoLoadEntities: true,
        synchronize: true, // QUAN TRỌNG: Chỉ để true khi dev. Lên prod phải tắt đi để tránh mất dữ liệu!
      }),
    }),

    // ...Các module tính năng khác (UsersModule, AuthModule...)
  ],
  controllers: [],
  providers: [],
})
export class DatabaseModule {}
