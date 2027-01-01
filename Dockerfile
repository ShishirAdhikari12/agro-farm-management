FROM composer:2 AS composer

WORKDIR /app

COPY composer.json composer.lock ./

RUN composer install \
    --no-dev \
    --prefer-dist \
    --no-interaction \
    --no-progress \
    --optimize-autoloader

COPY . .

RUN composer dump-autoload --optimize


FROM node:22-alpine AS frontend

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


FROM php:8.4-cli-alpine

WORKDIR /var/www/html

RUN apk add --no-cache \
    git \
    unzip \
    libpng \
    libjpeg-turbo \
    freetype \
    libwebp \
    libzip \
    postgresql-libs \
    icu-libs \
    oniguruma \
    sqlite-libs \
    icu-dev \
    libzip-dev \
    postgresql-dev \
    sqlite-dev \
    freetype-dev \
    libpng-dev \
    libjpeg-turbo-dev \
    libwebp-dev \
    linux-headers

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

COPY --from=composer /usr/bin/composer /usr/bin/composer

COPY --from=composer /app /var/www/html

COPY --from=frontend /app/public/build ./public/build

COPY start.sh /usr/local/bin/start.sh

RUN chmod +x /usr/local/bin/start.sh

EXPOSE 10000

CMD ["start.sh"]