#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html=fs.readFileSync("villa-algodon-2-0.html","utf8");
const site=fs.readFileSync("villa-algodon-web.html","utf8");
let passed=0;
function test(name,fn){try{fn();console.log("PASS",name);passed++}catch(e){console.error("FAIL",name,e.message);process.exitCode=1}}
test("El archivo HTML contiene un documento válido",()=>assert(html.startsWith("<!doctype html>")&&html.includes("</html>")));
test("Todos los scripts insertados compilan",()=>{
 let scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
 assert(scripts.length>=2);
 scripts.forEach((s,i)=>new vm.Script(s[1],{filename:"villa-"+i+".js"}));
});
test("Las 17 categorías suman 1.500 nuevos objetos",()=>{
 let m=html.match(/var villaCategories=(\[[\s\S]*?\]);/);assert(m);
 let data=vm.runInNewContext(m[1],{});
 assert.equal(data.length,17);assert.equal(data.reduce((n,x)=>n+x[1],0),1500);
});
test("Los 25 lugares y encargos son accesibles desde los dos editores",()=>{
 const f=html.indexOf("function villaFallbackStudio(){");
 const v=html.indexOf("var villaVillage=[");
 const c=html.indexOf("var villaContracts=[");
 assert(v>0&&c>0&&v<f&&c<f);
 let vp=html.slice(v,html.indexOf("];",v)+2).replace(/^var villaVillage=/,"");
 let cp=html.slice(c,html.indexOf("];",c)+2).replace(/^var villaContracts=/,"");
 assert.equal(vm.runInNewContext(vp,{}).length,25);
 assert.equal(vm.runInNewContext(cp,{}).length,8);
});
test("El editor de respaldo incluye las herramientas clave",()=>{
 ["lite-floor","lite-town","lite-contracts","lite-climate","lite-import-file","lite-canvas"].forEach(x=>assert(html.includes(x),x));
 assert(html.includes("liteIllustrate("));
});
test("El editor 3D contiene escenas dinámicas y construcción",()=>{
 ["villaArtFinish(","villaWireLive(","villaAnimateInteriors(","villaConstructionMenu(","villaResidentFindPath(","villaVillageMap("].forEach(x=>assert(html.includes(x),x));
});
test("La página oficial conserva los enlaces de juego y descarga",()=>{
 assert(site.includes('href="villa-algodon-2-0.html"'));
 assert(site.includes('download="Villa-Algodon-2-0.html"'));
 assert(site.includes('id="novedades2"'));
});
test("No hay scripts remotos obligatorios",()=>assert(!/<script[^>]+src="https?:\/\//i.test(html)));
console.log("Verificaciones superadas:",passed);
if(process.exitCode)process.exit(process.exitCode);
