import fs from "node:fs";

const devCss = fs.readFileSync(
  "devfest26-web-main/devfest26-web-main/app/globals.css",
  "utf8",
);

const extra = `
@keyframes marquee-left {
  0% { transform: translateX(0); }
  100% { transform: translateX(-33.333333%); }
}
@keyframes marquee-right {
  0% { transform: translateX(-33.333333%); }
  100% { transform: translateX(0); }
}
.animate-marquee-left {
  animation: marquee-left 38s linear infinite;
}
.animate-marquee-right {
  animation: marquee-right 42s linear infinite;
}
`;

const merged =
  devCss.replace('@import "tailwindcss";', '@import "tailwindcss";\n@import "../styles/tokens.css";') +
  extra;

fs.writeFileSync("src/app/globals.css", merged);
console.log("Merged src/app/globals.css:", merged.length, "bytes");
