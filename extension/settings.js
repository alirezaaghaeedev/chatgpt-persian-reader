'use strict';
const Reader = (() => {
  const defaults = Object.freeze({enabled:true, font:'vazir', size:16, line:1.95, paragraph:12, list:6, width:860, weight:400, codeSize:13, direction:'smart', align:'natural', userMessages:true, composerEnabled:true, composerSize:15, composerLine:1.9, sidebarEnabled:true, sidebarSize:14, sidebarLine:1.55, customFont:null, englishFont:'same', codeFont:'mono', localNames:{fa:'',en:'',code:''}});
  const fonts = {vazir:'Vazirmatn, Vazir, Tahoma, Arial, sans-serif', iran:'IRANSansX, IRANSans, "Iran Sans", Tahoma, Arial, sans-serif', tahoma:'Tahoma, Arial, sans-serif', system:'system-ui, sans-serif', custom:'"CPR Custom", Vazirmatn, Tahoma, sans-serif'};
  const ranges = {size:[12,26],line:[1.3,2.7],paragraph:[0,28],list:[0,18],width:[560,1200],weight:[300,600],codeSize:[10,22],composerSize:[12,24],composerLine:[1.2,2.7],sidebarSize:[11,20],sidebarLine:[1.1,2.0]};
  function normalize(raw={}) {
    raw=raw&&typeof raw==='object'?raw:{};
    const s={...defaults};
    for (const [k,[min,max]] of Object.entries(ranges)) {const v=Number(raw[k]); if(raw[k]!=null && Number.isFinite(v)) s[k]=Math.max(min,Math.min(max,v));}
    for(const k of ['enabled','userMessages','composerEnabled','sidebarEnabled']) if(typeof raw[k]==='boolean') s[k]=raw[k];
    if(Object.hasOwn(fonts,raw.font)||raw.font==='local') s.font=raw.font;
    if(['same','system','segoe','arial','inter','local'].includes(raw.englishFont)) s.englishFont=raw.englishFont;
    if(['mono','consolas','cascadia','jetbrains','local'].includes(raw.codeFont)) s.codeFont=raw.codeFont;
    s.localNames={}; for(const role of ['fa','en','code']) s.localNames[role]=typeof raw.localNames?.[role]==='string'?raw.localNames[role].trim().slice(0,200):'';
    if(['smart','rtl','original'].includes(raw.direction)) s.direction=raw.direction;
    if(['natural','right','left'].includes(raw.align)) s.align=raw.align;
    if(raw.customFont && typeof raw.customFont.data==='string' && typeof raw.customFont.name==='string' && raw.customFont.data.length<=6000000) s.customFont=raw.customFont;
    return s;
  }
  function direction(text,mode='smart') {
    if(mode==='original') return '';
    if(mode==='rtl') return 'rtl';
    const clean=text.replace(/https?:\/\/[^\s]+/gi,'').replace(/\b[\w.+-]+@[\w.-]+\.[a-z]+\b/gi,'');
    const arabic=(clean.match(/\p{Script=Arabic}/gu)||[]).filter(c=>/\p{Letter}/u.test(c)).length;
    const latin=(clean.match(/\p{Script=Latin}/gu)||[]).length;
    if(arabic && (arabic>=3 || latin===0 || arabic>=latin*.2)) return 'rtl';
    if(latin) return 'ltr';
    const first=clean.match(/\p{Letter}/u)?.[0];
    return first ? (/\p{Script=Arabic}/u.test(first)?'rtl':'ltr') : '';
  }
  function decode(data) {return Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer;}
  return {defaults,fonts,normalize,direction,decode};
})();
