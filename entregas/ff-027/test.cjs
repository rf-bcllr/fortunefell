const t=require('fs').readFileSync(process.argv[2],'utf8'),assert=require('assert');
assert(!/highwoods river|rio das? matas? altas?/i.test(t))
for(const returned of [true,false]){
let S={podhraic_returned:returned},flag=k=>S[k],setFlag=k=>S[k]=true,saveGame=()=>{},Talk={childI:function*(){yield "base"}},tail148=function*(i,s){yield* s},sayAt148=function*(...v){yield v}
eval(t.slice(t.indexOf('const ARCANA_PODHRAIC_RUMORS'),t.indexOf('// Mercadora Aelvara: depois')))
let a=[...Talk.childI()];assert.equal(a.length,returned?1:2);assert(a.at(-1)[2].includes("Rio Jörmadhra")&&a.at(-1)[3].includes("Jörmadhra River"));assert.equal([...Talk.childI()][0],"base");console.log(returned,a.length)
}
