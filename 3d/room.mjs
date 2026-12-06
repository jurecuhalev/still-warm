import { createKaspi } from './kaspi.mjs?v=5';

export function createRoom(T, canvas, reduceMotion) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setClearColor(0x779078);
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xffefd0, 0x7d777e, 2.45));
  const sun = new T.DirectionalLight(0xffe6bc, 2.05);
  sun.position.set(-3, 5, 2);
  scene.add(sun);

  const camera = new T.PerspectiveCamera(54, 1, .035, 30);
  const floorView = new T.Vector3(-2.10, 1.83, 3.64);
  const floorAim = new T.Vector3(-.10, .54, -1.11);
  const seatView = new T.Vector3(-1.96, 1.79, 1.23);
  const seatAim = new T.Vector3(-.36, .86, -1.56);
  const start = new T.Vector3(.26,.044,.66);
  const cushionTop = new T.Vector3(-.62,.678,-1.59);
  const aim = new T.Vector3();
  const ray = new T.Raycaster();
  const cursor = new T.Vector2();
  const materials = new Map();
  function mat(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .88 }));
    return materials.get(color);
  }
  const geoBox = new T.BoxGeometry(1, 1, 1);
  const geoBall = new T.SphereGeometry(1, 16, 11);
  const geoColumn = new T.CylinderGeometry(1, 1, 1, 12);
  function shape(geo, parent, color, size, pos) {
    const mesh = new T.Mesh(geo, mat(color));
    mesh.scale.set(...size); mesh.position.set(...pos); parent.add(mesh);
    return mesh;
  }
  const box = (p,c,s,x) => shape(geoBox,p,c,s,x);
  const ball = (p,c,s,x) => shape(geoBall,p,c,s,x);
  const column = (p,c,s,x) => shape(geoColumn,p,c,s,x);
  const group = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x,y,z); parent.add(g); return g; };

  // Bevels catch the window light without needing shadow maps or textures.
  function rounded(p, color, w, h, d, x, y, z, bevel = .035) {
    const hw = w / 2 - bevel, hh = h / 2 - bevel;
    const rect = new T.Shape();
    const k = Math.min(hw,hh,bevel*.95);
    rect.moveTo(-hw+k,-hh); rect.lineTo(hw-k,-hh);
    rect.quadraticCurveTo(hw,-hh,hw,-hh+k); rect.lineTo(hw,hh-k);
    rect.quadraticCurveTo(hw,hh,hw-k,hh); rect.lineTo(-hw+k,hh);
    rect.quadraticCurveTo(-hw,hh,-hw,hh-k); rect.lineTo(-hw,-hh+k);
    rect.quadraticCurveTo(-hw,-hh,-hw+k,-hh);
    const geometry = new T.ExtrudeGeometry(rect, { depth: d - 2*bevel, bevelEnabled:true, bevelSize:bevel, bevelThickness:bevel, bevelSegments:2, curveSegments:3, steps:1 });
    geometry.translate(0,0,-d/2+bevel);
    const mesh = new T.Mesh(geometry,mat(color)); mesh.position.set(x,y,z); p.add(mesh); return mesh;
  }
  function contact(x,z,rx,rz,opacity) {
    const geo = new T.CircleGeometry(1,32);
    const mesh = new T.Mesh(geo,new T.MeshBasicMaterial({ color:0x3f3a43, transparent:true, opacity, depthWrite:false }));
    mesh.rotation.x = -Math.PI / 2; mesh.scale.set(rx,rz,1); mesh.position.set(x,.023,z); scene.add(mesh); return mesh;
  }

  box(scene,0x956d53,[13,.08,12],[0,-.045,1]);
  box(scene,0x748e78,[11,4.2,.12],[0,2.1,-3.04]);
  box(scene,0x617d6e,[.12,4.2,9],[4.32,2.1,.78]);
  box(scene,0x506756,[10,.13,.09],[0,.065,-2.945]);
  for(let ix=-9;ix<=9;ix++) {
    const x=ix*.51;
    box(scene,0x765643,[.014,.008,10],[x,.004,1.3]);
    box(scene,0xb18a66,[.48,.008,.015],[x+.25,.006,((ix+10)%4)*.68+.46]);
  }
  const rug = column(scene,0xd18d75,[2.23,.023,1.34],[.12,.016,-.11]);
  rug.rotation.y=.17;
  const innerRug = column(scene,0xb87663,[2.06,.023,1.22],[.12,.027,-.11]);
  innerRug.rotation.y=.17;
  for(let i=0;i<36;i++) {
    const a=2*Math.PI*i/36;
    const tuft=box(scene,0xe3aa91,[.068,.011,.025],[.12+2.01*Math.cos(a),.044,-.11+1.17*Math.sin(a)]);
    tuft.rotation.y=-a;
  }
  contact(0,-1.7,1.92,.76,.32);
  contact(-2,.06,.55,.49,.21);

  const windowFrame=group(scene,-1.64,1.9,-2.95);
  box(windowFrame,0x5d5547,[1.34,.99,.09],[0,-.03,.012]);
  box(windowFrame,0xe6bc79,[1.34,.99,.07],[0,0,.053]);
  const glass = new T.MeshBasicMaterial({color:0xb8cdbc});
  const pane = new T.Mesh(geoBox, glass);
  pane.scale.set(1.16,.81,.04); pane.position.z=.105; windowFrame.add(pane);
  ball(windowFrame,0xffdb94,[.15,.15,.02],[-.35,.20,.14]);
  const hill = ball(windowFrame,0x7b9f82,[.49,.20,.025],[.09,-.19,.137]);
  hill.rotation.z=-.1;
  box(windowFrame,0xe6bc79,[1.22,.043,.045],[0,0,.14]);
  box(windowFrame,0xe6bc79,[.043,.85,.045],[0,0,.14]);
  box(windowFrame,0xbc8e58,[1.43,.058,.22],[0,-.49,.10]);

  const picture=group(scene,1.34,1.8,-2.94);
  box(picture,0x815b55,[.67,.65,.085],[0,0,.024]);
  box(picture,0xe3c48e,[.56,.54,.035],[0,0,.08]);
  const leaf=ball(picture,0xa36161,[.155,.19,.015],[0,-.015,.104]); leaf.rotation.z=-.42;

  const couch=group(scene,0,0,-1.7);
  rounded(couch,0x547686,3.38,.36,1.19,0,.31,0);
  rounded(couch,0x638d9a,3.37,.78,.28,0,.83,-.47,.07);
  for(const x of [-1.46,1.46]) {
    rounded(couch,0x739da6,.43,.65,1.27,x,.61,0,.055);
    box(couch,0x765645,[.13,.14,.12],[x,.108,.41]);
    box(couch,0x765645,[.13,.14,.12],[x,.108,-.45]);
  }
  const cushion = rounded(couch,0x8db7bd,1.21,.19,.94,-.63,.57,.036);
  rounded(couch,0x7daab4,1.21,.19,.94,.63,.57,.036);
  for (const x of [-.61,.61]) {
    rounded(couch,0x7ca3ae,1.17,.54,.28,x,.88,-.36,.055).rotation.x=.07;
  }
  const pillow=rounded(couch,0xd4aa70,.47,.45,.16,.96,.87,-.16,.05);
  pillow.rotation.z=-.22; pillow.rotation.x=-.17;
  for(let i=0;i<5;i++) box(pillow,0xe6c78c,[.018,.33,.007],[-.13+i*.064,0,.083]).rotation.z=-.19;

  const toy=group(couch,.79,.69,.19);
  ball(toy,0xa89b98,[.15,.10,.10],[0,0,0]);
  ball(toy,0xb5aca6,[.115,.115,.10],[.12,.08,0]);
  ball(toy,0xb5aca6,[.052,.07,.048],[.095,.168,0]);
  ball(toy,0xb5aca6,[.052,.07,.048],[.179,.162,0]);
  ball(toy,0x3e3b40,[.016,.016,.018],[.17,.09,.08]);
  ball(toy,0xb9a39d,[.084,.055,.073],[.196,.053,.036]);
  for (const z of [-.005,.074]) ball(toy,0x574b50,[.012,.009,.011],[.267,.067,z]);
  for (const z of [-.073,.092]) ball(toy,0xb5aca6,[.071,.054,.041],[.043,-.055,z]);
  for(let i=0;i<5;i++) box(toy,0x756d74,[.011,.006,.003],[.094+i*.017,.028,.106]).rotation.z=-.42;

  const {dog,animate:poseKaspi}=createKaspi(T);
  scene.add(dog);
  const dogShadow=contact(start.x,start.z,.235,.45,.22);

  const table=group(scene,-2.10,0,-.47);
  for(const x of [-.22,.22]) for(const z of [-.16,.16]) box(table,0x7b5344,[.065,.51,.06],[x,.26,z]);
  column(table,0xc99262,[.41,.08,.34],[0,.54,0]);
  const mug=group(table,.045,.58,-.03);
  column(mug,0xedc178,[.085,.129,.085],[0,.065,0]);
  column(mug,0x775444,[.067,.006,.067],[0,.131,0]);
  const handle = new T.Mesh(new T.TorusGeometry(.049,.012,6,12),mat(0xedc178)); handle.position.set(.085,.074,0); mug.add(handle);

  const plant=group(scene,-2.59,0,-2.34);
  shape(new T.CylinderGeometry(.24,.17,.31,18),plant,0xb5765e,[1,1,1],[0,.155,0]);
  column(plant,0x624e41,[.205,.021,.205],[0,.309,0]);
  column(plant,0x66765a,[.023,.39,.023],[0,.48,0]);
  for(let i=0;i<7;i++) {
    const a=i*2.39;
    const f=ball(plant,i%2?0x91aa78:0x68865d,[.081,.202,.036],[Math.cos(a)*.147,.49+(i%3)*.131,Math.sin(a)*.145]);
    f.rotation.set(Math.sin(a)*.58, a, Math.cos(a)*.71);
  }
  const lamp=group(scene,2.18,0,-2.16);
  column(lamp,0x85684b,[.275,.065,.275],[0,.04,0]);
  column(lamp,0xb59462,[.038,1.69,.038],[0,.90,0]);
  shape(new T.CylinderGeometry(.20,.35,.37,20),lamp,0xe1b671,[1,1,1],[0,1.75,0]);
  column(lamp,0xf5c689,[.347,.021,.347],[0,1.565,0]);
  for(let i=0;i<16;i++) {
    const a=2*Math.PI*i/16, c=Math.cos(a), d=Math.sin(a);
    lamp.add(new T.Line(new T.BufferGeometry().setFromPoints([
      new T.Vector3(.203*c,1.93,.203*d),new T.Vector3(.354*c,1.57,.354*d),
    ]),new T.LineBasicMaterial({color:0xb08557,transparent:true,opacity:.35})));
  }

  const human=group(scene,-.68,0,-1.41);
  const body=group(human,0,0,0);
  ball(body,0x9ca577,[.30,.317,.188],[0,.999,-.04]);
  rounded(body,0xaab186,.31,.095,.073,0,1.245,.089,.023);
  const head=group(body,0,1.48,-.01);
  ball(head,0xd1a07e,[.193,.213,.183],[0,0,0]);
  ball(head,0x654b45,[.201,.118,.185],[-.008,.105,-.027]);
  ball(head,0x72594d,[.11,.047,.155],[.073,.15,.014]).rotation.z=-.29;
  for(const x of [-.18,.18]) ball(head,0xd39374,[.044,.064,.047],[x,-.018,.007]);
  ball(head,0xdaaa84,[.046,.043,.052],[0,-.024,.176]);
  box(head,0x5d4946,[.086,.008,.025],[0,-.101,.156]);
  const eyes=[];
  for(const x of [-.072,.072]) {
    eyes.push(ball(head,0x473b3c,[.018,.026,.014],[x,.019,.167]));
    ball(head,0x8e6559,[.031,.013,.012],[x,.066,.160]);
    ball(head,0xd38f73,[.04,.022,.009],[x*1.35,-.056,.153]);
  }
  const armGroups=[-1,1].map(side=>{
    const arm=group(body,side*.237,1.126,-.041);
    const sleeve=ball(arm,0xa9b287,[.097,.2,.108],[side*.044,-.11,.035]);
    sleeve.rotation.z=side*.16;
    ball(arm,0x9ba477,[.081,.137,.084],[side*.017,-.24,.15]).rotation.x=-.83;
    ball(arm,0xd1a07e,[.066,.046,.075],[side*.007,-.305,.257]);
    return arm;
  });
  const held=group(armGroups[0],-.022,-.274,.265);
  column(held,0xedc178,[.069,.108,.069],[0,.042,0]);
  column(held,0x775444,[.050,.005,.050],[0,.096,0]);

  const seated=group(human,0,0,0);
  const standing=group(human,0,0,0);
  const stride=[];
  for(const x of [-.147,.147]) {
    rounded(seated,0x636e83,.225,.21,.53,x,.67,.193,.055);
    rounded(seated,0x586579,.179,.46,.184,x,.41,.42,.045);
    const leg=group(standing,x,.69,0);
    stride.push(leg);
    rounded(leg,0x606d83,.201,.645,.205,0,-.296,0,.048);
    ball(seated,0x64504b,[.115,.056,.178],[x,.093,.494]);
    ball(leg,0x64504b,[.119,.061,.17],[0,-.60,.075]);
  }

  const glow = new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0xffcb70,transparent:true,opacity:.39,depthWrite:false}));
  glow.rotation.x = -Math.PI/2; glow.scale.set(.49,.39,1); glow.position.set(-.63,.671,-1.665); scene.add(glow);
  const arcs = group(scene,-.63,.687,-1.665);
  for(const x of [-.18,0,.18]) {
    const points=Array.from({length:8},(_,i)=>new T.Vector3(x+Math.sin(i*.72)*.037,i*.044,-.035));
    arcs.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffe2a2,transparent:true,opacity:.82})));
  }
  const sparkMat=new T.MeshBasicMaterial({color:0xffdd94,transparent:true,opacity:1,depthWrite:false});
  const sparkShape=new T.OctahedronGeometry(.034);
  const dust=Array.from({length:7},()=>{
    const spark=new T.Mesh(sparkShape,sparkMat); scene.add(spark); spark.visible=false; return spark;
  });
  let phase='idle', round=null, pose={travel:0,lift:0};
  function render(now=performance.now()) {
    const r=canvas.getBoundingClientRect();
    const w=Math.max(1,Math.floor(r.width)), h=Math.max(1,Math.floor(r.height));
    const px=Math.min(window.devicePixelRatio || 1,1.5);
    if(canvas.width!==Math.floor(w*px)||canvas.height!==Math.floor(h*px)) {
      renderer.setPixelRatio(px); renderer.setSize(w,h,false);
      camera.aspect=w/h;
      const fit=Math.atan(Math.tan(T.MathUtils.degToRad(35))/camera.aspect);
      camera.fov=Math.max(48,T.MathUtils.radToDeg(fit)*2);
      camera.updateProjectionMatrix();
    }
    const sentBack=phase==='early';
    const follow=pose.travel*(sentBack?.25:1);
    const shoo=pose.shoo||0;
    camera.position.lerpVectors(floorView,seatView,follow);
    camera.position.y+=pose.lift*.125;
    const p=pose.progress??(phase==='won'?1:0);
    aim.lerpVectors(floorAim,seatAim,follow);
    camera.lookAt(aim);
    dog.position.lerpVectors(start,cushionTop,pose.travel);
    dog.position.y+=pose.lift*.59;
    if(sentBack) dog.position.x+=pose.travel*.43;
    const turn=T.MathUtils.smoothstep(p,.68,1);
    dog.rotation.y=.36+turn*1.93;
    dogShadow.position.x=dog.position.x;
    dogShadow.position.z=dog.position.z;
    dogShadow.position.y=pose.travel>.81?.681:.044;
    dogShadow.rotation.z=dog.rotation.y;
    dogShadow.material.opacity=.22-pose.lift*.12;
    const vacancy = phase==='open'||phase==='won';
    const moving=vacancy&&!reduceMotion&&round;
    const shift=moving ? T.MathUtils.smoothstep((now-round.openAt)/505,0,1) : vacancy ? 1 : 0;
    const winding=phase==='cue'&&round;
    const cue=winding ? T.MathUtils.smoothstep((now-round.cueAt)/(round.openAt-round.cueAt),0,1) : 0;
    mug.visible=phase!=='idle'&&phase!=='waiting';
    held.visible=!mug.visible;
    glow.visible=phase==='open'; arcs.visible=phase==='open';
    if(glow.visible) glow.material.opacity=.29+(reduceMotion?0:(1+Math.sin(now/113))*.10);
    if(arcs.visible) arcs.position.y=.687+(reduceMotion?0:Math.sin(now/147)*.019);
    cushion.material.emissive.setHex(phase==='open'?0x815a21:0);
    cushion.material.emissiveIntensity=.33;
    human.visible=!vacancy||shift<1;
    human.position.x=-.68+shift*4.55;
    human.position.z=-1.41+shift*.63;
    human.rotation.y=vacancy?shift*1.44:0;
    seated.visible=!vacancy; standing.visible=vacancy;
    body.position.y=vacancy ? .17+Math.sin(shift*Math.PI*4)*.06 : cue*.06;
    body.rotation.x=winding?cue*.25:vacancy?.20*Math.sin(shift*Math.PI):shoo*.21;
    body.rotation.z=winding ? .13*cue : vacancy ? -.13*Math.sin(shift*Math.PI) : 0;
    head.rotation.y=winding ? -.35*cue : vacancy ? -.22*Math.sin(shift*Math.PI) : -shoo*.33;
    const blink=!reduceMotion&&phase==='waiting'&&round&&((now-round.cueAt+5000)%1770)<105;
    for(const eye of eyes) eye.scale.y=blink?.004:.026;
    for(let i=0;i<2;i++) {
      const side=i*2-1;
      armGroups[i].rotation.x=vacancy?side*Math.sin(shift*Math.PI*4)*.42:winding?cue*(i?.18:.61):i?-shoo*.88:0;
      armGroups[i].rotation.z=i?shoo*(.89+Math.sin(now/42)*.21):0;
      stride[i].rotation.x=side*Math.sin(shift*Math.PI*4)*.55;
    }
    const landing=!reduceMotion&&phase==='won'&&p>.60&&p<1;
    const burst=T.MathUtils.clamp((p-.60)/.4,0,1);
    const thump=landing?Math.sin(burst*Math.PI):0;
    const waking=phase==='open'&&round;
    const wake=waking ? (reduceMotion?1:T.MathUtils.smoothstep((now-round.openAt)/335,0,1)) : 0;
    const nap=phase==='idle'||phase==='waiting'?1:winding?1-cue*.25:waking?1-wake:
      phase==='late'?.94:sentBack?Math.max(0,(1-pose.travel*2)*(1-pose.lift)) : 0;
    poseKaspi({
      nap, alert:winding?.45+cue*.55:phase==='waiting'?.28:phase==='idle'?.20:0,
      crouch:wake*.33+thump*.40, jump:pose.lift, stretch:pose.lift,
      rest:turn*.88, tilt:sentBack?.78*(1-pose.travel):phase==='late'?-.55:turn*.64,
      tick:reduceMotion?0:now/1000,
    });
    cushion.scale.y=1-thump*.16;
    toy.position.y=.69+thump*.08;
    toy.rotation.z=thump*.21;
    sparkMat.opacity=1-burst;
    for(let i=0;i<dust.length;i++) {
      const particle=dust[i];
      const a=i*2*Math.PI/dust.length;
      particle.visible=landing;
      particle.position.set(-.63+Math.cos(a)*(.34+burst*.32),.71+thump*(.14+i%3*.045),-1.65+Math.sin(a)*(.24+burst*.3));
      particle.rotation.y=a+burst*2;
    }
    renderer.render(scene,camera);
  }
  function setState(next,stateRound,viewPose,now) { phase=next;round=stateRound;pose=viewPose;render(now); }
  function pick(clientX,clientY) {
    const rect=canvas.getBoundingClientRect();
    cursor.set((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1);
    ray.setFromCamera(cursor,camera);
    return ray.intersectObject(couch,true).length>0;
  }
  const observer = new ResizeObserver(()=>render());
  observer.observe(canvas);
  render();
  return { setState, pick };
}
