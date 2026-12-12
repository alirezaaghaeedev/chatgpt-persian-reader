'use strict';
// Only probes explicitly chosen font names; no network or font enumeration until requested.
const ReaderFonts=(()=>{
  const local=(...names)=>names;
  const choices={
    vazir:local('Vazirmatn Regular','Vazirmatn-Regular','Vazirmatn','Vazir Regular','Vazir-Regular','Vazir'),
    iran:local('IRANSansX Regular','IRANSansX-Regular','IRANSansX','IRANSans Regular','IRANSans-Regular','IRANSans','Iran Sans'),
    tahoma:local('Tahoma','Tahoma Regular'),
    segoe:local('Segoe UI','SegoeUI','Segoe UI Regular'),
    arial:local('Arial','ArialMT','Arial Regular'),
    inter:local('Inter Regular','Inter-Regular','Inter'),
    consolas:local('Consolas','Consolas Regular'),
    cascadia:local('Cascadia Code Regular','CascadiaCode-Regular','Cascadia Code'),
    jetbrains:local('JetBrains Mono Regular','JetBrainsMono-Regular','JetBrains Mono'),
  };
  const faFallback='Tahoma, Arial, sans-serif', enFallback='system-ui, Arial, sans-serif', codeFallback='ui-monospace, SFMono-Regular, Consolas, monospace';
  const quote=s=>'"'+s.replace(/["\\\n\r\f]/g,c=>'\\'+c.codePointAt(0).toString(16)+' ')+'"';
  const latin='U+0041-005A,U+0061-007A,U+00C0-024F,U+1E00-1EFF';
  const roleKeys={fa:'font',en:'englishFont',code:'codeFont'};
  let generation=0, faces=[], lastKey=null, current=null;
  function wanted(s,role){const k=s[roleKeys[role]];return k==='local'?s.localNames[role]||'':k;}
  async function loadFace(name,source,descriptors={}){
    const face=new FontFace(name,source,descriptors);await face.load();return face;
  }
  async function localFace(alias,names,descriptors={}){
    for(const name of names){try{return {face:await loadFace(alias,`local(${quote(name)})`,descriptors),name};}catch{}}
    return null;
  }
  async function resolve(s,role,tag){
    const key=s[roleKeys[role]], requested=wanted(s,role), fallback=role==='fa'?faFallback:role==='en'?enFallback:codeFallback;
    const result={role,requested,status:'fallback',family:fallback,faces:[],source:null,detail:''};
    if(key==='same'){result.status='same';return result;}
    if(key==='system'||key==='mono'){result.status='generic';result.family=key==='mono'?codeFallback:enFallback;return result;}
    const alias=`CPR ${role} ${tag}`;
    if(key==='custom'){
      if(!s.customFont?.data){result.detail='no-file';return result;}
      result.requested=s.customFont.name;
      try{const source=Reader.decode(s.customFont.data); const face=await loadFace(alias,source,{weight:'100 900'});result.faces.push(face);result.family=quote(alias)+', '+fallback;result.status='loaded';result.source='file';result.detail=s.customFont.name;return result;}catch{result.detail='invalid-file';return result;}
    }
    const names=key==='local'?(requested?[requested]:[]):(choices[key]||[]);
    const found=await localFace(alias,names);
    if(!found){result.detail='not-found';return result;}
    result.faces.push(found.face);result.status='loaded';result.source='local';result.detail=found.name;result.family=quote(alias)+', '+fallback;
    // Use real named weights when available, otherwise the browser may synthesize them.
    if(key!=='local'&&role!=='code'){
      const base=found.name.replace(/(?:[ -]?Regular)$/i,'');
      const variants=await Promise.all([[300,'Light'],[500,'Medium'],[600,'SemiBold'],[700,'Bold']].map(([weight,suffix])=>localFace(alias,[`${base} ${suffix}`,`${base}-${suffix}`],{weight:String(weight)})));
      for(const v of variants)if(v)result.faces.push(v.face);
    }
    if(role==='en'){
      const latinAlias=`CPR Latin ${tag}`;
      const narrow=await localFace(latinAlias,[found.name],{unicodeRange:latin});
      if(narrow){result.faces.push(narrow.face);result.latin=quote(latinAlias);}
    }
    return result;
  }
  function snapshot(r){return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,{requested:v.requested,status:v.status,source:v.source,detail:v.detail,family:v.family}]));}
  function apply(s,force=false){
    const key=JSON.stringify([s.font,s.englishFont,s.codeFont,s.localNames,s.customFont,s.enabled]);
    if(!force&&key===lastKey&&current)return current;
    lastKey=key;const tag=++generation;
    current=(async()=>{
      if(!s.enabled){for(const f of faces)document.fonts.delete(f);faces=[];return {disabled:true,roles:{},families:{fa:faFallback,en:enFallback,code:codeFallback}};}
      const [fa,en,code]=await Promise.all(['fa','en','code'].map(role=>resolve(s,role,tag)));
      if(tag!==generation)return null;
      for(const f of faces)document.fonts.delete(f);
      faces=[...fa.faces,...en.faces,...code.faces];for(const f of faces)document.fonts.add(f);
      if(en.status==='same')en.family=fa.family;
      const families={fa:(en.latin?en.latin+', ':'')+fa.family,en:en.status==='same'?fa.family:en.family,code:code.family};
      return {disabled:false,roles:snapshot({fa,en,code}),families,mixedLatin:!!en.latin};
    })();
    return current;
  }
  return {apply};
})();
