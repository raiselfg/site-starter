# Деплой в Dokploy

## Сборка и контейнер

- **Build Type:** `Dockerfile` (`output: 'standalone'`, непривилегированный пользователь `nextjs`)
- **Container Port:** `3000`
- **Healthcheck:** встроен в `Dockerfile` (`GET /healthz`, каждые `15s`, timeout `3s`, start period `15s`)
- **Доступ в сеть на этапе сборки:** контейнеру сборки нужен выход в интернет (для загрузки шрифтов `next/font/google`) и, если на страницах есть `use cache`-пререндеринг с обращением к API при сборке, доступ к `API_URL` во внутренней сети Docker

## Переменные окружения

Все 4 переменные проверяются схемой Valibot (`lib/env-schema.ts`) как при `next build`, так и при старте сервера, поэтому их нужно передавать **и в Build Args, и в Runtime Environment**. В `Dockerfile` `REVALIDATE_SECRET` используется только в `builder`-стадии и не попадает в финальный `runner`-образ, поэтому в рантайме его нужно задать повторно.

### Build-time (Build Args)

| Переменная          | Обязательна | Пример для production       | Примечание                                                                                   |
| ------------------- | ----------- | --------------------------- | -------------------------------------------------------------------------------------------- |
| `API_URL`           | да          | `http://api:8000/api/v1`    | Внутренний Docker-адрес `fastapi-starter` (или публичный HTTPS, если API в другом окружении) |
| `SITE_URL`          | да          | `https://example.com`       | Публичный HTTPS-origin сайта для `metadataBase`                                              |
| `MEDIA_URL`         | да          | `https://media.example.com` | Публичный HTTPS-origin S3 / RustFS для `<link rel="preconnect">` и `dns-prefetch`            |
| `REVALIDATE_SECRET` | да          | `shared-random-secret`      | Должен совпадать с `WEB_REVALIDATE_SECRET` в `fastapi-starter`                               |

### Runtime (Environment)

| Переменная          | Обязательна | Пример для production       | Примечание                                                     |
| ------------------- | ----------- | --------------------------- | -------------------------------------------------------------- |
| `API_URL`           | да          | `http://api:8000/api/v1`    | Внутренний Docker-адрес `fastapi-starter`                      |
| `SITE_URL`          | да          | `https://example.com`       | Публичный HTTPS-origin сайта                                   |
| `MEDIA_URL`         | да          | `https://media.example.com` | Публичный HTTPS-origin S3 / RustFS                             |
| `REVALIDATE_SECRET` | да          | `shared-random-secret`      | Должен совпадать с `WEB_REVALIDATE_SECRET` в `fastapi-starter` |

## Внутренняя сеть и сброс кэша (On-Demand Revalidation)

- `site-starter` и `fastapi-starter` должны находиться в одной Docker-сети Dokploy.
- В `fastapi-starter` укажите:
  - `ALLOWED_HOSTS`: добавьте имя Docker-сервиса API (например, `"api"`), иначе серверные запросы Next.js по `http://api:8000/api/v1` получат `400`.
  - `WEB_REVALIDATE_URL`: `http://<site-service-name>:3000/api/revalidate`
  - `WEB_REVALIDATE_SECRET`: то же значение, что и `REVALIDATE_SECRET` здесь.

## Настройка Traefik в Dokploy

- Направьте основной домен `example.com` (`https`, Let's Encrypt) на **Container Port `3000`**.
- **Ограничение `/api/revalidate` снаружи (рекомендуется):** поскольку `fastapi-starter` вызывает `/api/revalidate` напрямую по внутренней Docker-сети, этот путь можно закрыть от внешнего трафика в Traefik (или повесить на него отдельный `rateLimit`), не открывая лишнюю точку входа в интернет.
- Заголовки `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` и кэширование `/images/:path*` (`max-age=604800, stale-while-revalidate=86400`) уже заданы в `next.config.ts`.
- Next.js по умолчанию сжимает ответы сам (`gzip`), поэтому не вешайте на роутер сайта middleware `compress` в Traefik (если понадобится Brotli от Traefik — предварительно отключите сжатие в `next.config.ts` через `compress: false`).
- При появлении публичных форм или Server Actions на лендинге добавьте в Traefik `rateLimit` и `buffering` (`maxRequestBodyBytes`).

Пример закрытия `/api/revalidate` от внешнего доступа в динамическом конфиге Traefik:

```yaml
http:
  middlewares:
    block-internal:
      ipAllowList:
        sourceRange:
          - '127.0.0.1/32'

  routers:
    site-revalidate-block:
      rule: 'Host(`example.com`) && PathPrefix(`/api/revalidate`)'
      entryPoints:
        - websecure
      tls:
        certResolver: letsencrypt
      middlewares:
        - block-internal
      service: site-service
      priority: 100
```
