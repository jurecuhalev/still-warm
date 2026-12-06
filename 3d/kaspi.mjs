// A small stylized whippet rig: four bendable legs, narrow head, asymmetrical ears and a springy tail.
export function createKaspi(T) {
  const dog=new T.Group();
  const spine=new T.Group(); dog.add(spine);
  const ball=new T.SphereGeometry(1,16,11);
  const mats=new Map();
  function fur(color) {
    if(!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({color,roughness:.88}));
    return mats.get(color);
  }
  function oval(parent,color,scale,xyz) {
    const m=new T.Mesh(ball,fur(color)); m.scale.set(...scale); m.position.set(...xyz); parent.add(m); return m;
  }
  const fawn=0xb88a61, honey=0xc89b6d, toast=0x8c6650, pale=0xdfbd94, dark=0x4a3733;
  oval(spine,honey,[.172,.210,.273],[0,.485,-.171]).rotation.x=.12;
  oval(spine,fawn,[.143,.127,.258],[0,.490,.108]);
  oval(spine,fawn,[.153,.173,.172],[0,.489,.288]).rotation.x=-.14;
  oval(spine,pale,[.122,.145,.154],[0,.397,-.226]).rotation.x=.29;
  const collar=oval(spine,0xc45c66,[.109,.035,.103],[0,.617,-.352]); collar.rotation.x=-.43;
  oval(spine,0xebc57a,[.026,.028,.012],[0,.591,-.450]);

  for(const side of [-1,1]) {
    const marks=[
      [.123,.53,-.169,.059,.095],
      [.105,.56,-.072,.048,.083],
      [.112,.538,.054,.042,.076],
      [.116,.53,.174,.059,.068],
      [.126,.515,.281,.051,.087],
    ];
    for(const [x,y,z,w,h] of marks) {
      const strip=oval(spine,toast,[.036,h,w*.34],[side*x,y,z]);
      strip.rotation.x=.39;strip.rotation.z=side*-.20;
    }
  }

  const neck=new T.Group();
  neck.position.set(0,.558,-.313);
  spine.add(neck);
  oval(neck,honey,[.098,.214,.097],[0,.067,-.073]).rotation.x=-.55;
  oval(neck,pale,[.071,.163,.052],[0,.071,-.116]).rotation.x=-.55;
  const head=new T.Group();
  head.position.set(0,.219,-.157);
  neck.add(head);
  oval(head,fawn,[.099,.097,.118],[0,0,.002]);
  oval(head,honey,[.082,.071,.122],[0,-.021,-.078]).rotation.x=-.17;
  oval(head,pale,[.055,.046,.091],[0,-.047,-.147]);
  oval(head,dark,[.058,.032,.031],[0,-.032,-.221]);
  for(const side of [-1,1]) {
    oval(head,0x3e302e,[.024,.027,.019],[side*.079,.023,-.053]);
    oval(head,0xffe6c5,[.007,.008,.006],[side*.095,.031,-.066]);
  }
  const ears=[];
  for(const side of [-1,1]) {
    const ear=new T.Group(); ear.position.set(side*.072,.057,.058); head.add(ear);
    const outer=oval(ear,toast,[.037,.101,.027],[0,.068,.018]);outer.rotation.x=-.25;
    oval(ear,0xa3726b,[.024,.077,.014],[0,.074,-.005]);
    ears.push(ear);
  }

  const tail=new T.Group();tail.position.set(0,.468,.386);spine.add(tail);
  const points=[new T.Vector3(0,0,0),new T.Vector3(0,-.044,.106),new T.Vector3(.012,-.156,.22),new T.Vector3(.022,-.225,.357),new T.Vector3(.011,-.204,.432)];
  for(let i=0;i<points.length-1;i++) {
    const a=points[i], b=points[i+1], delta=b.clone().sub(a);
    const segment=new T.Mesh(new T.CylinderGeometry(.026-i*.004,.030-i*.004,delta.length(),9),fur(i<2?toast:fawn));
    segment.position.copy(a).lerp(b,.5);segment.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());tail.add(segment);
    oval(tail,i<2?toast:fawn,[.023-i*.003,.023-i*.003,.023-i*.003],b.toArray());
  }

  const up=new T.Vector3(0,1,0), delta=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3();
  const shankGeo=new T.CylinderGeometry(.65,1,1,10);
  const legs=[];
  for(const front of [true,false]) for(const side of [-1,1]) {
    const upper=new T.Mesh(shankGeo,fur(front?fawn:honey)), lower=new T.Mesh(shankGeo,fur(pale));
    const paw=oval(dog,0xddb789,[.045,.038,.067],[0,0,0]);
    const joint=oval(dog,front?fawn:honey,[.051,.054,.060],[0,0,0]);
    dog.add(upper,lower);
    legs.push({front,side,upper,lower,paw,joint});
  }
  function bone(mesh, start, end, size) {
    delta.subVectors(end,start);
    mesh.position.copy(start).lerp(end,.5);
    mesh.scale.set(size,delta.length()+.017,size);
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  function animate({crouch=0, jump=0, stretch=0, rest=0, tilt=0, tick=0}) {
    const drop=.13*crouch+.19*rest;
    spine.position.y=-drop+stretch*.043;
    spine.rotation.x=-stretch*.15+rest*.10;
    neck.rotation.x=crouch*.24+rest*.31+Math.sin(tick*2.6)*.025;
    head.rotation.y=tilt*.69;
    head.rotation.z=tilt*.15;
    ears[0].rotation.set(-.08-crouch*.21,0,.29+Math.sin(tick*3.1)*.059);
    ears[1].rotation.set(-.35,0,-1.00-stretch*.17);
    tail.rotation.y=Math.sin(tick*(rest?7:4.5))*(rest?.55:.25)+jump*.25;
    tail.rotation.x=jump*.42-rest*.12;
    for(const l of legs) {
      const {front,side}=l, z=front?-.296:.306;
      const spread=side*(.097+rest*.035+stretch*.024);
      a.set(side*.115,.409-drop,z);
      b.set(spread,.188-drop*.37+jump*(front?.152:.107),z+(front?.027:-.060)+jump*(front?-.139:.09)+rest*(front?-.193:.10));
      c.set(spread,.041+jump*(front?.159:.21),z+(front?-.036:.027)+jump*(front?-.228:.222)+rest*(front?-.278:.138));
      bone(l.upper,a,b,front?.043:.064);
      bone(l.lower,b,c,.039);
      l.joint.position.copy(b);
      l.paw.position.copy(c);l.paw.position.z-=.026;l.paw.rotation.x=jump*(front?-.30:.8);
    }
  }
  dog.scale.setScalar(.81);
  animate({});
  return {dog,animate};
}
