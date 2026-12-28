import * as T from 'three'
import {PI, sin,cos} from './garden.js'
const cream='#fff5e3',ginger='#ffa459',pink='#ff8e97',dark='#492525',coral='#f95773'
export function kitten(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,4,-4,.1,80)
 camera.position.z=20
 const mat=new Map()
 function clay(hex,mode=''){
  const key=hex+mode
  if(!mat.has(key))mat.set(key,new T.ShaderMaterial({
   uniforms:{base:{value:new T.Color(hex).convertLinearToSRGB()}},
   vertexShader:`
    varying vec3 N,P;
    void main(){P=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    varying vec3 N,P;
    uniform vec3 base;
    float blob(vec2 p,vec2 c, vec2 r){return 1.-smoothstep(.98,1.02,length((p-c)/r));}
    void main(){
     vec3 n=normalize(N),color=base;
     float ao=1.;
     #ifdef HEAD
      vec2 p=vec2(abs(P.x),P.y);
      float cap=blob(vec2(P.x,P.y),vec2(-.64,1.04),vec2(.72,.76));
      cap=max(cap,blob(P.xy,vec2(.85,.96),vec2(.45,.49)));
      color=mix(color,vec3(1.,.675,.38),cap);
      float bands=blob(P.xy,vec2(-.45,.84),vec2(.073,.35))+blob(P.xy,vec2(-.22,.91),vec2(.068,.37));
      color=mix(color,vec3(.94,.48,.21),bands*cap*.74);
      float blush=length((p-vec2(.605,-.285))/vec2(.21,.158));
      color=mix(color,vec3(1.,.46,.47),.84*(1.-smoothstep(.2,1.18,blush))*step(0.,P.z));
      ao-=.065*(1.-smoothstep(.11,.23,length(p-vec2(.385,-.087))))*step(0.,P.z);
      color=mix(color,vec3(1.,.99,.92),blob(p,vec2(.028,-.286),vec2(.256,.19))*.87);
     #endif
     #ifdef BODY
      ao-=.39*smoothstep(-.28,.56,P.y);
      color=mix(color,vec3(1.,.73,.46),smoothstep(.68,.74,abs(P.x)));
     #endif
     #ifdef PAW
      ao-=.27*smoothstep(.04,.87,P.y);
     #endif
     #ifdef EYE
      color=mix(vec3(.20,.086,.096),vec3(.49,.24,.14),smoothstep(.1,.94,-n.y));
     #endif
     float nd=dot(n,normalize(vec3(-.52,.83,.68)));
     vec3 shade=mix(vec3(.65,.39,.39),vec3(1.031,1.022,1.015),smoothstep(-1.1,.68,nd));
     float rim=pow(1.-max(0.,n.z),3.);
     vec3 col=color*shade*ao+vec3(.15,.093,.062)*rim;
     col+=vec3(.105,.066,.048)*pow(max(0.,dot(n,normalize(vec3(-.47,.65,1.)))),12.);
     col+=vec3(.1,.083,.05)*smoothstep(.2,.93,n.x)*max(n.y,0.);
     gl_FragColor=vec4(col,1.);
    }`,defines:mode?{[mode]:1}:{}
  }))
  return mat.get(key)
 }
 const sphere=new T.SphereGeometry(1,28,20),small=new T.SphereGeometry(1,16,12)
 function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
 const group=(parent,x=0,y=0,z=0)=>add(parent,new T.Group(),x,y,z)
 function ball(p,col,x,y,z,a,b=a,d=a,mode='',geo=a<.12?small:sphere){
  const m=add(p,new T.Mesh(geo,clay(col,mode)),x,y,z);m.scale.set(a,b,d);return m
 }
 function shape(f,n=48){
  const g=new T.SphereGeometry(1,n,n*.75),v=g.attributes.position
  for(let i=0;i<v.count;i++)v.setXYZ(i,...f(v.getX(i),v.getY(i),v.getZ(i)))
  g.computeVertexNormals();return g
 }
 function line(p,col,r,coords){
  const curve=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)))
  const mesh=add(p,new T.Mesh(new T.TubeGeometry(curve,16,r,9,false),clay(col)),0,0,0)
  for(const a of [coords[0],coords.at(-1)])ball(p,col,...a,r)
  return mesh
 }
 const root=group(scene),body=group(root),head=group(body,0,2.4,.04),tail=group(body,-.4,.61,-.3)
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128
 const ctx=shadowCanvas.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 gr.addColorStop(0,'#8b492aab');gr.addColorStop(.51,'#8b492a68');gr.addColorStop(1,'#81523700')
 ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 const shadow=add(scene,new T.Mesh(new T.PlaneGeometry(2.88,.52),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadowCanvas),depthWrite:false})),0,.006,-2)
 const tailPath=[[-.01,0,0],[-.44,.004,-.05],[-.79,.16,0],[-.93,.44,0],[-.87,.67,0]]
 line(tail,ginger,.159,tailPath)
 ball(tail,cream,-.873,.668,0,.165,.19,.165).rotation.z=-.42
 ball(tail,'#eb783a',-.91,.353,0,.168,.084,.166).rotation.z=.22
 ball(tail,'#eb783a',-.63,.069,0,.083,.168,.164).rotation.z=.53
 const feet=[],arms=[],eyes=[],lids=[],ears=[]
 ball(body,cream,0,.893,0,.655,.785,.59,'BODY')
 const pow=(x,a)=>Math.sign(x)*Math.abs(x)**a
 const skull=shape((x,y,z)=>[pow(x,.88)*(1-y*.088),pow(y,.88),pow(z,.89)],96)
 ball(head,cream,0,0,0,1.23,.971,.942,'HEAD',skull)
 const earGeo=shape((x,y,z)=>[x*(1-.63*y),y,z*(1-.42*y)])
 for(const s of [-1,1]){
  const ear=group(head,s*.791,.764,-.089);ears.push(ear)
  ball(ear,ginger,0,0,0,.399,.685,.34,'',earGeo)
  ball(ear,pink,0,.053,.138,.268,.46,.206,'',earGeo)
  const foot=group(body,s*.31,.53,0);feet.push(foot)
  ball(foot,cream,0,-.134,0,.265,.336,.26,'PAW')
  ball(foot,cream,0,-.315,.102,.3,.239,.36)
  const arm=group(body,s*.493,1.22,.22);arms.push(arm)
  ball(arm,cream,0,-.157,0,.206,.37,.229,'PAW')
  ball(arm,cream,0,-.39,.022,.217,.227,.232)
  const eye=group(head,s*.474,-.088,.885);eyes.push(eye);eye.rotation.y=s*.27
  ball(eye,dark,0,0,0,.184,.221,.095,'EYE')
  ball(eye,'#ffffff',-.052,.078,.084,.052,.054,.027)
  ball(eye,'#fff6df',.064,-.074,.089,.023,.023,.012)
  const lid=group(head,s*.474,-.092,.928);lids.push(lid);lid.rotation.y=s*.29
  line(lid,dark,.029,[[-.148,-.035,0],[0,.068,.018],[.15,-.035,0]])
  line(head,'#91543e',.019,[[s*.404,.232,.881],[s*.478,.263,.854],[s*.533,.264,.836]])
  line(head,dark,.018,[[0,-.262,.944],[s*.077,-.324,.92],[s*.158,-.281,.914]])
  for(let j=0;j<2;j++){
   line(head,'#965139',.014,[[s*.933,-.199-j*.12,.663],[s*1.14,-.178-j*.18,.55],[s*(1.34-j*.07),-.124-j*.29,.44]])
   ball(head,'#ffd7bc',s*(.71+j*.085),-.278,.81-j*.045,.015,.04,.013).rotation.z=-.35
  }
 }
 ball(head,'#9b4e43',0,-.219,.944,.078,.052,.044)
 ball(head,'#ffb0ac',-.01,-.197,.973,.036,.014,.017)
 const tongue=ball(head,'#fa7382',0,-.338,.902,.066,.066,.02)
 const scarf=group(body,0,1.411,.022)
 ball(scarf,coral,0,0,0,.627,.17,.566)
 ball(scarf,'#ff748a',-.428,-.09,.419,.146,.146,.143)
 ball(scarf,coral,-.639,-.158,.4,.136,.285,.092).rotation.z=-1.24
 ball(scarf,'#ff7081',-.539,-.274,.415,.104,.26,.08).rotation.z=-.43
 const flower=group(root,.21,.968,.705),petals=group(flower,.866,.798,.283)
 line(flower,'#66b74d',.045,[[-.126,-.23,0],[.15,.146,.023],[.41,.551,.123],[.866,.798,.27]])
 ball(flower,'#96d957',.126,.396,.063,.109,.274,.064).rotation.z=.64
 ball(flower,'#71c84e',.54,.33,.13,.117,.274,.079).rotation.z=-1.24
 for(let j=0;j<8;j++){
  const p=group(petals);p.rotation.z=j*PI/4
  ball(p,j%2?'#ff7398':'#ff87a6',0,.304,0,.163,.244,.139).rotation.x=.1
 }
 ball(petals,'#ffbf2f',0,0,.124,.235,.235,.151)
 for(let s of [-1,1])ball(petals,dark,s*.09,.027,.265,.022,.032,.018)
 line(petals,'#8c441e',.011,[[-.045,-.036,.273],[0,-.068,.274],[.045,-.036,.273]])
 return {
  resize(w,h,u){
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2350000/(w*h))))
   renderer.setSize(w,h,false);camera.left=-w/(2*u);camera.right=-camera.left;camera.top=.759*h/u;camera.bottom=-.241*h/u;camera.updateProjectionMatrix()
  },
  frame(t,progress,gift,look,still){
   const run=1-progress,k=t*15.3,st=sin(k),stride=Math.min(1,run*4),a=Math.min(1,gift*1.65),give=a*a*(3-2*a)
   const bounce=still?0:.018*sin(3.35*t)+.185*st*st*stride+.375*Math.max(0,sin(gift*PI)) 
   const x=-1.09*run*cos(progress*6.28),size=.52+.48*progress
   root.position.set(x,run*.96+bounce,0);root.scale.setScalar(size)
   root.rotation.y=.46*run*cos(progress*5.2)+look*.105
   shadow.position.set(x,.96*run,-2);shadow.scale.setScalar(size*(1+bounce*.6));shadow.material.opacity=.8-bounce*1.23
   body.rotation.z=.057*st*stride+.015*sin(2*t)
   head.rotation.z=.048*sin(t*2.35)+.067*st*stride+.065+give*.103
   head.rotation.x=.038*sin(t*2.8)-.07*give;head.rotation.y=.11*look
   tail.rotation.z=.22*sin(4*t)+.1*give
   tongue.visible=!!give
   for(let j=0;j<2;j++){
    const s=j*2-1,foot=feet[j]
    foot.rotation.x=s*st*1.09*stride-.09;foot.rotation.z=s*(.084+give*.081)
    foot.position.y=.535+.05*s*st*stride
    ears[j].rotation.z=-s*(.327+.053*sin(t*3+j)+.076*stride*st)
    const blink=Math.max(0,1-Math.abs(t%3.8-2.27)*9)
    eyes[j].scale.y=1-.96*blink
    lids[j].visible=give>.49;eyes[j].visible=!lids[j].visible
    arms[j].rotation.order='ZXY';arms[j].rotation.z=-s*(.94-.32*s)+give*s*1.94
    arms[j].rotation.x=-.8;arms[j].position.set(s*(.339+.088*give)+.155*(1-give),1.235+give*.202,.442)
   }
   flower.position.set(.204+.042*sin(t*3)-.16*give,.96+.044*sin(t*3)-1.69*give,.756+give*1.05)
   flower.rotation.z=.054*sin(3*t)+stride*.066*st+.828*give
   flower.scale.setScalar(1+give*.53)
   petals.rotation.z=.126*sin(t*2.62)-give*.75;petals.rotation.y=.12*cos(t*3)
   renderer.render(scene,camera)
  },renderer
 }
}


