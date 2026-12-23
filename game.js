import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=q=>document.querySelector(q),{sin,cos,PI,abs,min,max,atan2,hypot,exp}=Math;
$('#list div').innerHTML=STOPS.slice(1).map(s=>`<h3>${s.t}</h3><p>${s.d}</p>${s.p?`<img loading="lazy" src="media/proof-${s.p}.jpg" alt="لقطة من لوحة الأرقام">`:''}`).join('');
$('#all').onclick=()=>$('#list').showModal();$('#x').onclick=()=>$('#list').close();$('#px').onclick=()=>$('#proof').close();for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target==d)d.close()});
const touch=matchMedia('(pointer:coarse)').matches;
let R;try{R=new T.WebGLRenderer({canvas:$('#v'),antialias:true})}catch(e){$('#go').textContent='شوف الأعمال';$('#go').disabled=false;$('#go').onclick=()=>$('#list').showModal();$('#hint').textContent='جهازك ما يدعم المجسمات، فجهزنا لك الأعمال كقائمة.';throw e}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
let seed=7;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*(seed/2147483647)};
const END=STOPS.at(-1).x;const S=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.5,420);
S.fog=new T.Fog('#f4d9ae',60,230);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.45;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.direction='rtl';g.textAlign='center';g.textBaseline='middle';f(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
S.background=cv(4,512,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#6fb4cf');l.addColorStop(.3,'#cfe0d6');l.addColorStop(.5,'#f8dfb6');l.addColorStop(1,'#f4d9ae');g.fillStyle=l;g.fillRect(0,0,w,h)});
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d,r=.06)=>new RoundedBoxGeometry(w,h,d,3,min(r,w/2.1,h/2.1,d/2.1));
// ---------- الأرض والطريق
const road=x=>4.5*sin(x*.045)*min(1,abs(x)/25)*min(1,max(0,(x-END+20)/40));
const sm=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ground=(x,z)=>{const d=z-road(x),k=sm(17,52,-d);return k*(7+5*sin(x*.05+1)+4*sin(x*.023+z*.05)+2*sin(z*.13+x*.06))+k*sm(50,110,-d)*(7+7*sin(x*.031+2))-sm(11,40,d)*2.5+.07*sin(x*.9+z*.4)*sm(4,8,abs(d))};
{const g=new T.PlaneGeometry(600,210,480,170);g.rotateX(-PI/2);g.translate(-170,0,-55);const p=g.attributes.position,c=new Float32Array(p.count*3),a=new T.Color('#e2b675'),b=new T.Color('#c98f52'),q=new T.Color();
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,ground(x,z));q.copy(a).lerp(b,.5+.3*sin(x*.07+z*.11)+.2*sin(x*.21-z*.17));c.set([q.r,q.g,q.b],i*3)}
g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
const grain=cv(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=1)for(let x=0;x<w;x+=2){const v=128+26*sin((y+9*sin(x*PI*4/w)+4*sin(x*PI*10/w))*PI*2*24/h)+rnd(34,-34);g.fillStyle=`rgb(${v|0},${v|0},${v|0})`;g.fillRect(x,y,2,1)}});grain.colorSpace='';grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(90,36);
const m=add(g,M('#fff',{vertexColors:true,roughness:1,bumpMap:grain,bumpScale:1.6}));m.castShadow=false}
const strip=(w,y,mat,x0=26,x1=END-22,off=0)=>{const n=400,pos=[],uv=[],ix=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,dz=(road(x-.1)-road(x+.1))/-.2,l=hypot(1,dz);for(const s of[-1,1]){pos.push(x-dz/l*s*w/2*1,y,road(x)+s*w/2/l+off);uv.push((x0-x)/8,s/2+.5)}if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){g.setIndex(ix.reduce((a,_,i)=>i%3?a:a.concat(ix[i],ix[i+2],ix[i+1]),[]));g.computeVertexNormals()}const m=add(g,mat);m.castShadow=false;return m};
const asphalt=cv(512,512,(g,w,h)=>{g.fillStyle='#55514c';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const v=rnd(118,58)|0;g.fillStyle=`rgba(${v},${v-4},${v-9},.5)`;g.fillRect(rnd(w),rnd(h),2,2)}g.fillStyle='#f3ead6';g.fillRect(0,h*.055,w,9);g.fillRect(0,h*.945-9,w,9);g.fillStyle='#eab63f';g.fillRect(0,h/2-6,w*.5,12)});asphalt.wrapS=T.RepeatWrapping;
strip(9.6,.075,M('#d3a565',{roughness:1}));strip(7.6,.12,M('#fff',{map:asphalt,roughness:.92}));
// ---------- أشياء تنصدم
const solid=[],props=[];const wall=(x,z,r)=>solid.push({x,z,r});
const place=(geo,mat,list,sh=true)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D();list.forEach((l,i)=>{o.position.set(l.x,l.y??ground(l.x,l.z),l.z);o.rotation.set(l.a||0,l.r||0,l.b||0);o.scale.setScalar(l.s||1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=sh;m.receiveShadow=true;m.frustumCulled=false;S.add(m)};
// ---------- نخل
const palms=[];
{const cur=new T.CatmullRomCurve3([[0,-.3,0],[.12,2,0],[.38,4.2,.05],[.8,6.4,.1]].map(p=>new T.Vector3(...p))),tr=new T.TubeGeometry(cur,34,.24,9);const p=tr.attributes.position;for(let i=0;i<p.count;i++){const ring=(i/10|0),k=(ring%2?1.13:.9)*(1.2-ring/34*.4),c=cur.getPointAt(ring/34);p.setXYZ(i,c.x+(p.getX(i)-c.x)*k,p.getY(i),c.z+(p.getZ(i)-c.z)*k)}tr.computeVertexNormals();
const pos=[],col=[],top=new T.Vector3(.8,6.35,.1),A=new T.Color('#6d7f3b'),B=new T.Color('#3f5a2c'),C=new T.Color();
for(let f=0;f<26;f++){const an=f*2.4,up=1.15-f*.075,L=3.3+rnd(.5),pt=t=>{const r=L*t*(1-.12*t);return new T.Vector3(top.x+cos(an)*r,top.y+up*2.1*t-(2.1+f*.03)*t*t,top.z+sin(an)*r)},sd=new T.Vector3(-sin(an),0,cos(an));
for(let i=2;i<30;i++){const t=i/30,a=pt(t),b=pt(t+.05),len=.95*sin(PI*min(1,t*.86+.12))+.1;C.copy(A).lerp(B,f/26+rnd(.25,-.1));for(const s of[-1,1]){const e=pt(min(1,t+.13)).addScaledVector(sd,s*len);e.y-=len*.42;for(const q of s>0?[a,e,b]:[a,b,e]){pos.push(q.x,q.y,q.z);col.push(C.r,C.g,C.b)}}}}
const lf=new T.BufferGeometry();lf.setAttribute('position',new T.Float32BufferAttribute(pos,3));lf.setAttribute('color',new T.Float32BufferAttribute(col,3));lf.computeVertexNormals();
const busy=(x,m)=>STOPS.some(s=>abs(s.x-x)<m);
for(let x=20;x>END-26;x-=5.5){const X=x+rnd(3);if(!busy(X,12))palms.push({x:X,z:road(X)-rnd(13,8),r:rnd(6),s:rnd(1.15,.8)});if(rnd()<.35)palms.push({x:X+2,z:road(X)-rnd(30,20),r:rnd(6),s:rnd(1.3,.9)})}
palms.forEach(p=>wall(p.x,p.z,.5));place(tr,M('#8a6a48',{roughness:1}),palms);place(lf,M('#fff',{vertexColors:true,side:T.DoubleSide,roughness:.7}),palms);
const rk=new T.IcosahedronGeometry(1,3),q=rk.attributes.position;for(let i=0;i<q.count;i++){const v=new T.Vector3().fromBufferAttribute(q,i),k=1+.2*sin(v.x*4+1)*cos(v.y*3)+.13*sin(v.z*7+v.x*3);q.setXYZ(i,v.x*k*1.25,v.y*k*.72,v.z*k)}rk.computeVertexNormals();
const rocks=[],grass=[];for(let i=0;i<150;i++){const x=rnd(24,END-26),far=rnd()<.6,z=road(x)+(far?-rnd(48,17):rnd(11.5,7.2)*(rnd()<.5?-1:1));if(!far&&busy(x,10))continue;const s=far?rnd(2,.5):rnd(.42,.14);rocks.push({x,z,r:rnd(6),s});if(s>.36&&!far)wall(x,z,s)}
place(rk,M('#b98a5c',{roughness:1}),rocks);
const bl=[];for(let i=0;i<26;i++){const b=new T.ConeGeometry(.022,rnd(.75,.35),3);b.translate(0,.28,0);b.rotateZ(rnd(.75,-.75));b.rotateY(rnd(6));bl.push(b)}for(let i=0;i<520;i++){const x=rnd(26,END-26),z=road(x)+(rnd()<.6?-rnd(26,6):rnd(13,6));grass.push({x,z,r:rnd(6),s:rnd(1.5,.6)})}place(mergeGeometries(bl),M('#9b8a45',{roughness:1}),grass,false)}
// ---------- السيارة
const car=new T.Group(),body=new T.Group(),wheels=[];car.add(body);S.add(car);
{const gold=new T.MeshPhysicalMaterial({color:'#d58a12',roughness:.36,metalness:.1,clearcoat:1,clearcoatRoughness:.12}),cream=new T.MeshPhysicalMaterial({color:'#f7eedb',roughness:.4,clearcoat:.7}),dark=M('#1d1f1e',{roughness:.55}),glass=new T.MeshPhysicalMaterial({color:'#16302f',roughness:.06,metalness:.3,clearcoat:1,envMapIntensity:2.4}),chrome=M('#e6e4de',{metalness:1,roughness:.2}),tan=M('#8a4f2b',{roughness:.6});
const ex=(pts,w,mat,arch)=>{const s=new T.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>p.length==2?s.lineTo(...p):s.absarc(p[0],p[1],p[2],PI,0,true));const g=new T.ExtrudeGeometry(s,{depth:w-.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:4,curveSegments:18});g.translate(0,0,-(w-.12)/2);return add(g,mat,0,0,0,body)};
ex([[-2.1,.55],[-1.9,.55],[-1.36,.52,.53],[-.8,.5],[.8,.5],[1.36,.52,.53],[2,.55],[2.12,.62],[2.12,1.08],[1.98,1.16],[.95,1.24],[-2.1,1.24]],1.86,gold);
ex([[-2.02,1.24],[.92,1.24],[.52,1.92],[-1.98,1.92]],1.6,glass);
add(box(2.72,.13,1.78,.06),cream,-.76,2.0,0,body);
for(const z of[-.83,.83]){for(const[x,w]of[[-2.0,.2],[-1.02,.11],[-.14,.11]])add(box(w,.72,.09,.03),gold,x,1.6,z,body);const a=add(box(.11,.84,.09,.03),gold,.72,1.58,z,body);a.rotation.z=.53;
for(const x of[-1.36,1.36]){const t=add(new T.TorusGeometry(.565,.06,8,26,PI),dark,x,.52,z*1.12,body)}add(box(1.5,.09,.2,.04),dark,0,.45,z*1.1,body);
for(const x of[-.62,.3])add(box(.2,.05,.05,.02),chrome,x,1.1,z*1.14,body);add(box(.14,.2,.24,.05),dark,.78,1.42,z*1.18,body);
const h=add(new T.CylinderGeometry(.17,.17,.09,26),new T.MeshStandardMaterial({color:'#fffbe8',emissive:'#ffe9b0',emissiveIntensity:.7,roughness:.15}),2.17,.92,z*.78,body);h.rotation.z=PI/2;const hr=add(new T.TorusGeometry(.18,.03,8,26),chrome,2.2,.92,z*.78,body);hr.rotation.y=PI/2;
add(box(.05,.24,.13,.02),M('#b9231c',{emissive:'#a01008',emissiveIntensity:.5}),-2.17,.95,z*.95,body)}
add(box(.07,.3,.86,.03),dark,2.16,.92,0,body);for(let i=0;i<4;i++)add(box(.05,.025,.8,.01),chrome,2.2,.82+i*.067,0,body);
add(box(.2,.2,1.96,.07),dark,2.24,.56,0,body);add(box(.2,.2,1.96,.07),dark,-2.2,.56,0,body);add(box(.86,.06,1.3,.03),gold,1.45,1.23,0,body);
for(const z of[-.72,.72])add(box(2.3,.05,.05,.02),dark,-.8,2.2,z,body);for(let i=0;i<6;i++)add(box(.04,.04,1.46,.015),dark,-1.9+i*.44,2.18,0,body);
add(box(.85,.34,.55,.08),tan,-1.4,2.4,-.25,body);add(box(.6,.27,.45,.07),M('#0c4a41'),-.55,2.36,.25,body);add(box(.7,.22,.5,.06),cream,-.5,2.34,-.38,body);const mt=add(new T.CylinderGeometry(.14,.14,1.2,16),M('#c4552d'),-1.4,2.36,.34,body);mt.rotation.z=PI/2;
const wg=()=>{const g=new T.Group(),t=[[.24,-.17],[.4,-.17],[.47,-.12],[.485,0],[.47,.12],[.4,.17],[.24,.17]].map(p=>new T.Vector2(...p)),l=new T.LatheGeometry(t,34);l.rotateX(PI/2);add(l,M('#222120',{roughness:.95,side:2}),0,0,0,g);const n=[];for(let i=0;i<22;i++){const b=new T.BoxGeometry(.055,.04,.3);b.translate(0,.485,0);b.rotateZ(i/22*PI*2);n.push(b)}add(mergeGeometries(n),dark,0,0,0,g);const r=new T.CylinderGeometry(.27,.27,.2,26);r.rotateX(PI/2);add(r,cream,0,0,0,g);const c=new T.CylinderGeometry(.09,.09,.36,18);c.rotateX(PI/2);add(c,chrome,0,0,0,g);for(let i=0;i<6;i++){const h=new T.CylinderGeometry(.035,.035,.23,8);h.rotateX(PI/2);add(h,dark,cos(i*PI/3)*.18,sin(i*PI/3)*.18,0,g)}return g};
for(const[x,z]of[[1.36,.86],[1.36,-.86],[-1.36,.86],[-1.36,-.86]]){const p=new T.Group(),w=wg();p.position.set(x,.49,z);p.add(w);car.add(p);wheels.push({p,w,f:x>0})}
const sp=wg();sp.rotation.y=PI/2;sp.scale.setScalar(.88);sp.position.set(-2.32,1.22,0);body.add(sp)}
// ---------- الصناديق والأقماع
const cartonT=cv(256,256,g=>{g.fillStyle='#c8935a';g.fillRect(0,0,256,256);g.fillStyle='#e8d1a6';g.fillRect(104,0,48,256);g.fillStyle='#0c2824';g.font='800 40px Alexandria';g.fillText('طلب',196,214)});
const prop=(m,r,h,kind)=>props.push({m,r,h,kind,v:new T.Vector3(),w:new T.Vector3(),on:0});
const carton=(x,y,z,s)=>{prop(add(box(s,s,s,.04),M('#fff',{map:cartonT}),x,y,z),s*.62,s/2,'box')};
const coneG=(()=>{const a=new T.CylinderGeometry(.05,.26,.8,20);a.translate(0,.06,0);const b=box(.64,.07,.64,.02);b.translate(0,-.36,0);return[a,b]})();
const cone=(x,z)=>{const m=add(coneG[0],M('#e4571d',{roughness:.5}),x,.52,z);add(coneG[1],M('#e4571d'),0,0,0,m);const w=new T.CylinderGeometry(.124,.17,.18,20,1,true);add(w,M('#fff8ea'),0,.13,0,m);prop(m,.4,.4,'cone')};
// ---------- المحطات
function board(x,w,h,tex,basic,y=1.9,dz=-9.6){const g=new T.Group();g.position.set(x,0,road(x)+dz);S.add(g);const st=M('#12362f',{metalness:.35,roughness:.45});
for(const s of[-1,1]){add(new T.CylinderGeometry(.17,.2,y+h*.7,16),st,s*w*.32,(y+h*.7)/2,-.42,g);add(box(1,.3,1,.08),M('#a89880'),s*w*.32,.1,-.42,g);wall(x+s*w*.32,g.position.z-.4,.7)}
add(box(w+.44,h+.44,.34,.09),M('#fbf5e8',{roughness:.4}),0,y+h/2,-.14,g);const f=add(new T.PlaneGeometry(w,h),basic?new T.MeshBasicMaterial({map:tex,toneMapped:false}):M('#fff',{map:tex,roughness:.6}),0,y+h/2,.045,g);f.castShadow=false;
for(let i=-1;i<2;i++){const a=add(new T.CylinderGeometry(.035,.035,1,8),st,i*w*.32,y+h+.36,.35,g);a.rotation.x=1.15;add(box(.5,.12,.22,.04),st,i*w*.32,y+h+.54,.8,g)}return g}
const fit=(g,t,w,s,wt=800)=>{do{g.font=`${wt} ${s}px Alexandria`;s-=4}while(g.measureText(t).width>w&&s>12)};
function sign3d(txt,x,z,h,col,side){const t=cv(1024,512,(g,w,H)=>{g.fillStyle='#fff';fit(g,txt,w*.94,300);g.fillText(txt,w/2,H*(txt.length>5?.7:.6))}),G=new T.Group(),ge=new T.PlaneGeometry(h*2,h);for(let i=0;i<14;i++){const m=add(ge,M(i==13?col:side,{alphaMap:t,alphaTest:.5,side:2,roughness:.45}),0,0,i*.055,G);m.castShadow=i%6==1;if(i%6==1)m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:t,alphaTest:.5})}t.colorSpace='';add(box(h*1.75,.5,1.5,.12),M('#f7eedb'),0,-h*.5+.2,.35,G);G.position.set(x,h*.5,z);S.add(G);wall(x-h*.5,z,1.2);wall(x,z,1.2);wall(x+h*.5,z,1.2);return G}
async function build(){await Promise.race([Promise.all([800,600].map(w=>document.fonts.load(`${w} 60px Alexandria`,'أروى 123'))),new Promise(r=>setTimeout(r,4000))]);
cartonT.dispose();
sign3d('أروى',-6,road(-6)-8,5.6,'#0f4a40','#e2a52c');
for(let i=0;i<7;i++)cone(-15-i*1.5,road(-15-i*1.5)+(i%2?2:-2));
for(const s of STOPS){const z=road(s.x);
if(s.k=='num'){board(s.x,13,6.6,cv(1536,780,(g,w,h)=>{g.fillStyle='#0f3a33';g.fillRect(0,0,w,h);g.fillStyle='#f0bb48';fit(g,s.big,w*.9,340);g.fillText(s.big,w/2,h*.43);g.fillStyle='#fffaf0';fit(g,s.unit,w*.9,104,600);g.fillText(s.unit,w/2,h*.78)}));
[[0,0],[1,0],[2,0],[3,0],[.5,1],[1.5,1],[2.5,1],[1,2],[2,2],[1.5,3]].forEach(([a,b])=>carton(s.x-11+a*1.04,.52+b*1.0,road(s.x-10)-4.9,1))}
if(s.k=='bars')s.bars.forEach(([n,v],i)=>{const h=v*.62,x=s.x+4.5-i*4.5,Z=road(s.x)-9.5,c=['#0f4a40','#f7eedb','#e2a52c'][i],ink=i?'#0c2824':'#fffaf0';add(box(3.9,h,3.2,.14),M(c,{roughness:.5}),x,h/2,Z);const t=cv(512,400,(g,w)=>{g.fillStyle=ink;g.font='800 190px Alexandria';g.fillText(v,w/2,140);g.font='600 74px Alexandria';fit(g,n,w*.94,82,600);g.fillText(n,w/2,310)});const p=add(new T.PlaneGeometry(3.7,2.9),M('#fff',{map:t,transparent:true}),x,h-1.75,Z+1.62);p.castShadow=false;wall(x-1,Z,1.9);wall(x+1,Z,1.9)});
if(s.k=='plat'){board(s.x,12.6,7.4,cv(1512,888,(g,w,h)=>{g.fillStyle='#fbf6ea';g.fillRect(0,0,w,h);g.fillStyle='#0f3a33';g.fillRect(0,h*.7,w,h*.3);
g.textAlign='right';g.fillStyle='#8a5f0c';g.font='600 50px Alexandria';g.fillText(s.when,w-80,96);g.fillStyle='#0c2824';fit(g,s.a,w-160,124);g.fillText(s.a,w-80,252);fit(g,s.b,w-160,124);g.fillText(s.b,w-80,424);
g.textAlign='center';s.s.forEach(([n,v],i)=>{const x=w*(5-i*2)/6;g.fillStyle='#f0bb48';fit(g,v,w/3-50,92);g.fillText(v,x,h*.8);g.fillStyle='#fffaf0';g.font='600 46px Alexandria';g.fillText(n,x,h*.915)})}));
const n=cv(768,170,(g,w,h)=>{g.fillStyle='#e9b341';g.fillRect(0,0,w,h);g.fillStyle='#0c2824';fit(g,s.n,w*.9,104);g.fillText(s.n,w/2,h*.5)});add(box(5.7,1.32,.2,.06),M('#fbf5e8'),s.x,1.1,z-9.35);add(new T.PlaneGeometry(5.5,1.2),M('#fff',{map:n}),s.x,1.1,z-9.24).castShadow=false}
if(s.k=='rows')board(s.x,12,7,cv(1400,817,(g,w,h)=>{g.fillStyle='#0f3a33';g.fillRect(0,0,w,h);g.strokeStyle='#fffaf0';g.lineWidth=10;g.strokeRect(26,26,w-52,h-52);s.rows.forEach((r,i)=>{const y=h/2+(i-(s.rows.length-1)/2)*(s.rows.length>3?186:225);g.textAlign='right';if(s.num){g.fillStyle='#f0bb48';g.font='800 110px Alexandria';g.fillText(i+1,w-90,y)}g.fillStyle='#fffaf0';g.font='600 88px Alexandria';g.fillText(r,w-(s.num?210:90),y);if(s.arrow){g.strokeStyle='#f0bb48';g.lineWidth=16;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(190,y);g.lineTo(90,y);g.moveTo(130,y-38);g.lineTo(90,y);g.lineTo(130,y+38);g.stroke()}})}));
if(s.k=='end'){sign3d('خلّنا نتكلم',s.x,z-8.6,6.4,'#0f4a40','#e2a52c');for(let i=0;i<8;i++)cone(s.x-11+(i%4)*1.1,z-3.4+(i/4|0)*1.3)}}}
// ---------- شمس وغبار
const sun=new T.DirectionalLight('#ffe2b0',3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:30,bottom:-30,near:1,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;S.add(sun,sun.target,new T.HemisphereLight('#cfe6ee','#d49a5a',.95));
const dT=cv(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),dust=Array.from({length:44},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:dT,color:'#e9c791',transparent:true,opacity:0,depthWrite:false}));s.userData.l=0;S.add(s);return s});let di=0;
// ---------- القيادة
const P={x:1,z:road(1),a:PI,vx:0,vz:0,st:0},key={};let auto=null,joy=null,on=false,cur=0,bob=0,tilt=0,roll=0;
const K={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(!on||$('#list').open||$('#proof').open)return;if(K[e.code]){key[K[e.code]]=1;auto=null;e.preventDefault()}});addEventListener('keyup',e=>{if(K[e.code])key[K[e.code]]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0;joy=null;$('#dot').hidden=true});
const el=$('#v'),dot=$('#dot');el.onpointerdown=e=>{if(!on)return;joy={x:e.clientX,y:e.clientY,dx:0,dy:0,id:e.pointerId};el.setPointerCapture(e.pointerId);dot.hidden=false;dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px';dot.firstChild.style.transform=''};
el.onpointermove=e=>{if(!joy||e.pointerId!=joy.id)return;let x=e.clientX-joy.x,y=e.clientY-joy.y,l=hypot(x,y);if(l>8)auto=null;const k=min(1,50/(l||1));joy.dx=x*k/50;joy.dy=y*k/50;dot.firstChild.style.transform=`translate(${x*k}px,${y*k}px)`};
el.onpointerup=el.onpointercancel=()=>{joy=null;dot.hidden=true};
const near=()=>STOPS.reduce((b,s,i)=>abs(s.x-P.x)<abs(STOPS[b].x-P.x)?i:b,0);
const go=i=>{auto=max(0,min(STOPS.length-1,i));start()};
$('#next').onclick=()=>go((auto??near())+1);$('#prev').onclick=()=>go((auto??near())-1);
function start(){if(on)return;on=true;$('#start').hidden=true;$('nav').hidden=false;el.focus();}
const ang=a=>atan2(sin(a),cos(a));
function drive(dt){let th=0,st=0,fx=cos(P.a),fz=-sin(P.a);const v=P.vx*fx+P.vz*fz;let dir=null,mag=1;
if(joy&&hypot(joy.dx,joy.dy)>.15){dir=[joy.dx,joy.dy];mag=hypot(...dir)}
else if(auto!=null){const tx=STOPS[auto].x,d=tx-P.x;if(abs(d)<1.2){th=-v*.5;if(abs(v)<.8)auto=null}else{const s=Math.sign(d),X=P.x+s*min(6.5,abs(d)+2);dir=[X-P.x,road(X)-P.z];mag=min(1,max(.16,(abs(d)-v*v/22)/6))}}
if(dir){const df=ang(atan2(-dir[1],dir[0])-P.a);st=max(-1,min(1,df*2.4));th=mag*(abs(df)>1.4?.55:1)}else if(auto==null){th=(key.u?1:0)-(key.d?1:0);st=(key.l?1:0)-(key.r?1:0)}
P.st+=(st-P.st)*(1-exp(-10*dt));const acc=th*(th*v<0?30:17),lx=-fz,lz=fx;let vl=P.vx*lx+P.vz*lz,vf=v+acc*dt;vf*=exp(-(abs(th)>.05?.95:1.9)*dt);vl*=exp(-5.2*dt);
P.a+=P.st*max(-1,min(1,vf/5))*2.15*dt;fx=cos(P.a);fz=-sin(P.a);const cx=fx*vf+(-fz)*vl,cz=fz*vf+fx*vl;const slip=abs(vl);P.vx=cx;P.vz=cz;P.x+=P.vx*dt;P.z+=P.vz*dt;
const c=road(P.x);if(P.z>c+10){P.z=c+10;P.vz*=-.3}if(P.z<c-15.5){P.z=c-15.5;P.vz*=-.3}if(P.x>15){P.x=15;P.vx*=-.3}if(P.x<END-16){P.x=END-16;P.vx*=-.3}
for(const s of solid){const dx=P.x-s.x,dz=P.z-s.z,l=hypot(dx,dz),r=s.r+1.25;if(l<r&&l>0){const nx=dx/l,nz=dz/l,i=P.vx*nx+P.vz*nz;P.x=s.x+nx*r;P.z=s.z+nz*r;if(i<0){P.vx-=nx*i*1.4;P.vz-=nz*i*1.4;tilt+=i*.008}}}
for(const w of wheels){w.w.rotation.z-=vf*dt/.49;if(w.f)w.p.rotation.y=P.st*.5}
bob+=abs(vf)*dt;tilt+=(-acc*.0022-tilt)*(1-exp(-7*dt));roll+=(P.st*vf*.0052-roll)*(1-exp(-7*dt));body.rotation.set(roll,0,-tilt*-1);body.position.y=.018*sin(bob*2.3)*min(1,abs(vf)/6);
const off=abs(P.z-c)>3.9;car.position.set(P.x,off?max(0,ground(P.x,P.z)):.12,P.z);car.rotation.y=P.a;
if(abs(vf)>4&&(off||slip>1.6)&&rnd()<.75){const s=dust[di++%dust.length];s.position.set(P.x-fx*1.7+rnd(.8,-.8),.35,P.z-fz*1.7+rnd(.8,-.8));s.userData.l=1;s.userData.k=off?.5:.3}
for(const s of dust){const u=s.userData;if(u.l>0){u.l-=dt*1.15;s.material.opacity=max(0,u.l)*u.k;s.scale.setScalar(1+(1-u.l)*2.6);s.position.y+=dt*.7}}return vf}
const q=new T.Quaternion(),up=new T.Vector3(0,1,0),ax=new T.Vector3(),tq=new T.Quaternion();
function phys(dt){for(const p of props){const o=p.m.position,dx=o.x-P.x,dz=o.z-P.z,fx=cos(P.a),fz=-sin(P.a),lx=dx*fx+dz*fz,lz=-dx*fz+dz*fx;
if(abs(lx)<2.3+p.r&&abs(lz)<1+p.r&&o.y<2.4){const sp=hypot(P.vx,P.vz),ox=2.3+p.r-abs(lx),oz=1+p.r-abs(lz);let nx,nz;if(ox<oz){const s=Math.sign(lx);nx=fx*s;nz=fz*s;o.x+=nx*ox;o.z+=nz*ox}else{const s=Math.sign(lz);nx=-fz*s;nz=fx*s;o.x+=nx*oz;o.z+=nz*oz}
const i=P.vx*nx+P.vz*nz-(p.v.x*nx+p.v.z*nz);if(i>0){p.v.x+=nx*i*1.25+rnd(1,-1);p.v.z+=nz*i*1.25+rnd(1,-1);p.v.y+=min(6,i*.36);p.w.set(p.v.z*.8,rnd(3,-3),-p.v.x*.8);P.vx*=.985;P.vz*=.985}
if(!p.on)for(const b of props)if(b.m.position.distanceTo(o)<2.6&&b!=p)b.on=1;p.on=1}
if(!p.on)continue;p.v.y-=19*dt;o.addScaledVector(p.v,dt);const fl=max(0,ground(o.x,o.z))+p.h*(p.kind=='cone'?.62+.38*abs(ax.copy(up).applyQuaternion(p.m.quaternion).y):1)+.1;const l=p.w.length();if(l>.01)p.m.quaternion.premultiply(q.setFromAxisAngle(ax.copy(p.w).divideScalar(l),l*dt));
for(const b of props)if(b!=p&&b.on){const e=b.m.position,x=o.x-e.x,y=o.y-e.y,z=o.z-e.z,d=hypot(x,y,z),r=(p.r+b.r)*.86;if(d<r&&d>.001){const k=(r-d)/d*.5;o.x+=x*k;o.z+=z*k;o.y+=max(0,y*k);e.x-=x*k;e.z-=z*k}}
if(o.y<=fl){o.y=fl;if(p.v.y<0)p.v.y*=-.32;const f=exp(-4*dt);p.v.x*=f;p.v.z*=f;p.w.multiplyScalar(exp(-5*dt));
if(p.kind=='box'){let bd=-1,bs;for(const v of[[1,0,0],[0,1,0],[0,0,1]]){ax.set(...v).applyQuaternion(p.m.quaternion);if(abs(ax.y)>bd){bd=abs(ax.y);bs=ax.clone().multiplyScalar(Math.sign(ax.y))}}tq.setFromUnitVectors(bs,up).multiply(p.m.quaternion);p.m.quaternion.slerp(tq,1-exp(-9*dt))}}
}}
const look=new T.Vector3(P.x,2,0),eye=new T.Vector3();let vs=0;
function view(dt,snap){const por=cam.aspect<.8,k=snap?1:1-exp(-3.4*dt);vs+=(P.vx-vs)*(1-exp(-2*dt));const intro=!on;let tx=P.x+vs*.22,tz=P.z*.55+road(P.x)*.45;
const n=STOPS[near()],pull=on?sm(13,3,abs(n.x-P.x)):0;tx+=(n.x-P.x)*pull*(por?1:.5);
const D=intro?(por?41:20):(por?38:25.5),H=intro?(por?9.5:4.4):(por?11.5:8.6),ox=intro?(por?-3.6:.7):0;look.x+=(tx+ox-look.x)*k;look.z+=(tz-look.z)*k;look.y+=((intro?(por?6.2:2.7):(por?4.4:2.9))-look.y)*k;eye.set(look.x+(intro&&!por?-2:0),H,look.z+D-3);cam.position.lerp(eye,snap?1:k);cam.lookAt(look.x,look.y,look.z-3.5);sun.position.set(look.x-17,27,look.z+21);sun.target.position.set(look.x,0,look.z-4)}
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(min(devicePixelRatio,touch?1.6:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
let shown=-1;function ui(){const i=near(),ok=on&&i&&abs(STOPS[i].x-P.x)<11?i:-1;if(ok!=shown){shown=ok;const c=$('#card');c.hidden=ok<0;if(ok>0){c.children[0].textContent=STOPS[ok].t;c.children[1].textContent=STOPS[ok].d;c.children[2].hidden=!STOPS[ok].cta;$('#pf').hidden=!STOPS[ok].p;$('#pf').onclick=()=>{$('#proof img').src=`media/proof-${STOPS[ok].p}.jpg`;$('#proof h2').textContent=STOPS[ok].t;$('#proof').showModal()}}}const g=auto??i;$('#next').disabled=g>=STOPS.length-1;$('#prev').disabled=g<=0;}
const step=dt=>{drive(dt);phys(dt)};
build().then(()=>{view(1,true);step(.001);R.compile(S,cam);R.render(S,cam);const b=$('#go');b.disabled=false;b.textContent='يلا نمشي';b.onclick=()=>go(1);$('#hint').textContent=touch?'حط إصبعك على الشاشة واسحب للجهة اللي تبيها.':'سوق بالأسهم، أو خل السيارة توديك بزر المحطة الجاية.';
let t0=performance.now(),n=0,ft=t0;const W=window.__w={P,go,STOPS,props,fps:0,ready:1,err:0,sim(s){for(let i=0;i<s*60;i++)step(1/60);view(1,true);ui()},info:()=>R.info.render};
R.setAnimationLoop(t=>{const dt=min(.05,max(0,(t-t0)/1e3));t0=t;const k=Math.ceil(dt/.0167)||1;for(let i=0;i<k;i++)step(dt/k);view(dt);ui();R.render(S,cam);if(++n%60==0){W.fps=60e3/(t-ft);ft=t}})}).catch(e=>{console.error(e);$('#go').textContent='شوف الأعمال';$('#go').disabled=false;$('#go').onclick=()=>$('#list').showModal()});
