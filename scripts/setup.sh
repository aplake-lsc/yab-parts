#!/bin/bash
# Yab-Parts Setup Script
# This script helps restore the OpenClaw system components

set -e

echo "🚀 Starting Yab-Parts setup..."
echo "This will help you restore the OpenClaw system components"

# Check if we're in the right directory
if [ ! -f "README.md" ]; then
    echo "❌ Error: Please run this script from the yab-parts directory"
    exit 1
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "🔍 Checking prerequisites..."

# Check for Node.js
if command_exists node; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js found: $NODE_VERSION"
else
    echo "❌ Node.js not found. Please install Node.js (v16+)"
    exit 1
fi

# Check for npm
if command_exists npm; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm found: $NPM_VERSION"
else
    echo "❌ npm not found. Please install npm"
    exit 1
fi

# Check for git
if command_exists git; then
    GIT_VERSION=$(git --version)
    echo "✅ Git found: $GIT_VERSION"
else
    echo "❌ Git not found. Please install git"
    exit 1
fi

echo ""
echo "📦 Setting up components..."

# Setup Agent Dashboard
echo "Setting up Agent Dashboard..."
if [ -d "components/agent-dashboard" ]; then
    cd components/agent-dashboard
    if [ -f "package.json" ]; then
        echo "Installing Agent Dashboard dependencies..."
        npm install
        echo "✅ Agent Dashboard setup complete"
    fi
    cd ../..
else
    echo "⚠️ Agent Dashboard component not found"
fi

# Setup Global Dashboard
echo "Setting up Global Dashboard..."
if [ -d "components/global-dashboard" ]; then
    cd components/global-dashboard
    if [ -f "package.json" ]; then
        echo "Installing Global Dashboard dependencies..."
        npm install
        echo "✅ Global Dashboard setup complete"
    fi
    cd ../..
else
    echo "⚠️ Global Dashboard component not found"
fi

# Make scripts executable
echo "Making scripts executable..."
chmod +x scripts/*.sh 2>/dev/null || true

echo ""
echo "🎉 Component setup complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Configure your environment variables and API keys"
echo "2. Set up required services (memU, MuninnDB, n8n, etc.)"
echo "3. Run the dashboards:"
echo "   - Agent Dashboard: cd components/agent-dashboard && npm run dev"
echo "   - Global Dashboard: cd components/global-dashboard && npm run dev"
echo ""
echo "📖 See the docs/ directory for detailed configuration instructions"
echo "💡 Check scripts/ for utility scripts to help manage your system"
echo ""
echo "✨ Happy hacking!"
