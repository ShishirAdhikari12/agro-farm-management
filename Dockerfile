# ==========================
# Stage 1: Build
# ==========================
FROM php:8.4-cli-alpine AS builder

WORKDIR /app

# System packages
RUN apk add --no-cache \
    git \
    unzip \
    curl \
    nodejs \
    npm \
    icu-dev \
    libzip-dev \
    postgresql-dev \
    sqlite-dev \
    freetype-dev \
    libpng-dev \
    libjpeg-turbo-dev \
    libwebp-dev \
    oniguruma-dev \
    linux-headers

# PHP extensions
RUN docker-php-ext-configure gd \
    --with-freetype \
    --with-jpeg \
    --with-webp

RUN docker-php-ext-install \
    gd \
    pdo \
    pdo_pgsql \
    pdo_sqlite \
    zip \
    intl \
    bcmath \
    exif \
    opcache

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copy composer files first (cache optimization)
COPY composer.json composer.lock ./

RUN composer install \
    --no-dev \
    --prefer-dist \
    --optimize-autoloader \
    --no-interaction

# Copy package files
COPY package*.json ./

RUN npm ci

# Copy application
COPY . .

# Build frontend (Wayfinder now has PHP available)
RUN npm run build

# Optimize autoloader
RUN composer dump-autoload --optimize


# ==========================
# Stage 2: Runtime
# ==========================
FROM php:8.4-cli-alpine

WORKDIR /var/www/html

RUN apk add --no-cache \
    git \
    unzip \
    icu-libs \
    libzip \
    postgresql-libs \
    sqlite-libs \
    freetype \
    libpng \
    libjpeg-turbo \
    libwebp

RUN docker-php-ext-configure gd \
    --with-freetype \
    --with-jpeg \
    --with-webp

RUN docker-php-ext-install \
    gd \
    pdo \
    pdo_pgsql \
    pdo_sqlite \
    zip \
    intl \
    bcmath \
    exif \
    opcache

COPY --from=builder /app .

COPY start.sh /usr/local/bin/start.sh

RUN chmod +x /usr/local/bin/start.sh

EXPOSE 10000

CMD ["start.sh"]