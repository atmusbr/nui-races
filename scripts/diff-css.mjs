import { readFile } from "node:fs/promises";
import path from "node:path";
const root=path.resolve(import.meta.dirname,"..");
const parse=css=>{const rules=[];let start=0,depth=0;for(let i=0;i<css.length;i++){if(css[i]==="{"){if(depth++===0){const selector=css.slice(start,i).trim();start=i+1;rules.push([selector,""])} }else if(css[i]==="}"&&--depth===0){rules.at(-1)[1]=css.slice(start,i).trim();start=i+1}}return rules};
const target=parse(await readFile(path.join(root,"_updated/style.css"),"utf8"));const built=parse(await readFile(path.resolve(root,"../web/style.css"),"utf8"));
const map=list=>new Map(list.map(([s,b])=>[s,b]));const t=map(target),b=map(built);const missing=[...t.keys()].filter(k=>!b.has(k));const extra=[...b.keys()].filter(k=>!t.has(k));const changed=[...t.keys()].filter(k=>b.has(k)&&t.get(k)!==b.get(k));
console.log(JSON.stringify({target:target.length,built:built.length,missing,extra,changed},null,2));
