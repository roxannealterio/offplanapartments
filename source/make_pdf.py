# Rebuild guide.pdf after editing guide.html. Run inside source/.
import os
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('file://'+os.path.abspath('guide.html'));g.wait_for_timeout(800)
    g.pdf(path=os.environ.get('OUT','guide.pdf'),prefer_css_page_size=True,print_background=True)
