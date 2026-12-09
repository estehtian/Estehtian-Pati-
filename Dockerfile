FROM php:8.3-apache

RUN docker-php-ext-install pdo_mysql \
    && a2enmod rewrite

WORKDIR /var/www

COPY src/ /var/www/src/
COPY publik/ /var/www/publik/

RUN printf '%s\n' \
    'Listen 8080' \
    '<VirtualHost *:8080>' \
    '    ServerName localhost' \
    '    DocumentRoot /var/www/publik' \
    '    <Directory /var/www/publik>' \
    '        Options -Indexes +FollowSymLinks' \
    '        AllowOverride All' \
    '        Require all granted' \
    '    </Directory>' \
    '    ErrorLog /proc/self/fd/2' \
    '    CustomLog /proc/self/fd/1 combined' \
    '</VirtualHost>' \
    > /etc/apache2/sites-available/000-default.conf \
    && sed -i 's/^Listen 80$/Listen 8080/' /etc/apache2/ports.conf

ENV PORT=8080
EXPOSE 8080

CMD ["apache2-foreground"]
