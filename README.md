# ⚙️ Vũ Đại Awards — Backend Service

RESTful API & WebSocket backend for the [Vũ Đại Awards](https://gitlab.com/vu-dai1/vu-dai-awards) platform. Built with **NestJS 11**, **TypeORM**, **PostgreSQL**, and **Socket.IO**.

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 🔐 **Auth** | JWT + Passport authentication with bcrypt password hashing |
| 🗳️ **Voting** | Award nomination and vote management |
| 🏆 **Awards** | Award category CRUD operations |
| 📊 **Dashboard** | Aggregated statistics and analytics |
| 💰 **Payment** | Payment tracking and management |
| 📈 **Performance** | Team KPI and performance scoring |
| 🔮 **Horoscope** | Vietnamese astrology (Tử Vi) API |
| 🎮 **Battle Arena** | Real-time multiplayer game logic |
| ♟️ **Tic-Tac-Toe** | WebSocket-based multiplayer game |
| 🤖 **Telegram Bot** | Telegram notifications via Telegraf |
| 👥 **Users** | User profile management |

---

## 🛠️ Tech Stack

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-0.3-FE0803?logo=typeorm&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)

- **Framework**: NestJS 11 (Express adapter)
- **Language**: TypeScript 5
- **Database**: PostgreSQL + TypeORM
- **Auth**: Passport.js + JWT + bcrypt
- **Real-time**: Socket.IO (WebSocket gateway)
- **Validation**: class-validator + class-transformer
- **API Docs**: Swagger (@nestjs/swagger)
- **Bot**: Telegraf (Telegram Bot API)
- **Scheduler**: @nestjs/schedule (cron jobs)
- **Testing**: Jest + Supertest
- **Deployment**: Docker + Docker Compose

---

## 📁 Project Structure

```
vudai-awards-services/
├── src/
│   ├── common/
│   │   ├── decorators/         # Custom decorators
│   │   └── guards/             # Auth guards (JWT)
│   ├── database/
│   │   └── database.module.ts  # TypeORM database config
│   ├── entities/               # TypeORM entities
│   │   ├── award.entity.ts
│   │   ├── payment.entity.ts
│   │   ├── performance.entity.ts
│   │   ├── user.entity.ts
│   │   ├── user-performance.entity.ts
│   │   └── vote.entity.ts
│   ├── modules/                # Feature modules
│   │   ├── auth/               # Authentication (JWT + Passport)
│   │   ├── awards/             # Award management
│   │   ├── battle-arena/       # Multiplayer arena
│   │   ├── dashboard/          # Analytics dashboard
│   │   ├── payment/            # Payment tracking
│   │   ├── performance/        # KPI management
│   │   ├── telegram/           # Telegram bot integration
│   │   ├── tictactoe/          # TicTacToe WebSocket game
│   │   ├── user/               # User management
│   │   └── vote/               # Voting system
│   ├── utils/                  # Helper utilities
│   ├── app.module.ts           # Root module
│   └── main.ts                 # Application entry point
├── test/                       # E2E tests
├── Dockerfile                  # Production Docker image
├── docker-compose.yml          # Docker orchestration
└── .gitlab-ci.yml              # GitLab CI/CD pipeline
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Yarn or npm

### Installation

```bash
# Clone the repository
git clone https://gitlab.com/vu-dai1/vudai-awards-services.git
cd vudai-awards-services

# Install dependencies
yarn install

# Create environment file
cp .env.example .env
# Edit .env with your database credentials

# Start development server
yarn start:dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password
DB_DATABASE=vu-dai-database
PORT=3002
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

---

## 🐳 Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d --build
```

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `yarn start:dev` | Start in watch mode |
| `yarn start:prod` | Start production server |
| `yarn build` | Build for production |
| `yarn lint` | Run ESLint with auto-fix |
| `yarn test` | Run unit tests |
| `yarn test:e2e` | Run E2E tests |
| `yarn test:cov` | Generate test coverage |

---

## 📡 API Documentation

Swagger documentation is available at `/api` when the server is running:

```
http://localhost:3002/api
```

---

## 🔗 Related

- **Frontend App**: [vu-dai-awards](https://gitlab.com/vu-dai1/vu-dai-awards)

---

## 📄 License

Private project. All rights reserved.
