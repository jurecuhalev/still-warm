import { createKaspi, makeBiscuit } from './kaspi.mjs?v=13';
import { scamperPose, biscuitPose, fakeNapPose, coffeePose } from './timing.mjs?v=13';

import { withinSnackTarget } from './targets.mjs?v=13';

export function createRoom(T, canvas, reduceMotion, lootTag) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setClearColor(0xb9a893);
  const scene = new T.Scene();
  const bounce=new T.HemisphereLight(0xffead2,0x72667b,1.77);
  scene.add(bounce);
  const sun = new T.DirectionalLight(0xffd5a1, 2.25);
  sun.position.set(-4.2, 4.1, -1.6);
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
  function weave() {
    const tile=document.createElement('canvas');tile.width=tile.height=64;
    const ctx=tile.getContext('2d');
    ctx.fillStyle='#ded9d1';ctx.fillRect(0,0,64,64);
    for(let i=0;i<64;i+=4) {
      ctx.fillStyle=i%8?'#ddd7ce':'#ede7dd';ctx.fillRect(i,0,1.3,64);
      ctx.fillStyle=i%8?'#bdb7ad35':'#ffffff43';ctx.fillRect(0,i,64,1.6);
    }
    const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3.8,3.8);
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const fabric=weave();
  const clothColors=new Set([0x8db7bd,0x7daab4,0x7ca3ae,0x739da6,0xd18d75,0xb87663,0xe9aa76,0xd4aa70,0xb5aca6,0xead6b2,0xdbad7e,0x9ca577,0xa9b287,0x9ba477,0xaab186]);
  const materials = new Map();
  function mat(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness:.90,map:clothColors.has(color)?fabric:null }));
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
    const geo = new T.PlaneGeometry(2,2);
    const mesh = new T.Mesh(geo,new T.MeshBasicMaterial({ color:0x493946,map:shadowTexture,transparent:true,opacity,depthWrite:false }));
    mesh.rotation.x = -Math.PI / 2; mesh.scale.set(rx,rz,1); mesh.position.set(x,.023,z); scene.add(mesh); return mesh;
  }

  const shadowTile=document.createElement('canvas');shadowTile.width=shadowTile.height=64;
  const shade=shadowTile.getContext('2d'), gradient=shade.createRadialGradient(32,32,1,32,32,32);
  gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(.55,'rgba(255,255,255,.7)');gradient.addColorStop(1,'rgba(255,255,255,0)');
  shade.fillStyle=gradient;shade.fillRect(0,0,64,64);
  const shadowTexture=new T.CanvasTexture(shadowTile);
  box(scene,0xa67d5f,[13,.08,12],[0,-.045,1]);
  box(scene,0xb6b9a2,[11,4.2,.12],[0,2.1,-3.04]);
  box(scene,0x9ca99c,[.12,4.2,9],[4.32,2.1,.78]);
  box(scene,0xe1ceae,[10,.145,.09],[0,.071,-2.945]);
  box(scene,0xb9a78c,[10,.022,.097],[0,.148,-2.947]);

  // A soft-edged patch of afternoon light, baked as a small colored mask.
  const lightTile=document.createElement('canvas');lightTile.width=lightTile.height=96;
  const ink=lightTile.getContext('2d');
  ink.filter='blur(3px)';ink.fillStyle='rgba(255,255,255,.85)';
  ink.fillRect(5,5,39,39);ink.fillRect(51,5,40,39);
  ink.fillRect(5,51,39,40);ink.fillRect(51,51,40,40);
  const lightMap=new T.CanvasTexture(lightTile);
  const sunPatch=new T.Mesh(new T.PlaneGeometry(2.6,1.8),new T.MeshBasicMaterial({
    color:0xffe1ad,map:lightMap,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
  }));
  sunPatch.rotation.set(-Math.PI/2,0,-.48);sunPatch.position.set(-1.68,.016,.28);scene.add(sunPatch);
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

  // Pleated linen catches the side light over the recessed sill.
  for(const x of [-2.46,-.82]) {
    const curtainGeo=new T.PlaneGeometry(.31,1.42,14,9);
    const p=curtainGeo.getAttribute('position');
    for(let i=0;i<p.count;i++) {
      const px=p.getX(i), y=p.getY(i);
      p.setXYZ(i,px*(1+(y+.71)*.05),y+Math.cos(px*41)*.012*(1-y),Math.cos(px*55)*.047);
    }
    curtainGeo.computeVertexNormals();
    const linen=new T.Mesh(curtainGeo,new T.MeshStandardMaterial({color:0xead6b2,map:fabric,roughness:.96,side:T.DoubleSide}));
    linen.position.set(x,1.78,-2.76);scene.add(linen);
  }
  box(scene,0x8d6856,[2.10,.042,.054],[-1.64,2.478,-2.70]);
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

  // A woven throw drapes over the arm-side cushion and folds down the couch front.
  const blanketGeo=new T.PlaneGeometry(1,1,17,18);
  const clothPositions=blanketGeo.getAttribute('position');
  for(let i=0;i<clothPositions.count;i++) {
    const u=clothPositions.getX(i), t=.5-clothPositions.getY(i);
    const fall=T.MathUtils.smoothstep(t,.71,1);
    const depth=t<.69?-.17+t/.69*.73:.56+(t-.69)/.31*.096;
    clothPositions.setXYZ(i,.82+u*.64,.682-fall*.42+Math.sin(u*19+t*4)*(.006+.016*fall),depth);
  }
  blanketGeo.computeVertexNormals();
  const blanketMat=mat(0xdbad7e).clone();blanketMat.side=T.DoubleSide;
  couch.add(new T.Mesh(blanketGeo,blanketMat));
  for(let i=0;i<13;i++) {
    const edge=box(couch,0xe9bf91,[.013,.064,.010],[.53+i*.047,.235,.657]);
    edge.rotation.z=Math.sin(i*1.7)*.15;
  }

  // The grey, stubby plush hippo that Kaspi sleeps with.
  const toy=group(couch,.08,.682,.08);
  const plush=0xa79d9a, muzzle=0xbbaba6, seam=0x776a70;
  clothColors.add(plush);clothColors.add(muzzle);
  ball(toy,plush,[.145,.096,.112],[-.038,.015,0]);
  ball(toy,plush,[.120,.105,.114],[.079,.077,0]);
  ball(toy,muzzle,[.089,.061,.092],[.176,.037,0]);
  for(const z of [-.071,.071]) {
    ball(toy,plush,[.035,.037,.031],[.073,.161,z]);
    ball(toy,0xa78383,[.013,.018,.023],[.099,.166,z]);
    ball(toy,0x443a3c,[.016,.016,.018],[.116,.104,z*1.23]);
    ball(toy,0xe5dad0,[.005,.006,.006],[.123,.110,z*1.39]);
    ball(toy,seam,[.014,.007,.011],[.215,.084,z*.58]);
    for(const x of [-.114,.059]) {
      ball(toy,plush,[.055,.046,.054],[x,-.037,z*1.12]);
      ball(toy,muzzle,[.039,.032,.011],[x,-.039,z*1.83]);
    }
  }
  for(let i=0;i<8;i++) {
    const t=i*.30-.85;
    box(toy,seam,[.010,.007,.003],[.034+Math.sin(t)*.079,.045+Math.cos(t)*.055,.098]).rotation.z=-t;
  }
  ball(toy,plush,[.041,.033,.026],[-.18,.042,.024]).rotation.z=.34;
  rounded(toy,0xc5827b,.033,.024,.10,.045,.038,.071,.008).rotation.x=.20;
  const trophyBiscuit=makeBiscuit(T);
  trophyBiscuit.position.set(-.84,.679,.38);
  trophyBiscuit.scale.setScalar(.78);
  trophyBiscuit.rotation.y=-.25;
  couch.add(trophyBiscuit);

  const {dog,animate:poseKaspi}=createKaspi(T);
  scene.add(dog);
  const dogShadow=contact(start.x,start.z,.235,.45,.22);

  const table=group(scene,-2.10,0,-.47);
  for(const x of [-.22,.22]) for(const z of [-.16,.16]) box(table,0x7b5344,[.065,.51,.06],[x,.26,z]);
  column(table,0xc99262,[.41,.08,.34],[0,.54,0]);
  const mug=group(table,.045,.58,-.03);
  column(mug,0xa95d4d,[.167,.015,.167],[0,.009,0]);
  shape(new T.CylinderGeometry(.105,.078,.147,24),mug,0xedc178,[1,1,1],[0,.087,0]);
  column(mug,0x775444,[.084,.005,.084],[0,.163,0]);
  const foam=group(mug,0,.167,0);
  const heart=new T.Shape();
  heart.moveTo(0,-.061);
  heart.bezierCurveTo(-.029,-.035,-.092,.014,-.056,.044);
  heart.bezierCurveTo(-.037,.063,-.012,.045,0,.029);
  heart.bezierCurveTo(.020,.058,.053,.064,.066,.037);
  heart.bezierCurveTo(.090,.013,.028,-.043,0,-.061);
  const crema=new T.Mesh(new T.ShapeGeometry(heart,12),mat(0xffecc9));
  crema.rotation.x=-Math.PI/2;crema.rotation.z=.45;foam.add(crema);
  for(const [x,z,r] of [[-.063,-.010,.007],[.041,.051,.007],[.056,-.030,.006],[-.046,.048,.004]]) {
    ball(foam,0xf5dfb9,[r,.004,r],[x,.001,z]);
  }
  const ripple=new T.Mesh(new T.RingGeometry(.063,.067,24),new T.MeshBasicMaterial({
    color:0xffe6bc,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,
  }));
  ripple.rotation.x=-Math.PI/2;ripple.position.y=.169;mug.add(ripple);
  for(let i=0;i<7;i++){
    const a=2*Math.PI*i/7;
    const mark=ball(mug,0xb87f64,[.009,.020,.008],[Math.sin(a)*.097,.099,Math.cos(a)*.097]);
    mark.rotation.y=a;
  }
  const rim=new T.Mesh(new T.TorusGeometry(.100,.009,7,24),mat(0xffdf9a));rim.rotation.x=-Math.PI/2;rim.position.y=.158;mug.add(rim);
  const handle=new T.Mesh(new T.TorusGeometry(.066,.015,8,16),mat(0xedc178));handle.position.set(.10,.091,0);mug.add(handle);

  // A low turned-wood stool, with an inlaid top and a glazed, hand-painted saucer.
  const snackTable=group(scene,1.58,0,-.16);
  contact(1.58,-.16,.47,.42,.20);
  column(snackTable,0x956848,[.37,.091,.37],[0,.442,0]);
  column(snackTable,0xc49769,[.356,.03,.356],[0,.487,0]);
  for(let i=0;i<3;i++) {
    const a=2*Math.PI*i/3+.28, x=Math.cos(a), z=Math.sin(a);
    const leg=group(snackTable,x*.226,.238,z*.226);
    leg.rotation.z=x*.19;leg.rotation.x=-z*.19;
    shape(new T.CylinderGeometry(.055,.032,.419,10),leg,0xa77b59,[1,1,1],[0,0,0]);
    column(leg,0xb99163,[.06,.026,.06],[0,.135,0]);
    column(leg,0x805740,[.033,.026,.033],[0,-.201,0]);
  }
  const plate=group(snackTable,.011,.504,.032);
  const glazed = new T.MeshStandardMaterial({color:0x91b3ad,roughness:.31});
  const basePlate=new T.Mesh(new T.LatheGeometry([
    new T.Vector2(.03,.0),new T.Vector2(.19,.0),new T.Vector2(.258,.036),
    new T.Vector2(.262,.056),new T.Vector2(.241,.057),new T.Vector2(.187,.025),new T.Vector2(.0,.025),
  ],32),glazed);
  plate.add(basePlate);
  const lip=new T.Mesh(new T.TorusGeometry(.248,.008,8,36),mat(0xe4c889));
  lip.rotation.x=-Math.PI/2;lip.position.y=.054;plate.add(lip);
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2;
    const mark=ball(plate,0x507f7e,[.010,.003,.022],[Math.sin(a)*.219,.044,Math.cos(a)*.219]);
    mark.rotation.y=a;
  }
  const biscuit=makeBiscuit(T);
  biscuit.position.set(.018,.056,.015);plate.add(biscuit);
  const mugHalo=new T.Mesh(new T.RingGeometry(.179,.198,28),new T.MeshBasicMaterial({color:0xffe6a1,transparent:true,opacity:.88,side:T.DoubleSide}));
  mugHalo.rotation.x=-Math.PI/2;mugHalo.scale.setScalar(1.40);mugHalo.position.set(.045,.596,-.03);table.add(mugHalo);
  const biscuitHalo=mugHalo.clone();biscuitHalo.scale.setScalar(1.72);biscuitHalo.position.set(.011,.565,.032);snackTable.add(biscuitHalo);
  const propGlow=new T.Group();
  for(let i=0;i<3;i++) {
    const fleck=new T.Mesh(new T.OctahedronGeometry(.021+i*.007),new T.MeshBasicMaterial({color:0xffe2a0}));
    fleck.position.set(-.1+i*.11,.08+i*.035,Math.sin(i)*.08);propGlow.add(fleck);
  }
  scene.add(propGlow);
  const crumbs=[];
  for(let i=0;i<7;i++) {
    const crumb=new T.Mesh(new T.OctahedronGeometry(.018+i*.002),new T.MeshStandardMaterial({color:0xe9b775,roughness:.7,transparent:true}));
    scene.add(crumb);crumb.visible=false;crumbs.push(crumb);
  }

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
  const lampPool=new T.PointLight(0xffbc70,0,4.0,2);
  lampPool.position.set(0,1.53,.10);lamp.add(lampPool);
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

  // Small lived-in details, built as original geometry rather than imported assets.
  const shelf=group(scene,2.82,0,-2.56);
  for(const x of [-.38,.38]) rounded(shelf,0xa57b63,.065,.88,.40,x,.47,0,.018);
  for(const y of [.10,.43,.89]) rounded(shelf,0xbd9675,.84,.075,.46,0,y,0,.022);
  for(let i=0;i<6;i++) {
    const h=.19+(i%3)*.039;
    const c=[0xb07865,0x829284,0xe3b678,0x8f858d,0xc09878,0xb7af89][i];
    const book=rounded(shelf,c,.066,h,.177,-.275+i*.085,.475+h/2,.063,.008);
    if(i===5) book.rotation.z=-.16;
    box(shelf,0xf0d5ac,[.04,.012,.008],[-.275+i*.085,.47+h*.63,.155]);
  }
  ovalOnShelf();
  function ovalOnShelf() {
    const bowl=ball(shelf,0xdab295,[.163,.057,.118],[-.13,.955,.008]);
    bowl.rotation.z=-.04;
    const vase=ball(shelf,0x879a91,[.082,.109,.081],[.21,1.012,.025]);
    vase.rotation.z=-.09;
    column(shelf,0x819189,[.033,.056,.035],[.21,1.112,.022]);
  }

  const human=group(scene,-.68,0,-1.41);
  const body=group(human,0,0,0);
  rounded(body,0x626e83,.395,.285,.271,0,.685,-.034,.046);
  ball(body,0x9ca577,[.30,.317,.188],[0,.999,-.04]);
  rounded(body,0xaab186,.31,.095,.073,0,1.245,.089,.023);
  const head=group(body,0,1.48,-.01);
  ball(head,0xd1a07e,[.193,.213,.183],[0,0,0]);
  ball(head,0x654b45,[.201,.118,.185],[-.008,.105,-.027]);
  ball(head,0x72594d,[.11,.047,.155],[.073,.15,.014]).rotation.z=-.29;
  for(const x of [-.18,.18]) {
    ball(head,0xd39374,[.044,.064,.047],[x,-.018,.007]);
    ball(head,0xb67d70,[.021,.032,.014],[x*1.12,-.021,.030]);
  }
  for(const x of [-.073,.073]) {
    const spectacles=new T.Mesh(new T.TorusGeometry(.055,.007,7,18),mat(0x624b49));
    spectacles.scale.x=1.13;spectacles.position.set(x,.023,.174);head.add(spectacles);
  }
  box(head,0x624b49,[.053,.009,.009],[0,.031,.196]);
  for(let i=0;i<8;i++) {
    const lock=ball(head,i%2?0x715249:0x64473f,[.033,.057,.071],[-.128+i*.035,.155+Math.sin(i*.48)*.018,.058-i*.006]);
    lock.rotation.z=-.42;
  }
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
    rounded(leg,0x606d83,.201,.725,.205,0,-.270,0,.048);
    ball(seated,0x64504b,[.115,.056,.178],[x,.093,.494]);
    ball(leg,0x64504b,[.119,.061,.17],[0,-.60,.075]);
    ball(leg,0xb38d70,[.113,.019,.168],[0,-.642,.075]);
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
  const rugDustMat=sparkMat.clone();
  const rugDust=Array.from({length:5},()=>{
    const speck=new T.Mesh(sparkShape,rugDustMat);
    speck.visible=false;scene.add(speck);return speck;
  });
  let observedRound=null, napStarted=0;
  let phase='idle',round=null,pose={travel:0,lift:0},stage=0,looted=false;
  const mugTarget=new T.Vector3(-1.64,.034,-.22), biscuitTarget=new T.Vector3(1.28,.034,.34);
  const bonusScreen=new T.Vector3(), detourAim=new T.Vector3(), detourEye=new T.Vector3();
  const tempts=[0xffd5a1,0xffe2b9,0xf2bb8c];
  const intensities=[2.25,2.60,1.64];
  let tagged=-1, frozen=false, renderedAt=performance.now();
  function render(now=performance.now()) {
    if(frozen) now=renderedAt;
    else renderedAt=now;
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
    if(round&&round!==observedRound) {observedRound=round;napStarted=now;}
    const fake=phase==='waiting'&&!reduceMotion?fakeNapPose(now-napStarted):fakeNapPose(-1);
    const sentBack=phase==='early';
    const follow=pose.follow??pose.travel*(sentBack?.25:1);
    const shoo=pose.shoo||0;
    camera.position.lerpVectors(floorView,seatView,follow);
    camera.position.y+=pose.lift*.125;
    // Swing outward very slightly so the long whippet silhouette reads in flight.
    camera.position.x-=pose.lift*.74;
    if(pose.leap&&phase==='won') {
      // Give the arcing dog some space in front of the camera as the rug drops away.
      camera.position.z+=pose.lift*.22;
    }
    camera.position.y-=pose.impact ? pose.impact*.043 : 0;
    const p=pose.progress??(phase==='won'?1:0);
    const curl=pose.curl||0;
    camera.position.y+=curl*.30;
    camera.position.x+=curl*.36;
    camera.position.z-=curl*.185;
    aim.lerpVectors(floorAim,seatAim,follow);
    if(pose.leap&&phase==='won') aim.lerp(detourAim.set(.02,.72,-.68),pose.lift*.18);
    if(phase==='won'&&!reduceMotion) {
      const settle=pose.snooze||0;
      camera.position.lerp(detourEye.set(-1.16,1.58,.81),settle*.61);
      aim.lerp(detourAim.set(-.72,.87,-1.47),settle*.62);
    }
    const detourProgress=pose.detour ? T.MathUtils.clamp(pose.detourT,0,1) : 0;
    const biscuitRun=pose.detour==='biscuit', coffeeRun=pose.detour==='mug';
    const scamper=biscuitRun?biscuitPose(detourProgress):coffeeRun?coffeePose(detourProgress):scamperPose(detourProgress);
    if(biscuitRun&&!reduceMotion) {
      // A quick dolly on the snatch; normal framing returns before taps reopen.
      const close=T.MathUtils.smoothstep(detourProgress,0,.32)*(1-T.MathUtils.smoothstep(detourProgress,.65,1));
      detourAim.set(1.27,.41,.035);
      detourEye.set(2.52,1.23,1.69);
      camera.position.lerp(detourEye,close*.94);
      aim.lerp(detourAim,close*.98);
    }
    if(coffeeRun&&!reduceMotion) {
      const close=T.MathUtils.smoothstep(detourProgress,.04,.32)*(1-T.MathUtils.smoothstep(detourProgress,.66,1));
      camera.position.lerp(detourEye.set(-.86,1.30,1.75),close*.96);
      aim.lerp(detourAim.set(-1.62,.50,-.27),close*.94);
    }
    if(fake.peek) {
      camera.position.lerp(detourEye.set(-1.28,1.18,2.77),fake.peek*.44);
      aim.lerp(detourAim.set(.24,.34,-.67),fake.peek*.42);
    }
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    dog.position.lerpVectors(start,cushionTop,pose.travel);
    dog.position.y+=pose.lift*(pose.leap ? .68 : .59);
    if(pose.impact) dog.position.y-=pose.impact*.034;
    if(pose.detour) {
      const target=pose.detour==='mug'?mugTarget:biscuitTarget;
      dog.position.lerp(target,scamper.reach);
      dog.position.y+=biscuitRun?(scamper.hop||0)+scamper.taste*.054:scamper.taste*.168;
    }
    if(sentBack) dog.position.x+=pose.travel*.43;
    const turn=pose.turn??T.MathUtils.smoothstep(p,.68,1);
    const nudge=pose.nudge||0, pawWork=pose.pawWindow||0;
    const facing=pose.detour==='mug'?.98:-.66;
    const depart=T.MathUtils.smoothstep(detourProgress,0,.13);
    const settle=T.MathUtils.smoothstep(detourProgress,.85,1);
    let heading=facing+scamper.turn*Math.PI;
    const backToCouch=Math.atan2(Math.sin(.36-heading),Math.cos(.36-heading));
    heading+=settle*backToCouch;
    if(phase==='won') {
      dog.position.x+=Math.sin(turn*Math.PI)*.128;
      dog.position.z+=Math.sin(turn*Math.PI)*.072;
    }
    dog.rotation.y=pose.detour?.36+depart*(heading-.36):.36+turn*1.93;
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
    foam.visible=stage===1&&!looted&&!(pose.detour==='mug'&&scamper.gotLoot);
    plate.visible=stage===2;
    biscuit.visible=stage===2&&!looted&&!(pose.detour==='biscuit'&&scamper.gotLoot);
    const rattle=biscuitRun&&!reduceMotion?Math.max(0,(detourProgress-.49)/.35):1;
    const wobble=rattle>0&&rattle<1?Math.sin(rattle*Math.PI*5)*(1-rattle)*.17:0;
    const sip=coffeeRun?scamper.lip:0, shake=coffeeRun?scamper.shake:0;
    ripple.visible=!reduceMotion&&coffeeRun&&detourProgress>.39&&detourProgress<.73;
    const ring=T.MathUtils.clamp((detourProgress-.39)/.34,0,1);
    ripple.scale.setScalar(.23+ring);
    ripple.material.opacity=(1-ring)*.72;
    mug.rotation.z=reduceMotion?0:sip*.055+shake*.053;
    plate.rotation.set(wobble,0,-wobble*.62);
    plate.position.y=.504+Math.abs(wobble)*.12;
    const bonusOpen=phase==='open'&&!looted&&!pose.detour;
    mugHalo.visible=bonusOpen&&stage===1;
    biscuitHalo.visible=bonusOpen&&stage===2;
    propGlow.visible=mugHalo.visible||biscuitHalo.visible;
    if(lootTag) {
      lootTag.hidden=!propGlow.visible;
      if(propGlow.visible) {
        const prop=stage===1?mug:plate;
        bonusScreen.set(0,stage===1?.26:.17,0);
        prop.localToWorld(bonusScreen).project(camera);
        const x=T.MathUtils.clamp((1+bonusScreen.x)*50,14,86),y=T.MathUtils.clamp((1-bonusScreen.y)*50,19,78);
        lootTag.style.left=x.toFixed(2)+'%';
        lootTag.style.top=y.toFixed(2)+'%';
        if(tagged!==stage) {
          lootTag.textContent=stage===1?'Mug · +37':'Biscuit · +48';
          tagged=stage;
        }
      }
    }
    if(propGlow.visible) {
      if(stage===1) propGlow.position.set(-2.055,.775,-.50);
      else propGlow.position.set(1.59,.61,-.127);
      if(!reduceMotion) propGlow.position.y+=.04*Math.sin(now/135);
    }
    glow.visible=phase==='open'; arcs.visible=phase==='open';
    if(glow.visible) glow.material.opacity=.29+(reduceMotion?0:(1+Math.sin(now/113))*.10);
    if(arcs.visible) arcs.position.y=.687+(reduceMotion?0:Math.sin(now/147)*.019);
    const seatLit=phase==='open'||phase==='won'&&pose.travel<1;
    cushion.material.emissive.setHex(seatLit?0x815a21:0);
    cushion.material.emissiveIntensity=phase==='won'?Math.max(0,.33*(1-(pose.contact??0))):.33;
    const returnWalk=pose.returning||0;
    const walking=(vacancy&&shift<1)||returnWalk>.025;
    const stepWalk=returnWalk?1-returnWalk:shift;
    human.visible=!vacancy||shift<1;
    human.position.x=-.68+(vacancy?shift:returnWalk)*4.55;
    human.position.z=-1.41+(vacancy?shift:returnWalk)*.63;
    human.rotation.y=vacancy?shift*1.44:-returnWalk*1.44;
    seated.visible=!vacancy&&!walking;standing.visible=vacancy||walking;
    body.position.y=walking ? .17+Math.sin(stepWalk*Math.PI*4)*.06 : cue*.06;
    body.rotation.x=winding?cue*.25:vacancy?.20*Math.sin(shift*Math.PI):shoo*.21;
    body.rotation.z=winding ? .13*cue : vacancy ? -.13*Math.sin(shift*Math.PI) : 0;
    head.rotation.y=winding ? .43*Math.sin(cue*Math.PI)-.34*cue : walking ? -.22*Math.sin(stepWalk*Math.PI) : -shoo*.33+fake.check*.58;
    head.rotation.x=fake.check*.37;
    const blink=!reduceMotion&&phase==='waiting'&&round&&((now-round.cueAt+5000)%1770)<105;
    for(const eye of eyes) eye.scale.y=blink?.004:.026;
    for(let i=0;i<2;i++) {
      const side=i*2-1;
      armGroups[i].rotation.x=walking?side*Math.sin(stepWalk*Math.PI*4)*.42:winding?cue*(i?.18:.61):i?-shoo*.88:0;
      armGroups[i].rotation.z=i?shoo*(.89+Math.sin(now/42)*.21):0;
      stride[i].rotation.x=side*Math.sin(stepWalk*Math.PI*4)*.55;
    }
    const burst=pose.contact??1;
    const landing=!reduceMotion&&phase==='won'&&burst<1;
    const thump=landing?(pose.impact??Math.sin(burst*Math.PI)):0;
    const waking=phase==='open'&&round;
    const wake=waking ? (reduceMotion?1:T.MathUtils.smoothstep((now-round.openAt)/335,0,1)) : 0;
    const nap=phase==='idle'||phase==='waiting'?1:winding?1-cue*.25:waking?1-wake:
      phase==='late'?.94:sentBack?Math.max(0,(1-pose.travel*2)*(1-pose.lift)) : 0;
    const dropped=phase==='won'&&stage===2&&looted&&nudge>.72;
    trophyBiscuit.visible=dropped;
    poseKaspi({
      nap:Math.max(nap,curl*.34), curl, alert:winding?.45+cue*.55:phase==='waiting'?.11+fake.peek*.86:phase==='idle'?.20:0,
      crouch:wake*.33+(pose.leap?0:thump*.40),jump:pose.leap?0:pose.lift,stretch:pose.lift,rest:turn*.88,leap:pose.leap,
      tilt:sentBack?.78*(1-pose.travel):phase==='late'?-.55:turn*.64,
      tick:reduceMotion?0:now/1000,sniff:scamper.taste*(pose.detour==='biscuit'?-.63:1.55),
      gait:reduceMotion?0:scamper.pace,step:pose.steps?(pose.steps+pawWork*.29):scamper.step,
      sneak:biscuitRun?scamper.sneak:0,pointer:biscuitRun?scamper.paw:0,
      snap:biscuitRun?scamper.snap:0,recoil:biscuitRun?scamper.recoil:0,
      peek:fake.peek,yawn:fake.yawn,tailTell:fake.tail,pawWork,nuzzle:Math.sin(nudge*Math.PI),sip,shake:reduceMotion?0:shake,
      loot:pose.detour&&scamper.gotLoot?pose.detour:looted&&!dropped?(stage===1?'mug':'biscuit'):null,
    });
    cushion.scale.y=1-thump*.23-pawWork*.027;
    toy.position.x=.08-nudge*.91-curl*.12;
    toy.position.z=.08+nudge*.17+curl*.048;
    toy.position.y=.682+thump*.08+Math.sin(nudge*Math.PI)*.052+curl*.022+Math.sin(curl*Math.PI)*.035;
    toy.rotation.y=-nudge*1.58-curl*.77;
    toy.rotation.z=thump*.21-curl*.13;
    toy.scale.setScalar(1-curl*.17);
    sparkMat.opacity=1-burst;
    for(let i=0;i<dust.length;i++) {
      const particle=dust[i];
      const a=i*2*Math.PI/dust.length;
      particle.visible=landing;
      particle.position.set(-.63+Math.cos(a)*(.34+burst*.32),.71+thump*(.14+i%3*.045),-1.65+Math.sin(a)*(.24+burst*.3));
      particle.rotation.y=a+burst*2;
    }
    const liftOff=pose.takeoffDust??1;
    rugDustMat.opacity=.82*(1-liftOff);
    for(let i=0;i<rugDust.length;i++) {
      const mote=rugDust[i], s=(i-2)*.085;
      mote.visible=!reduceMotion&&phase==='won'&&liftOff>0&&liftOff<1;
      mote.position.set(start.x+.11+s*(.7+liftOff),.049+Math.sin(liftOff*Math.PI)*(.06+i%3*.033),
        start.z+.24+liftOff*(.20+Math.abs(s)*.55));
      mote.rotation.set(i, liftOff*4+i, liftOff*2);
      mote.scale.setScalar(.52+i%2*.20);
    }
    const pop=T.MathUtils.clamp((detourProgress-.43)/.38,0,1);
    for(let i=0;i<crumbs.length;i++) {
      const piece=crumbs[i], angle=i*2.39;
      piece.visible=!!pose.detour&&!reduceMotion&&pop>0&&pop<1;
      if(piece.visible) {
        const cup=pose.detour==='mug', spread=.065+pop*.27;
        piece.material.color.setHex(cup?0xffead0:0xc7864e);
        piece.material.opacity=1-pop;
        piece.position.set((cup?-2.055:1.59)+Math.cos(angle)*spread,
          (cup?.73:.58)+Math.sin(pop*Math.PI)*(.14+i*.022),
          (cup?-.50:-.127)+Math.sin(angle)*spread);
        piece.rotation.set(angle+pop*3,angle*.6+pop*4,0);
      }
    }
    renderer.render(scene,camera);
  }
  function setState(next,stateRound,viewPose,now) { phase=next;round=stateRound;pose=viewPose;render(now); }
  function pick(clientX,clientY) {
    const rect=canvas.getBoundingClientRect();
    const x=clientX-rect.left,y=clientY-rect.top;
    if(rect.width<=0||rect.height<=0||x<0||y<0||x>rect.width||y>rect.height) return null;
    cursor.set(x/rect.width*2-1,1-y/rect.height*2);
    ray.setFromCamera(cursor,camera);
    const hit=ray.intersectObject(couch,true)[0];
    const what=phase==='open'&&!looted&&!pose.detour?(stage===1?mug:stage===2?plate:null):null;
    const side=what&&ray.intersectObject(what,true)[0];
    if(side&&(!hit||side.distance<hit.distance)) return 'bonus';
    if(what&&!hit) {
      // Forgive taps around the active drink or snack, without stealing actual couch taps.
      bonusScreen.set(0,what===mug?.075:.024,0);
      what.localToWorld(bonusScreen).project(camera);
      if(withinSnackTarget(x,y,(bonusScreen.x+1)*rect.width/2,(1-bonusScreen.y)*rect.height/2,
          rect.width,rect.height,what===mug?'mug':'biscuit')) return 'bonus';
    }
    return hit?'couch':null;
  }
  function setStage(index,claimed) {
    stage=index;looted=claimed;
    sun.color.setHex(tempts[index]);sun.intensity=intensities[index];
    sun.position.x=index===1?-2.8:-4.2;
    bounce.color.setHex([0xffead2,0xffeee0,0xc0cef1][index]);
    bounce.intensity=[1.77,1.64,1.60][index];
    lampPool.intensity=index===2?2.45:0;
  }
  const observer = new ResizeObserver(()=>render());
  observer.observe(canvas);
  render();
  return { setState, setStage, pick, freeze(on) {frozen=on;} };
}
