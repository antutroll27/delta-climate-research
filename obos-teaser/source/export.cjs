const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs')
async function capture(){
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await b.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'})
 page.on('pageerror',e=>{throw e})
 for(const hud of [false,true]){
 const folder=hud?'unreal/hud':'frames'
 fs.mkdirSync(folder,{recursive:true})
 await page.goto(pathToFileURL(path.resolve('index.html')).href+'?film'+(hud?'&alpha&hud':''))
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 let last=''
 for(let i=0;i<432;i++){
   const file=folder+'/'+String(i).padStart(4,'0')+(hud?'.png':'.jpg')
   const t=i/24
   // Static parts of each transparent shot are held.
   if(hud&&i%144>14&&i%144<137&&![192,240,360].includes(i))fs.copyFileSync(last,file)
   else{
    await page.evaluate(t=>window.frame(t),t)
    await page.screenshot(hud?{path:file,omitBackground:true}:{path:file,quality:94})
   }
   last=file
   if(i%72===0)console.log(folder,i)
 }
 }
}finally{await b.close()}
}
capture().catch(e=>{console.error(e);process.exitCode=1})
