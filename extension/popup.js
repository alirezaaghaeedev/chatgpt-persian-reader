'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const specs=[['size','اندازهٔ فونت',12,26,1,'px'],['line','فاصلهٔ خطوط',1.3,2.7,.05,''],['paragraph','فاصلهٔ پاراگراف‌ها',0,28,1,'px'],['list','فاصلهٔ موارد فهرست',0,18,1,'px'],['width','حداکثر عرض متن',560,1200,20,'px'],['weight','ضخامت فونت',300,600,100,''],['codeSize','اندازهٔ کد',10,22,1,'px'],['composerSize','اندازهٔ متن تایپ',12,24,1,'px'],['composerLine','فاصلهٔ خطوط تایپ',1.2,2.7,.05,''],['sidebarSize','اندازهٔ عنوان',11,20,1,'px'],['sidebarLine','فاصلهٔ خطوط عنوان',1.1,2,.05,'']];
  let state=Reader.normalize(), renderEpoch=0, diagEpoch=0, diagTimer, lastDebug='';
  for(const [id,label,min,max,step] of specs){const row=document.createElement('label');row.className='range-row';row.htmlFor=id;const name=document.createElement('span');name.textContent=label;const out=document.createElement('output');out.id=id+'Value';const input=document.createElement('input');Object.assign(input,{id,type:'range',min,max,step});row.append(name,out,input);$(id.startsWith('composer')?'composerRanges':id.startsWith('sidebar')?'sidebarRanges':'ranges').append(row);}
  const fontLabels={vazir:'وزیرمتن / وزیر',iran:'ایران‌سنس',tahoma:'Tahoma',system:'فونت سیستم',same:'همان فونت فارسی',mono:'مونواسپیس سیستم',segoe:'Segoe UI',arial:'Arial',inter:'Inter',consolas:'Consolas',cascadia:'Cascadia Code',jetbrains:'JetBrains Mono',custom:'فایل دلخواه'};
  const roles={fa:'فارسی',en:'انگلیسی',code:'کد'};
  async function fontPreview(){
    const id=++renderEpoch; const result=await ReaderFonts.apply(state);if(!result||id!==renderEpoch)return;
    const p=$('preview');p.style.fontFamily=state.enabled?result.families.fa:'system-ui';
    p.querySelectorAll('[data-sample]').forEach(e=>e.style.fontFamily=state.enabled?(Reader.direction(e.textContent,'smart')==='ltr'?result.families.en:result.families.fa):'inherit');
    p.querySelectorAll('pre,code').forEach(e=>e.style.fontFamily=state.enabled?result.families.code:'monospace');
  }
  function render(){for(const k of ['enabled','userMessages','composerEnabled','sidebarEnabled'])$(k).checked=state[k];for(const k of ['font','englishFont','codeFont','direction','align'])$(k).value=state[k];for(const [id,,,,,unit] of specs){$(id).value=state[id];$(id+'Value').textContent=state[id]+unit;}
    for(const [role,key] of Object.entries({fa:'font',en:'englishFont',code:'codeFont'})){$(role+'LocalWrap').hidden=state[key]!=='local';if(document.activeElement!==$(role+'Local'))$(role+'Local').value=state.localNames[role];}
    $('fontName').textContent=state.customFont?.name||'فونت‌های نصب‌شده در سیستم هم قابل استفاده‌اند.';$('removeFont').disabled=!state.customFont;
    const p=$('preview');Object.assign(p.style,{fontSize:(state.enabled?state.size:14)+'px',lineHeight:state.enabled?state.line:1.6,fontWeight:state.enabled?state.weight:400});
    p.querySelectorAll('[data-sample]').forEach(e=>{e.dir=state.enabled?Reader.direction(e.textContent,state.direction)||'auto':'auto';e.style.textAlign=state.enabled&&state.align!=='natural'?state.align:'start';e.style.marginBlockEnd=(e.tagName==='LI'?state.list:state.paragraph)+'px';});p.querySelectorAll('pre,code').forEach(e=>e.style.fontSize=state.codeSize+'px');fontPreview().catch(()=>{});
  }
  function scheduleDiagnose(){clearTimeout(diagTimer);diagTimer=setTimeout(()=>diagnose(false),300);}
  async function diagnose(force){
    const id=++diagEpoch;$('pageStatus').textContent='در حال بررسی صفحه…';$('fontResults').replaceChildren();$('mixedNote').textContent='';$('debugInfo').textContent='';lastDebug='';
    try{
      await write;
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.id)throw Error('no active tab');
      const d=await chrome.tabs.sendMessage(tab.id,{type:'cpr-diagnose',force});if(id!==diagEpoch)return;
      lastDebug=JSON.stringify(d,null,2);$('debugInfo').textContent=lastDebug;
      if(d.error||d.report?.error||!d.report){$('pageStatus').textContent='خطا در بررسی فونت. دوباره امتحان کنید.';return;}
      if(!d.active){$('pageStatus').textContent='افزونه غیرفعال است.';return;}
      $('pageStatus').textContent=d.count?`افزونه فعال است · ${d.count} بخش پیام شناسایی شد`:'فونت بررسی شد؛ هیچ بخش پیام شناسایی نشد. گزارش عیب‌یابی را کپی کنید.';
      if(d.detection?.fallback?.selected)$('pageStatus').textContent+=` · حالت سازگاری (${d.detection.fallback.selected})`;
      else if(d.detection?.fallback?.excludedUnknownRole&&!d.count)$('pageStatus').textContent+=' برای حالت سازگاری، نمایش پیام‌های کاربر را فعال کنید.';
      if(d.surfaces)$('pageStatus').textContent+=` · تایپ: ${d.surfaces.composers} · عنوان‌ها: ${d.surfaces.sidebarTitles} · پیام‌های من: ${d.surfaces.userTexts}`;
      for(const [role,r] of Object.entries(d.report.roles)){
        const row=document.createElement('div');row.className='font-result';row.dataset.state=r.status;
        const title=document.createElement('strong');title.textContent=roles[role]+' · '+(fontLabels[r.requested]||r.requested||'نام مشخص نشده');
        const msg=document.createElement('span');msg.textContent=r.status==='loaded'?'✓ بارگذاری موفق: '+r.detail:r.status==='fallback'?'⚠ فونت در دسترس نیست؛ فونت جایگزین فعال است':r.status==='same'?'↳ از تنظیم فارسی استفاده می‌کند':'✓ خانوادهٔ عمومی مرورگر (انتخاب خودکار)';
        row.append(title,msg);$('fontResults').append(row);
      }
      if(state.englishFont!=='same')$('mixedNote').textContent=d.report.mixedLatin?'فونت انگلیسی روی حروف لاتین داخل متن فارسی نیز اعمال می‌شود.':'فونت انگلیسی روی بندهای انگلیسی اعمال می‌شود؛ حروف داخل بند ترکیبی ممکن است از فونت فارسی استفاده کنند.';
    }catch(e){if(id!==diagEpoch)return;$('pageStatus').textContent='صفحه در دسترس نیست؛ یک تب ChatGPT باز کنید و آن را Refresh کنید.';lastDebug=String(e);$('debugInfo').textContent=lastDebug;}
  }
  $('diagnose').addEventListener('click',()=>diagnose(true));
  $('copyDebug').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(lastDebug);$('status').textContent='گزارش کپی شد';}catch{$('status').textContent='کپی خودکار ممکن نیست؛ گزارش را دستی انتخاب کنید.';}});
  $('listFonts').addEventListener('click',async()=>{
    const el=$('listStatus');try{if(typeof window.queryLocalFonts!=='function')throw Error('unsupported');const fonts=await window.queryLocalFonts();const names=[...new Set(fonts.map(f=>f.fullName||f.postscriptName||f.family))].sort();const list=$('installedFonts');list.replaceChildren();for(const name of names){const o=document.createElement('option');o.value=name;list.append(o);}el.textContent=`${names.length} نام پیدا شد؛ گزینهٔ «نام فونت نصب‌شده» را انتخاب کنید و نام را بنویسید یا از پیشنهادها انتخاب کنید.`;}catch{el.textContent='فهرست فونت‌ها در دسترس نیست یا اجازه داده نشد. نام دقیق فونت را دستی وارد کنید.';}
  });
  let write=Promise.resolve();function save(){const snapshot={...state};$('status').textContent='در حال ذخیره…';write=write.catch(()=>{}).then(()=>chrome.storage.local.set({readerSettings:snapshot})).then(()=>{$('status').textContent='ذخیره شد';scheduleDiagnose();}).catch(()=>{$('status').textContent='خطا در ذخیره';});}
  function change(k,v){state=Reader.normalize({...state,[k]:v});render();save();}
  chrome.storage.local.get('readerSettings').then(r=>{state=Reader.normalize(r.readerSettings);render();diagnose(false);}).catch(()=>{render();diagnose(false);});
  for(const [id] of specs)$(id).addEventListener('input',e=>change(id,Number(e.target.value)));
  for(const k of ['font','englishFont','codeFont','direction','align'])$(k).addEventListener('change',e=>change(k,e.target.value));for(const k of ['enabled','userMessages','composerEnabled','sidebarEnabled'])$(k).addEventListener('change',e=>change(k,e.target.checked));
  for(const role of ['fa','en','code'])$(role+'Local').addEventListener('change',e=>change('localNames',{...state.localNames,[role]:e.target.value}));
  $('fontFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(!/\.(woff2?|ttf|otf)$/i.test(f.name)||f.size>4*1024*1024)throw Error('فایل فونت باید کمتر از ۴ مگابایت باشد');const buffer=await f.arrayBuffer();const test=new FontFace('CPR Validation',buffer);await test.load();let binary='';const bytes=new Uint8Array(buffer);for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));state=Reader.normalize({...state,font:'custom',customFont:{name:f.name,data:btoa(binary)}});render();save();}catch(err){$('status').textContent=err.message||'فونت نامعتبر';}finally{e.target.value='';}});
  $('removeFont').addEventListener('click',()=>{state=Reader.normalize({...state,customFont:null,font:state.font==='custom'?'vazir':state.font});render();save();});$('reset').addEventListener('click',()=>{state=Reader.normalize({...Reader.defaults,customFont:state.customFont});render();save();});
})();
