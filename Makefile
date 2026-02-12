# ============================================
# BR Setups - Makefile
# ============================================
# Simplified commands for Docker development and production
#
# Usage: make <target>
# Run 'make help' to see all available commands
# ============================================

.PHONY: help dev dev-up dev-down dev-build dev-logs dev-shell \
        prod prod-up prod-down prod-build prod-logs \
        db-start db-stop db-reset db-migrate db-status db-studio \
        clean clean-all install test lint

# Default target
.DEFAULT_GOAL := help

# Colors for output
BLUE := \033[34m
GREEN := \033[32m
YELLOW := \033[33m
RED := \033[31m
NC := \033[0m # No Color

# ============================================
# Help
# ============================================
help: ## Show this help message
	@echo ""
	@echo "$(BLUE)BR Setups - Development Commands$(NC)"
	@echo ""
	@echo "$(GREEN)Development:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -E "^dev" | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(GREEN)Production:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -E "^prod" | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(GREEN)Database (Supabase):$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -E "^db" | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(GREEN)Utilities:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -vE "^(dev|prod|db)" | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'
	@echo ""

# ============================================
# Development
# ============================================
dev: db-start dev-up ## Start full development environment (Supabase + App)
	@echo "$(GREEN)✓ Development environment started!$(NC)"
	@echo "  App:      http://localhost:3000"
	@echo "  Supabase: http://localhost:54323"
	@echo "  Inbucket: http://localhost:54324"

dev-up: ## Start Next.js app container only
	@echo "$(BLUE)Starting Next.js development container...$(NC)"
	docker compose up -d
	@echo "$(GREEN)✓ App container started!$(NC)"

dev-down: ## Stop Next.js app container
	@echo "$(BLUE)Stopping Next.js development container...$(NC)"
	docker compose down
	@echo "$(GREEN)✓ App container stopped!$(NC)"

dev-build: ## Rebuild development container
	@echo "$(BLUE)Rebuilding development container...$(NC)"
	docker compose build --no-cache
	@echo "$(GREEN)✓ Container rebuilt!$(NC)"

dev-logs: ## Show app container logs
	docker compose logs -f app

dev-shell: ## Open shell in app container
	docker compose exec app sh

dev-restart: dev-down dev-up ## Restart development container
	@echo "$(GREEN)✓ Development container restarted!$(NC)"

# ============================================
# Production
# ============================================
prod: prod-build prod-up ## Build and start production environment
	@echo "$(GREEN)✓ Production environment started!$(NC)"
	@echo "  App: http://localhost:3000"

prod-up: ## Start production container
	@echo "$(BLUE)Starting production container...$(NC)"
	docker compose -f docker-compose.prod.yml up -d
	@echo "$(GREEN)✓ Production container started!$(NC)"

prod-down: ## Stop production container
	@echo "$(BLUE)Stopping production container...$(NC)"
	docker compose -f docker-compose.prod.yml down
	@echo "$(GREEN)✓ Production container stopped!$(NC)"

prod-build: ## Build production image
	@echo "$(BLUE)Building production image...$(NC)"
	docker compose -f docker-compose.prod.yml build
	@echo "$(GREEN)✓ Production image built!$(NC)"

prod-logs: ## Show production container logs
	docker compose -f docker-compose.prod.yml logs -f app

prod-shell: ## Open shell in production container
	docker compose -f docker-compose.prod.yml exec app sh

# ============================================
# Database (Supabase CLI)
# ============================================
db-start: ## Start local Supabase
	@echo "$(BLUE)Starting Supabase...$(NC)"
	@npx supabase start || true
	@echo "$(GREEN)✓ Supabase started!$(NC)"

db-stop: ## Stop local Supabase
	@echo "$(BLUE)Stopping Supabase...$(NC)"
	npx supabase stop
	@echo "$(GREEN)✓ Supabase stopped!$(NC)"

db-status: ## Show Supabase status
	npx supabase status

db-studio: ## Open Supabase Studio in browser
	@echo "$(BLUE)Opening Supabase Studio...$(NC)"
	@open http://localhost:54323 || xdg-open http://localhost:54323 || echo "Open http://localhost:54323 in your browser"

db-reset: ## Reset database (drop all data, re-run migrations)
	@echo "$(YELLOW)⚠ This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " confirm && [ "$$confirm" = "y" ] || exit 1
	@echo "$(BLUE)Resetting database...$(NC)"
	npx supabase db reset
	@echo "$(GREEN)✓ Database reset!$(NC)"

db-migrate: ## Run pending migrations
	@echo "$(BLUE)Running migrations...$(NC)"
	npx supabase db push
	@echo "$(GREEN)✓ Migrations applied!$(NC)"

db-diff: ## Generate migration from schema changes
	@echo "$(BLUE)Generating migration diff...$(NC)"
	npx supabase db diff --use-migra -f new_migration
	@echo "$(GREEN)✓ Migration generated!$(NC)"

# ============================================
# Utilities
# ============================================
install: ## Install dependencies
	@echo "$(BLUE)Installing dependencies...$(NC)"
	npm ci
	@echo "$(GREEN)✓ Dependencies installed!$(NC)"

lint: ## Run linter
	npm run lint

test: ## Run tests
	npm test

clean: ## Stop and remove containers
	@echo "$(BLUE)Cleaning up containers...$(NC)"
	docker compose down --remove-orphans
	docker compose -f docker-compose.prod.yml down --remove-orphans 2>/dev/null || true
	@echo "$(GREEN)✓ Containers cleaned!$(NC)"

clean-all: clean ## Remove containers, volumes, and images
	@echo "$(YELLOW)⚠ This will remove all Docker data!$(NC)"
	@read -p "Are you sure? [y/N] " confirm && [ "$$confirm" = "y" ] || exit 1
	@echo "$(BLUE)Removing volumes and images...$(NC)"
	docker compose down -v --rmi local
	docker compose -f docker-compose.prod.yml down -v --rmi local 2>/dev/null || true
	@echo "$(GREEN)✓ All Docker data removed!$(NC)"

stop-all: dev-down db-stop ## Stop everything (App + Supabase)
	@echo "$(GREEN)✓ All services stopped!$(NC)"

logs: dev-logs ## Alias for dev-logs

shell: dev-shell ## Alias for dev-shell
