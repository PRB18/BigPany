const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(v:number)=>clamp(v)**2*(3-2*clamp(v))
const mix=(a:number,b:number,k:number)=>a+(b-a)*k
const {sin,cos,PI}=Math

// Print the landscape and the fabric from the same set of warp lines.
export function printScene(canvas:HTMLCanvasElement, progress:number){
  const c=canvas.getContext('2d')
  if(!c)return
  const w=canvas.width,h=canvas.height
  const loom=ease((progress-.1)/.83)
  const frame=ease((progress-1.12)/.8)
  const unit=Math.min(h,w*.74)
  const horizon=mix(.48*h,-.08*h,loom)
  const focus=w*(.625-.11*loom)
  const tint=(a:number[],b:number[])=>'rgb('+a.map((x,i)=>Math.round(mix(x,b[i],loom))).join(',')+')'
  const shadow=tint([24,60,47],[120,16,31])
  const light=tint([226,207,107],[255,209,137])
  c.clearRect(0,0,w,h)
  c.save()
  c.fillStyle='#f4d6a0'
  c.fillRect(0,0,w,h)
  c.fillStyle='#df3920'
  c.beginPath()
  c.arc(w*.65,horizon-unit*.138,unit*.202,0,Math.PI*2)
  c.fill()
  // Jagged silhouettes of distant hills
  for(let j=0;j<3;j++){
    c.beginPath()
    c.moveTo(0,h)
    for(let i=0;i<=600;i++){
      const x=i/600
      const y=.034*sin(x*15+2*j)+.02*sin(x*34+2*j)+.005*sin(x*93)+.004*sin(461*x)
      c.lineTo(w*x,horizon-unit*(.11-j*.046+y+Math.max(0,.4-x)*.27))
    }
    c.lineTo(w,h)
    c.fillStyle=['#ce9362','#9b9354','#506541'][j]
    c.fill()
  }
  c.fillStyle=shadow
  c.fillRect(0,horizon-.01*h,w,h)
  // Coconut palms drawn at the horizon
  for(const [x,size,lean] of [[.164,.28,.05],[.214,.37,-.023],[.234,.245,.08],[.883,.19,.04],[.906,.26,.02]]){
    c.save()
    c.translate(w*x,horizon)
    c.scale(size*unit,size*unit)
    c.beginPath()
    c.moveTo(-.024,0);c.quadraticCurveTo(-.03,-.6,lean,-1)
    c.quadraticCurveTo(.014,-.6,.028,0);c.fill()
    c.translate(lean,-1)
    for(let i=0;i<12;i++){
      const a=i*2.4, k=cos(a)*.48, y=sin(a)*.24
      c.beginPath();c.moveTo(0,0)
      c.quadraticCurveTo(k*.62,y-.24,k,y+.15)
      c.quadraticCurveTo(k*.6,y-.09,0,0);c.fill()
      for(let n=1;n<=14;n++){
        const q=n/15
        const yy=2*q*(1-q)*(y-.2)+q*q*(y+.15)
        c.beginPath(); c.moveTo(q*k,yy)
        c.lineTo(q*k+.065*k,yy+.1*(1-q)); c.lineTo(q*k+.014,yy);c.fill()
      }
    }
    c.restore()
  }
  for(const [x,y,k] of [[.402,.28,1],[.45,.21,.8],[.476,.3,.65],[.385,.19,.58],[.51,.16,.45]]){
    c.save();c.translate(w*x,y*h-loom*h);c.scale(unit*k*.035,unit*k*.035)
    c.beginPath();c.moveTo(-1,-.34);c.quadraticCurveTo(-.3,-.44,0,0)
    c.quadraticCurveTo(.46,-.62,1,-.5);c.quadraticCurveTo(.4,-.32,0,.2)
    c.quadraticCurveTo(-.35,-.12,-1,-.34);c.fill();c.restore()
  }
  const rows=w>h*1.5?64:38
  function xAt(i:number,y:number){
    const across=i/rows
    return mix(focus,w*across,loom)+(across-.5)*w*1.6*(.045+y*y*.35+y*.65)*(1-loom)
      +unit*(1-loom)*(.19*sin(y*4.5)-.12*y)+unit*loom*.014*sin(12*across+y*4)
  }
  for(let i=-4;i<rows+4;i++){
    const width=.55+.14*sin(i*3.8)
    c.fillStyle=i%5===0?light:i%3===0?tint([169,171,64],[252,184,94]):tint([109,141,57],[216,45,43])
    c.beginPath()
    for(let j=0;j<=48;j++) c.lineTo(xAt(i,j/48),mix(horizon,h,j/48))
    for(let j=48;j>=0;j--) c.lineTo(xAt(i+width,j/48),mix(horizon,h,j/48))
    c.fill()
    c.strokeStyle=light;c.lineWidth=Math.max(1,w/1450)
    c.beginPath()
    for(let j=0;j<=48;j++) c.lineTo(xAt(i+.84,j/48),mix(horizon,h,j/48))
    c.stroke()
  }
  if(loom>0){
    c.globalAlpha=loom
    for(let y=0;y<h;y+=Math.max(3,unit/110)){
      c.fillStyle='#ffd79760';c.fillRect(0,y,w,1)
    }
    const d=unit*.125
    for(const y of [.13,.87]){
      c.fillStyle='#941626'
      c.fillRect(0,h*y-d*.72,w,d*1.44)
      c.strokeStyle=light;c.lineWidth=d*.048
      for(const offset of [-.65,-.54,.54,.65]){
        c.beginPath();c.moveTo(0,h*y+d*offset);c.lineTo(w,h*y+d*offset);c.stroke()
      }
      for(let x=0;x<w+d;x+=d){
        c.save();c.translate(x,h*y);c.rotate(PI/4)
        for(const k of [.31,.185,.055]) c.strokeRect(-d*k,-d*k,d*k*2,d*k*2)
        c.restore()
      }
    }
    c.fillStyle='#801122'
    c.fillRect(0,h*.36,w,h*.28)
    c.fillStyle=light
    c.font='italic '+unit*.14+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
    c.fillText('Ponduru Khadi',w/2,h*.5)
  }
  c.restore()
  if(frame>0){
    const height=h*frame, top=(h-height)/2
    c.fillStyle='#161510';c.fillRect(0,top,w,height)
    const step=Math.max(15,unit*.079)
    c.fillStyle='#f8e7be'
    for(let x=step*(frame-1);x<w;x+=step){
      for (const y of [.034,.966])c.fillRect(x,top+height*(y-.015),step*.53,height*.03)
    }
    c.clearRect(0,top+.075*height,w,.85*height)
  }
}
