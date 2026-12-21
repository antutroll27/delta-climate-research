const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await b.newPage({viewport:{width:1440,height:810}})
page.on('pageerror',console.error);page.on('console',m=>console.log(m.text().slice(0,200)))
await page.goto(pathToFileURL(path.resolve('index.html')).href)
await page.locator('.state a').click()
await page.waitForSelector('canvas',{timeout:6000})
await page.waitForTimeout(700)
await page.screenshot({path:'survey.jpg',quality:93})
await page.locator('nav button').first().click()
await page.locator('#flag').click()
console.log(await page.locator('#delta').innerText(),await page.locator('#status').innerText())
await page.setViewportSize({width:390,height:844})
await page.screenshot({path:'survey-mobile.jpg',fullPage:true})
}finally{await b.close()}
})()
