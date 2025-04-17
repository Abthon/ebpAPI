
# Ubuntu Server Setup Guide: Install `make`, Docker, and Docker Compose

This guide walks you through installing GNU Make and Docker on a fresh Ubuntu server.


## Step 1: Update the System

```bash
sudo apt-get update
sudo apt-get upgrade -y
```

## Step 2: Install `make`

```bash
sudo apt-get install make
```

This will install `make` along with other development tools like `gcc`.

## Step 3: Install Docker

Follow the official Docker installation steps for Ubuntu.

### 1. Install dependencies and Docker's official GPG key

```bash
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

### 2. Set up the Docker repository

```bash
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
```

### 3. Install Docker Engine, CLI, containerd, Buildx, and Compose plugin

```bash
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

## Step 4: Verify Installation

### Check Docker version

```bash
docker --version
```

### Check Docker Compose version

```bash
docker compose version
```

### Optional: Add your user to the `docker` group to run without `sudo`

```bash
sudo usermod -aG docker $USER
newgrp docker
```

---

## Resources

- Official Docker Ubuntu Installation Guide: https://docs.docker.com/engine/install/ubuntu/

---

Let me know if you want this customized for a specific project or converted into a script!