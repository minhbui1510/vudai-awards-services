#!/bin/bash

# Docker Hub configuration - use environment variables from GitLab CI or fallback to defaults
DOCKER_USERNAME="${DOCKER_USERNAME:-minhbui15}"
IMAGE_NAME="${IMAGE_NAME:-vu-dai-backend}"
TAG="${1:-latest}"  # Use first argument as tag, default to 'latest'

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}🚀 Starting Docker build and push process...${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}📋 Configuration:${NC}"
echo -e "   Docker Username: ${GREEN}${DOCKER_USERNAME}${NC}"
echo -e "   Image Name: ${GREEN}${IMAGE_NAME}${NC}"
echo -e "   Tag: ${GREEN}${TAG}${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"

# Check if Docker is running
echo -e "${YELLOW}🔍 Checking Docker status...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker and try again.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker is running!${NC}"

# Login to Docker Hub if DOCKER_PASSWORD is available (GitLab CI)
if [ ! -z "$DOCKER_PASSWORD" ]; then
    echo -e "${YELLOW}🔐 Logging into Docker Hub...${NC}"
    if echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin; then
        echo -e "${GREEN}✅ Docker login successful!${NC}"
    else
        echo -e "${RED}❌ Docker login failed!${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  No DOCKER_PASSWORD found, assuming already logged in...${NC}"
    echo -e "${YELLOW}💡 If not logged in, run: docker login${NC}"
fi

# Check if Dockerfile exists
if [ ! -f "Dockerfile" ]; then
    echo -e "${RED}❌ Dockerfile not found in current directory!${NC}"
    exit 1
fi

# Build the Docker image
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}📦 Building Docker image: ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
if docker build -t "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}" .; then
    echo -e "${GREEN}✅ Docker image built successfully!${NC}"
else
    echo -e "${RED}❌ Docker build failed!${NC}"
    exit 1
fi

# Show image size
IMAGE_SIZE=$(docker images "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}" --format "{{.Size}}")
echo -e "${BLUE}📊 Image size: ${GREEN}${IMAGE_SIZE}${NC}"

# Push the image to Docker Hub
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}📤 Pushing image to Docker Hub...${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
if docker push "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}"; then
    echo -e "${GREEN}✅ Image pushed successfully!${NC}"
    echo -e "${GREEN}🎉 Your image is now available at: docker.io/${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}${NC}"
else
    echo -e "${RED}❌ Failed to push image to Docker Hub!${NC}"
    exit 1
fi

# Optional: Tag as latest if a specific tag was provided
if [ "$TAG" != "latest" ]; then
    echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
    echo -e "${YELLOW}🏷️  Tagging as latest...${NC}"
    echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
    if docker tag "${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}" "${DOCKER_USERNAME}/${IMAGE_NAME}:latest"; then
        if docker push "${DOCKER_USERNAME}/${IMAGE_NAME}:latest"; then
            echo -e "${GREEN}✅ Also tagged and pushed as latest!${NC}"
        else
            echo -e "${RED}❌ Failed to push latest tag!${NC}"
            exit 1
        fi
    else
        echo -e "${RED}❌ Failed to tag as latest!${NC}"
        exit 1
    fi
fi

# Summary
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}🎊 All done! Your Docker image is now on Docker Hub.${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}📝 Quick Reference:${NC}"
echo -e ""
echo -e "${YELLOW}Pull the image:${NC}"
echo -e "   ${GREEN}docker pull ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}${NC}"
echo -e ""
echo -e "${YELLOW}Run the container:${NC}"
echo -e "   ${GREEN}docker run -d -p 3002:3002 --name vu-dai-backend \${DOCKER_USERNAME}/\${IMAGE_NAME}:\${TAG}\${NC}"
echo -e ""
echo -e "${YELLOW}Run with docker-compose:${NC}"
echo -e "   ${GREEN}docker-compose up -d${NC}"
echo -e ""
echo -e "${YELLOW}View logs:${NC}"
echo -e "   ${GREEN}docker logs -f vu-dai-backend${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════${NC}"