import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync} from 'fs';
const d=JSON.parse(readFileSync('datas/devices.json','utf8'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(existsSync('device'))rmSync('device',{recursive:true});
mkdirSync('device',{recursive:true});
const urls=['https://shoppingthings.github.io/','https://shoppingthings.github.io/?view=catalog'];
for(const p of d.devices){
 const url=`https://shoppingthings.github.io/device/${p.device_id}.html`;
 urls.push(url);
 const desc=[p.brand,p.model_name,p.model_code,(p.protocols||[]).join('·')].filter(Boolean).join(' ')+' — SmartThings 호환성, 색상·모델코드, 커뮤니티 리뷰를 ShoppingThings에서 확인하세요.';
 const img=(p.images||[])[0]?'https://shoppingthings.github.io/'+p.images[0].split('/').map(encodeURIComponent).join('/'):'https://shoppingthings.github.io/images/icons/general/logo_shoppingthings_512h.png';
 const colors=(p.colors||[]).map(c=>`<li>${esc(c.name)}${c.model_code?' ('+esc(c.model_code)+')':''}</li>`).join('');
 const reviews=(p.community_reviews||[]).slice(0,10).map(r=>`<li><a href="${esc(r.url)}" rel="noopener">${esc(r.title)}</a></li>`).join('');
 const ld=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.model_name,brand:p.brand?{'@type':'Brand',name:p.brand}:undefined,model:p.model_code||undefined,url,description:desc,image:img});
 writeFileSync(`device/${p.device_id}.html`,`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.model_name)} | ShoppingThings</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:title" content="${esc(p.model_name)} | ShoppingThings"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="product"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><script type="application/ld+json">${ld}<\/script></head><body><main><h1>${esc(p.model_name)}</h1><p>${esc(desc)}</p>${(p.images||[])[0]?`<img src="../${esc(p.images[0])}" alt="${esc(p.model_name)}" style="max-width:480px;width:100%">`:''}<dl><dt>브랜드</dt><dd>${esc(p.brand||'')}</dd><dt>모델코드</dt><dd>${esc(p.model_code||'')}</dd><dt>카테고리</dt><dd>${esc(p.category||'')}</dd><dt>프로토콜</dt><dd>${esc((p.protocols||[]).join(', '))}</dd></dl>${colors?`<h2>색상</h2><ul>${colors}</ul>`:''}${reviews?`<h2>커뮤니티 리뷰</h2><ul>${reviews}</ul>`:''}<p><a href="../?iotdevice=${encodeURIComponent(p.device_id)}">ShoppingThings에서 상세 보기</a> · <a href="../?view=catalog">기기 카탈로그</a></p></main></body></html>`);
}
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')+'\n</urlset>\n');
console.log(urls.length);
