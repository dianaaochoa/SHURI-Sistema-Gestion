# Imagen de producción de la API de SHURI (Laravel 10 · PHP 8.3 · Apache).
# Se usa en Render (u otro servicio con Docker). La configuración real llega por variables
# de entorno del panel del servicio: nunca se copia un .env a la imagen.

FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
# Solo dependencias de producción; los scripts se corren después, ya con el código
# (las extensiones de PHP se instalan en la imagen final, por eso aquí no se revisan)
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-progress --optimize-autoloader --ignore-platform-reqs

FROM php:8.3-apache

# Extensiones que usa Laravel y MySQL
RUN apt-get update \
    && apt-get install -y --no-install-recommends libzip-dev libicu-dev libonig-dev unzip \
    && docker-php-ext-install pdo_mysql bcmath intl zip opcache \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Apache sirve la carpeta public/ y acepta el .htaccess de Laravel
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf /etc/apache2/apache2.conf \
    && a2enmod rewrite headers \
    && echo "ServerTokens Prod\nServerSignature Off" >> /etc/apache2/conf-available/security.conf

# PHP de producción: sin mostrar errores ni la versión
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && echo "expose_php = Off" > "$PHP_INI_DIR/conf.d/shuri.ini"

WORKDIR /var/www/html
COPY . .
COPY --from=vendor /app/vendor ./vendor
COPY --from=vendor /usr/bin/composer /usr/bin/composer

# Autoload optimizado ya con las clases de la app
RUN composer dump-autoload --optimize --no-dev --no-scripts

RUN mkdir -p storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views storage/app/public \
    && sed -i 's/\r$//' docker/start.sh \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod +x docker/start.sh

# Render indica el puerto en $PORT (10000 por omisión)
ENV PORT=10000
EXPOSE 10000

CMD ["docker/start.sh"]
