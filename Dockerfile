# 1. Base image
FROM node:22-alpine AS base

# 2. Stage cài đặt dependencies (Deps)
FROM base AS deps
# Cài đặt build tools cho các node-gym native modules (như bcrypt)
RUN apk add --no-cache python3 make g++ gcc build-base
WORKDIR /app
# Copy package.json và yarn.lock trước
COPY package.json yarn.lock ./
# Cài đặt dependencies (dùng frozen-lockfile để đảm bảo version giống hệt máy dev)
RUN yarn install --frozen-lockfile

# 3. Stage Build ứng dụng (Build)
FROM base AS build
WORKDIR /app
COPY package.json yarn.lock ./
# Copy node_modules từ bước trên sang để đỡ phải cài lại
COPY --from=deps /app/node_modules ./node_modules
# Copy toàn bộ source code
COPY . .
# Chạy lệnh build của NestJS (tạo ra thư mục dist)
RUN yarn build

# 4. Stage chạy ứng dụng (Production)
FROM base AS production
WORKDIR /app
ENV NODE_ENV=production

COPY package.json yarn.lock ./

# Chỉ cài production dependencies (bỏ qua devDependencies cho nhẹ image)
RUN yarn install --production --frozen-lockfile && yarn cache clean

# Copy folder dist đã build từ stage 'build' sang (QUAN TRỌNG: NestJS build ra dist, không phải main)
COPY --from=build /app/dist ./dist

# Dùng user node
USER node

# Mở port 3002
EXPOSE 3002

# Chạy lệnh start:prod (đã định nghĩa trong package.json)
CMD ["yarn", "start:prod"]
