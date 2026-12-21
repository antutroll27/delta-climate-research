const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const page=await b.newPage({viewport:{width:1440,height:810},reducedMotion:'reduce'})
page.on('pageerror',err=>{console.error(err);process.exitCode=1})
const url=pathToFileURL(path.resolve('index.html')).href
await page.goto(url)
await page.evaluate(()=>document.fonts.ready)
for(let i=0;i<3;i++){
 await page.locator('nav button').nth(i).click()
 await page.screenshot({path:'preview-'+i+'.jpg',quality:92})
 await page.locator('.segment button').last().click()
 console.log(await page.locator('#details').innerText())
 await page.locator('#method').click()
}
await page.setViewportSize({width:390,height:844})
await page.screenshot({path:'mobile.jpg',fullPage:true})
}finally{await b.close()}
})()
