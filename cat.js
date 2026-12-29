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
      color=mix(color,vec3(1.,.99,.92),blob(p,vec2(.028,-.286),vec2(.256,.19))*.87*step(0.,P.z));
     #endif
     #ifdef BODY
      ao-=.22*smoothstep(-.28,.56,P.y);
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
 const feet=[],arms=[],eyes=[],lids=[],ears=[],brows=[]
 const smile=group(head),frown=group(head)
 line(frown,dark,.022,[[-.123,-.393,.9],[-.062,-.336,.924],[0,-.31,.934],[.062,-.336,.924],[.123,-.393,.9]])
 const earGeo=shape((x,y,z)=>[x*(1-.63*y),y,z*(1-.42*y)])
 const tear=group(head,.567,-.258,.947)
 ball(tear,'#86d8ff',0,0,0,.068,.115,.07,'',earGeo)
 ball(tear,'#fffefa',-.023,-.015,.064,.022)
 ball(body,cream,0,.893,0,.655,.785,.59,'BODY')
 const pow=(x,a)=>Math.sign(x)*Math.abs(x)**a
 const skull=shape((x,y,z)=>[pow(x,.88)*(1-y*.088),pow(y,.88),pow(z,.89)],96)
 ball(head,cream,0,0,0,1.23,.971,.942,'HEAD',skull)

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
  const brow=group(head,s*.474,.26,.869);brows.push(brow)
  brow.rotation.order='YXZ';brow.rotation.y=s*.3
  line(brow,'#91543e',.019,[[-.083,-.015,0],[0,.008,0],[.083,-.015,0]])
  line(smile,dark,.018,[[0,-.262,.944],[s*.077,-.324,.92],[s*.158,-.281,.914]])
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
 const flower=group(scene,.21,.968,.705),petals=group(flower,.866,.798,.283)
 const stalk=group(flower,.866,.798,.27)
 line(stalk,'#66b74d',.045,[[-.992,-1.028,-.27],[-.716,-.652,-.247],[-.456,-.247,-.147],[0,0,0]])
 ball(flower,'#96d957',.126,.396,.063,.109,.274,.064).rotation.z=.64
 ball(flower,'#71c84e',.54,.33,.13,.117,.274,.079).rotation.z=-1.24
 const petalJoints=[]
 for(let j=0;j<8;j++){
  const p=group(petals);p.rotation.z=j*PI/4
  petalJoints.push(p)
  ball(p,j%2?'#ff7398':'#ff87a6',0,.304,0,.163,.244,.139).rotation.x=.1
 }
 ball(petals,'#ffbf2f',0,0,.124,.235,.235,.151)
 const flowerEyes=[],worried=group(petals)
 for(const s of [-1,1]){
  const eye=group(petals,s*.09,.027,.265)
  flowerEyes.push(eye)
  ball(eye,dark,0,0,0,.022,.032,.018)
  ball(worried,'#fffefa',s*.09-.01,.039,.287,.01)
  line(worried,'#8c441e',.01,[[s*.06,.119,.253],[s*.085,.1,.25],[s*.12,.094,.242]])
 }
 const mouth=group(petals,0,-.054,.277)
 line(mouth,'#783724',.012,[[-.047,.017,0],[0,-.017,0],[.047,.017,0]])
 const dew=group(worried,.113,-.043,.283)
 ball(dew,'#62c6ff',0,0,0,.032,.052,.026,'',earGeo)
 ball(dew,'#fffefa',-.012,-.01,.024,.009)

 // The flower and its shadow stay in world space when the kitten lets go.
 const ground=shadow.clone()
 ground.material=shadow.material.clone()
 scene.add(ground)
 const wingPair=[],butterfly=group(scene)
 for(let s of [-1,1]){
  const wing=group(butterfly);wingPair.push(wing)
  ball(wing,'#b484ef',s*.105,.08,0,.101,.148,.037).rotation.z=-s*.69
  ball(wing,'#e1aeff',s*.087,-.049,0,.082,.08,.026)
  ball(wing,'#fff6ff',s*.139,.122,.034,.023)
  line(butterfly,'#6d4550',.009,[[0,.054,.03],[s*.036,.139,.04],[s*.069,.171,.04]])
 }
 ball(butterfly,'#654143',0,.015,.03,.029,.108,.029)
 // Small blooms mark the patch where the kitten stops.
 const patch=group(scene)
 for(const [x,y,size,color,tilt] of [[1.38,.05,.67,'#fff9ea',-.24],[1.08,-.035,.52,'#ffb5ce',-.025],[.769,-.055,.415,'#ffed86',.09]]){
  const plant=group(patch,x,y,.24)
  plant.scale.setScalar(size);plant.rotation.z=tilt
  line(plant,'#7dc450',.034,[[0,0,0],[-.045,.4,0],[0,.85,0]])
  ball(plant,'#71b54b',.071,.317,.015,.198,.08,.066).rotation.z=.51
  ball(plant,'#99de61',-.163,.179,.015,.186,.08,.057).rotation.z=-.66
  for(let n=0;n<6;n++){
   const petal=group(plant,0,.85,0);petal.rotation.z=n*PI/3
   ball(petal,color,0,.177,0,.111,.169,.079,'',small)
  }
  ball(plant,'#ffc636',0,.85,.051,.137,.137,.099)
 }
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const mix=(x,y,k)=>x+(y-x)*k
 let edge
 return {
  resize(w,h,u){
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2350000/(w*h))))
   renderer.setSize(w,h,false);edge=w/(2*u)
   camera.left=-edge;camera.right=edge;camera.top=.759*h/u;camera.bottom=-.241*h/u
   camera.updateProjectionMatrix()
  },
  frame({t,age,joy,unsure,sad,look,still,speak,pet}){
   const approach=clamp(age/1.82),run=(1-approach)**1.37
   const reach=ease((age-1.42)/.6),lift=ease((age-2.03)/.73),dip=reach*(1-lift)
   const worry=ease(unsure/.5),hurt=ease(sad/.67),give=ease(joy/.8)
   const release=ease((sad-.72)/.37),drop=clamp((sad-.85)/.64)
   const turn=ease((sad-1.86)/.59),dash=clamp((sad-2.17)/1.77)
   const zoom=ease((sad-3.78)/1.1)
   const k=t*14.1+sad*1.4,st=sin(k),stride=Math.max(1-ease((approach-.77)/.23),ease(dash*6))
   const step=st*stride
   const hop=Math.max(0,sin(PI*clamp(joy/.81)))+.48*sin(PI*clamp((joy-.81)/.58))
   const bounce=still?0:.016*sin(t*3.35)+.155*st*step+.349*hop+.13*pet
   const x=-1.05*run+.19*sin(approach*PI*2)-.078*dip-(edge+.94)*dash**1.25
   const size=(.49+.51*(1-run))*(1-.64*dash),level=.78*run+1.29*dash
   const yaw=.55*run+.132*dip+look*.077*(1-hurt)-2.34*turn
   root.visible=shadow.visible=dash<1
   root.position.set(x,level+bounce*size,0)
   root.scale.set(size,size*(1-.193*dip-.066*hurt*(1-turn)),size)
   root.rotation.y=yaw
   shadow.position.set(x,level,-2);shadow.scale.setScalar(size*(1+bounce*.6))
   shadow.material.opacity=.86-bounce*1.16
   body.rotation.z=.057*step+.015*sin(2*t)-.064*dip
   head.rotation.z=.045*sin(t*2.35)+.07*step+.059+give*.103-worry*.26-.09*dip-.128*hurt+.08*pet
   head.rotation.x=.034*sin(t*2.8)-.071*give+.18*hurt+.106*dip-.074*worry
   head.rotation.y=.095*look*(1-hurt)+.016*dip-.285*turn
   tail.rotation.z=(.225*sin(4*t)+.06*give)*(1-.7*hurt)+.34*hurt-.2*dip
   smile.visible=hurt<.32;frown.visible=!smile.visible
   tongue.visible=smile.visible&&(give>.05||speak>.01)
   tongue.scale.y=.035+.034*give+.048*speak
   tongue.position.y=-.311-tongue.scale.y*.53
   const tearDrop=clamp((sad-.71)/.98)
   tear.visible=tearDrop>0&&tearDrop<1
   tear.position.y=-.289-.63*tearDrop**2
   tear.position.x=.574+.058*tearDrop
   tear.scale.setScalar(Math.min(1,tearDrop*5,(1-tearDrop)*6))
   for(let j=0;j<2;j++){
    const s=j*2-1,foot=feet[j]
    foot.rotation.x=s*step*1.14-.09;foot.rotation.z=s*(.084+give*.081)
    foot.position.y=.535+.05*s*step
    ears[j].rotation.z=-s*(.33+.053*sin(t*3+j)+.08*step+.14*worry+.792*hurt+.073*pet)
    ears[j].position.y=.764-.216*hurt
    brows[j].rotation.z=s*(.14-.61*worry-.91*hurt)
    brows[j].position.y=.264+.05*worry+.043*hurt
    const blink=still?0:Math.max(0,1-Math.abs(t%3.8-2.27)*9)
    eyes[j].scale.y=(1-.96*blink)*(1+worry*.09-hurt*.09)
    eyes[j].scale.x=1+.09*worry
    lids[j].visible=give>.42||pet>.55;eyes[j].visible=!lids[j].visible
    const loose=Math.max(1-reach,release)
    const arm=arms[j]
    arm.rotation.order='ZXY'
    arm.rotation.z=mix(-s*(.94-.32*s)+give*s*1.94-.66*dip,s*(.29-.18*hurt),loose)
    arm.rotation.x=mix(-.8,-.25-.82*s*step,loose)
    arm.position.set(mix(s*(.339+.088*give)+.155*(1-give)+.15*dip,s*.506,loose),1.235+give*.202-.185*dip,.442-.225*loose)
   }

   // Lift from the grass, offer it, or release it under gravity.
   const plantedX=.708,plantedY=.198
   const handX=.204+.034*sin(t*3)-.16*give+.18*dip-.058*hurt
   const handY=.96+.041*sin(t*3)-1.51*give+bounce-.26*dip-.135*hurt
   const landing=clamp((sad-1.49)/.44)
   const rebound=.139*Math.abs(sin(landing*PI*2))*(1-landing)
   const settle=ease(drop)
   flower.position.set(
    mix(mix(plantedX,handX,lift),-.534-.045*landing-.175*zoom,settle),
    mix(mix(plantedY,handY,lift),.204,drop**2)+rebound+zoom*.59,
    mix(.8,1.04+give*1.05,lift)+drop*.38)
   flower.rotation.z=mix(mix(.666+.022*sin(3*t),.046*sin(3*t)+.828*give-.084*hurt,lift),-.535,settle)-rebound*.72
   flower.scale.setScalar(.79+.21*lift+give*.458+zoom*.32)
   stalk.scale.setScalar(1-.203*give)
   const wilt=ease((sad-.15)/.62)
   mouth.scale.set(1+.12*wilt,1-2.25*wilt,1)
   mouth.position.y=-.054-.026*wilt
   for(const eye of flowerEyes)eye.scale.setScalar(1+.42*wilt)
   worried.visible=wilt>0
   worried.scale.set(wilt,wilt,1)
   dew.position.y=-.043-.009*sin(t*2)
   for(let j=0;j<petalJoints.length;j++){
    const angle=j*PI/4
    petalJoints[j].rotation.z=angle+.18*sin(angle)*wilt
   }
   petals.rotation.z=.108*sin(t*2.62)*(1-.73*wilt)-give*.75-.27*(1-lift)+settle*.54-.14*wilt
   petals.rotation.y=.106*cos(t*3)
   ground.position.set(mix(plantedX,0,lift),-.038+zoom*.537,-1)
   ground.scale.setScalar(mix(.49,.85,lift)+zoom*.31)
   ground.material.opacity=.53*(1-lift+settle)
   patch.visible=zoom<1
   patch.scale.setScalar(1-zoom)
   const flight=ease((sad-3.68)/1.65)
   butterfly.visible=sad>3.68
   butterfly.position.set(mix(-1.92,.625,flight)+.247*sin(flight*PI*3),mix(2.61,1.81,flight)+.331*sin(flight*PI*4)+.034*sin(t*4),1.889)
   butterfly.rotation.z=-.28+.17*sin(t*2)
   for(let i=0;i<2;i++)wingPair[i].rotation.y=(2*i-1)*(.605+.53*sin(t*16.5))
   renderer.render(scene,camera)
  },renderer
 }
}
