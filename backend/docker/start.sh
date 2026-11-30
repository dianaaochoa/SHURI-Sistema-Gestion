#!/bin/sh
# Arranque del contenedor de producción (Render).
set -e

# Apache escucha en el puerto que asigna el servicio
sed -ri "s/Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Certificado de la base de datos (Aiven exige SSL): llega como texto en DB_SSL_CA_CERT
if [ -n "$DB_SSL_CA_CERT" ]; then
    printf '%s\n' "$DB_SSL_CA_CERT" > /tmp/db-ca.pem
    export MYSQL_ATTR_SSL_CA=/tmp/db-ca.pem
fi

# Configuración y rutas en caché; migraciones pendientes (no borra datos)
php artisan config:cache
php artisan route:cache
php artisan migrate --force

# Programador de Laravel (resguardo diario, limpieza de tokens) mientras el servicio esté despierto
php artisan schedule:work > /dev/null 2>&1 &

exec apache2-foreground
