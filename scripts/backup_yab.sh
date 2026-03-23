#!/bin/bash
# Yab Backup Script
# Backs up OpenClaw workspace + Docker images to network share
# Run with: sudo ./backup_yab.sh

set -e

# Configuration
MOUNT_POINT="/media/aplake/public"
BACKUP_DIR="$MOUNT_POINT/Yab"
TIMESTAMP=$(date +%Y-%m-%d-%H%M)
WORKSPACE_DIR="/home/aplake/.openclaw/workspace"
LOG_FILE="$WORKSPACE_DIR/memory/backup.log"

# Docker images to backup
IMAGES=(
    "opensearchproject/opensearch:2.9.0"
    "python:3.11-slim"
)

log() {
    echo "[$(date '+%Y-%m-%d %H:%M')] $1" | tee -a "$LOG_FILE"
}

# Check if mounted
if [ ! -d "$MOUNT_POINT" ]; then
    log "ERROR: Mount point $MOUNT_POINT not accessible"
    exit 1
fi

# Create backup directory
BACKUP_PATH="$BACKUP_DIR/backup_$TIMESTAMP"
mkdir -p "$BACKUP_PATH"

log "Starting backup to $BACKUP_PATH"

# 1. Backup workspace
log "Backing up workspace..."
rsync -av --exclude='.git' --exclude='node_modules' --exclude='venv' \
    "$WORKSPACE_DIR/" "$BACKUP_PATH/workspace/" 2>&1 | tee -a "$LOG_FILE"

# 2. Backup Docker images
log "Backing up Docker images..."
IMAGES_DIR="$BACKUP_PATH/docker_images"
mkdir -p "$IMAGES_DIR"

for img in "${IMAGES[@]}"; do
    SAFE_NAME=$(echo "$img" | tr ':/' '_')
    ARCHIVE_FILE="$IMAGES_DIR/${SAFE_NAME}.tar"
    
    if [ -f "$ARCHIVE_FILE" ]; then
        log "Docker image $img already exists, skipping..."
    else
        log "Saving Docker image: $img"
        docker save "$img" -o "$ARCHIVE_FILE" 2>&1 | tee -a "$LOG_FILE"
    fi
done

# 3. Create latest symlink
ln -sfn "$BACKUP_PATH" "$BACKUP_DIR/latest"

log "Backup complete: $BACKUP_PATH"
log "Latest backup symlinked to: $BACKUP_DIR/latest"

# Show disk usage
du -sh "$BACKUP_PATH"
