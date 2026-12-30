const {createHash}=require('node:crypto');const G='0'.repeat(64);const norm=v=>String(Number(v));
for(const [nr,gleis,K] of [[1,'a',0],['1','a',' 0 '],[1,'b',0]])console.log(createHash('sha256').update([G,norm(nr),'t','TEST','x',gleis,norm(K)].join('|')).digest('hex'));
