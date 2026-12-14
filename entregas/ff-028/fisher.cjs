const t=require('fs').readFileSync(process.argv[2],'utf8'),assert=require('assert');
for(const seen of [false,true])for(const consulted of [false,true])for(const done of [false,true]){
const G={quests:done?{witch_scarecrows:{state:'done'}}:{}},S={hag_trail_rumor:seen,consulted_hag:consulted},flag=k=>S[k],setFlag=k=>S[k]=true,saveGame=()=>{},Talk={fisher:function*(){yield "base"}},tail148=function*(i,s){yield* s},sayAt148=function*(){yield 'hint'}
eval(t.slice(t.indexOf('const witchRouteFisher='),t.indexOf('Talk.hag=',t.indexOf('const witchRouteFisher='))))
assert.deepEqual([...Talk.fisher()],[seen||done||consulted?'base':'hint'])
assert.deepEqual([...Talk.fisher()],['base'])
}
