"""Builds a preview copy of the site (for the Claude artifact viewer) into ./preview-build/.
The real site is index.html; this only strips the outer <html>/<head>/<body> tags."""
import re, shutil, sys, pathlib
src = pathlib.Path(__file__).parent
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else src / "preview-build"
html = (src / "index.html").read_text(encoding="utf-8")
head = re.search(r"<!--HEAD-START-->(.*?)<!--HEAD-END-->", html, re.S).group(1)
body = re.search(r"<!--BODY-START-->(.*?)<!--BODY-END-->", html, re.S).group(1)
body = body.replace('<script src="assets/js/config.js">', '<script>window.PHO_SURE_PREVIEW = true;</script>\n<script src="assets/js/config.js">', 1)
if out.exists(): shutil.rmtree(out)
shutil.copytree(src / "assets", out / "assets")
# The preview frame can't load Firebase, so the preview always runs the in-browser demo backend.
cfg = out / "assets/js/config.js"
cfg.write_text(re.sub(r"firebase: \{.*?\n  \},", "firebase: null,", cfg.read_text(encoding="utf-8"), flags=re.S), encoding="utf-8")
(out / "index.html").write_text(head.strip() + "\n" + body.strip() + "\n", encoding="utf-8")
print("preview written to", out)
