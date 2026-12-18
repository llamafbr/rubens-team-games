import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright-core";

// This suite runs on the repository's GitHub Actions runner with real WebGL2.
// It exercises the shipped UI; it does not substitute a DOM fixture or inject game state.
const output="qa-screenshots";await mkdir(output,{recursive:true});
const base=process.env.VILLA_QA_URL||"http://127.0.0.1:8077/villa-algodon-2-1.html";
const browser=await chromium.launch({
 executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",headless:true,
 args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader",
       "--enable-unsafe-swiftshader","--enable-webgl","--ignore-gpu-blocklist",
       "--disable-dev-shm-usage","--disable-features=Vulkan"]
});
let total=0,currentPage;
const errors=[];
function check(name,condition){assert.ok(condition,name);console.log("PASS:",name);total++}
const button=(page,name)=>page.getByRole("button",{name,exact:true});
const office=page=>page.waitForSelector("#va-agency-office .va-agency-panel",{state:"visible",timeout:90000});
const editor=page=>page.waitForSelector(".va-editor-header",{state:"visible",timeout:60000});
const stored=(page,key)=>page.evaluate(key=>JSON.parse(localStorage.getItem("dhd2-"+key)),key);
const house=(page,id)=>stored(page,"agency-client-"+id);
const floorObjects=state=>(state.floors?.length?state.floors:[state]).map(f=>f.list);
const furnitureCount=async(page,count)=>{
 await page.waitForFunction(count=>document.querySelector(".va-editor-progress b")?.textContent.trim()===count+" muebles",count,{timeout:20000});
};
async function prepare(page,label){
 currentPage=page;page.setDefaultTimeout(25000);page.setDefaultNavigationTimeout(90000);
 page.on("pageerror",error=>errors.push(label+": "+error.message));
 await page.addInitScript(()=>localStorage.setItem("dhd2-prefs",JSON.stringify({quality:"bajo",volume:0,still:true,contrast:false})));
 await page.goto(base,{waitUntil:"domcontentloaded"});await office(page);
}
async function signContract(page,name){
 await page.waitForSelector("#va-designer-name");
 await page.locator("#va-designer-name").fill(name);
 await page.locator("#va-contract-agree").check();
 await button(page,"Firmar y comenzar").click();await editor(page);
 check("Contrato firmado y guardado: "+name,(await stored(page,"agency-company")).designerName===name);
}
async function chooseFurniture(page,id,search){
 await page.locator("#search").fill(search);
 await page.locator('#list .item[data-id="'+id+'"]').click();
 await button(page,"Confirmar").waitFor({state:"visible"});
}
async function confirmFurniture(page,expected){
 await button(page,"Confirmar").click();
 // A rejected placement leaves the confirmation button visible. Do not count a pending item.
 await page.waitForFunction(()=>!document.querySelector("#ok"),null,{timeout:20000});
 await furnitureCount(page,expected);
 check("Mueble 3D confirmado: "+expected,true);
}
async function addFurniture(page,expected,id=605,search="Mesa familiar"){
 await chooseFurniture(page,id,search);await confirmFurniture(page,expected);
}
async function goOffice(page){await button(page,"Mi agencia").click();await office(page)}
async function actionFits(page,name){
 return button(page,name).evaluate(el=>{
  const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return r.width>0&&r.height>0&&r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&!!hit&&el.contains(hit);
 });
}
try{
 const page=await browser.newPage({viewport:{width:1200,height:720},deviceScaleFactor:1});
 await prepare(page,"escritorio");
 check("Inicio en agencia profesional 3D",await page.locator(".va-agency-panel").isVisible());
 check("El juego no carga editor 2D",await page.locator("#villa-lite").count()===0);
 check("No aparece aviso por GPU",await page.locator("#villa-3d-unavailable").count()===0);
 check("Canvas real de Three.js",await page.locator("canvas#view").count()===1);
 check("WebGL2 real disponible",await page.evaluate(()=>!!document.querySelector("#view").getContext("webgl2")));
 check("Nombre de la empresa",(await page.locator(".va-agency-brand").innerText()).includes("Cotton"));
 check("Treinta y seis vecinos disponibles",await page.locator(".va-client-card").count()===36&&await page.locator(".va-client-card.va-locked").count()===0);
 check("Cada casa muestra su plano",await page.locator(".va-client-card .va-home-preview svg").count()===36);
 check("Los planos del tablón varían",await page.locator(".va-home-preview").evaluateAll(els=>new Set(els.map(e=>e.innerHTML)).size===16));
 await page.screenshot({path:output+"/agencia-escritorio-3d.png",fullPage:true,animations:"disabled"});
 await page.locator('.va-client-card[data-client="miel"] .va-client-cta').click();
 await signContract(page,"Diseño CI");
 check("Encargo abre habitación 3D",await page.locator(".va-editor-header").isVisible());
 check("Catálogo contiene muebles tridimensionales",await page.locator("#list .item").count()>4);
 check("Se reconoce al cliente",/miel/i.test(await page.locator(".va-editor-client").innerText()));
 await furnitureCount(page,0);
 check("La casa anuncia materiales sin límite",/Sin límite.*Materiales incluidos/s.test(await page.locator(".va-editor-progress").innerText()));
 await addFurniture(page,1);
 await button(page,"Guardar casa").click();
 const first=await house(page,"miel");
 check("El mueble remodelado se guarda con identidad",floorObjects(first)[0][0].id===605&&!!floorObjects(first)[0][0].uid);
 const mielPlan=first.plan?.id||first.floors[0].plan.id;
 await goOffice(page);
 check("Tablón muestra proyecto en curso",await page.locator(".va-agency-current").count()===1);
 await page.reload({waitUntil:"domcontentloaded"});await office(page);
 check("Encargo persiste tras recargar",await page.locator(".va-agency-current").count()===1);
 await button(page,"Seguir diseñando").click();await editor(page);await furnitureCount(page,1);
 assert.deepEqual(floorObjects(await house(page,"miel")),floorObjects(first));
 check("La casa conserva posición, color e identidad al recargar",true);
 await button(page,"Valorar y entregar").click();
 check("La valoración lee el mueble real y permite una interpretación libre",/1 muebles/.test(await page.locator("#dialog").innerText())&&/sin presupuesto máximo/.test(await page.locator("#dialog").innerText())&&await button(page,"Entregar casa y cobrar").count()===1);
 await button(page,"Seguir decorando").click();
 // Exceed the former five-item target using remodeled tables, chairs, storage, plants and lighting.
 const models=[[611,"Silla ratán"],[611,"Silla ratán"],[611,"Silla ratán"],[611,"Silla ratán"],[612,"Aparador"],[1085,"Lámpara de pie"],[1005,"Monstera"],[613,"Carrito de té"],[614,"Vitrina"],[607,"Mesa de té"],[610,"Silla de lazos"]];
 for(let i=0;i<models.length;i++)await addFurniture(page,i+2,...models[i]);
 await button(page,"Guardar casa").click();
 const furnishedMiel=await house(page,"miel");
 check("Doce muebles quedan guardados sin un cupo de cinco",floorObjects(furnishedMiel).flat().length===12);
 await page.screenshot({path:output+"/casa-encargo-3d.png",fullPage:true,animations:"disabled"});
 await button(page,"Valorar y entregar").click();
 check("Doce muebles habilitan la entrega",await button(page,"Entregar casa y cobrar").isVisible());
 await button(page,"Entregar casa y cobrar").click();
 check("La empresa abona el proyecto",(await page.locator("#dialog").innerText()).includes("Honorarios:"));
 await button(page,"Volver a mi agencia").click();await office(page);
 const paid=await stored(page,"agency-company");
 check("Una casa entregada registrada",paid.completed.length===1&&paid.completed[0]==="miel"&&paid.revenue>0&&paid.portfolio[0].objects===12);
 await page.reload({waitUntil:"domcontentloaded"});await office(page);
 check("El progreso laboral persiste al reiniciar",(await page.locator(".va-job-summary strong").first().innerText())==="1"&&(await stored(page,"agency-company")).revenue===paid.revenue);
 // A second client must receive an independent plan and save, including multiple floors.
 await page.locator('.va-client-card[data-client="lila"] .va-client-cta').click();await editor(page);
 await furnitureCount(page,0);await addFurniture(page,1,612,"Aparador");
 await button(page,"Cambiar de planta").click();await button(page,"Añadir una planta").click();
 await editor(page);await addFurniture(page,2,1085,"Lámpara de pie");
 await button(page,"Guardar casa").click();const lila=await house(page,"lila");
 check("La segunda casa usa otra distribución",(lila.plan?.id||lila.floors[0].plan.id)!==mielPlan);
 check("Cada planta conserva sus propios objetos",lila.floors.length===2&&floorObjects(lila).every(list=>list.length===1)&&lila.floorIndex===1);
 assert.deepEqual(floorObjects(await house(page,"miel")),floorObjects(furnishedMiel));
 check("Otra casa no sustituye la decoración entregada",true);
 await goOffice(page);await page.reload({waitUntil:"domcontentloaded"});await office(page);
 await button(page,"Seguir diseñando").click();await editor(page);await furnitureCount(page,2);
 assert.deepEqual(floorObjects(await house(page,"lila")),floorObjects(lila));
 check("Ambas plantas mantienen identidad, aspecto y posición tras recargar",true);
 await button(page,"Cambiar de planta").click();
 await page.getByRole("button",{name:/^Planta baja · 1 objetos/}).click();await editor(page);await furnitureCount(page,2);
 await button(page,"Guardar casa").click();check("Se puede regresar a la planta baja",(await house(page,"lila")).floorIndex===0);
 await goOffice(page);await button(page,"Nuevo encargo").click();await editor(page);await furnitureCount(page,0);
 await button(page,"Guardar casa").click();const generated=await stored(page,"agency-company");
 check("Se genera una casa nueva independiente",generated.dynamicClients.length===1&&generated.dynamicClients[0].id==="request-1"&&generated.active==="request-1"&&!!await house(page,"request-1"));
 await goOffice(page);await page.reload({waitUntil:"domcontentloaded"});await office(page);
 const afterRequest=await stored(page,"agency-company");
 check("El encargo generado persiste sin perder entregas ni honorarios",afterRequest.dynamicClients[0].id==="request-1"&&afterRequest.nextRequest===2&&afterRequest.completed[0]==="miel"&&afterRequest.revenue===paid.revenue);
 check("Sin errores de ejecución en escritorio",errors.length===0);
 await page.close();

 const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await prepare(mobile,"móvil");
 check("Oficina 3D visible en móvil",await mobile.locator(".va-agency-panel").isVisible());
 check("Se puede desplazar por el tablón",await mobile.locator(".va-client-board").count()===1);
 check("Móvil sin desplazamiento horizontal",await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
 await mobile.screenshot({path:output+"/agencia-movil-3d.png",fullPage:true,animations:"disabled"});
 await mobile.locator('.va-client-card[data-client="miel"] .va-client-cta').click();await signContract(mobile,"Diseño móvil");
 check("El móvil conserva el editor WebGL2",await mobile.evaluate(()=>!!document.querySelector("#view").getContext("webgl2")));
 for(const name of["Mi agencia","Guardar casa","Valorar y entregar"])check("Control móvil visible y accesible: "+name,await actionFits(mobile,name));
 await chooseFurniture(mobile,611,"Silla ratán");
 check("Confirmación móvil visible y accesible",await actionFits(mobile,"Confirmar"));
 await mobile.screenshot({path:output+"/editor-movil-3d.png",fullPage:true,animations:"disabled"});
 await confirmFurniture(mobile,1);await button(mobile,"Guardar casa").click();
 check("La colocación táctil se guarda",floorObjects(await house(mobile,"miel")).flat().length===1);
 await goOffice(mobile);check("Se vuelve a la agencia desde el móvil",await mobile.locator(".va-agency-current").isVisible());
 check("Sin errores de ejecución en escritorio o móvil",errors.length===0);
 await mobile.close();
 console.log("VERIFICACIONES COMPLETADAS:",total);
}catch(error){
 console.error("BROWSER QA FAILED:",error.stack||error);
 console.error("PAGE ERRORS",JSON.stringify(errors));
 if(currentPage&&!currentPage.isClosed()){
  console.error("LIVE UI",JSON.stringify(await currentPage.evaluate(()=>({url:location.href,visible:document.body.innerText.slice(0,2000),no3d:document.querySelector("#villa-3d-unavailable")?.innerText,office:!!document.querySelector("#va-agency-office"),editor:!!document.querySelector(".va-editor-header")})).catch(e=>({diagnosticError:e.message}))));
  await currentPage.screenshot({path:output+"/diagnostico-fallo.png",fullPage:true,animations:"disabled"}).catch(()=>{});
 }
 process.exitCode=1;
}finally{await browser.close()}
