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
test("La agencia incluye 16 vecinos con encargos originales",()=>{
 let p=html.indexOf("var villaAgencyClients=[");
 assert(p>0);
 let literal=html.slice(p,html.indexOf("];",p)+2).replace(/^var villaAgencyClients=/,"");
 let data=vm.runInNewContext(literal,{});
 assert.equal(data.length,16);
 assert.equal(new Set(data.map(x=>x.id)).size,16);
 data.forEach(c=>{assert(c.name&&c.room&&c.theme&&c.fee>0&&c.budget>0&&c.need>=5)});
});
test("Solo hay un editor 3D: retirado el fallback 2D",()=>{
 assert(!html.includes("function villaFallbackStudio("));
 assert(!html.includes('lite-town'));
 assert(html.includes('getContext("webgl2"'));
 assert(html.includes('function villaAgencyEditorUI(){'));
 assert(html.includes('if(re==="agency")return villaAgencyEditorUI()'));
});
test("La agencia conserva casas por cliente, progreso, pagos y portafolio",()=>{
 ["villaAgencyHouseKey(","villaAgencyOpenHouse(","villaAgencyAccept(","villaAgencyStatus(","villaAgencyDeliver(",
 "villaAgencyPortfolio(","villaAgencyCompany(","villaAgencySave(","villaAgencyOffice("].forEach(x=>assert(html.includes(x),x));
 assert(html.includes('agency-client-'));
 assert(html.includes("villaAgencyCompany().completed")||html.includes("company.completed.push(id)"));
});
test("El editor 3D conserva muebles, materiales y construcción",()=>{
 ["villaArtFinish(","villaWireLive(","villaAnimateInteriors(","villaConstructionMenu(","villaResidentFindPath(","villaVillageMap("].forEach(x=>assert(html.includes(x),x));
});
test("La página oficial conserva los enlaces de juego y descarga",()=>{
 assert(site.includes('href="villa-algodon-2-0.html"'));
 assert(site.includes('download="Villa-Algodon-Cotton-Co-3D.html"'));
 assert(site.includes('id="agencia"'));
});
test("No hay scripts remotos obligatorios",()=>assert(!/<script[^>]+src="https?:\/\//i.test(html)));
console.log("Verificaciones superadas:",passed);
if(process.exitCode)process.exit(process.exitCode);
