import { useEffect, useRef } from 'react'

// A trefoil in 3D, drawn as cross sections of a tube. The canvas is decorative.
const { sin, cos, PI } = Math
function ring(t: number) {
  const radius = 1.58 + .66 * cos(3*t)
  const dr = -1.98*sin(3*t)
  const x = radius*cos(2*t), y = radius*sin(2*t), z = .83*sin(3*t)
  const dx = dr*cos(2*t)-2*y, dy = dr*sin(2*t)+2*x, dz = 2.49*cos(3*t)
  const h = Math.hypot(dx,dy), length = Math.hypot(h,dz)
  const r = .45 + .095*cos(3*t+.5)
  const points = []
  for(let j=0;j<32;j++){
    const a = j*PI/16
    const u = r*cos(a)/h, v = r*sin(a)/length
    points.push([x-dy*u-dx*dz*v/h,y+dx*u-dy*dz*v/h,z+h*v])
  }
  return { x,y,z,points,depth:0 }
}
export default function Sculpture({still}:{still:boolean}){
  const ref = useRef<HTMLCanvasElement>(null)
  const phase=useRef(0)
  useEffect(()=>{
    const canvas=ref.current!
    const ctx=canvas.getContext('2d')
    if(!ctx) return
    const small=matchMedia('(max-width: 760px)').matches
    const count=small?132:200
    const rings=Array.from({length:count},(_,i)=>ring(i*2*PI/count))
    let frame=0,last=0,time=phase.current,visible=false,px=0,py=0,dx=0,dy=0
    function draw(){
      const size=canvas.width
      ctx!.clearRect(0,0,size,size)
      const pitch=.25+.17*sin(time*.45)+dy*.38, yaw=.29*cos(time*.38)+dx*.55
      const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch)
      const roll=-1.26+.19*sin(time*.32), m=cos(roll),n=sin(roll)
      const depth=(x:number,y:number,z:number)=>a*(z*c-x*s)+y*b
      for(const r of rings) r.depth=depth(r.x,r.y,r.z)
      rings.sort((u,v)=>u.depth-v.depth)
      ctx!.lineWidth=size/(small?390:540)
      for(const r of rings){
        ctx!.beginPath()
        for(const [x,y,z] of r.points){
          const u=x*c+z*s,v=y*a-(z*c-x*s)*b
          const scale=size*.163/(1-depth(x,y,z)*.085)
          ctx!.lineTo(size*.5+(m*u-n*v)*scale,size*.5+(n*u+m*v)*scale)
        }
        ctx!.closePath()
        const light=Math.max(0,Math.min(1,.48+r.depth*.42))
        ctx!.fillStyle='#0a0c10'
        ctx!.fill()
        ctx!.strokeStyle='rgb('+(130+125*light)+' '+(36+153*light)+' '+(24+116*light)+')'
        ctx!.stroke()
      }
    }
    function tick(now:number){
      if(now-last>=1000/(small?24:30)-1){
        time+=Math.min((now-last)/1000,.06)
        last=now
        dx+=(px-dx)*.08
        dy+=(py-dy)*.08
        draw()
      }
      frame=requestAnimationFrame(tick)
    }
    function sync(){
      cancelAnimationFrame(frame)
      if(visible&&!document.hidden&&!still) frame=requestAnimationFrame(tick)
    }
    function move(e:PointerEvent){
      if(e.pointerType==='mouse'){
        px=e.clientX/innerWidth-.5
        py=e.clientY/innerHeight-.5
      }
    }
    const resize=new ResizeObserver(()=>{
      canvas.width=canvas.height=Math.min(1200,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.6)))
      draw()
    })
    resize.observe(canvas)
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
    io.observe(canvas)
    window.addEventListener('pointermove',move,{passive:true})
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      phase.current=time
      cancelAnimationFrame(frame)
      io.disconnect()
      resize.disconnect()
      window.removeEventListener('pointermove',move)
      document.removeEventListener('visibilitychange',sync)
    }
  },[still])
  return <canvas className="sculpture" aria-hidden="true" ref={ref}/>
}
