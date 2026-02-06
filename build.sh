#!/bin/bash

# Nhận tham số từ CI (APP_TAG và ENV_TYPE)
APP_TAG=$1
ENV_TYPE=$2
APP_NAME=$3

echo "🚀 Starting build for $APP_NAME ($ENV_TYPE) - Tag: $APP_TAG"

# Login Docker Hub
echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin

# Xác định tên Image dựa trên môi trường (nếu cần phân biệt)
# Ở đây ta giả sử dùng chung tên repository cho đơn giản, tag sẽ phân biệt
DOCKER_IMAGE="$DOCKER_USERNAME/$APP_NAME"

# Build Image
if [ "$APP_NAME" == "vudai-frontend" ]; then
    # Frontend cần biến môi trường API URL
    # Giả sử URL cố định hoặc cũng có thể truyền vào script nếu muốn linh động hơn
    API_URL="https://voting-be.annhungspa.id.vn"
    docker build --build-arg VITE_API_BASE_URL="$API_URL" -t "$DOCKER_IMAGE:$APP_TAG" .
else
    # Backend
    docker build -t "$DOCKER_IMAGE:$APP_TAG" .
fi

# Push Image
docker push "$DOCKER_IMAGE:$APP_TAG"

echo "✅ Build & Push completed for $DOCKER_IMAGE:$APP_TAG"