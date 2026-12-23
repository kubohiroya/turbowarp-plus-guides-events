"""Two independent Editor contexts, real LAN WebRTC. Never log pairing data."""
from pathlib import Path
from zipfile import ZipFile
import base64
import hashlib
import json
from urllib.parse import quote
from playwright.sync_api import sync_playwright

base = 'https://kubohiroya.github.io/turbowarp-plus-'
project = base+'guides-events/network/desk.sb3'
url = base+'editor/editor.html?lang=ja&screen=editor&project_url='+quote(project,safe='')


def open_desk(browser):
    p = browser.new_page(locale='ja-JP',viewport={'width':1366,'height':850})
    # Only the reviewed extension in this checkout, in an isolated browser context.
    with ZipFile('docs/network/desk.sb3') as archive:
        data=json.loads(archive.read('project.json'))
        assert data['extensions']==['kubohiroyawebrtc']
        assert list(data['extensionURLs'])==data['extensions']
        # The exact file published as @kubohiroya/turbowarp-webrtc@0.9.2.
        code=base64.b64decode(data['extensionURLs']['kubohiroyawebrtc'].split(',',1)[1])
        assert hashlib.sha256(code).hexdigest()=='cdac662d7d113fc6f68bded215494a3e6d86ae39c7ece0e3a242fcab54ef3424'
    p.route(project+'*',lambda r:r.fulfill(path=Path('docs/network/desk.sb3').resolve(),
                                         content_type='application/octet-stream'))
    p.on('pageerror',lambda e:print('load error',str(e)[:160],flush=True) if not ready else None)
    ready=False
    p.on('console',lambda e:print('load',e.text[:170],flush=True) if not ready and e.type=='error' else None)
    p.goto(url,wait_until='domcontentloaded',timeout=90000)
    try:
        # An official release opens without a review; a review here leaves this waiting.
        p.wait_for_function("()=>window.vm?.runtime?.getTargetForStage()?.variables.pending",timeout=90000)
    except Exception:
        print('Editor',p.locator('body').inner_text()[:650],flush=True)
        raise
    ready=True
    p.evaluate("""()=>{
      const rt=window.vm.runtime;
      window.desk=k=>rt.getTargetForStage().variables[k].value;
      window.code=k=>rt.getOpcodeFunction('kubohiroyawebrtc_get'+k)({PEER:'peer'});
      rt.on('QUESTION',q=>{window.asking=Boolean(q)});
    }""")
    return p


def key(p,k):
    p.evaluate("k=>{window.vm.runtime.startHats('event_whenkeypressed',{KEY_OPTION:k})}",k)


def wait(p,k,v):
    try:
        p.wait_for_function("([k,v])=>desk(k)==v",arg=[k,v],timeout=20000)
    except Exception:
        print('Unexpected state',p.evaluate("['role','state','note','pending','count'].map(desk)"),flush=True)
        raise


def exchange(sender,receiver,kind,k):
    sender.wait_for_function('kind=>code(kind).length>0',arg=kind)
    key(receiver,k)
    receiver.wait_for_function('()=>window.asking')
    receiver.evaluate("s=>{window.vm.runtime.emit('ANSWER',s)}",sender.evaluate('kind=>code(kind)',kind))


with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--disable-background-timer-throttling',
                                    '--disable-renderer-backgrounding'])
    guest,host=open_desk(browser),open_desk(browser)
    for round_no in (1,2):
        for p in (guest,host):
            p.evaluate("window.vm.greenFlag()")
            wait(p,'note','来場者はO、案内係はA')
        key(guest,'o')
        wait(guest,'note','offer code を案内係へ')
        exchange(guest,host,'Offer','a')
        wait(host,'note','answer code を来場者へ')
        exchange(host,guest,'Answer','f')
        for p in (guest,host):
            wait(p,'state','connected')
        guest.wait_for_timeout(800)
        print('Connected',round_no,flush=True)
        for i,answer in enumerate(['入口は東口です','上映は14時です'],1):
            key(guest,str(i))
            wait(host,'pending',i)
            key(host,'r')
            wait(guest,'note',answer)
            for p in (guest,host):
                wait(p,'count',i)
                wait(p,'pending',0)
            print('Round trip',round_no,i,answer,flush=True)
        for p in (guest,host):
            key(p,'x')
            wait(p,'state','closed')
            wait(p,'role','未選択')
        print('Closed',round_no,flush=True)
    browser.close()
