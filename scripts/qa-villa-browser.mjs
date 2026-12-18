import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright-core";

const output="qa-screenshots";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({
 executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",
 headless:true,
 args:["--no-sandbox","--disable-webgl","--disable-gpu","--use-gl=disabled"]
});
let total=0;
function check(name,condition){
 assert.ok(condition,name);
 console.log("PASS:",name);
 total++;
}
const wait=async page=>page.waitForSelector("#adventure.home .va-home",{timeout:20000});
async function openHome(page){
 await page.goto("http://127.0.0.1:8077/villa-algodon-2-0.html",{waitUntil:"domcontentloaded"});
 await wait(page);
}
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 let errors=[];page.on("pageerror",error=>errors.push(error.message));
 await openHome(page);
 check("Portada Storybook visible",await page.locator(".va-home").isVisible());
 check("Menú principal con cuatro secciones",await page.locator(".va-feature-grid .va-tile").count()===4);
 check("Seis accesos secundarios",await page.locator(".va-mini-grid .va-tile").count()===6);
 check("Casa SVG ilustrada",await page.locator(".va-scene svg.va-illustration").count()===1);
 check("Botón para empezar aventura",await page.getByRole("button",{name:/Empezar aventura|Continuar aventura/i}).count()===1);
 check("Acceso Mi casa y decoración",await page.getByRole("button",{name:/Mi casa y decoración/i}).count()===1);
 let main=await page.locator(".va-main").boundingBox(),header=await page.locator("#adventure>header").boundingBox();
 check("Menú no tapa la cabecera",main&&header&&main.y>header.y+header.height-16);
 await page.screenshot({path:output+"/menu-escritorio.png",fullPage:true,animations:"disabled"});
 await page.locator(".va-feature-grid .va-tile").nth(2).click();
 check("Minijuegos abren su sección",await page.locator("#adventure.mini").count()===1);
 check("Minijuegos conservados (12)",await page.locator("#adventure.mini button.friend").count()===12);
 await page.locator("#adventure>header button").first().click();await wait(page);
 await page.locator(".va-feature-grid .va-tile").first().click();
 await page.waitForSelector("#villa-lite",{timeout:20000});
 check("Editor 2D accesible",await page.locator("#villa-lite").count()===1);
 await page.waitForSelector("#lite-dialog",{timeout:10000});
 check("Pueblo abierto con 25 lugares",await page.locator("#lite-places button").count()===25);
 await page.locator("#lite-places button").filter({hasText:"Cafetería"}).first().click();
 check("Visita a Cafetería",await page.locator("#lite-location").innerText().then(x=>x.includes("Cafetería")));
 await page.locator("#lite-back").click();await wait(page);
 await page.locator(".va-feature-grid .va-tile").nth(1).click();
 await page.waitForSelector("#lite-dialog",{timeout:10000});
 check("Diario con ocho capítulos",await page.locator("#lite-chapter-list section").count()===8);
 await page.locator("#lite-dialog-close").click();
 await page.locator("#lite-back").click();await wait(page);
 await page.getByRole("button",{name:/Empezar aventura|Continuar aventura/i}).click();
 check("Continuación/intro funciona",await page.locator("#adventure.intro,#adventure.game").count()===1);
 check("Sin errores de ejecución",errors.length===0||errors.every(e=>e.includes("WebGL")||e.includes("THREE.WebGL")));
 await page.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await openHome(mobile);
 check("Menú visible en móvil",await mobile.locator(".va-home").isVisible());
 check("Opciones principales visibles en móvil",await mobile.locator(".va-feature-grid .va-tile").count()===4);
 const horizontal=await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3);
 check("Sin desbordamiento horizontal en móvil",!horizontal);
 await mobile.screenshot({path:output+"/menu-movil.png",fullPage:true,animations:"disabled"});
 await mobile.close();
 console.log("VERIFICACIONES COMPLETADAS:",total);
}catch(error){console.error("BROWSER QA FAILED:",error.stack||error);process.exitCode=1}
finally{await browser.close()}
