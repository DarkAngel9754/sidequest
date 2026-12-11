const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8').replace(/<metadata>[\s\S]*<\/metadata>/,'');
const defs=src.match(/<defs>[\s\S]*?<\/defs>/)[0];
const inner=src.replace(/^[\s\S]*?<\/defs>/,'').replace(/<\/svg>\s*$/,'');
const fgInner=inner.replace(/<rect[^>]*\/>/,'');
const S=(b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${defs}${b}</svg>`;
const out={
 full:S(inner),
 round:S(`<clipPath id="c"><circle cx="256" cy="256" r="256"/></clipPath><g clip-path="url(#c)">${inner}</g>`),
 bg:S('<rect width="512" height="512" fill="url(#g)"/>'),
 fg:S(`<g transform="translate(256 256) scale(0.6) translate(-262 -228)">${fgInner}</g>`),
};
const sizes={mdpi:[48,108],hdpi:[72,162],xhdpi:[96,216],xxhdpi:[144,324],xxxhdpi:[192,432]};
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 for(const [d,[l,a]] of Object.entries(sizes)){const dir=process.argv[3]+'/mipmap-'+d;fs.mkdirSync(dir,{recursive:true});
  for(const [k,f,s] of [['full','ic_launcher.png',l],['round','ic_launcher_round.png',l],['bg','ic_launcher_background.png',a],['fg','ic_launcher_foreground.png',a]]){
   await p.setViewportSize({width:s,height:s});
   await p.setContent(`<html><body style="margin:0;background:transparent">${out[k].replace('width="512" height="512"',`width="${s}" height="${s}"`)}</body></html>`);
   await p.screenshot({path:dir+'/'+f,omitBackground:true,clip:{x:0,y:0,width:s,height:s}});}}
 // preview of adaptive composite in circle mask
 await p.setViewportSize({width:432,height:432});
 await p.setContent(`<body style="margin:0;background:#fff"><div style="width:432px;height:432px;position:relative;overflow:hidden;clip-path:circle(144px at 216px 216px)">${out.bg.replace('width="512" height="512"','width="432" height="432" style="position:absolute"')}${out.fg.replace('width="512" height="512"','width="432" height="432" style="position:absolute"')}</div></body>`);
 await p.screenshot({path:process.argv[4]});await b.close()})();
