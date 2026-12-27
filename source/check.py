# Tests the built site in live/. Exits 1 and lists problems if anything is wrong.
import sys
import http.server,threading,functools,re,glob,os
from playwright.sync_api import sync_playwright as P
from urllib.parse import parse_qsl
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('/tmp/v',exist_ok=True);got=[];bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a):super().__init__(*a,directory='live')
    def do_POST(s):got.append(parse_qsl(s.rfile.read(int(s.headers['Content-Length'])).decode()));s.send_response(200);s.end_headers()
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('',8122),H).serve_forever,daemon=True).start()
for f in glob.glob('live/**/*.html',recursive=True):
    t=open(f).read()
    for l in re.findall(r'(?:href|src)="(/[^"#]*)"',t):
        if not os.path.exists('live'+l+('index.html' if l.endswith('/') else '')):bad.append(('BROKEN',f,l))
    if '"~' in t or '@img' in t:bad.append(('UNRESOLVED',f))
S=['south-brisbane','palm-beach','coolangatta','west-end','kangaroo-point','burleigh-heads','currumbin-tugun-bilinga']
with P() as p:
    b=p.chromium.launch()
    for w in(1200,390):
        ims=[]
        for s in ['']+[x+'-new-apartments/' for x in S]:
            g=b.new_page(viewport={'width':w,'height':844});g.on('pageerror',lambda e:bad.append(('ERR',str(e))));g.goto('http://localhost:8122/'+s)
            g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");g.wait_for_timeout(500)
            if g.evaluate('document.documentElement.scrollWidth')>w:bad.append(('WIDE',w,s))
            g.screenshot(path='/tmp/v/q.png',full_page=True);ims.append(Image.open('/tmp/v/q.png').copy())
            if s and w==390:
                g.fill('#g-name','Test');g.fill('#g-email','t@example.com');g.fill('#g-mob','0412345678');g.click('#quick button');g.wait_for_selector('#gDone:not([hidden])');('Mobile','0412345678') in got[-1] or bad.append(('FORM',s))
        o=Image.new('RGB',(sum(i.width+20 for i in ims),max(i.height for i in ims)),'#888');x=0
        for i in ims:o.paste(i,(x,0));x+=i.width+20
        o.save(f'/tmp/v/s{w}.png');
n=len(glob.glob('live/*/index.html'))
if n<30:bad.append(('PAGES MISSING',n))
print(bad or f'ALL OK, {n} pages');sys.exit(bool(bad))
