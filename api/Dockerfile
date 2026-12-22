# =============================================================================
# Laravel 13 API on FrankenPHP (PHP 8.6)
# =============================================================================
FROM dunglas/frankenphp:1-php8.6 AS base

# PHP extensions (predis is pure PHP, so no redis extension is needed)
RUN install-php-extensions mbstring pdo_pgsql intl zip pcntl

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
EXPOSE 5000

# -----------------------------------------------------------------------------
# Development: dev dependencies, every request boots Laravel from the sources
# -----------------------------------------------------------------------------
FROM base AS image-development

# Install dependencies first (better layer caching)
COPY composer.json composer.lock ./
RUN composer install --no-interaction --no-scripts --prefer-dist --no-progress

COPY . .
COPY Caddyfile /etc/frankenphp/Caddyfile
RUN cp .env.example .env \
    && composer dump-autoload \
    && chown -R www-data:www-data storage bootstrap/cache

# The base image runs `frankenphp run --config /etc/frankenphp/Caddyfile`

# -----------------------------------------------------------------------------
# Production: no dev dependencies, Octane keeps Laravel booted between requests
# -----------------------------------------------------------------------------
FROM base AS image-production

ENV APP_ENV=production
ENV APP_DEBUG=false
ENV LOG_LEVEL=info
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --prefer-dist --no-progress

COPY . .
RUN cp .env.example .env \
    && rm -rf tests \
    && cp vendor/laravel/octane/src/Commands/stubs/frankenphp-worker.php public/ \
    && composer dump-autoload --no-dev --classmap-authoritative \
    && mkdir -p storage/logs \
    && chown -R www-data:www-data storage bootstrap/cache /config/caddy /data/caddy

USER www-data

# The configuration is cached at start-up because it comes from the container's environment.
# This API has no views of its own to cache
CMD ["sh", "-c", "php artisan optimize --except=views && exec php artisan octane:frankenphp --host=0.0.0.0 --port=5000"]
