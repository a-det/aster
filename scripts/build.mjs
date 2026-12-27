import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const html=readFileSync('index.html','utf8').replace(/src="(src\/[^"]+\.mp4)"/g,
 (_,path)=>'src="data:video/mp4;base64,'+readFileSync(path).toString('base64')+'"');
const css=readFileSync('src/style.css','utf8').replace(/url\(([^()]+)\.(png|svg|jpg)\)/g,(_,name,ext)=>{
 const mime=ext==='svg'?'svg+xml':ext==='jpg'?'jpeg':'png';
 const data=readFileSync('src/'+name+'.'+ext).toString('base64');
 return 'url(data:image/'+mime+';base64,'+data+')';
});
const engine=['window','takeaway','engine','rewind','night','redactor'].map(name=>readFileSync('src/'+name+'.js','utf8')).join('\n').replace(/^import .*?;\n/gm,'').replace(/^export /gm,'');
const app=readFileSync('src/app.js','utf8').replace(/^import .*?;\n/gm,'');
const output=html.replace('<head>','<head><!-- Fluent UI System Icons\n'+readFileSync('src/icons/LICENSE.txt','utf8')+'-->').replace('<link rel="stylesheet" href="src/style.css">',()=>`<style>${css}</style>`).replace(/<script type="module">[\s\S]*?<\/script>/,()=>`<script>(()=>{\n${engine}\n${app}\n})();</script>`);
mkdirSync('dist',{recursive:true});
writeFileSync('dist/index.html',output);
console.log('Built dist/index.html — self-contained, no server or dependencies required.');
