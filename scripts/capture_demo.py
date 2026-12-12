"""Capture the real styles and popup against a synthetic fixture (not live ChatGPT).
Requires Python playwright and Chromium. No private data or font files bundled.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
import json, tempfile, os
root=Path(__file__).resolve().parents[1]; ext=root/'extension'; assets=root/'assets'
# Extension APIs are mocked for offline demonstration. Actual extension code runs unchanged.
mock='''(() => {const cfg={enabled:true,font:'local',localNames:{fa:'Noto Sans Arabic Regular'},englishFont:'system',size:19,line:1.9,composerSize:18,sidebarSize:15}; const changed=[]; window.chrome={storage:{local:{get:async()=>({readerSettings:cfg}),set:async()=>{}},onChanged:{addListener:fn=>changed.push(fn)}},runtime:{onMessage:{addListener:fn=>window.cprListener=fn}},tabs:{query:async()=>[{id:1}],sendMessage:async()=>window.demoDiagnostics||{}}};})();'''
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':800},device_scale_factor=1)
    page.set_content((root/'demo/index.html').read_text().replace('<img src="../assets/logo.svg">',(assets/'logo.svg').read_text().replace('width="128" height="128"','width="38" height="38"')));page.evaluate(mock)
    page.screenshot(path=str(assets/'demo-before.png'))
    page.add_style_tag(path=str(ext/'reader.css'))
    for f in ['settings.js','fonts.js','content.js']:page.add_script_tag(path=str(ext/f))
    page.wait_for_selector('[data-cpr-surface="composer"]');page.wait_for_timeout(500)
    diag=page.evaluate('''() => new Promise(resolve=>window.cprListener({type:'cpr-diagnose'},null,resolve))''')
    assert diag['active'] and diag['surfaces']['composers']==1 and diag['surfaces']['sidebarTitles']==5,diag
    assert diag['sample']['fa']['direction']=='rtl' and diag['sample']['en']['direction']=='ltr' and diag['sample']['code']['direction']=='ltr',diag
    assert diag['sample']['composer']['direction']=='rtl',diag
    page.screenshot(path=str(assets/'screenshot-01-reader.png'))
    # Actual popup HTML + scripts; diagnostics are from the preceding real content-script run.
    popup=browser.new_page(viewport={'width':395,'height':740},device_scale_factor=1)
    popup.set_content((ext/'popup.html').read_text().replace('<link rel="stylesheet" href="popup.css">','').replace('<script src="settings.js"></script><script src="fonts.js"></script><script src="popup.js"></script>',''));popup.evaluate(mock+'\nwindow.demoDiagnostics='+json.dumps(diag)+';');popup.add_style_tag(path=str(ext/'popup.css'));
    for f in ['settings.js','fonts.js','popup.js']:popup.add_script_tag(path=str(ext/f))
    popup.wait_for_timeout(700)
    popup.screenshot(path=str(assets/'demo-popup.png'))
    # Compose two actual captures into a labeled promotional demonstration.
    background=Image.open(assets/'screenshot-01-reader.png').convert('RGB'); background.paste(Image.open(assets/'demo-popup.png').convert('RGB'),(856,60))
    background.save(assets/'screenshot-02-controls.png')
    browser.close()
    print(json.dumps({'surface_counts':diag['surfaces'],'sample':diag['sample'],'font':diag['report']['roles']['fa']},ensure_ascii=False))
