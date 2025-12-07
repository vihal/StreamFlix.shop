# Docker Deployment Guide

## Quick Start

### Build and Run with Docker
```bash
# Build the Docker image
sudo docker build -t netflix-app .

# Run the container
sudo docker run -d \
  -p 3000:3000 \
  -v $(pwd)/uploads:/app/uploads \
  --name netflix-streaming \
  netflix-app

# View logs
sudo docker logs -f netflix-streaming

# Stop container
sudo docker stop netflix-streaming
sudo docker rm netflix-streaming
```

### Run with Docker Compose (Recommended)
```bash
# Start all services (App + Prometheus + Grafana)
sudo docker compose up -d

# View logs
sudo docker compose logs -f

# Stop all services
sudo docker compose down
```

## Access Points

- **Netflix App**: http://localhost:3000
- **Grafana Dashboard**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090

## Troubleshooting

### Permission Issues
After Docker installation, you need to log out and log back in for group changes to take effect, OR run:
```bash
newgrp docker
```

### Rebuild After Code Changes
```bash
sudo docker compose down
sudo docker compose build --no-cache
sudo docker compose up -d
```

### View Container Status
```bash
sudo docker compose ps
sudo docker stats
```
