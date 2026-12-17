import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const css=readFileSync('src/style.css','utf8').replace(/url\(([^()]+)\.(png|svg|jpg|webp)\)/g,(_,name,ext)=>{
 const mime=ext==='svg'?'svg+xml':ext==='jpg'?'jpeg':ext;
 const data=readFileSync('src/'+name+'.'+ext).toString('base64');
 return 'url(data:image/'+mime+';base64,'+data+')';
});
const pickup=Array.from({length:74},(_,i)=>'data:image/webp;base64,'+readFileSync('src/pickup/'+(i+1)+'.webp').toString('base64'));
const engine=['engine','night','redactor','pickup'].map(name=>readFileSync('src/'+name+'.js','utf8')).join('\n').replace(/^export /gm,'').replace(/\/\* pickup frames \*\/ Array.from.*?;/,()=> JSON.stringify(pickup)+';');
const app=readFileSync('src/app.js','utf8').replace(/^import .*?;\n/gm,'');
const output=html.replace('<head>','<head><!-- Fluent UI System Icons\n'+readFileSync('src/icons/LICENSE.txt','utf8')+'-->').replace('<link rel="stylesheet" href="src/style.css">',()=>`<style>${css}</style>`).replace(/<script type="module">[\s\S]*?<\/script>/,()=>`<script>(()=>{\n${engine}\n${app}\n})();</script>`);
mkdirSync('dist',{recursive:true});
writeFileSync('dist/index.html',output);
console.log('Built dist/index.html — self-contained, no server or dependencies required.');
