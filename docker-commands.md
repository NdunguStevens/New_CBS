# Docker Commands for Kairo Application

## Development Environment

### Build and run development container
```bash
docker-compose -f docker-compose.dev.yml up --build
```

### Run in detached mode
```bash
docker-compose -f docker-compose.dev.yml up -d
```

### Stop development container
```bash
docker-compose -f docker-compose.dev.yml down
```

## Production Environment

### Build and run production container (port 8080)
```bash
docker-compose up --build
```

### Build and run production container (port 80)
```bash
docker-compose -f docker-compose.prod.yml up --build
```

### Run in detached mode
```bash
docker-compose up -d
```

### Stop production container
```bash
docker-compose down
```

## Useful Commands

### View logs
```bash
# All logs
docker-compose logs -f

# Specific service
docker-compose logs -f frontend
```

### Execute commands inside container
```bash
docker exec -it kairo-frontend sh
```

### Rebuild without cache
```bash
docker-compose build --no-cache
```

### Remove all containers, networks, volumes
```bash
docker-compose down -v
```

### Check container status
```bash
docker ps
```

### View container resource usage
```bash
docker stats
```

## Linux Deployment

### On your Linux machine:

1. **Clone repository**
   ```bash
   git clone <your-repo-url>
   cd kairo
   ```

2. **Build and run**
   ```bash
   # For development (port 8080)
   docker-compose -f docker-compose.dev.yml up -d

   # For production (port 80)
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Access the application**
   - Development: http://your-server-ip:8080
   - Production: http://your-server-ip

4. **Monitor logs**
   ```bash
   docker-compose logs -f
   ```

## Docker Hub Deployment (Optional)

### Build and push to Docker Hub
```bash
# Login to Docker Hub
docker login

# Tag image
docker tag kairo-frontend:latest yourusername/kairo-frontend:latest

# Push to Docker Hub
docker push yourusername/kairo-frontend:latest
```

### Pull and run from Docker Hub on Linux
```bash
docker pull yourusername/kairo-frontend:latest
docker run -d -p 80:80 --name kairo-frontend yourusername/kairo-frontend:latest
```
