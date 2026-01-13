#!/usr/bin/env bash
set -euo pipefail

IMAGE="jipheens/kairo_frontend:latest"

echo "Building $IMAGE ..."
docker build -t "$IMAGE" -f Dockerfile .

echo "\nLogin to Docker Hub (if needed) ..."
docker login

echo "\nPushing $IMAGE ..."
docker push "$IMAGE"

echo "\nDone."
