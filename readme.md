# WB Tariffs Tracker

Сервис для автоматического получения информации о тарифах Wildberries и синхронизации с Google Sheets.

## Описание

Приложение выполняет две основные задачи:
1. **Ежечасное получение данных** о тарифах коробов через WB API и сохранение их в PostgreSQL
2. **Регулярное обновление** актуальных тарифов в Google Sheets

### Технологии
- Node.js 22 + TypeScript
- PostgreSQL + Knex.js
- Docker & Docker Compose
- Google Sheets API v4
- Cron-задачи для автоматизации

## Быстрый старт

### Требования
- Docker и Docker Compose
- Git

### Установка и запуск

1. **Клонировать репозиторий:**
```bash
git clone https://github.com/wybin4/wb-tariffs-tracker.git
cd wb-tariffs-tracker
```
2. **Создать файл .env из примера:**
```bash
cp .env.example .env
```
3. **Настроить переменные окружения в .env** - WB_API_TOKEN, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_IDS
4. **Запустить приложение одной командой:**
```bash
docker compose up -d
```

## Проверка работы

### Health check
```bash
curl http://localhost:3000/health
```

