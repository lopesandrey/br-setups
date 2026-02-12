#!/bin/sh
# ============================================
# BR Setups - Docker Entrypoint Script
# ============================================
# This script runs when the container starts.
# It handles initialization tasks before starting the app.
# ============================================

set -e

echo "🚀 BR Setups - Starting container..."

# ============================================
# Environment validation
# ============================================
if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
    echo "❌ Error: NEXT_PUBLIC_SUPABASE_URL is not set"
    exit 1
fi

if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
    echo "❌ Error: NEXT_PUBLIC_SUPABASE_ANON_KEY is not set"
    exit 1
fi

echo "✓ Environment variables validated"

# ============================================
# Wait for Supabase (development only)
# ============================================
if [ "$NODE_ENV" = "development" ]; then
    echo "⏳ Waiting for Supabase to be ready..."
    /app/docker/scripts/wait-for-supabase.sh
    echo "✓ Supabase is ready"
fi

# ============================================
# Create uploads directory if it doesn't exist
# ============================================
if [ ! -d "/app/uploads" ]; then
    mkdir -p /app/uploads
    echo "✓ Created uploads directory"
fi

# ============================================
# Start the application
# ============================================
echo "🎯 Starting application..."
exec "$@"
