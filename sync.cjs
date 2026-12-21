const fs=require('node:fs')
let code=fs.readFileSync('public/battle.js','utf8').replace('const Battle=', 'export const Battle=').split('if(typeof window')[0];fs.mkdirSync('engine',{recursive:true});fs.writeFileSync('engine/core.mjs',code)
