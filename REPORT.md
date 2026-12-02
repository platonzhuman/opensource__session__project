# Learning — mobile acceptance

- `mkdocs build --strict`: exit 0, `WARNING/ERROR = 0`.
- 388 markdown → 389 HTML (388 pages + `404.html`); `sitemap.xml` — 388 URLs, all HTTP 200.
- `site/` committed; branch `feature/learning-desktop`.
- No external CDN: Nunito and JetBrains Mono are local; MathJax 3.2.2 is local and loads only on pages with formulas.

## Page report

Format: hscroll / axe / CLS / tap targets < 44, at 320/390/768/1024/1440. At 1920 all pages are also clean (hscroll 0, axe 0, tap 0, CLS ≤ 0.001).

| Page | hscroll | axe | CLS | tap<44 |
|---|---|---|---|---|
| `/` | 0 | 0 | 0.008 / 0 / 0 / 0.006 / 0.002 | 0 |
| `/courses/` | 0 | 0 | 0 / 0 / 0.000 / 0.003 / 0.000 | 0 |
| `/sql/start/` | 0 | 0 | 0.000 | 0 |
| `/sql/domashka/` | 0 | 0 | 0.000 | 0 |
| `/learn/ai/` | 0 | 0 | 0.000 | 0 |
| `/sandbox/` | 0 | 0 | 0 / 0 / 0.001 / 0.000 / 0.000 | 0 |
| `/review/` | 0 | 0 | 0.001 / 0 / 0 / 0 / 0 | 0 |
| `/404.html` | 0 | 0 | 0.000 | 0 |

Tap targets include `.pill` chips, `.md-search__icon`, `.md-search__overlay` and the custom 404 header; all are at least 44×44. The 404 is rewritten to relative asset URLs by `hooks/relative_404.py`, so it loads the same theme header/search locally and on Pages.
axe is 0 in both dark and light themes at 390 and 1440.
Menu and search open by touch, close on `Esc`, and return focus to the visible header button.

Screenshots: `/tmp/opencode/learning-site/<page>-<width>.png`.
