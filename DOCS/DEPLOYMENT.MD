# 🚀 Starting the App with Make + Docker + Traefik

This guide covers how to build and start your Docker-based application using Traefik as a reverse proxy. Environments supported: **`dev`**, **`test`**, and **`prod`**.

---

## 🛠️ Prerequisites

Before starting the app, make sure you've:

- Installed `make`, Docker, and Docker Compose.
- Defined necessary environment variables and `.env` files for each environment.
- Created the `compose.core.yml` and other relevant Docker Compose files.

---

## 🌐 Step-by-Step Startup

### 1. 🔨 Build the Traefik Proxy

```bash
make traefik-build
```

This will build the Traefik service using `compose.core.yml`.

---

### 2. 🚀 Start Traefik

```bash
make traefik-up
```

This will start the Traefik reverse proxy in detached mode (`-d`).

---

### 3. 🚀 Start the Environment

Choose the environment you want to run: `dev`, `test`, or `prod`.

> Before running the command below, make sure you've exported or defined `ENVIRONMENT`, `COMPOSE_FILE`, `SERVICE`, and `ENV_FILES` as needed.

```bash
make up
```

This command validates your `.env` files and brings up the entire Docker environment for the selected mode.

---

### 4. 📜 View Logs

```bash
make logs
```

This will show the logs for the selected service. Press `Ctrl + C` to exit the logs view.

---

### 5. 🛑 Stop Everything

When you're done, shut it all down:

```bash
make down
```

This will gracefully stop all running services.

---

## 🔄 Optional: Rebuild from Scratch

If you want to rebuild everything (including volumes):

```bash
make rebuild
```

This will:
1. Bring everything down.
2. Prune Docker volumes.
3. Rebuild all services without using the cache.
4. Start everything up again.

---

## 📜 Traefik Management Commands

| Command         | Description                           |
|-----------------|---------------------------------------|
| `make traefik-up`    | Start Traefik proxy                |
| `make traefik-down`  | Stop Traefik proxy                 |
| `make traefik-logs`  | Tail logs for the Traefik proxy   |
| `make traefik-build` | Build Traefik service             |
| `make traefik-rebuild` | Rebuild and restart Traefik    |

---

Let me know if you want this section broken into multiple files (like `docs/TRAFFIC.md`, `docs/ENVIRONMENTS.md`) or if you want a `.env.example` too!