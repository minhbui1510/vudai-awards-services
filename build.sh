#!/bin/bash

# Docker Hub configuration
DOCKER_USERNAME="${DOCKER_USERNAME:-minhbui15}"
TAG="${1:-latest}"       # Tham số 1: Tag (mặc định latest)
ENV_TYPE="${2:-dev}"     # Tham số 2: Môi trường (dev/prod)
APP_NAME="${3:-vu-dai-backend}" # Tham số 3: Tên App (mặc định là portal cũ)

# Tên Image sẽ thay đổi theo tên App
if [ "$ENV_TYPE" == "dev" ]; then
    IMAGE_NAME="${APP_NAME}-monorepo"
else
    IMAGE_NAME="${APP_NAME}"
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}🚀 Starting Docker build and push process for Monorepo...${NC}"
echo -e "${YELLOW}Target Application: ${APP_NAME}${NC}"
echo -e "${YELLOW}Environment: ${ENV_TYPE}${NC}"
echo -e "${YELLOW}Using Tag: ${TAG}${NC}"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker and try again.${NC}"
    exit 1
fi

# ==========================================
# 1. LOGIN WITH RETRY
# ==========================================
if [ ! -z "$DOCKER_PASSWORD" ]; then
    echo -e "${YELLOW}🔐 Logging into Docker Hub...${NC}"
    n=0
    until [ "$n" -ge 5 ]
    do
        if echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin; then
            echo -e "${GREEN}✅ Docker login successful!${NC}"
            break
        fi
        n=$((n+1))
        echo -e "${RED}⚠️  Login failed (Attempt $n/5). Retrying in 5s...${NC}"
        sleep 5
    done
    if [ "$n" -ge 5 ]; then exit 1; fi
else
    echo -e "${YELLOW}⚠️  No DOCKER_PASSWORD found, assuming already logged in...${NC}"
fi

# ==========================================
# 2. BUILD IMAGE (Sử dụng --build-arg APP_NAME)
# ==========================================
# Quan trọng: Truyền APP_NAME vào Dockerfile để NestJS biết build app nào
echo -e "${YELLOW}📦 Building Docker image: ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}${NC}"

if docker build --build-arg APP_NAME="${APP_NAME}" -t "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}" .; then
    echo -e "${GREEN}✅ Docker image for ${APP_NAME} built successfully!${NC}"
else
    echo -e "${RED}❌ Docker build failed!${NC}"
    exit 1
fi

# ==========================================
# 3. PUSH IMAGE WITH RETRY
# ==========================================
echo -e "${YELLOW}📤 Pushing image to Docker Hub...${NC}"
n=0
until [ "$n" -ge 5 ]
do
    if docker push "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}"; then
        echo -e "${GREEN}✅ Image pushed successfully!${NC}"
        break
    fi
    n=$((n+1))
    echo -e "${RED}⚠️  Push failed (Attempt $n/5). Retrying in 5s...${NC}"
    sleep 5
done

# ==========================================
# 4. TAG & PUSH 'LATEST' (Nếu là bản mới nhất)
# ==========================================
if [ "$TAG" != "latest" ]; then
    echo -e "${YELLOW}🏷️  Tagging as latest...${NC}"
    docker tag "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}" "${DOCKER_USERNAME}/${IMAGE_NAME}:latest"
    docker push "${DOCKER_USERNAME}/${IMAGE_NAME}:latest"
fi

echo -e "${GREEN}🎊 All done! ${APP_NAME} image is now on Docker Hub.${NC}"
