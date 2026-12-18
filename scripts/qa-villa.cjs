#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const gameFile=process.env.VILLA_GAME_PATH||"villa-algodon-2-1.html";
const html=fs.readFileSync(gameFile,"utf8");
const site=fs.readFileSync(process.env.VILLA_SITE_PATH||"villa-algodon-web.html","utf8");
let passed=0;
function test(name,fn){try{fn();console.log("PASS",name);passed++}catch(e){console.error("FAIL",name,e.message);process.exitCode=1}}
function section(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert(a>=0&&b>a,"No se encuentra el bloque "+start);return html.slice(a,b)}
let authored,plans;
test("El archivo HTML contiene un documento válido",()=>{
 assert(/^\s*<!doctype\s+html\s*>/i.test(html));assert(/<\/html>\s*$/i.test(html));
 assert(/<title>[^<]+<\/title>/i.test(html));
});
test("Todos los scripts insertados compilan",()=>{
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
 assert(scripts.length>=2);
 scripts.forEach((s,i)=>new vm.Script(s[1],{filename:"villa-"+i+".js"}));
});
test("Las 17 categorías suman 1.500 nuevos objetos",()=>{
 const m=html.match(/var villaCategories=(\[[\s\S]*?\]);/);assert(m);
 const data=vm.runInNewContext(m[1],{});
 assert.equal(data.length,17);assert.equal(data.reduce((n,x)=>n+x[1],0),1500);
});
test("La agencia inicializa sus 36 vecinos originales",()=>{
 // Ejecutar también las ampliaciones: contar solo el primer literal ignoraba veinte vecinos.
 const ctx=vm.createContext({});
 vm.runInContext(section("var villaAgencyClients=[","var villaAgencyCache="),ctx);
 authored=JSON.parse(JSON.stringify(ctx.villaAgencyClients));
 assert.equal(authored.length,36);assert.equal(new Set(authored.map(c=>c.id)).size,36);
 authored.forEach(c=>{
  assert(c.name&&c.species&&c.title&&c.room&&c.theme&&c.story&&c.review&&c.planId);
  assert(c.fee>0);assert.equal(c.unlock,0,"Todas las casas deben estar disponibles");
 });
});
test("Dieciséis planos ofrecen tamaños, formas y plantas diferentes",()=>{
 const match=html.match(/var villaHomePlans\s*=\s*(\[[\s\S]*?\n\]);/);assert(match);
 plans=JSON.parse(JSON.stringify(vm.runInNewContext(match[1],{})));
 assert.equal(plans.length,16);assert.equal(new Set(plans.map(p=>p.id)).size,16);
 assert(new Set(plans.map(p=>p.width+"x"+p.depth)).size>=12);
 for(const shape of["rect","l","u"])assert(plans.some(p=>p.shape===shape),shape);
 assert(plans.some(p=>p.levels===2));
 plans.forEach(p=>{assert(p.width>=6&&p.depth>=6);assert(p.label&&p.roomNames.length>0&&Array.isArray(p.partitions))});
 assert(authored);authored.forEach(c=>assert(plans.some(p=>p.id===c.planId),c.id));
});
test("Los encargos nuevos continúan y persisten después de cien solicitudes",()=>{
 let saved={designerName:"Prueba CI",completed:["miel"],accepted:["miel"],revenue:290,xp:100,reputation:4};
 const accepted=[];
 const ctx=vm.createContext({p:()=>JSON.parse(JSON.stringify(saved)),h:(_key,value)=>{saved=JSON.parse(JSON.stringify(value));return true}});
 vm.runInContext(section("var villaAgencyClients=[","function villaAgencyAllItems()"),ctx);
 ctx.villaAgencyAccept=id=>accepted.push(id);
 for(let i=0;i<100;i++)ctx.villaAgencyCreateRequest();
 assert.equal(saved.dynamicClients.length,100);
 assert.equal(new Set(saved.dynamicClients.map(c=>c.id)).size,100);
 assert.equal(new Set(saved.dynamicClients.map(c=>c.planId)).size,16);
 assert.equal(accepted.length,100);assert.equal(saved.nextRequest,101);
 assert.deepEqual(saved.completed,["miel"]);assert.equal(saved.revenue,290);
 ctx.villaAgencyCache=null;ctx.villaAgencyCreateRequest();
 assert.equal(accepted.at(-1),"request-101");assert.equal(saved.dynamicClients.length,101);
 assert.equal(ctx.villaAgencyAllClients().length,137);
});
test("Solo hay un editor 3D: retirado el fallback 2D",()=>{
 assert(!html.includes("function villaFallbackStudio("));assert(!html.includes('lite-town'));
 assert(html.includes('getContext("webgl2"'));
 assert(html.includes('function villaAgencyEditorUI(){'));
 assert(/if\(re===\"agency\"\)return villaAgencyEditorUI\(\)/.test(html));
});
test("La agencia conserva casas, contrato, progreso, pagos y portafolio",()=>{
 ["villaAgencyHouseKey(","villaAgencyOpenHouse(","villaAgencyAccept(","villaAgencyStatus(","villaAgencyDeliver(",
 "villaAgencyPortfolio(","villaAgencyCompany(","villaAgencySave(","villaAgencyOffice(","villaEmployment(",
 "villaAgencyExport(","villaAgencyImport(","villaPackStorage(","villaUnpackStorage("].forEach(x=>assert(html.includes(x),x));
 assert(html.includes('agency-client-'));assert(html.includes("company.completed.push(id)"));
});
test("El editor 3D conserva muebles, materiales, construcción y plantas",()=>{
 ["villaArtFinish(","villaWireLive(","villaAnimateInteriors(","villaConstructionMenu(","villaResidentFindPath(","villaVillageMap(",
 "villaFloorMenu(","villaPlacementMenu(","villaHousePlanMenu(","villaFurnitureProfile("].forEach(x=>assert(html.includes(x),x));
});
test("La página oficial enlaza la versión actual y una descarga HTML real",()=>{
 const links=[...site.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi)].map(m=>({href:m[1],tag:m[0]}));
 const playable=links.filter(a=>a.href==="villa-algodon-2-1.html");
 assert(playable.some(a=>!a.tag.includes("download=")),"Enlace para jugar a 2.1");
 assert(playable.some(a=>/download="Villa-Algodon-Cotton-Co-2\.1\.html"/.test(a.tag)),"Descarga de 2.1");
 assert(site.includes('id="agencia"'));assert(site.includes('id="descargas"'));
 assert(fs.existsSync(gameFile),"El destino del juego debe existir");
});
test("No hay scripts remotos obligatorios",()=>assert(!/<script[^>]+src=["']https?:\/\//i.test(html)));
console.log("Verificaciones superadas:",passed);
if(process.exitCode)process.exit(process.exitCode);
