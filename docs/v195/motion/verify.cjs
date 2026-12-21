const {PNG}=require('pngjs'),fs=require('fs'),crypto=require('crypto')
const digest=d=>crypto.createHash('sha256').update(d).digest('hex')
for(let f of fs.readdirSync('motion')){
const im=PNG.sync.read(fs.readFileSync('motion/'+f))
const cells=[],l=f.startsWith('ll')
for(let i=0;i<(l?86:85);i++){
let cell=new PNG({width:144,height:140});PNG.bitblt(im,cell,i%12*144,Math.floor(i/12)*140,144,140,0,0)
let min=144,max=0,base=0,size=0
for(let n=3;n<cell.data.length;n+=4)if(cell.data[n]>120){
 const x=(n>>2)%144,y=Math.floor(n/(4*144))
 min=Math.min(min,x);max=Math.max(max,x);base=Math.max(base,y);size++
}
if(min===0||max===143||!size)throw Error([f,i,min,max])
cells.push(cell)
}
let spans=[0,12,16,28,40,44,48,52,58,62,68,74,...(l?[80,86]:[77,81,85])]
console.log(f,spans.slice(1).map((n,i)=>new Set(cells.slice(spans[i],n).map(c=>digest(c.data))).size).join('/'))
let heels=new Set(cells.slice(0,16).map(c=>digest(c.data.subarray(134*144*4))))
if(heels.size>1)throw Error('Unstable heels')
}
