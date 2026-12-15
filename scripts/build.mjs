
import {cpSync, existsSync, mkdirSync, rmSync, writeFileSync} from "node:fs";
const slug=["counterforce","charge","transfer","chain","polarity","reservoir"];
const commit=process.env.GITHUB_SHA||null;
if(commit!==null&&!/^[a-f0-9]{40}$/.test(commit))throw Error("GITHUB_SHA must be a full Git commit");
rmSync("dist",{recursive:true,force:true});mkdirSync("dist",{recursive:true});
for(const name of ["index.html","gallery.css","engine",...slug])cpSync(name,"dist/"+name,{recursive:true});
for(const name of slug)if(!existsSync("dist/"+name+"/index.html"))throw Error("Missing isolate: "+name);
writeFileSync("dist/.nojekyll","");
writeFileSync("dist/version.json",JSON.stringify({commit})+"\n");
