# Learning

**Сайт:** https://platonzhuman.github.io/opensource__session__project/site/

Два курса под экзамен: **AI** и **Анализ данных**. 28 уроков, в каждом — теория, разбор кода по строкам и экзаменационные drill. Публичная часть собрана только из `docs/ai/` и `docs/da/`.

## Локально

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
SITE_URL=http://127.0.0.1:8010/ .venv/bin/mkdocs serve -a 127.0.0.1:8010
```

## Сборка

```bash
SITE_URL=https://platonzhuman.github.io/opensource__session__project/site/ .venv/bin/mkdocs build --strict
```

`--strict` обязателен: сборка падает на битых ссылках и отсутствующих файлах. Готовый сайт лежит в `site/` и коммитится.

## Публикация

GitHub Pages (legacy) отдаёт `main` как есть: корневой `index.html` ведёт на `/site/`. Workflow не используется.
