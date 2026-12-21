const {PNG}=require('pngjs'),fs=require('fs')
const imgs=['idhri_0','idhri_v','idhri_o','idhri_ov','llewlas'].map(n=>PNG.sync.read(fs.readFileSync('motion/'+n+'.png')))
let strip=[]
for(let t=0;t<144;t++){
 let a=new PNG({width:292,height:105})
 a.data.fill(Buffer.from([100,85,113,255]))
 for(let x=0;x<a.width;x++)for(let y=95;y<105;y++)a.data.writeUInt32BE(y===95?0xb3a1a8ff:0x443450ff,(y*a.width+x)*4)
 for(let j=0;j<2;j++){
 let i=Math.floor(t*60/20)+(j?89:0),s=j?168:144,u=i%s
 let n=t<96?(u<12&&Math.floor(i/s)%2?12+Math.floor(u/3):Math.floor(u/(s/12))):t<120?16+t%12:28+t%12
 const im=imgs[j?4:0]
 for(let y=45;y<140;y++)for(let x=0;x<144;x++){
 const p=im.data.readUInt32BE(4*((Math.floor(n/12)*140+y)*im.width+144*(n%12)+x))
 if((p&255)>120)a.data.writeUInt32BE((p|255)>>>0,4*((y-45)*a.width+2+x+j*144))
 }
 }
 process.stdout.write(a.data)
}
