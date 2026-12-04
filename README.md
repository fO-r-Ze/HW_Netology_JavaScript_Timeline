# AHJ — Timeline (Geolocation, Notification, Media)

[![Deploy to GitHub Pages](https://github.com/fO-r-Ze/HW_Netology_JavaScript_Timeline/actions/workflows/deploy.yml/badge.svg)](https://github.com/fO-r-Ze/HW_Netology_JavaScript_Timeline/actions/workflows/deploy.yml)

**GitHub Pages:** https://fO-r-Ze.github.io/HW_Netology_JavaScript_Timeline/

## Возможности

- **Текстовые посты** с координатами (Geolocation API). При недоступности —
  модальное окно с ручным вводом координат (валидация + подсказки).
- **Аудио-посты** (⭐): запись через `MediaRecorder`, таймер, OK/Отмена,
  воспроизведение через `<audio controls>`.
- **Видео-посты** (⭐): запись с `muted`-превью (звук не дублируется),
  таймер, OK/Отмена, воспроизведение через `<video controls>`.

## Разработка

```bash
npm ci
npm start      # dev-server, http://localhost:8080
npm test       # юнит-тесты парсера координат
npm run build  # production-сборка в ./dist