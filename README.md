# Yab-Parts: OpenClaw System Components

This repository contains the core components and scripts needed to restore and recreate the OpenClaw system environment built by Yab.

## What's Included

- **Components/** - Pre-built applications and dashboards
- **Scripts/** - Setup and maintenance scripts
- **Docs/** - Documentation and architecture details
- **Prompts/** - AI prompts for recreating configurations

## System Overview

This system includes:
- Agent Dashboard (monitoring active agents)
- Global Dashboard (centralized command center)
- Various utility scripts for system management
- Configuration files for all integrated services

## Quick Start

### Prerequisites

- Node.js (v16+)
- npm or yarn
- Git
- Basic Linux/Unix command line knowledge
- Access to required services (memU, MuninnDB, etc.)

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/aplake-lsc/yab-parts.git
   cd yab-parts
   ```

2. Run the setup script:
   ```bash
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

3. Follow the on-screen instructions to configure your environment.

## Components

### Agent Dashboard
Located in `components/agent-dashboard/`
- Real-time monitoring of active agents
- Displays agent roles, status, LLM usage, and context
- Built with React and Vite

### Global Dashboard
Located in `components/global-dashboard/`
- Centralized command center
- Shows system statistics, research articles, and available applications
- Provides quick access to all integrated services

### Scripts
Located in `scripts/`
- `setup.sh` - Main setup script
- `backup_yab.sh` - Backup utility
- `check_services.sh` - Service health checker
- `sync_telegram.sh` - Telegram synchronization
- `telegram_auto.sh` - Telegram auto-responder

## Restoration Process

The system is designed to be restored on a fresh machine by:

1. Installing dependencies
2. Setting up required services (memU, MuninnDB, n8n, etc.)
3. Deploying the dashboard components
4. Configuring system integrations
5. Running initial health checks

Each component includes its own specific setup instructions in its respective directory.

## Testing

After installation, run:
```bash
./scripts/check_services.sh
```
This will verify that all required services are running correctly.

## Customization

To customize this system for your own use:
1. Modify configuration files in each component directory
2. Update API keys and credentials as needed
3. Adjust dashboard components to show your preferred metrics
4. Add or remove services based on your needs

## License

MIT License - feel free to modify and distribute as needed.
