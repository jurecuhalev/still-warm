// The plate and Kaspi's mouth use the same sculpted biscuit.
export function makeBiscuit(T) {
  const prop=new T.Group(), outline=new T.Shape();
  outline.moveTo(-.09,-.031);
  outline.bezierCurveTo(-.145,-.097,-.203,-.037,-.154,.019);
  outline.bezierCurveTo(-.190,.085,-.107,.127,-.080,.047);
  outline.quadraticCurveTo(0,.039,.079,.047);
  outline.bezierCurveTo(.109,.13,.190,.075,.154,.019);
  outline.bezierCurveTo(.202,-.044,.145,-.092,.090,-.031);
  outline.quadraticCurveTo(0,-.015,-.09,-.031);
  const baked=new T.MeshStandardMaterial({color:0xb87843,roughness:.82});
  const golden=new T.MeshStandardMaterial({color:0xe1ac6c,roughness:.91});
  const crust=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.021,bevelEnabled:true,
    bevelThickness:.010,bevelSize:.014,bevelSegments:2,curveSegments:6}),[golden,baked]);
  crust.rotation.x=-Math.PI/2;prop.add(crust);
  const dot=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<11;i++) {
    const x=(i/10-.5)*.298, z=(.016+Math.abs(x)*.25)*Math.sin(i*5.7);
    const pore=new T.Mesh(dot,baked);
    pore.scale.set(.005+i%3*.002,.0025,.0045);
    pore.position.set(x,.03,z);prop.add(pore);
  }
  return prop;
}

// Procedural whippet modeled after Kaspi: deep chest, tucked waist, grey muzzle and one folded ear.
export function createKaspi(T) {
  const dog=new T.Group();
  const spine=new T.Group(); dog.add(spine);
  const ball=new T.SphereGeometry(1,20,14);
  const mats=new Map();
  function fur(color) {
    if(!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({color,roughness:.89}));
    return mats.get(color);
  }
  function oval(parent,color,scale,xyz) {
    const m=new T.Mesh(ball,fur(color)); m.scale.set(...scale); m.position.set(...xyz); parent.add(m); return m;
  }
  const fawn=0xb88e6c, honey=0xc39872, pale=0xdfc3a2, dark=0x433635;

  // Rounded cross sections join into one continuous silhouette. Coat markings are vertex color,
  // so the curved stripes stay on the surface instead of floating above the fur.
  function loft(parent,profile,sides,paint) {
    const ridge=new T.CatmullRomCurve3(profile.map(([z,y,rx])=>new T.Vector3(z,y,rx)));
    const radius=new T.CatmullRomCurve3(profile.map(([z,y,rx,ry])=>new T.Vector3(z,ry,0)));
    const steps=(profile.length-1)*4, pos=[], rgb=[], faces=[];
    const row=sides+1;
    for(let i=0;i<=steps;i++) {
      const t=i/steps, v=ridge.getPoint(t), rad=radius.getPoint(t);
      for(let j=0;j<=sides;j++) {
        const a=2*Math.PI*j/sides, x=Math.cos(a), y=Math.sin(a);
        pos.push(x*Math.max(.003,v.z),v.y+y*Math.max(.003,rad.y),v.x);
        const c=paint(t,a,x,y);
        rgb.push(c.r,c.g,c.b);
        if(i<steps&&j<sides) {
          const k=i*row+j;
          faces.push(k,k+1,k+row,k+1,k+row+1,k+row);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(faces); geo.computeVertexNormals();
    // Average normals at the duplicated seam so the coat stays smooth there.
    const n=geo.getAttribute('normal'), sum=new T.Vector3(), other=new T.Vector3();
    for(let i=0;i<=steps;i++) {
      const a=i*row,b=a+sides;
      sum.fromBufferAttribute(n,a).add(other.fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,sum.x,sum.y,sum.z);n.setXYZ(b,sum.x,sum.y,sum.z);
    }
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,flatShading:true}));
    parent.add(mesh); return mesh;
  }
  const base=new T.Color(honey), cream=new T.Color(pale), stripe=new T.Color(0x65504a), shaded=new T.Color();
  const torso=loft(spine,[
    [-.436,.477,.022,.035],[-.373,.465,.126,.159],[-.265,.443,.155,.207],
    [-.130,.472,.158,.205],[.022,.506,.128,.145],[.149,.524,.105,.106],
    [.269,.500,.137,.144],[.370,.462,.137,.130],[.450,.437,.055,.063],[.466,.437,.004,.005],
  ],24,(t,a,x,y)=>{
    const brindle=Math.sin(t*46+Math.sin(a)*.78+Math.sin(a*2.0+t*11)*.85);
    const broken=.60+.40*Math.sin(a*3+t*17)**2;
    const mask=T.MathUtils.smoothstep(brindle,.52,.92)*T.MathUtils.smoothstep(y,-.57,.22)*broken;
    return shaded.copy(base).lerp(cream,T.MathUtils.smoothstep(-y,.1,.93)*.78).lerp(stripe,mask*.76);
  });
  const collar=oval(spine,0xc45c66,[.103,.026,.097],[0,.609,-.348]); collar.rotation.x=-.44;
  const tag=oval(spine,0xecc17a,[.021,.025,.014],[.037,.583,-.440]);

  const neck=new T.Group();
  neck.position.set(0,.554,-.306);
  spine.add(neck);
  loft(neck,[
    [-.208,.214,.005,.006],[-.180,.189,.063,.078],
    [-.121,.122,.075,.109],[-.065,.047,.085,.134],
    [.006,-.013,.111,.149],[.072,-.054,.114,.131],[.124,-.023,.024,.064],
  ],22,(t,a,x,y)=>shaded.copy(base)
    .lerp(cream,T.MathUtils.smoothstep(-y,.1,.76)*.85)
    .lerp(stripe,Math.max(0,Math.sin(t*21+y*2.7))**5*.42));
  const head=new T.Group(); head.position.set(0,.214,-.154); neck.add(head);
  const grey=new T.Color(0xb9ac9c), mask=new T.Color(0x766761);
  loft(head,[
    [-.226,-.035,.037,.021],[-.201,-.033,.048,.036],[-.144,-.027,.058,.042],
    [-.084,-.006,.074,.061],[-.020,.006,.094,.084],[.059,.009,.087,.089],[.115,-.004,.063,.071],[.137,-.003,.005,.009],
  ],20,(t,a,x,y)=>shaded.copy(base)
    .lerp(grey,(1-T.MathUtils.smoothstep(t,.22,.77))*.86)
    .lerp(cream,T.MathUtils.smoothstep(-y,.28,.90)*.55)
    .lerp(mask,T.MathUtils.smoothstep(y,.16,.94)*.31));
  oval(head,0x443b39,[.045,.027,.024],[0,-.029,-.224]);
  oval(head,0x28282a,[.014,.011,.009],[-.025,-.03,-.243]);
  oval(head,0x28282a,[.014,.011,.009],[.025,-.03,-.243]);
  const jaw=new T.Group();
  jaw.position.set(0,-.030,-.058);head.add(jaw);
  oval(jaw,0xcbbb9e,[.046,.023,.084],[0,-.036,-.077]);
  oval(jaw,0x514342,[.043,.010,.084],[0,-.020,-.082]);
  const tongue=oval(jaw,0xc78586,[.026,.006,.049],[0,-.014,-.103]);
  const lids=[];
  for(const side of [-1,1]) {
    const eye=new T.Group();eye.position.set(side*.077,.026,-.058);eye.rotation.y=-side*.53;head.add(eye);
    oval(eye,0x4c3b35,[.030,.024,.017],[0,0,-.006]);
    oval(eye,0x996c49,[.019,.018,.012],[side*.007,-.001,-.017]);
    oval(eye,0x2d2627,[.012,.016,.009],[side*.008,-.001,-.025]);
    oval(eye,0xffe6c5,[.006,.007,.003],[side*.011,.007,-.031]);
    oval(eye,0x89715c,[.006,.003,.003],[side*-.009,-.010,-.026]);
    lids.push(eye);
    for(let i=0;i<3;i++)oval(head,0x877970,[.005,.003,.006],[side*(.051+i%2*.003),-.049+i*.011,-.170-i*.010]);
  }

  // Angular, folded cartilage modeled after Kaspi's two different ears.
  const ears=[];
  for(const side of [-1,1]) {
    const ear=new T.Group();ear.position.set(side*.072,.056,.051);head.add(ear);
    const outer=new T.Shape();
    outer.moveTo(-.035,0);outer.quadraticCurveTo(-.055,.066,-.019,.138);
    outer.quadraticCurveTo(.002,.20,.027,.154);outer.quadraticCurveTo(.052,.109,.039,.037);
    outer.quadraticCurveTo(.020,.003,-.035,0);
    const rim=new T.Mesh(new T.ExtrudeGeometry(outer,{
      depth:.016,bevelEnabled:true,bevelSegments:1,bevelSize:.007,bevelThickness:.008,curveSegments:5,
    }),fur(side<0?0x775849:0x9a745d));
    ear.add(rim);
    const lining=new T.Shape();
    lining.moveTo(-.021,.031);lining.quadraticCurveTo(-.033,.079,-.014,.133);
    lining.quadraticCurveTo(.004,.162,.015,.136);lining.quadraticCurveTo(.030,.093,.019,.055);
    lining.quadraticCurveTo(.011,.026,-.021,.031);
    const pink=fur(0xb78a78).clone();pink.side=T.DoubleSide;
    const inset=new T.Mesh(new T.ShapeGeometry(lining,5),pink);
    inset.position.z=-.009;ear.add(inset);
    oval(ear,0x95695a,[.026,.041,.013],[.003,.045,-.012]).rotation.z=-.27;
    ears.push(ear);
  }

  const foamBeard=new T.Group(), carriedBiscuit=new T.Group();
  head.add(foamBeard,carriedBiscuit);
  for(const [x,y,z,r] of [
    [-.043,-.055,-.193,.022],[-.027,-.062,-.218,.023],[-.006,-.065,-.226,.016],
    [.018,-.060,-.219,.025],[.043,-.052,-.197,.021],[.055,-.051,-.177,.010],
  ]) oval(foamBeard,0xffefd0,[r,r*.59,r*.75],[x,y,z]);
  const snack=makeBiscuit(T);
  snack.position.set(0,-.072,-.221);
  snack.scale.setScalar(.81);snack.rotation.z=-.20;
  carriedBiscuit.add(snack);

  const tail=new T.Group();tail.position.set(0,.452,.403);spine.add(tail);
  const points=[new T.Vector3(0,0,0),new T.Vector3(0,-.044,.106),new T.Vector3(.012,-.156,.22),new T.Vector3(.022,-.225,.357),new T.Vector3(.011,-.204,.432)];
  const tailSegments=[];
  for(let i=0;i<points.length-1;i++) {
    const a=points[i], b=points[i+1], delta=b.clone().sub(a);
    const segment=new T.Mesh(new T.CylinderGeometry(.026-i*.004,.030-i*.004,delta.length(),11),fur(i<2?0x82614e:fawn));
    segment.position.copy(a).lerp(b,.5);segment.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());tail.add(segment);
    const tip=oval(tail,i<2?0x82614e:fawn,[.023-i*.003,.023-i*.003,.023-i*.003],b.toArray());
    tailSegments.push({segment,tip});
  }

  const up=new T.Vector3(0,1,0), delta=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3();
  const tailA=new T.Vector3(),tailB=new T.Vector3();
  const shankGeo=new T.CylinderGeometry(.66,1,1,13);
  const legs=[];
  for(const front of [true,false]) for(const side of [-1,1]) {
    const upper=new T.Mesh(shankGeo,fur(front?fawn:honey)), lower=new T.Mesh(shankGeo,fur(pale));
    const paw=new T.Group(); dog.add(paw);
    oval(paw,0xd9b793,[.041,.033,.059],[0,0,0]);
    for(let i=-1;i<=1;i++) {
      oval(paw,0xe1c6a4,[.014,.021,.029],[i*.020,-.007,-.033]);
      oval(paw,0x796454,[.006,.008,.013],[i*.019,-.009,-.058]);
    }
    const joint=oval(dog,front?fawn:honey,[.044,.050,.051],[0,0,0]);
    dog.add(upper,lower);
    legs.push({front,side,upper,lower,paw,joint});
  }
  function bone(mesh, start, end, size) {
    delta.subVectors(end,start);mesh.position.copy(start).lerp(end,.5);
    mesh.scale.set(size,delta.length()+.017,size);
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  const bodyVertices=torso.geometry.getAttribute('position');
  const straight=bodyVertices.array.slice();
  torso.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.45,0),1.2);
  const target=new T.Vector3();
  let bend=-1;
  function curve(out,x,y,z,curl) {
    if(curl<.0005) return out.set(x,y,z);
    const radius=.296/curl, angle=(z+.04)/radius;
    const co=Math.cos(angle), si=Math.sin(angle);
    return out.set(radius*(1-co)+x*co,y,radius*si-x*si-.04);
  }
  function curlBody(curl) {
    if(curl===bend) return;
    bend=curl;
    for(let i=0;i<bodyVertices.count;i++) {
      const v=i*3;
      curve(target,straight[v],straight[v+1],straight[v+2],curl);
      bodyVertices.setXYZ(i,target.x,target.y,target.z);
    }
    bodyVertices.needsUpdate=true;
    // The faceted shader derives its normals from the deformed triangles.
  }
  function animate({nap=0,alert=0,crouch=0,jump=0,stretch=0,rest=0,tilt=0,tick=0,curl=0,sniff=0,gait=0,step=0,loot=null,sneak=0,pointer=0,snap=0,recoil=0,peek=0,yawn=0,tailTell=0,pawWork=0,nuzzle=0,sip=0,shake=0,leap=null}) {
    curlBody(curl);
    const {load=0,pitch=0,kick=0,tuck=0,reach=0,absorb=0}=leap||{};
    const breath=Math.sin(tick*3.7)*(nap+curl*.7)*.008;
    const drop=.263*nap+.115*crouch+.125*load+.115*absorb+.149*rest+gait*.029+sneak*.103;
    spine.position.y=-drop+stretch*.043+breath+Math.sin(step*Math.PI*4)*gait*.019;
    spine.rotation.z=Math.sin(step*Math.PI*2)*gait*.075;
    foamBeard.visible=loot==='mug';
    carriedBiscuit.visible=loot==='biscuit';
    carriedBiscuit.rotation.z=Math.sin(step*Math.PI*2)*gait*.11;
    spine.rotation.x=(leap?pitch:-stretch*.15)+rest*.10+nap*.047-sneak*.15+recoil*.24;
    spine.scale.set(1+.040*(load+absorb),1-.096*(load+absorb),1+.076*(reach+kick)-.059*load);
    curve(neck.position,0,.554-nap*.089-curl*.053,-.306,curl);
    curve(collar.position,0,.609-curl*.053,-.348,curl);
    collar.rotation.y=(-.348+.04)*curl/.296;
    curve(tag.position,.037,.583-curl*.053,-.440,curl);
    neck.rotation.y=(-.306+.04)*curl/.296;
    neck.rotation.x=crouch*.24+rest*.31+nap*(-.90+alert*.54)-curl*.88+sniff*.28+Math.sin(tick*2.6)*.021;
    neck.rotation.x+=sneak*.36-snap*.30+recoil*.39+yawn*.27-nuzzle*.22-pitch*.35+absorb*.23-load*.16;
    head.rotation.x=nap*.30+curl*.23+Math.sin(step*Math.PI*4)*gait*.075+snap*.26-recoil*.25+nuzzle*.17;
    jaw.rotation.x=-snap*.50-yawn*.62-sip*.30;
    tongue.position.z=-.103-sip*.072;
    tag.rotation.z=Math.sin(tick*9)*gait*.42+peek*.15;
    tag.rotation.x=Math.sin(tick*7)*gait*.24+kick*.41-absorb*.30;
    head.scale.set(1+recoil*.045,1-snap*.08,1+snap*.095);
    head.rotation.y=tilt*.69+nap*.12-curl*.35+pointer*.23-peek*.40+shake*.34;
    head.rotation.z=tilt*.15-nap*.09+shake*.24;
    ears[0].rotation.set(-.08-nap*.16+alert*.28+stretch*.56,0,.29+nap*.27-alert*.33+Math.sin(tick*3.1)*.059);
    ears[1].rotation.set(-.35-nap*.14,0,-1.00-stretch*.37+recoil*.45);
    for(let i=0;i<2;i++) lids[i].scale.y=(1-nap*(i?.43:.76)+nap*alert*(i?.33:.65))*(1-curl*.91)*(1-yawn*.68);
    curve(tail.position,0,.452,.403,curl);
    tail.rotation.y=Math.sin(tick*(loot?17:rest?7:4.5))*((loot?.70:rest?.55:.25)+gait*.24)*(1-nap*.85)*(1-curl)+jump*.25+curl*2.17+Math.sin(tick*31)*tailTell*.31;
    tail.rotation.x=jump*.42-rest*.12-nap*.29+recoil*.47+kick*.61-tuck*.33+load*.25;
    // The tip lags behind the base instead of wagging like a rigid stick.
    const whip=(.040+(loot?.063:0))*Math.min(1,gait+recoil+(loot?.8:0))*(1-curl);
    tailA.copy(points[0]);
    for(let i=0;i<tailSegments.length;i++) {
      const {segment,tip}=tailSegments[i];
      tailB.copy(points[i+1]);
      tailB.x+=whip*((i+1)/tailSegments.length)**1.4*Math.sin(tick*18-i*.74);
      delta.subVectors(tailB,tailA);
      segment.position.copy(tailA).lerp(tailB,.5);
      segment.scale.y=delta.length()/segment.geometry.parameters.height;
      segment.quaternion.setFromUnitVectors(up,delta.normalize());
      tip.position.copy(tailB);tailA.copy(tailB);
    }
    for(const l of legs) {
      const {front,side}=l, z=front?-.296:.306;
      const spread=side*(.097+rest*.035+stretch*.024+nap*(front?.016:.068)+absorb*(front?.037:.013));
      const stride=step*Math.PI*2+(side===(front?1:-1)?0:Math.PI);
      const swing=Math.sin(stride)*gait*.148;
      const pawLift=Math.max(0,Math.cos(stride))*gait*.088;
      a.set(side*.115,.409-drop,z);
      b.set(spread,.188-drop*.37+jump*(front?.152:.107)-nap*.049,z+(front?.027:-.060)+jump*(front?-.139:.09)+rest*(front?-.193:.10)+nap*(front?-.102:.018));
      c.set(spread,.041+jump*(front?.159:.21),z+(front?-.036:.027)+jump*(front?-.228:.222)+rest*(front?-.278:.138)+nap*(front?-.283:-.130));
      if(leap) {
        a.y-=z*pitch;
        if(front) {
          b.z-=reach*.12;b.y+=reach*.065-absorb*.025;
          c.z-=reach*.29;c.y+=reach*.053*(1-tuck);
          // The forward paw reaches first; the other follows on the next beat.
          c.y+=side===1?reach*.064:0;
        } else {
          b.z+=kick*.12-tuck*.080;b.y+=tuck*.12;
          c.z+=kick*.31-tuck*.21;c.y+=tuck*.24;
          b.z-=load*.12;b.y-=load*.071;
        }
      }
      if(front&&side===1) {
        b.y+=pointer*.059;c.y+=pointer*.139;
        b.z-=pointer*.041;c.z-=pointer*.074;
      }
      if(front&&pawWork) {
        const press=Math.max(0,Math.sin(step*Math.PI*4+(side===1?Math.PI:0)))*pawWork;
        c.y+=press*.096;c.z-=press*.11;b.y+=press*.032;
      }
      b.y+=pawLift*.54;b.z+=swing*.52;
      c.y+=pawLift;c.z+=swing;
      curve(a,a.x,a.y,a.z,curl);
      curve(b,b.x+curl*.060,b.y,b.z,curl);
      curve(c,c.x+curl*.129,c.y,c.z,curl);
      bone(l.upper,a,b,front?.038:.057);
      bone(l.lower,b,c,.032);
      l.joint.position.copy(b);
      l.paw.position.copy(c);l.paw.position.z-=.026;l.paw.rotation.x=jump*(front?-.30:.8)+(front?-.36*reach+.28*absorb:.31*tuck-.57*kick);
    }
  }
  dog.scale.setScalar(.81);
  animate({nap:1});
  return {dog,animate};
}
