const assert=require("node:assert/strict"),fs=require("fs"),src=fs.readFileSync(process.argv[2],"utf8");
assert(!/rio das? matas? altas?|highwoods river/i.test(src))
const KNAME={gilead:'Gileád',iomadh:'Iomadh'},K2={gilead:'iomadh',iomadh:'gilead'},PALACE_INTERIORS=new Set(['castle','chancery_room','garden']);
for(const lang of [0,1])for(const first of Object.keys(K2)){
 const TR=(...a)=>a[lang],G={rings:['tempo','perc'],map:{id:'castle'},flags:{audienceDone:1,hasBow:1,mirante:1,['cut_'+first]:1}},flag=k=>G.flags[k]
 const obj=eval(src.slice(src.indexOf('const campaignRealmByMap'),src.indexOf('let _obj = null'))+';objectiveNow')
 for(const id of ['castle','garden','chancery_room','out','terr','mir']){G.map.id=id;assert(obj().includes(KNAME[K2[first]]));assert(!obj().includes('Myriadd'))}
 const sayAt148=function*(i,id,...t){yield TR(...t)}
 const run=eval('(function*(){'+src.slice(src.indexOf('  if (G.rings.length === 1) {\n    yield* sayAt148'),src.indexOf("  setFlag(k + '_won');\n  G.rings.push"))+'})')
 for(const count of [0,1]){G.rings.length=count;assert([...run()][0].includes([['seis','cinco'],['Six','Five']][lang][count]))}
}
console.log('OK')
