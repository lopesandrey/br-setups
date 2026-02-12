#!/bin/sh
# ============================================
# BR Setups - Wait for Supabase Script
# ============================================
# Waits for Supabase to be ready before starting the app.
# Uses the health endpoint to check availability.
# ============================================

set -e

# Configuration
SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-http://host.docker.internal:54321}"
MAX_RETRIES=30
RETRY_INTERVAL=2

echo "Checking Supabase at: $SUPABASE_URL"

# Extract host from URL for health check
HEALTH_URL="${SUPABASE_URL}/rest/v1/"

retries=0
until wget --spider --quiet "$HEALTH_URL" 2>/dev/null; do
    retries=$((retries + 1))
    
    if [ $retries -ge $MAX_RETRIES ]; then
        echo "❌ Supabase did not become ready in time (${MAX_RETRIES} retries)"
        echo "   URL: $HEALTH_URL"
        echo ""
        echo "   Make sure Supabase is running:"
        echo "   $ npm run supabase:start"
        echo "   or"
        echo "   $ make db-start"
        exit 1
    fi
    
    echo "⏳ Waiting for Supabase... (attempt $retries/$MAX_RETRIES)"
    sleep $RETRY_INTERVAL
done

echo "✓ Supabase is ready!"
