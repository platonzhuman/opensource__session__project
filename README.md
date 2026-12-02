# Learning

**Сайт:** https://platonzhuman.github.io/opensource__session__project/

MkDocs Material: SQL, анализ данных, ИИ, веб, практика и повторение.
Публикуется из `docs/` в корень сайта (`/courses/`, `/sql/`, `/learn/`), а не в `/docs/`.

## Локально

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
SITE_URL=http://127.0.0.1:8010/ .venv/bin/mkdocs serve -a 127.0.0.1:8010
```

Открыть: http://127.0.0.1:8010/

## Сборка

```bash
SITE_URL=https://platonzhuman.github.io/opensource__session__project/ .venv/bin/mkdocs build --strict
```

`--strict` обязателен: сборка падает на битых ссылках, отсутствующих файлах и неверных якорях.
Готовый сайт лежит в `site/` и коммитится вместе с `docs/`.

## Проверки

```bash
python3 scripts/validate_content.py
.venv/bin/mkdocs build --strict
```

## Публикация

`.github/workflows/pages.yml` собирает `site/` и деплоит на GitHub Pages при пуше в `main`.
`SITE_URL` задан в workflow: `https://platonzhuman.github.io/opensource__session__project/`.

## Структура

- `docs/learn` — подготовка к зачёту: ИИ и анализ данных.
- `docs/sql` — SQL-курсы и домашки.
- `docs/notes` — записи лекций и практик.
- `docs/review` — повторение.
- `docs/stylesheets`, `docs/javascripts` — тема, локальные скрипты и MathJax (без CDN).
- `mkdocs.yml` — навигация и настройки сборки.
- `site/` — собранный статический сайт.
