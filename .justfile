compose_project := "wikijs-nord-dev"
compose := "docker compose --project-name " + compose_project + " -f .devcontainer/docker-compose.yml -f .devcontainer/docker-compose.local.yml"
app := compose + " exec --user node app"
app_batch := compose + " exec -T --user node app"
postgres_volume := compose_project + "_postgres-data"

# List the available commands.
[private]
@default:
  @just --list

# Start the project's development container and PostgreSQL.
up:
  {{ compose }} up -d --build --wait db app

# Stop the development containers and keep the database volume.
down:
  {{ compose }} down

# Open a shell in the development container.
shell:
  {{ app }} bash

# Install dependencies from the three workspace lockfiles in the container.
install:
  {{ app_batch }} npm --prefix backend ci
  {{ app_batch }} npm --prefix frontend ci
  {{ app_batch }} npm --prefix blocks ci

# Build the frontend assets and content blocks in the container.
build:
  {{ app_batch }} npm --prefix frontend run build
  {{ app_batch }} npm --prefix blocks run build

# Remove the frontend and block build output.
clean:
  rm -rf -- assets blocks/compiled

# Stop the development containers and delete the database and local data.
[confirm("Permanently delete the development database and ./data?")]
clean-data: down
  volumes=$(docker volume ls --quiet --filter "name={{ postgres_volume }}") && \
    if printf '%s\n' "$volumes" | grep -Fxq -- '{{ postgres_volume }}'; then \
      docker volume rm '{{ postgres_volume }}'; \
    fi
  rm -rf -- ./data

# Start the containerized Wiki.js backend with file watching.
dev-backend:
  {{ app }} npm --prefix backend run dev

# Start Vite with hot reload. Run dev-backend in another terminal.
dev:
  {{ app }} npm --prefix frontend run dev -- --host 0.0.0.0 --strictPort

# Build and serve the production assets through the development container.
preview: build
  {{ app }} npm --prefix backend start
