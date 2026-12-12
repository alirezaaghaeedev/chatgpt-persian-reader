'use strict';
(() => {
  const root=document.documentElement;
  const BODY='[data-message-author-role="assistant"], [data-message-author-role="user"]';
  const TURN='[data-testid^="conversation-turn-"], [data-turn="assistant"], [data-turn="user"], [data-turn-id]';
  const MARKDOWN='.markdown, [data-testid="markdown"], .prose, [data-message-content], [data-testid="message-content"], [data-testid="assistant-message-content"]';
  const USER_TEXT='.whitespace-pre-wrap, [data-message-content], [data-testid="user-message-content"]';
  const BLOCKS='p,h1,h2,h3,h4,h5,h6,li,ul,ol,blockquote,table,th,td,dt,dd,figcaption';
  const FALLBACK_BLOCKS='p,h1,h2,h3,h4,h5,h6,ul,ol,li,blockquote,table,dl,dt,dd,figcaption,pre';
  const UI='[hidden],[aria-hidden="true"],[inert],[role="menu"],[role="menubar"],[role="menuitem"],[role="listbox"],[role="option"],[role="tablist"],[role="tab"],[role="navigation"],[role="search"],[role="form"],[role="banner"],[role="contentinfo"],[role="complementary"],[role="alert"],[role="status"],[role="textbox"],[role="combobox"], [contenteditable]:not([contenteditable="false"])';
  const SKIP='pre,code,kbd,samp,svg,math,mjx-container,.katex,button,[contenteditable="true"],textarea,input,select,[role="button"],[role="toolbar"],nav,aside,header,footer,[role="dialog"],form';
  let settings=Reader.defaults, timer=null, fontReport=null, fontRun=null, epoch=0;
  let marked=new Set(), detection={};
  const COMPOSER='[data-composer-markdown][contenteditable="true"], #prompt-textarea[contenteditable="true"], textarea#prompt-textarea, [data-composer-input] .ProseMirror[contenteditable="true"]';
  const SIDEBAR='#app-shell-sidebar [data-thread-title], #app-shell-sidebar [data-app-action-sidebar-project-label] [data-marquee-text], #history a[href^="/c/"] .truncate';
  const USER='main [data-user-message-bubble] .whitespace-pre-wrap[dir], main [data-user-message-bubble] .whitespace-pre-wrap';
  const SURFACE_BLOCKS='p,li,h1,h2,h3,h4,h5,h6,blockquote';
  let surfaces=new Set(), surfaceReport={};
  function surfaceMark(el,type,t){
    const nextDir=Reader.direction(t,settings.direction);
    // Empty composers retain the native placeholder direction.
    if(el.dataset.cprSurface!==type)el.dataset.cprSurface=type;
    const lang=[...t].some(c=>/\p{Script=Arabic}/u.test(c)&&/\p{Letter}/u.test(c))?'fa': /\p{Script=Latin}/u.test(t)?'en':'';
    if(lang){if(el.dataset.cprSurfaceLang!==lang)el.dataset.cprSurfaceLang=lang;}else delete el.dataset.cprSurfaceLang;
    if(nextDir&&t.trim()){if(el.dataset.cprSurfaceDir!==nextDir)el.dataset.cprSurfaceDir=nextDir;}else delete el.dataset.cprSurfaceDir;
  }
  function clearSurface(el){delete el.dataset.cprSurface;delete el.dataset.cprSurfaceDir;delete el.dataset.cprSurfaceLang;}
  function scanSurfaces(){
    const next=new Set(), stats={composers:0,composerBlocks:0,sidebarTitles:0,userTexts:0,assistantBodies:document.querySelectorAll('main [data-response-body]').length};
    const add=(e,type,t)=>{surfaceMark(e,type,t);next.add(e);};
    const excluded=e=>!!e.closest('[role="dialog"],[role="menu"],.cm-editor,[role="listbox"]');
    if(settings.enabled){
      if(settings.composerEnabled)for(const e of document.querySelectorAll(COMPOSER)){
        if(excluded(e))continue;
        stats.composers++;add(e,'composer',e.matches('textarea')?e.value:e.textContent);
        for(const b of e.querySelectorAll(SURFACE_BLOCKS)){if(!b.closest('pre,code,[contenteditable="false"]')){stats.composerBlocks++;add(b,'composer-block',b.textContent);}}
      }
      if(settings.sidebarEnabled)for(const e of document.querySelectorAll(SIDEBAR)){
        if(excluded(e))continue;stats.sidebarTitles++;add(e,'sidebar',e.textContent);
        for(const b of e.querySelectorAll('[data-marquee-content], [data-marquee-content] [dir]'))add(b,'sidebar-text',b.textContent);
      }
      if(settings.userMessages)for(const e of document.querySelectorAll(USER)){
        if(excluded(e))continue;stats.userTexts++;add(e,'user',e.textContent);
      }
    }
    for(const e of surfaces)if(!next.has(e))clearSurface(e);
    surfaces=next;surfaceReport=stats;
  }
  // Read only; never rewrite ProseMirror HTML or change selection, input events, or shortcuts.
  document.addEventListener('input',e=>{if(settings.enabled&&settings.composerEnabled&&!e.isComposing&&e.target.closest?.(COMPOSER))scanSurfaces();},true);
  document.addEventListener('compositionend',e=>{if(e.target.closest?.(COMPOSER))rescan();},true);

  function contentText(el) {
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode(n){return n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;}});
    let t='', n; while((n=walker.nextNode())) t+=' '+n.nodeValue; return t;
  }
  function mark(el) {
    if(el.closest(SKIP)) return;
    const t=contentText(el);
    const lang=[...t].some(c=>/\p{Script=Arabic}/u.test(c)&&/\p{Letter}/u.test(c))?'fa':/\p{Script=Latin}/u.test(t)?'en':'';
    if(lang)el.dataset.cprLang=lang;else delete el.dataset.cprLang;
    const d=Reader.direction(t,settings.direction);
    if(d)el.dataset.cprDir=d;else delete el.dataset.cprDir;
  }
  function clear(el){delete el.dataset.cprFallback;delete el.dataset.cprContent;delete el.dataset.cprDir;delete el.dataset.cprLang;}
  function outer(items){const set=[...new Set(items)].filter(e=>!e.closest(SKIP));return set.filter(e=>!set.some(o=>o!==e&&o.contains(e)));}
  function role(el){return el.closest(BODY)?.getAttribute('data-message-author-role')||el.closest('[data-turn="user"],[data-turn="assistant"]')?.getAttribute('data-turn')||(el.closest('[data-testid="user-message"], [data-testid="user-message-content"]')?'user':'assistant');}
  function knownRole(el){return el.closest(BODY)?.getAttribute('data-message-author-role')||el.closest('[data-turn="user"],[data-turn="assistant"]')?.getAttribute('data-turn')||(el.closest('[data-testid="user-message"], [data-testid="user-message-content"]')?'user':el.closest('[data-testid="assistant-message-content"]')?'assistant':null);}
  function fallbackBlocked(el){return !!el.closest(UI)||!!el.parentElement?.closest(SKIP)||(!el.matches('pre')&&!!el.closest(SKIP));}
  function fallbackText(el){return el.matches('pre')?el.textContent:contentText(el);}
  function collect(scope,selector){return [...(scope.matches?.(selector)?[scope]:[]),...scope.querySelectorAll(selector)];}
  function rescan(){if(timer===null)timer=setTimeout(flush,100);}
  function flush(){
    if(timer!==null){clearTimeout(timer);timer=null;}
    const candidates=new Map(), fallback=new Set(), fallbackStats={considered:0,excludedUI:0,excludedEmpty:0,excludedUnknownRole:0,skippedKnownScope:0,selected:0}, roots=[...document.querySelectorAll(BODY)], turns=[...document.querySelectorAll(TURN)];
    const main=[...document.querySelectorAll('main,[role="main"]')];
    const add=(el,source)=>{if(!el.closest(SKIP)&&(settings.userMessages||role(el)!=='user'))candidates.set(el,source);};
    const fromScope=(scope,source)=>{
      const user=role(scope)==='user';
      if(user&&!settings.userMessages)return;
      let areas=outer(collect(scope,user?MARKDOWN+', '+USER_TEXT:MARKDOWN));
      if(!areas.length){areas=outer(collect(scope,BLOCKS));if(!areas.length&&user)areas=outer(collect(scope,USER_TEXT));}
      for(const area of areas)if(!area.closest(BODY)||scope===area.closest(BODY)||scope.matches(BODY))add(area,source);
    };
    if(settings.enabled){
      roots.forEach(r=>fromScope(r,'message-role'));
      turns.filter(t=>!t.closest(BODY)&&!t.querySelector(BODY)).forEach(t=>fromScope(t,'conversation-turn'));
      for(const scope of main)for(const area of outer(collect(scope,MARKDOWN)))if(!area.closest(BODY)&&!area.closest(TURN)&&!area.querySelector(BODY)&&!area.querySelector(TURN))add(area,'main-markdown');
      // Last resort: semantic blocks in a main region without a recognized message area.
      // Do not style the entire main, generic divs, or controls. Unknown roles are
      // intentionally skipped when the user has disabled styling their own messages.
      for(const scope of main.filter(m=>!m.parentElement?.closest('main,[role="main"]'))){
        if([...candidates.keys()].some(e=>scope.contains(e)||e===scope)){fallbackStats.skippedKnownScope++;continue;}
        const eligible=[];
        for(const el of collect(scope,FALLBACK_BLOCKS)){
          fallbackStats.considered++;
          if(fallbackBlocked(el)||el.closest(BODY)||el.closest(TURN)){fallbackStats.excludedUI++;continue;}
          const r=knownRole(el);
          if(!settings.userMessages&&r!=='assistant'){fallbackStats.excludedUnknownRole++;continue;}
          if(!/[\p{Letter}\p{Number}]/u.test(fallbackText(el))&&!el.matches('pre')){fallbackStats.excludedEmpty++;continue;}
          if(el.matches('pre')&&!el.textContent.trim()){fallbackStats.excludedEmpty++;continue;}
          // A compound block containing controls must not style those controls by inheritance.
          if(el.querySelector(UI+',button,input,textarea,select,[role="button"],[role="toolbar"],form,nav,aside,header,footer')){fallbackStats.excludedUI++;continue;}
          eligible.push(el);
        }
        const set=new Set(eligible);
        for(const el of eligible){let ancestor=el.parentElement, nested=false;while(ancestor&&ancestor!==scope){if(set.has(ancestor)){nested=true;break;}ancestor=ancestor.parentElement;}if(!nested){fallback.add(el);candidates.set(el,'main-semantic-fallback');}}
      }
    }
    const next=new Set(), selected=[...outer([...candidates.keys()].filter(e=>!fallback.has(e))),...fallback];
    fallbackStats.selected=fallback.size;
    for(const area of selected){const isFallback=fallback.has(area);area.dataset.cprContent=isFallback?(knownRole(area)||'unknown'):role(area);if(isFallback)area.dataset.cprFallback='yes';else delete area.dataset.cprFallback;next.add(area);mark(area);for(const block of area.querySelectorAll(BLOCKS)){if(!block.closest(SKIP)&&(!isFallback||!fallbackBlocked(block))){next.add(block);mark(block);}}}
    for(const el of marked)if(!next.has(el))clear(el);
    // Remove obsolete area markers if a previously independent block is now nested in an area.
    const areaSet=new Set(selected);for(const el of next)if(!areaSet.has(el)){delete el.dataset.cprContent;delete el.dataset.cprFallback;}
    marked=next;
    scanSurfaces();
    detection={version:'1.2.1',messageRoles:roots.length,conversationTurns:turns.length,mainRegions:main.length,markdown:document.querySelectorAll(MARKDOWN).length,mainParagraphs:document.querySelectorAll('main p,[role="main"] p').length,fallback:fallbackStats,sources:{}};
    for(const area of selected){const k=candidates.get(area);detection.sources[k]=(detection.sources[k]||0)+1;}
  }
  function applyFont(s,force=false) {
    const id=++epoch;
    fontRun=ReaderFonts.apply(s,force).then(report=>{
      if(!report||id!==epoch)return;
      fontReport=report;
      for(const [role,family] of Object.entries(report.families))root.style.setProperty('--cpr-font-'+role,family);
    }).catch(()=>{if(id===epoch)fontReport={error:true};});
    return fontRun;
  }
  async function diagnose(force) {
    if(force)applyFont(settings,true);
    await fontRun;
    flush();
    const sample={};
    for(const [key,selector] of Object.entries({fa:'[data-cpr-content][data-cpr-lang="fa"], [data-cpr-content] [data-cpr-lang="fa"]',en:'[data-cpr-content][data-cpr-lang="en"], [data-cpr-content] [data-cpr-lang="en"]',code:'[data-cpr-content]:is(pre,code), [data-cpr-content] :is(pre,code)'})){
      const el=document.querySelector(selector);if(el){const cs=getComputedStyle(el);sample[key]={tag:el.tagName.toLowerCase(),family:cs.fontFamily,direction:cs.direction,fontSize:cs.fontSize,lineHeight:cs.lineHeight};}
    }
    for(const [key,type] of Object.entries({composer:'composer',sidebar:'sidebar',user:'user'})){
      const el=document.querySelector('[data-cpr-surface="'+type+'"]');if(el){const cs=getComputedStyle(el);sample[key]={tag:el.tagName.toLowerCase(),family:cs.fontFamily,direction:cs.direction,fontSize:cs.fontSize,lineHeight:cs.lineHeight};}
    }
    return {report:fontReport,active:settings.enabled,count:document.querySelectorAll('[data-cpr-content]').length,sample,detection,surfaces:surfaceReport};
  }
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(message?.type!=='cpr-diagnose')return;
    diagnose(!!message.force).then(reply).catch(()=>reply({error:true}));return true;
  });
  function apply(raw) {
    settings=Reader.normalize(raw);
    root.dataset.cprEnabled=settings.enabled?'yes':'no';
    root.dataset.cprDirection=settings.direction;
    root.dataset.cprAlign=settings.align;
    const vars={size:settings.size+'px',line:settings.line,paragraph:settings.paragraph+'px',list:settings.list+'px',width:settings.width+'px',weight:settings.weight,code:settings.codeSize+'px','composer-size':settings.composerSize+'px','composer-line':settings.composerLine,'sidebar-size':settings.sidebarSize+'px','sidebar-line':settings.sidebarLine};
    for(const [k,v] of Object.entries(vars))root.style.setProperty('--cpr-'+k,v);
    applyFont(settings);rescan();
  }
  new MutationObserver(records=>{if(settings.enabled&&records.length)rescan();}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-message-author-role','data-testid','data-turn','data-turn-id','data-message-content','role','hidden','aria-hidden','inert','contenteditable','data-composer-markdown','data-thread-title','data-user-message-bubble','data-marquee-text']});
  chrome.storage.local.get('readerSettings').then(r=>apply(r.readerSettings)).catch(()=>apply({}));
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.readerSettings)apply(changes.readerSettings.newValue);});
})();
