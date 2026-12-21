const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D field, textile, cinema, brocade, ivory;
uniform vec2 size;
uniform float playhead, breath;
out vec4 pixel;
const float tau=6.2831853;
float hash(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
vec2 cover(vec2 p,vec2 dim,vec2 anchor){
  float k=size.x*dim.y/(size.y*dim.x);
  return (p-anchor)*min(vec2(k,1./k),vec2(1.))+anchor;
}
float ribbon(float phase){
  float f=fract(phase);
  return sin(f*3.141593)*(.68+.32*cos((f-.32)*tau));
}
// Raking light across five folds. Parallel metallic filaments follow their contours.
vec3 satin(vec2 p,float phase,float grain){
  float x=p.x-.5, y=p.y-.5;
  float flow=.042*sin(phase+2.8*x);
  float ridge=y+.48*x+.13*sin(4.2*x+.75+flow)+flow;
  float shadow=smoothstep(.0,.42,abs(y)*.64+abs(x)*.45);
  vec3 result=vec3(.028,.027,.027);
  for(int i=0;i<5;i++){
    float k=float(i);
    float v=ridge+(k-2.)*.192+.085*sin(4.*x+k*1.9+phase*.42);
    float width=.067+.04*cos(3.4*x+k);
    float n=v/width;
    float peak=exp(-abs(n)*mix(2.3,.57,smoothstep(-.1,.28,n)));
    float gloss=exp(-abs(n-.26)*2.1);
    float light=.5+.5*sin(x*7.+k*2.3+phase*.8);
    float filament=v*(142.+16.*cos(5.*x+k));
    float aa=1.-smoothstep(.25,.65,fwidth(filament));
    float strands=.77+.23*aa*sin(filament*tau);
    vec3 color=mix(vec3(.16,.062,.033),vec3(.75,.46,.24),light);
    result+=color*(.55*peak+.11*gloss)*strands*(.35+.65*light);
    result+=vec3(.98,.73,.44)*exp(-abs(v)*520.)*.47*light;
  }
  return result*(.32+.7*shadow)+grain*.035;
}
void main(){
  vec2 p=uv;
  float t=playhead;
  float a=smoothstep(1.03,1.94,t);
  float b=smoothstep(2.03,2.95,t);
  float zoom=smoothstep(.28,1.77,t);
  float bridge=4.*a*(1.-a);
  float sweep=4.*b*(1.-b);
  float aspect=size.x/size.y;
  vec2 q=p-.5;
  float grain=hash(gl_FragCoord.xy)-.5;

  if(t<=.04){
    pixel=vec4(satin(p,breath,grain),1.);
    return;
  }
  // A slow forward dolly. Follow the vanishing point as the horizon rises.
  float horizon=.49-.87*a;
  float ground=smoothstep(horizon-.01,horizon+.08,p.y);
  float distanceFromEye=max(.0,p.y-horizon);
  float drift=.045*sin(5.*p.y+2.*t)+.016*sin(10.*p.y-t);
  float row=(q.x+drift*(1.-a))*mix(.78/(distanceFromEye+.33),1.,a);
  float count=clamp(size.x/18.,26.,86.);
  float phase=row*count;
  float furrow=sin(phase*1.5708);
  vec2 crop=cover(p,vec2(textureSize(field,0)),vec2(.48,.5));
  crop=(crop-.5)*(1.-.42*zoom)+.5;
  crop.y+=.06*zoom+.235*a;
  crop.x+=.004*ground*furrow*bridge;
  vec3 leaves=texture(field,crop).rgb;
  leaves=mix(vec3(dot(leaves,vec3(.25,.65,.1))),leaves,.62)*vec3(.93,.91,.78);
  leaves*=1.+ground*(.19+.54*bridge)*(furrow-.45);

  // Fibres separate from the planted rows, then converge on the moving fell.
  float wave=.035*sin(9.*p.x+t*2.)+.009*sin(26.*p.x-2.*t);
  // Hold the cloth edge in view while the shuttle traverses the shed.
  float lift=.36*a+.32*smoothstep(.05,.44,a)+.32*smoothstep(.56,.95,a);
  float fell=1.44-1.92*lift+wave*.58;
  float fibre=smoothstep(.025,.46,a)*smoothstep(fell-.95,fell-.18,p.y);
  float weave=smoothstep(fell-.02,fell+.105,p.y);
  float thread=ribbon(phase);
  float noise=hash(vec2(floor(phase),1.));
  vec3 gold=mix(vec3(.39,.20,.05),vec3(1.,.82,.47),noise);
  vec3 dye=mix(vec3(.50,.04,.055),gold,step(.64,noise));
  vec3 warp=dye*(.24+.98*thread)*(.63+.35*sin(7.*p.y+noise+2.*t));
  warp+=gold*pow(thread,9.)*.31;
  warp*=.84+.16*cos(phase*tau*3.+sin(p.y*112.+noise));
  warp+=.17*gold*pow(abs(sin(phase*tau*2.+p.y*13.)),12.);
  warp=mix(warp,warp*vec3(.64,1.12,.46),1.-smoothstep(.12,.46,a));
  vec3 base=mix(leaves,warp,fibre);

  // Keep the warp registered as cross threads arrive and folds tighten.
  // Open adjacent lengths of silk on wide screens instead of magnifying a square photograph.
  float spread=smoothstep(1.02,1.55,aspect);
  float width=mix(1.,min(1./aspect,.55),spread);
  float panel=abs(q.x)-width*.5;
  vec2 silkUV=cover(p,vec2(textureSize(textile,0)),vec2(.55,.35));
  silkUV=mix(silkUV,vec2(q.x/width+.5,p.y),spread);
  silkUV=(silkUV-.5)*(.994-.045*b)+.5;
  silkUV+=vec2(.009*sin(p.y*5.+t*3.),wave*.3)*abs(2.-t);
  vec2 texel=1./vec2(textureSize(textile,0));
  vec3 silk=texture(textile,silkUV).rgb;
  vec3 low=(texture(textile,silkUV+texel).rgb+texture(textile,silkUV-texel).rgb
            +texture(textile,silkUV+vec2(texel.x,-texel.y)).rgb+texture(textile,silkUV+vec2(-texel.x,texel.y)).rgb)*.25;
  silk=clamp(silk+.42*(silk-low),0.,1.);
  if(panel>0.){
    vec2 swatch=vec2(.5+sign(q.x)*(panel-(1.-width)*.25)*aspect*.72,p.y);
    vec3 other=q.x<0.?texture(ivory,swatch).rgb:texture(brocade,swatch).rgb;
    silk=other*mix(.8,1.,smoothstep(.0,.05,panel));
  }
  if(width<.999){
    float seam=abs(panel)*size.x;
    silk=mix(vec3(.055,.037,.03),silk,smoothstep(1.5,3.,seam));
  }
  float weft=p.y*size.y/3.+wave*20.;
  float interlace=sin(phase*3.14159)*sin(weft*3.14159);
  float woven=1.-smoothstep(.6,.94,a);
  silk*=.985+(.04*cos(tau*weft)+.05*interlace+.08*thread)*woven;
  silk+=gold*.14*pow(thread,6.)*woven;
  silk*=.98+.02*sin(14.*p.x+5.*p.y+3.*t);
  base=mix(base,silk,weave);

  // Reed, warp and a polished boat shuttle following the moving fell line.
  if(a>.22 && a<.8){
    float pass=smoothstep(.31,.69,a);
    float x=mix(-.29,1.29,pass);
    float dy=p.y-fell;
    float loomLight=smoothstep(.22,.39,a)*(1.-smoothstep(.66,.80,a));
    float aa=1.6/size.y;
    float height=dy+.065;
    float tooth=abs(fract(phase)-.5);
    float reed=(1.-smoothstep(.015,.016+aa,abs(height)))*loomLight;
    base=mix(base,vec3(.16,.095,.043)+gold*(.09+.51*pow(tooth*2.,7.)),reed*.88);
    base+=gold*.42*loomLight*(1.-smoothstep(.001,.002+aa,abs(height+.016)));
    base*=1.-.44*loomLight*exp(-abs(dy-.013)*51.);
    float yarn=(1.-smoothstep(.001,.002+aa,abs(dy)))*(1.-smoothstep(x,x+.015,p.x));
    base=mix(base,vec3(1.,.81,.39),yarn*loomLight);
    vec2 boat=vec2((p.x-x)*min(aspect,1.5),dy+.006)/min(1.,aspect*1.6);
    float u=boat.x/.156;
    float hull=abs(boat.y)-.027*(1.-u*u);
    float mask=1.-smoothstep(-aa,aa,hull);
    float highlight=exp(-abs(boat.y+.014)*280.);
    float woodgrain=sin(boat.y*1580.+sin(boat.x*52.)+u*u*21.);
    vec3 wood=vec3(.43,.17,.056)*(.72+.085*woodgrain-boat.y*13.)
        +vec3(.55,.315,.115)*highlight;
    wood+=gold*.45*exp(-abs(hull+.003)*420.);
    float slot=length(vec2(max(abs(boat.x)-.063,0.),boat.y))-.013;
    vec3 bobbin=vec3(.98,.63,.23)*(.76+.16*cos(boat.x*1600.)-boat.y*16.);
    wood=mix(wood,vec3(.07,.03,.01),1.-smoothstep(-aa,aa,slot));
    wood=mix(wood,bobbin,(1.-smoothstep(-.005,-.002,slot))*step(abs(boat.x),.054));
    base*=1.-.58*loomLight*exp(-max(0.,hull)*96.);
    base=mix(base,wood,mask*loomLight);
  }

  // The selvedges flatten into the edges of a moving strip of film.
  float y=q.y+sweep*(wave*.68+.036*q.x);
  float edge=abs(y);
  float rail=.42*b;
  float holeStep=clamp(.052/aspect,.023,.10);
  float center=abs(fract(p.x/holeStep+1.75*b)-.5);
  float outline=abs(edge-(rail+.038));
  vec2 corner=max(vec2(center*.052-.15*.052,outline-.008),vec2(0.));
  float holes=1.-smoothstep(.004,.0055,length(corner));
  float band=1.-smoothstep(.072,.081,outline);
  float ink=smoothstep(.06,.6,b);
  vec3 border=mix(vec3(.045,.036,.03),vec3(.78,.69,.55),holes*.69);
  border+=gold*.26*thread*(1.-ink);
  border+=.13*gold*(1.-smoothstep(.001,.004,abs(edge-rail-.006)));
  base=mix(base,border,band*ink);
  base*=1.-.85*smoothstep(.05,.085,edge-rail)*ink;
  // Fit the square camera monitor inside the black film gate.
  float side=min(.90*aspect,.76);
  vec2 monitor=q*vec2(aspect,1.)/side;
  float matte=1.-smoothstep(.43,.5,max(abs(monitor.x),abs(monitor.y)));
  vec3 still=texture(cinema,monitor+.5).rgb;
  still=mix(vec3(dot(still,vec3(.2126,.7152,.0722))),still,.55);
  still=max(vec3(0.),(still-.5)*1.1+.5)*.9*matte;
  float opening=(1.-smoothstep(rail-.018,rail+.007,edge))*smoothstep(.04,.35,b);
  base=mix(base,still,opening);
  float vignette=1.-.68*dot(q,q);
  vec3 graded=base*vignette+grain*.025;
  if(t<.81) graded=mix(satin(p,breath,grain),graded,smoothstep(.04,.81,t));
  pixel=vec4(graded,1.);
}`

// One full-screen triangle, redrawn only as scroll position or viewport changes.
export function createScene(canvas: HTMLCanvasElement, images: HTMLImageElement[]){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'})
  if(!gl) return
  const program=gl.createProgram()
  if(!program) return
  const textures: WebGLTexture[]=[]
  function release(){
    for(const tex of textures)gl?.deleteTexture(tex)
    gl?.deleteProgram(program)
  }
  try {
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
      const shader=gl.createShader(kind)!
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program) || 'Scene link failed')
    gl.useProgram(program)
    images.forEach((img,i)=>{
      const tex=gl.createTexture()!
      textures.push(tex)
      gl.activeTexture(gl.TEXTURE0+i)
      gl.bindTexture(gl.TEXTURE_2D,tex)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniform1i(gl.getUniformLocation(program,['field','textile','cinema','brocade','ivory'][i]),i)
    })
    const resolution=gl.getUniformLocation(program,'size')
    const progress=gl.getUniformLocation(program,'playhead')
    const breath=gl.getUniformLocation(program,'breath')
    return {release, draw(t:number,phase:number){
      const scale=Math.min(devicePixelRatio,1.8,Math.sqrt(2200000/(canvas.clientWidth*canvas.clientHeight)))
      const w=Math.max(1,Math.round(canvas.clientWidth*scale))
      const h=Math.max(1,Math.round(canvas.clientHeight*scale))
      if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h)
      gl.uniform2f(resolution,w,h)
      gl.uniform1f(progress,t)
      gl.uniform1f(breath,phase)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }}
  } catch(err){
    release()
    console.warn('Using photographic fallback',err)
  }
}
