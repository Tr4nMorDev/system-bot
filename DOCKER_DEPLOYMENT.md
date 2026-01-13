# Docker Deployment Guide

## 🐳 Build & Run with Docker

### Build Docker Image
```bash
docker build -t auto-poster-bot:latest .
```

### Run Container
```bash
docker run -d \
  --name auto-poster-bot \
  --restart unless-stopped \
  --env-file .env \
  auto-poster-bot:latest
```

### View Logs
```bash
docker logs -f auto-poster-bot
```

### Stop Container
```bash
docker stop auto-poster-bot
docker rm auto-poster-bot
```

---

## 🐳 Using Docker Compose (Recommended)

### Setup & Run
```bash
# Make sure .env file is configured
docker-compose up -d
```

### View Logs
```bash
docker-compose logs -f auto-poster
```

### Stop & Remove
```bash
docker-compose down
```

### Rebuild Image
```bash
docker-compose up -d --build
```

---

## 📝 Production Configuration

### Environment Variables in .env
```
DISCORD_TOKEN=your_token
DISCORD_CHANNEL_ID=your_channel_id
REDDIT_CLIENT_ID=your_id
REDDIT_CLIENT_SECRET=your_secret
REDDIT_USER_AGENT=MyBot/1.0 by YourUsername
REDDIT_REFRESH_TOKEN=your_refresh_token
CRON_SCHEDULE=0 9 * * *
```

### Docker Registry Push (Optional)
```bash
# Tag image for registry
docker tag auto-poster-bot:latest myregistry/auto-poster-bot:latest

# Push to Docker Hub or other registry
docker push myregistry/auto-poster-bot:latest
```

---

## 🔍 Troubleshooting

### Container won't start
```bash
docker logs auto-poster-bot
```

### Permission denied errors
```bash
# Check file permissions
docker exec auto-poster-bot ls -la /app
```

### Token/Env not loading
```bash
# Verify env file is being read
docker exec auto-poster-bot env | grep DISCORD
```

### Container exits immediately
```bash
# Run without detach to see output
docker run --rm --env-file .env auto-poster-bot:latest
```

---

## 📊 Docker Image Details

- **Base Image**: Node.js 20 Alpine (lightweight, ~150MB)
- **Multi-stage Build**: Optimized for production (smaller final image)
- **Non-root User**: Security best practice
- **Health Check**: Monitors container health
- **Signal Handling**: Uses dumb-init for proper process management
- **Restart Policy**: Automatically restarts on failure

---

## 🚀 Deployment Platforms

### AWS ECS
```bash
docker tag auto-poster-bot:latest [AWS_ACCOUNT].dkr.ecr.[REGION].amazonaws.com/auto-poster-bot
aws ecr create-repository --repository-name auto-poster-bot
docker push [AWS_ACCOUNT].dkr.ecr.[REGION].amazonaws.com/auto-poster-bot
```

### Docker Hub
```bash
docker tag auto-poster-bot:latest username/auto-poster-bot
docker push username/auto-poster-bot
```

### Self-hosted Server
```bash
# Copy to server
scp -r /home/mortal/system-bot user@server:/path/to/bot

# On server
cd /path/to/bot
docker-compose up -d
```

---

## 💡 Tips

- Always use `.env` file for sensitive data (never hardcode secrets)
- Test locally before deploying: `docker-compose up`
- Monitor logs regularly: `docker-compose logs -f`
- Use health checks to ensure bot is running
- Set up log rotation to prevent disk space issues
