
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {existsSync,mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const cwd=mkdtempSync(join(tmpdir(),"ion-canticle-pack-"));
const run=(args,workdir)=>execFileSync(process.platform==="win32"?"npm.cmd":"npm",args,{cwd:workdir,encoding:"utf8"});
try{
 const [pack]=JSON.parse(run(["pack","--json","--ignore-scripts","--pack-destination",cwd],process.cwd()));
 const files=pack.files.map(x=>x.path);
 const paths=["engine/ion.js","engine/counterforce.js","engine/instruments.css","engine/counterforce.css","README.md","LICENSE","package.json","docs/API.md"];
 paths.forEach(path=>assert(files.includes(path)));
 assert(files.every(path=>path.startsWith("engine/")||path.startsWith("docs/")||["README.md","LICENSE","CHANGELOG.md","package.json"].includes(path)));
 run(["install","--ignore-scripts","--offline","--no-audit","--no-fund",join(cwd,pack.filename)],cwd);
 const target=join(cwd,"node_modules","ion-canticle-ui");
 for(const path of paths)assert(existsSync(join(target,path)));
 const installed=JSON.parse(readFileSync(join(target,"package.json"),"utf8"));
 assert.equal(installed.version,pack.version);
 execFileSync(process.execPath,["--input-type=module","-e","import {ionComponents} from 'ion-canticle-ui'; import {splitToX} from 'ion-canticle-ui/counterforce'; if(Object.keys(ionComponents).length!==6||splitToX(50)!==320)process.exit(1);"],{cwd});
 console.log("Verified "+pack.filename+" ("+files.length+" package files): offline import, six components, and isolated Counterforce export.");
}finally{rmSync(cwd,{recursive:true,force:true})}
