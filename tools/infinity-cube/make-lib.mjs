import fs from 'fs';
const src=fs.readFileSync('search.mjs','utf8').split('const results=[];')[0];
fs.writeFileSync('lib.mjs',src.replace(/console\.log\('cycles'.*\n/,'')+'\nexport {cells,cyc,hingeOptions,prep,evalState,key,neighbours};');
