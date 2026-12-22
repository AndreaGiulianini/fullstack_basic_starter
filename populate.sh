#!/bin/bash

set -eu

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT="development"
MIGRATION_NAME=""

# Function to display help
show_help() {
    echo -e "${BLUE}Database Migration Script${NC}"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -e, --env ENVIRONMENT    Set environment (development|production) [default: development]"
    echo "  -c, --create NAME        Create a new migration with the specified name"
    echo "  -h, --help               Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                       # Apply pending migrations"
    echo "  $0 -c AddNewFeature      # Create a new migration named 'AddNewFeature'"
    echo "  $0 -e production         # Apply migrations in production environment"
    echo ""
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -c|--create)
            MIGRATION_NAME="$2"
            shift 2
            ;;
        -h|--help)
            show_help
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            show_help
            exit 1
            ;;
    esac
done

# Release has files of its own: in the same container dotnet watch may be writing the Debug ones
EF_OPTIONS="--project Api.Infrastructure --startup-project Api --configuration Release"

if [[ -n "$MIGRATION_NAME" ]]; then
    echo -e "${BLUE}Creating new migration: ${MIGRATION_NAME}...${NC}"
    docker compose exec -T api dotnet ef migrations add "$MIGRATION_NAME" $EF_OPTIONS
    # The container works on a copy of the sources
    docker compose cp api:/src/Api.Infrastructure/Migrations api/Api.Infrastructure
    echo -e "${GREEN}Migration '${MIGRATION_NAME}' created in api/Api.Infrastructure/Migrations${NC}"
elif [[ "$ENVIRONMENT" == "production" ]]; then
    # The production image has neither the SDK nor dotnet-ef: the API applies its own migrations
    echo -e "${BLUE}Applying pending EF Core migrations...${NC}"
    docker compose exec -T api dotnet Api.dll --migrate
    echo -e "${GREEN}Database migration completed successfully!${NC}"
else
    echo -e "${BLUE}Applying pending EF Core migrations...${NC}"
    docker compose exec -T api dotnet ef database update $EF_OPTIONS
    echo -e "${GREEN}Database migration completed successfully!${NC}"
fi
