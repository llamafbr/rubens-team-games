import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright-core";

const output="qa-screenshots";await mkdir(output,{recursive:true});
const browser=await chromium.launch({
 executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",headless:true,
 args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader",
       "--enable-unsafe-swiftshader","--enable-webgl","--ignore-gpu-blocklist",
       "--disable-dev-shm-usage","--disable-features=Vulkan"]
});
let total=0;
function check(name,condition){assert.ok(condition,name);console.log("PASS:",name);total++}
const base="http://127.0.0.1:8077/villa-algodon-2-0.html";
const office=async page=>{
 await page.waitForTimeout(900);
 let found=await page.evaluate(()=>Boolean(document.getElementById("va-agency-office")));
 if(!found){await page.waitForTimeout(8500);found=await page.evaluate(()=>Boolean(document.getElementById("va-agency-office")))}
 if(!found)throw new Error("La oficina 3D no apareció");
};
try{
 const page=await browser.newPage({viewport:{width:1200,height:720},deviceScaleFactor:1});
 await page.addInitScript(()=>localStorage.setItem("dhd2-prefs",JSON.stringify({quality:"bajo",volume:0,still:true,contrast:false})));
 let errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.goto(base,{waitUntil:"domcontentloaded"});
 try{await office(page)}catch(error){
  console.log("BOOT DIAGNOSTIC",JSON.stringify(await page.evaluate(()=>({
   hasOffice:!!document.querySelector("#va-agency-office"),
   officeStyles:(()=>{let el=document.querySelector("#va-agency-office");if(!el)return null;
    let r=el.getBoundingClientRect(),c=getComputedStyle(el),u=el.parentElement;return{
      rect:{x:r.x,y:r.y,w:r.width,h:r.height},display:c.display,visibility:c.visibility,opacity:c.opacity,
      parent:u?.id,parentDisplay:u?getComputedStyle(u).display:null,parentVisibility:u?getComputedStyle(u).visibility:null,
      html:el.outerHTML.slice(0,200),hidden:el.hidden
    }})(),
   no3d:document.querySelector("#villa-3d-unavailable")?.innerText?.slice(0,600)||null,
   visible:document.body.innerText.slice(0,600),
   context:!!document.createElement("canvas").getContext("webgl2"),
   canvas:!!document.querySelector("#view"),
   hasStudio:typeof window.openStudio,
   hasApi:typeof window.villaAgencyShowOffice
  }))));
  console.log("PAGE ERRORS",JSON.stringify(errors));
  await page.screenshot({path:output+"/diagnostico-webgl.png",fullPage:true});
  throw error;
 }
 check("Inicio en agencia profesional 3D",await page.evaluate(()=>{let p=document.querySelector(".va-agency-panel");return !!p&&p.getBoundingClientRect().width>100}));
 check("El juego no carga editor 2D",await page.locator("#villa-lite").count()===0);
 check("No aparece aviso por GPU",await page.locator("#villa-3d-unavailable").count()===0);
 check("Canvas real de Three.js",await page.locator("canvas#view").count()===1);
 check("WebGL2 real disponible",await page.evaluate(()=>!!document.querySelector("#view").getContext("webgl2")));
 check("Nombre de la empresa",await page.locator(".va-agency-brand").innerText().then(x=>x.includes("Cotton")));
 check("Dieciséis vecinos",await page.locator(".va-client-card").count()===16);
 check("Al menos tres clientes iniciales",await page.locator(".va-client-card:not(.va-locked)").count()>=3);
 await page.screenshot({path:output+"/agencia-escritorio-3d.png",fullPage:true,animations:"disabled"});
 await page.locator(".va-client-card:not(.va-locked) .va-client-cta").first().click();
 await page.waitForSelector(".va-editor-header",{timeout:15000});
 check("Encargo abre habitación 3D",await page.locator(".va-editor-header").isVisible());
 check("Catálogo contiene muebles tridimensionales",await page.locator("#list .item").count()>4);
 check("Se reconoce al cliente",await page.locator(".va-editor-client").innerText().then(x=>x.includes("Miel")));
 await page.screenshot({path:output+"/casa-encargo-3d.png",fullPage:true,animations:"disabled"});
 await page.locator("#list .item").first().click();
 await page.waitForSelector("#tools",{timeout:6000});
 await page.getByRole("button",{name:"Confirmar"}).click();
 check("Colocación 3D real aumenta muebles",await page.locator(".va-editor-progress").innerText().then(x=>x.includes("1 / 5")));
 await page.getByRole("button",{name:"Guardar casa"}).click();
 await page.getByRole("button",{name:"Mi agencia"}).click();
 await office(page);
 check("Tablón muestra proyecto en curso",await page.locator(".va-agency-current").count()===1);
 await page.reload({waitUntil:"domcontentloaded"});await office(page);
 check("Encargo persiste tras recargar",await page.locator(".va-agency-current").count()===1);
 await page.getByRole("button",{name:/Seguir diseñando/i}).click();
 await page.waitForSelector(".va-editor-header",{timeout:20000});
 check("La casa guarda el mueble 3D",await page.locator(".va-editor-progress").innerText().then(x=>x.includes("1 / 5")));
 await page.getByRole("button",{name:"Evaluar y entregar"}).click();
 check("La evaluación lee los muebles reales",await page.locator("#dialog").innerText().then(x=>x.includes("Gasto estimado:")));
 await page.getByRole("button",{name:/Cerrar/i}).last().click();
 // Completar un encargo real usando muebles modelados en la escena 3D.
 for(let i=2;i<=5;i++){
  await page.locator("#list .item").first().click();
  await page.waitForSelector("#tools",{timeout:8000});
  await page.getByRole("button",{name:"Confirmar"}).click();
  check("Mueble 3D colocado "+i+"/5",await page.locator(".va-editor-progress").innerText().then(x=>x.includes(i+" / 5")));
 }
 await page.getByRole("button",{name:"Evaluar y entregar"}).click();
 check("Proyecto de cinco muebles habilitado para cobrar",await page.getByRole("button",{name:/Entregar casa y cobrar/i}).count()===1);
 await page.getByRole("button",{name:/Entregar casa y cobrar/i}).click();
 check("La empresa abona el proyecto",await page.locator("#dialog").innerText().then(x=>x.includes("Honorarios:")));
 await page.getByRole("button",{name:/Volver a mi agencia/i}).click();
 await office(page);
 check("Una casa entregada registrada",await page.locator(".va-job-summary strong").first().innerText().then(x=>x==="1"));
 await page.reload({waitUntil:"domcontentloaded"});await office(page);
 check("El progreso laboral persiste al reiniciar",await page.locator(".va-job-summary strong").first().innerText().then(x=>x==="1"));
 check("Sin errores de ejecución",errors.length===0);
 await page.close();

 const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await mobile.addInitScript(()=>localStorage.setItem("dhd2-prefs",JSON.stringify({quality:"bajo",volume:0,still:true,contrast:false})));
 await mobile.goto(base,{waitUntil:"domcontentloaded"});await office(mobile);
 check("Oficina 3D visible en móvil",await mobile.locator(".va-agency-panel").isVisible());
 check("Se puede desplazar por el tablón",await mobile.locator(".va-client-board").count()===1);
 check("Móvil sin desplazamiento horizontal",await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
 await mobile.screenshot({path:output+"/agencia-movil-3d.png",fullPage:true,animations:"disabled"});
 await mobile.close();
 console.log("VERIFICACIONES COMPLETADAS:",total);
}catch(error){console.error("BROWSER QA FAILED:",error.stack||error);process.exitCode=1}
finally{await browser.close()}
