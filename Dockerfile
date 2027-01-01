# ===========================================
# Base Image
# ===========================================
FROM php:8.4-cli-alpine AS base

WORKDIR /var/www/html

RUN apk add --no-cache \
    git \
    unzip \
    curl \
    nodejs \
    npm \
    linux-headers \
    zlib-dev \
    icu-dev \
    libzip-dev \
    postgresql-dev \
    sqlite-dev \
    oniguruma-dev \
    freetype-dev \
    libpng-dev \
    libjpeg-turbo-dev \
    libwebp-dev

RUN docker-php-ext-configure gd \
    --with-freetype \
    --with-jpeg \
    --with-webp

RUN docker-php-ext-install -j$(nproc) \
    bcmath \
    exif \
    gd \
    intl \
    opcache \
    pdo \
    pdo_pgsql \
    pdo_sqlite \
    zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# ===========================================
# Builder
# ===========================================
FROM base AS builder

COPY composer.json composer.lock ./

RUN composer install \
    --no-dev \
    --prefer-dist \
    --no-interaction \
    --optimize-autoloader

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

RUN composer dump-autoload --optimize

# ===========================================
# Runtime
# ===========================================
FROM base

COPY --from=builder /var/www/html /var/www/html

COPY start.sh /usr/local/bin/start.sh

RUN chmod +x /usr/local/bin/start.sh

EXPOSE 10000

CMD ["start.sh"]