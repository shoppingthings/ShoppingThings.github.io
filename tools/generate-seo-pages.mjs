import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync} from 'fs';
const d=JSON.parse(readFileSync('datas/devices.json','utf8'));
const shell=readFileSync('index.html','utf8');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const redirectPath='device/index.html';
const redirect=existsSync(redirectPath)?readFileSync(redirectPath,'utf8'):null;
if(existsSync('device'))rmSync('device',{recursive:true});
mkdirSync('device',{recursive:true});
if(redirect!==null)writeFileSync(redirectPath,redirect);
const urls=['https://shoppingthings.github.io/','https://shoppingthings.github.io/?view=catalog'];
for(const p of d.devices){
 const url=`https://shoppingthings.github.io/device/${p.device_id}.html`;
 urls.push(url);
 const desc=[p.brand,p.model_name,p.model_code,(p.protocols||[]).join('·')].filter(Boolean).join(' ')+' — SmartThings 호환성, 색상·모델코드, 커뮤니티 리뷰를 ShoppingThings에서 확인하세요.';
 const img=(p.images||[])[0]?'https://shoppingthings.github.io/'+p.images[0].split('/').map(encodeURIComponent).join('/'):'https://shoppingthings.github.io/images/icons/general/logo_shoppingthings_512h.png';
 const ld=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.model_name,brand:p.brand?{'@type':'Brand',name:p.brand}:undefined,model:p.model_code||undefined,url,description:desc,image:img});
 const seo=`<title>${esc(p.model_name)} | ShoppingThings</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:title" content="${esc(p.model_name)} | ShoppingThings"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="product"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><script type="application/ld+json">${ld}<\/script><script>history.replaceState({},'', '/?iotdevice=${encodeURIComponent(p.device_id)}');<\/script><base href="../">`;
 let html=shell.replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta name="description"[^>]*>/,'').replace(/<link rel="canonical"[^>]*>/,'').replace(/<meta property="og:[^>]*>/g,'').replace('</head>',seo+'</head>');
 const noscript=`<noscript><main><h1>${esc(p.model_name)}</h1><p>${esc(desc)}</p><p>${esc(p.brand||'')} · ${esc(p.model_code||'')} · ${esc(p.category||'')} · ${esc((p.protocols||[]).join(', '))}</p>${(p.colors||[]).map(c=>`<p>${esc(c.name)} ${esc(c.model_code||'')}</p>`).join('')}${(p.community_reviews||[]).slice(0,12).map(r=>`<p><a href="${esc(r.url)}">${esc(r.title)}</a></p>`).join('')}</main></noscript>`;
 html=html.replace('</body>',noscript+'</body>');
 writeFileSync(`device/${p.device_id}.html`,html);
}
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')+'\n</urlset>\n');
console.log(urls.length);
