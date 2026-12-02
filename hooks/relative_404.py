"""Make the generated 404 use relative asset URLs.

MkDocs writes 404.html with the project base path (e.g.
/opensource__session__project/) while all other pages use relative links.
That breaks a local preview at / and is unnecessary on Pages. Rewriting the
404 to ./ works both at the domain root and under the project path.
"""
import os
from urllib.parse import urlparse


def on_post_build(config):
    path = os.path.join(config["site_dir"], "404.html")
    if not os.path.exists(path):
        return
    base = urlparse(config.get("site_url") or "/").path or "/"
    if not base.endswith("/"):
        base += "/"
    with open(path, encoding="utf-8") as handle:
        html = handle.read()
    if base == "/":
        html = html.replace('href="/', 'href="./')
        html = html.replace('src="/', 'src="./')
        html = html.replace('"/assets/', '"./assets/')
        html = html.replace('new URL("/",location)', 'new URL("./",location)')
        html = html.replace('"base": "/"', '"base": "./"')
    else:
        html = html.replace(f'href="{base}', 'href="./')
        html = html.replace(f'src="{base}', 'src="./')
        html = html.replace(f'"{base}assets/', '"./assets/')
        html = html.replace(f'new URL("{base}",location)', 'new URL("./",location)')
        html = html.replace(f'"base": "{base}"', '"base": "./"')
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(html)
