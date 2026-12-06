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
  const floorView = new T.Vector3(-.18, .42, 3.55);
  const floorAim = new T.Vector3(-.18, .95, -1.32);
  const seatView = new T.Vector3(-.77, .98, -1.38);
  const seatAim = new T.Vector3(.88, .78, -1.22);
  const aim = new T.Vector3();
  const ray = new T.Raycaster();
  const cursor = new T.Vector2();
  const materials = new Map();
  function mat(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .88, flatShading: true }));
    return materials.get(color);
  }
  const geoBox = new T.BoxGeometry(1, 1, 1);
  const geoBall = new T.SphereGeometry(1, 12, 8);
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
    rect.moveTo(-hw,-hh); rect.lineTo(hw,-hh); rect.lineTo(hw,hh); rect.lineTo(-hw,hh); rect.closePath();
    const geometry = new T.ExtrudeGeometry(rect, { depth: d - 2*bevel, bevelEnabled:true, bevelSize:bevel, bevelThickness:bevel, bevelSegments:1, steps:1 });
    geometry.translate(0,0,-d/2+bevel);
    const mesh = new T.Mesh(geometry,mat(color)); mesh.position.set(x,y,z); p.add(mesh); return mesh;
  }
  function contact(x,z,rx,rz,opacity) {
    const geo = new T.CircleGeometry(1,32);
    const mesh = new T.Mesh(geo,new T.MeshBasicMaterial({ color:0x3f3a43, transparent:true, opacity, depthWrite:false }));
    mesh.rotation.x = -Math.PI / 2; mesh.scale.set(rx,rz,1); mesh.position.set(x,.023,z); scene.add(mesh);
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
  ball(toy,0x3e3b40,[.019,.015,.018],[.21,.056,.055]);

  const table=group(scene,-2.10,0,-.47);
  for(const x of [-.22,.22]) for(const z of [-.16,.16]) box(table,0x7b5344,[.065,.51,.06],[x,.26,z]);
  column(table,0xc99262,[.41,.08,.34],[0,.54,0]);
  const mug=group(table,.045,.58,-.03);
  column(mug,0xedc178,[.085,.129,.085],[0,.065,0]);
  column(mug,0x775444,[.067,.006,.067],[0,.131,0]);
  const handle = new T.Mesh(new T.TorusGeometry(.049,.012,6,12),mat(0xedc178)); handle.position.set(.085,.074,0); mug.add(handle);

  const lamp=group(scene,2.18,0,-2.16);
  column(lamp,0x85684b,[.275,.065,.275],[0,.04,0]);
  column(lamp,0xb59462,[.038,1.69,.038],[0,.90,0]);
  shape(new T.CylinderGeometry(.20,.35,.37,12),lamp,0xe1b671,[1,1,1],[0,1.75,0]);

  const human=group(scene,-.68,0,-1.41);
  const body=group(human,0,0,0);
  rounded(body,0x9a966c,.55,.51,.28,0,1.00,-.045,.04);
  ball(body,0xc58b6a,[.206,.225,.188],[0,1.465,-.025]);
  ball(body,0x634849,[.212,.139,.191],[-.009,1.575,-.034]);
  ball(body,0x453440,[.018,.024,.016],[-.07,1.478,.142]);
  ball(body,0x453440,[.018,.024,.016],[.063,1.478,.142]);
  const held=group(body,-.30,.98,.30);
  column(held,0xedc178,[.066,.105,.066],[0,.042,0]);
  column(held,0x775444,[.050,.005,.050],[0,.096,0]);
  for (const x of [-.244,.244]) {
    const arm=rounded(body,0xa49f74,.145,.16,.34,x,.949,.13,.025); arm.rotation.y=x<0?.21:-.21;
    ball(body,0xc58b6a,[.072,.062,.07],[x,.935,.30]);
  }
  const seated=group(human,0,0,0);
  const standing=group(human,0,0,0);
  for(const x of [-.15,.15]) {
    rounded(seated,0x62697c,.23,.20,.51,x,.68,.197,.025);
    rounded(seated,0x5a6576,.19,.48,.20,x,.42,.414,.024);
    rounded(standing,0x5a6576,.202,.77,.20,x,.47,.0,.024);
    rounded(seated,0x57464a,.20,.09,.31,x,.097,.475,.025);
    rounded(standing,0x57464a,.20,.09,.31,x,.093,.055,.025);
  }

  const glow = new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0xffcb70,transparent:true,opacity:.39,depthWrite:false}));
  glow.rotation.x = -Math.PI/2; glow.scale.set(.49,.39,1); glow.position.set(-.63,.671,-1.665); scene.add(glow);
  const arcs = group(scene,-.63,.687,-1.665);
  for(const x of [-.18,0,.18]) {
    const points=Array.from({length:8},(_,i)=>new T.Vector3(x+Math.sin(i*.72)*.037,i*.044,-.035));
    arcs.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffe2a2,transparent:true,opacity:.82})));
  }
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
    camera.position.lerpVectors(floorView,seatView,pose.travel);
    camera.position.y+=pose.lift*.38;
    aim.lerpVectors(floorAim,seatAim,pose.travel);
    camera.lookAt(aim);
    const vacancy = phase==='open'||phase==='won';
    const shift = vacancy ? (reduceMotion||!round?1:Math.min(1,Math.max(0,(now-round.openAt)/250))) : 0;
    mug.visible=phase!=='idle'&&phase!=='waiting';
    held.visible=!mug.visible;
    glow.visible=phase==='open'; arcs.visible=phase==='open';
    if(glow.visible) glow.material.opacity=.29+(reduceMotion?0:(1+Math.sin(now/113))*.10);
    cushion.material.emissive.setHex(phase==='open'?0x815a21:0);
    cushion.material.emissiveIntensity=.33;
    human.visible=!vacancy||shift<1;
    human.position.x=-.68+shift*4.55;
    human.position.z=-1.41+shift*.83;
    seated.visible=!vacancy; standing.visible=vacancy;
    body.position.y=vacancy ? .2 : phase==='cue' ? .035 : 0;
    body.rotation.z=phase==='cue' ? .09 : 0;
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
