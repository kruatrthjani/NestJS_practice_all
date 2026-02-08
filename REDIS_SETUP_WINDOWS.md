# Redis on Windows 11 (No Docker)

You can run Redis on Windows 11 without Docker using one of these options:

## 1. Memurai (Recommended for Windows)
- Download from: https://www.memurai.com/get-memurai
- Install and run as a Windows service (free for development).

## 2. Redis Stack for Windows
- Download from: https://github.com/redis-stack/redis-stack/releases
- Extract and run `redis-stack-server.exe`.

## 3. WSL (Windows Subsystem for Linux)
- Install Ubuntu from Microsoft Store.
- Run: `sudo apt update && sudo apt install redis-server`
- Start with: `redis-server`

## 4. Cloud Redis (Optional)
- Use a free Redis cloud provider (e.g., Redis Cloud, Upstash) and update the Redis URL in `src/redis.module.ts`.

## Configuration
- The Redis connection URL is set in `src/redis.module.ts` (default: `redis://localhost:6379`).
- Change this if your Redis runs on a different host/port.

---

For more details, see the official Redis documentation: https://redis.io/docs/operate/platforms/windows/
