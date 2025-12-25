import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
// Xóa import App từ supertest/types vì Nest sử dụng kiểu mặc định
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication; // Bỏ phần <App>

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    // Ép kiểu request(app.getHttpServer()) về any hoặc đúng module của supertest
    return (request(app.getHttpServer()) as any)
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
