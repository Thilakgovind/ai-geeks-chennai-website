import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const rows=JSON.parse((await fs.readFile("src/data/community-archive/hero-photos.json","utf8")).replace(/^\uFEFF/,""));
let before=0,after=0;const map={};
await fs.mkdir("public/community-assets/motion",{recursive:true});
for(const row of rows){
 if(!/^\/community-assets\/gallery\/\d+\/[a-z0-9-]+\.(?:jpe?g|png)$/i.test(row.src))throw Error("Unexpected archive image path: "+row.src);
 const original=await fs.readFile(path.join("public",row.src)), coded=await sharp(original).webp({quality:86,effort:5}).toBuffer();
 before+=original.length;
 if(coded.length>=original.length*0.94){after+=original.length;continue;}
 after+=coded.length;
 const out="/community-assets/motion/"+row.src.split("/").slice(-2).join("-").replace(/\.[^.]+$/,".webp");
 await fs.writeFile(path.join("public",out),coded);map[row.src]=out;
}
await fs.writeFile("src/data/community-archive/motion-media.json",JSON.stringify(map,null,2)+"\n");
console.log({before,after,variants:Object.keys(map).length});
