import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=path.resolve(process.argv[2]||path.join(import.meta.dirname,'..','public'));
const ORIGIN='https://contract.place';
const original=fs.readFileSync(path.join(root,'index.html'),'utf8');
const template=original.replace(/<header id="header">[\s\S]*?<\/header>/,'<header id="header"></header>').replace(/<main id="main" tabindex="-1">[\s\S]*?<\/main>/,'<main id="main" tabindex="-1"></main>').replace(/<footer id="footer">[\s\S]*?<\/footer>/,'<footer id="footer"></footer>');
const routes=['','science','engineering','engineering/specifications','engineering/studies','reference','appendices','wiki','wiki/knowledge-contract','wiki/provenance','wiki/versioned-knowledge','research','research/anthropic','research/deepmind','research/hugging-face','research/mcp','research/stripe','research/supabase','books','repository','roadmap','journal','journal/building-a-place','docs','docs/model','docs/availability','search','lab/knowledge-journey'];
const content=fs.readFileSync(path.join(root,'content.js'),'utf8');
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const LANGS=['en','ru','zh-Hans'];
// Present only when the build compiled language renditions (see build.mjs); absent otherwise.
const renditionSource=fs.existsSync(path.join(root,'renditions.js'))?fs.readFileSync(path.join(root,'renditions.js'),'utf8'):null;
// Indexing decision per route. Everything not listed here is canonical, in the sitemap and indexable.
// noindex: pages that duplicate a paper/article under another URL (aliases) or are design-brief references, not project content.
const LAB_ROUTES=new Set(['lab/knowledge-journey']);
const EN_ONLY=new Set(['support','engineering/knowledge-supply']);
const NOINDEX=new Set([...LAB_ROUTES,'wiki/knowledge-contract','wiki/provenance','wiki/versioned-knowledge','journal/building-a-place','docs/model','references','research/anthropic','research/deepmind','research/hugging-face','research/mcp','research/stripe','research/supabase']);
// Fallback-indexing rule for the localized pages of a work (K8, docs/versioned-renditions.md section 5). ONE switch. It applies to
// builds that compiled renditions (a sidecar exists). Whether it also applies to a build without renditions, where every
// /ru/ and /zh-Hans/ reading page has an English body, is an open decision of KC-Brain; set this to true to apply it there
// (every translation is then "missing", so those pages are noindex, carry no hreflang alternate and leave the sitemap).
// Caveat (recorded): with no sidecar and this switch false, /ru and /zh-Hans English bodies stay indexable with hreflang, exactly as main does today.
const APPLY_FALLBACK_INDEXING_WITHOUT_RENDITIONS=false;
const fallbackIndexing=()=>APPLY_FALLBACK_INDEXING_WITHOUT_RENDITIONS||!!renditionSource;
// A locale counts as translated, indexed content only with a bound internal agent review in its stated scope. English always counts.
const TRANSLATED=['reviewed','partially-reviewed'];
const workOf=rest=>data.records.find(r=>r.route==='/en/'+rest.replace(/\/+$/,'')+'/');
const counts=(record,l)=>l==='en'||TRANSLATED.includes(((record.renditions||{})[l]||{state:'missing'}).state);
function journalFeedHead(route,lang){
 // Preserve the existing noindex/alias invariant: feeds are discovered only from
 // indexable home, Journal index and manifest-backed daily issue pages.
 const match=route.match(/^\/(?:en|ru|zh-Hans)(?:\/(.*))?$/);
 if(!match)return '';
 const bare=(match[1]||'').replace(/\/+$/,'');
 if(NOINDEX.has(bare)||data.aliases[bare])return '';
 if(bare!==''&&bare!=='journal'&&!(data.journal_issues||[]).some(issue=>issue.route===bare))return '';
 const title={en:'Daily journal',ru:'Ежедневный журнал','zh-Hans':'每日专栏'}[lang];
 return ['rss','atom'].map(format=>'<link rel="alternate" data-journal-feed="'+format+'" type="application/'+format+'+xml" title="Knowledge Contract Arcana — '+title+' ('+(format==='rss'?'RSS':'Atom')+')" href="'+ORIGIN+'/'+lang+'/journal/'+format+'.xml">').join('');
}
function seo(route,lang){
 if(!/^\/(?:en|ru|zh-Hans)(?:\/|$)/.test(route)&&data.reader_aliases[route.replace(/^\/|\/$/g,'')])return '<meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url='+data.reader_aliases[route.replace(/^\/|\/$/g,'')]+'">';
 const m=route.match(/^\/(?:en|ru|zh-Hans)(?:\/(.*))?$/);const rest=m&&m[1]?m[1]:'';
 // Earlier numeric addresses forward to the current document in the same interface language (the page body keeps the link).
 if(data.aliases[rest.replace(/\/+$/,'')])return '<meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=/'+lang+'/'+data.aliases[rest.replace(/\/+$/,'')]+'/">';
 const at=l=>ORIGIN+'/'+l+'/'+(rest?rest.replace(/\/+$/,'')+'/':'');
 const noindex=NOINDEX.has(rest.replace(/\/+$/,''));
 const lab=LAB_ROUTES.has(rest.replace(/\/+$/,''));
 if(noindex&&!lab)return '<meta name="robots" content="noindex,follow">';
 let alternates=LANGS;
 // /support is English-only: ru/zh-Hans render the English text with a notice, stay noindex and leave the sitemap.
 if(EN_ONLY.has(rest.replace(/\/+$/,''))){if(lang!=='en')return '<meta name="robots" content="noindex,follow">';alternates=['en'];}
 if(!lab&&fallbackIndexing()&&rest){const record=workOf(rest);
  if(record){
   if(!counts(record,lang))return '<meta name="robots" content="noindex,follow">';
   alternates=LANGS.filter(l=>counts(record,l));
  }}
 // Lab routes retain locale identity while excluded from search discovery.
 return (noindex?'<meta name="robots" content="noindex,follow">':'')+(lab?'<meta name="referrer" content="no-referrer">':'')+`<link rel="canonical" href="${at(lang)}">`+alternates.map(l=>`<link rel="alternate" hreflang="${l}" href="${at(l)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${at('en')}"><meta property="og:url" content="${at(lang)}"><meta property="og:site_name" content="Knowledge Contract Arcana">`;
}
function generate(route,lang,{sharedError=false}={}){
 const element=()=>({innerHTML:'',textContent:'',content:'',querySelector:()=>null,addEventListener(){},focus(){}});
 const els=Object.fromEntries(['#header','#main','#footer','.skip','meta[name="description"]'].map(k=>[k,element()]));
 const document={documentElement:{lang,dataset:{theme:'light'}},querySelector:s=>els[s]||null,querySelectorAll:()=>[],addEventListener(){},title:''};
 const location={pathname:route,search:'',hash:''};
 const context={document,location,URLSearchParams,Intl,Date,console,setTimeout,history:{replaceState(){}},localStorage:{getItem(){return null}},window:{addEventListener(){}}};
 vm.createContext(context);vm.runInContext(content,context);vm.runInContext(source,context);
 if(renditionSource)vm.runInContext(renditionSource,context);
 // One shared host error document must offer every supported language before JavaScript runs.
 // The normal app still selects the unknown route's locale when JavaScript is available.
 if(sharedError){
  const words=vm.runInContext('words',context);
  const escape=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const names=['English','Русский','简体中文'];
  els['#main'].innerHTML='<div class="container reading" data-shared-error="404"><div class="page-head"><h1>404</h1></div>'+LANGS.map((l,i)=>`<section lang="${l}" aria-labelledby="error-language-${l}"><h2 id="error-language-${l}">${names[i]}</h2><p class="lead">${escape(words.notFound[i])}</p><p><a class="button" href="/${l}/">${escape(words.backHome[i])}</a></p></section>`).join('')+'</div>';
 }
 const html=template.replace('<html lang="en">',`<html lang="${lang}">`).replace(/(<a class="skip" href="#main">)[\s\S]*?<\/a>/,(_,open)=>open+String(els['.skip'].textContent).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</a>').replace(/<meta name="description" content="[^"]*">/,()=>{const attr=value=>String(value||'').replace(/&(?!(?:amp|lt|gt|quot|#\d+);)/g,'&amp;').replace(/"/g,'&quot;');const head=seo(route,lang);const description=attr(els['meta[name="description"]'].content);
  // Link preview: only for pages that declare their own address.
  const preview=head.includes('property="og:url"')?`<meta property="og:type" content="website"><meta property="og:title" content="${attr(document.title)}"><meta property="og:description" content="${description}">`:'';
  return `<meta name="description" content="${description}">${head}${preview}${journalFeedHead(route,lang)}`;}).replace(/<title>.*?<\/title>/,`<title>${document.title}</title>`).replace('<header id="header"></header>',`<header id="header">${els['#header'].innerHTML}</header>`).replace('<main id="main" tabindex="-1"></main>',`<main id="main" tabindex="-1">${els['#main'].innerHTML}</main>`).replace('<footer id="footer"></footer>',`<footer id="footer">${els['#footer'].innerHTML}</footer>`);
 const bare=route.replace(/^\/(?:en|ru|zh-Hans)\/?/,'').replace(/\/$/,'');
 const record=data.records.find(r=>r.route==='/en/'+bare+'/');
 if(record){
   const author={'@type':'Person',name:'Pavel Valentov',sameAs:'https://orcid.org/0009-0001-2567-4584'};
   const rd=record.renditions&&record.renditions[lang];
   const shown=!!rd&&['reviewed','partially-reviewed','unreviewed'].includes(rd.state);
   // C9: the language-tagged object uses the localized URL; the English route lives only on translationOfWork.
   const pageUrl=ORIGIN+(shown?record.route.replace('/en/',`/${lang}/`):record.route);
   const ld={'@context':'https://schema.org','@type':record.kind==='paper'?'ScholarlyArticle':'CreativeWork',name:shown?rd.title:record.title,url:pageUrl,inLanguage:shown?lang:'en',version:data.publication.edition,license:'https://creativecommons.org/licenses/by/4.0/',author,copyrightHolder:author,isBasedOn:record.source,...(record.status?{creativeWorkStatus:record.status}:{}),...(shown?{translationOfWork:{'@type':'CreativeWork',name:record.title,url:ORIGIN+record.route,inLanguage:'en'}}:{})};
   const block='<script type="application/ld+json">'+JSON.stringify(ld).replaceAll('<','\\u003c')+'</script>';
   return html.replace('</head>',block+'</head>');
 }
 return html;
}
const data=JSON.parse(content.slice(content.indexOf('=')+1).trim().replace(/;$/,''));
for(const r of data.records)routes.push(r.route.replace(/^\/en\//,'').replace(/\/$/,''));
for(const alias of Object.keys(data.aliases)){routes.push(alias);NOINDEX.add(alias);}
for(const a of data.articles)routes.push('journal/'+a.id);
const issueDates=new Map();
for(const issue of data.journal_issues||[]){
 routes.push(issue.route);
 issueDates.set(issue.route,issue.updated??issue.date);
}
if(data.programme)routes.push('programme');
if(data.coordinated_work)routes.push('roadmap/coordinated-work');
if(data.data_compression)routes.push('data-compression');
if(data.counting_argument)routes.push('data-compression/counting-argument');
routes.push('about','references','support','engineering/knowledge-supply');
const uniqueRoutes=[...new Set(routes)];
const sitemapEntries=[{url:ORIGIN+'/'}];
for(const lang of LANGS)for(const route of uniqueRoutes){const dir=path.join(root,lang,route);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),generate(`/${lang}/${route}`,lang));
 const record=fallbackIndexing()&&route?workOf(route):null;
 const indexable=!NOINDEX.has(route)&&!(EN_ONLY.has(route)&&lang!=='en')&&!(record&&!counts(record,lang));
 if(indexable)sitemapEntries.push({url:`${ORIGIN}/${lang}/${route?route+'/':''}`,lastmod:issueDates.get(route)});}
for(const alias of Object.keys(data.reader_aliases)){const dir=path.join(root,alias);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),generate('/'+alias,'en'));}
fs.writeFileSync(path.join(root,'index.html'),generate('/en','en').replace('<link rel="canonical" href="'+ORIGIN+'/en/">','<link rel="canonical" href="'+ORIGIN+'/">').replace('<meta property="og:url" content="'+ORIGIN+'/en/">','<meta property="og:url" content="'+ORIGIN+'/">'));
fs.writeFileSync(path.join(root,'404.html'),generate('/en/not-found','en',{sharedError:true}).replace(/<link rel="canonical"[^>]*>(<link rel="alternate"[^>]*>)*<meta property="og:url"[^>]*>/,'<meta name="robots" content="noindex">'));
const sitemapRows=sitemapEntries.map(({url,lastmod})=>{
 const date=lastmod===undefined?'':`<lastmod>${lastmod}</lastmod>`;
 return `  <url><loc>${url}</loc>${date}</url>`;
});
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemapRows.join('\n')+'\n</urlset>\n');
console.log(`Prerendered ${uniqueRoutes.length*3} localized routes, root and 404; sitemap ${sitemapEntries.length} URLs.`);

