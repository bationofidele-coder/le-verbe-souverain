const vm=require('vm'),fs=require('fs');
const win={};win.window=win;win.V9={};win.document={querySelector(){return null},addEventListener(){}};win.localStorage={getItem(){return null},setItem(){}};
const ctx=vm.createContext(win);
for(const f of ['v12-content.js','v15-content.js','v16-content.js','v17-content.js','v20-vire.js','v20-content.js','v21-content.js']){
 const before=new Set(Object.keys(win));const bv=new Set(Object.keys(win.V9));
 try{vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});}catch(e){console.log(f,'ERR',e.message);}
 console.log(f,'globals:',Object.keys(win).filter(k=>!before.has(k)).join(','),'| V9:',Object.keys(win.V9).filter(k=>!bv.has(k)).join(','));
}
fs.writeFileSync(process.argv[2],JSON.stringify(win,(k,v)=>typeof v==='function'?undefined:(k==='window'?undefined:v)));
