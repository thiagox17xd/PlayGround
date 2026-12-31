import * as THREE from 'three';

const $ = (s) => document.querySelector(s);
const root = $('#threeRoot');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(33, 1, .1, 100);
camera.position.set(0, 1.82, 8.6);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(root.clientWidth, root.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xfffaf0, 0x9cad9f, 2.2));
const key = new THREE.DirectionalLight(0xfff0df, 3.1); key.position.set(-3.6, 5, 5); scene.add(key);
const fill = new THREE.DirectionalLight(0xc5eadf, 1.8); fill.position.set(4, 2.4, 3); scene.add(fill);
const rim = new THREE.DirectionalLight(0xffcfb9, 2.2); rim.position.set(1, 3, -4); scene.add(rim);

const model = new THREE.Group(); scene.add(model);
const mat = (color, roughness=.76, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const suit = mat('#659789');
const seam = mat('#8eb6a5');
const skin = mat('#e9b99f');
const skinShade = mat('#d89e86');
const hair = mat('#493c43', .85);
const hairLite = mat('#69515a');
const eyeMat = new THREE.MeshStandardMaterial({color:'#39464a',roughness:.5});
const blushMat = new THREE.MeshBasicMaterial({color:'#df9d91',transparent:true,opacity:.32});
const stageMat = new THREE.MeshBasicMaterial({color:'#dce8df',transparent:true,opacity:.64});

function ellipsoid(parent, material, pos, scale, seg=28) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.max(16, Math.floor(seg*.65))), material);
  mesh.position.set(...pos); mesh.scale.set(...scale); parent.add(mesh); return mesh;
}
function capsuleBetween(parent, a, b, radius, material, radial=16) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = new THREE.Vector3().subVectors(B,A);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius*.92, radius, d.length(), radial, 1), material);
  mesh.position.copy(A).add(B).multiplyScalar(.5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); parent.add(mesh);
  ellipsoid(parent,material,a,[radius,radius,radius],radial); ellipsoid(parent,material,b,[radius*.92,radius*.92,radius*.92],radial); return mesh;
}

// A neutral, fully clothed adult teaching mannequin; proportions are deliberately non-prescriptive.
ellipsoid(model, suit, [0,1.46,0], [.36,.31,.23]); // pelvis/shorts
const profile = [new THREE.Vector2(.27,1.37),new THREE.Vector2(.33,1.52),new THREE.Vector2(.275,1.72),new THREE.Vector2(.255,1.88),new THREE.Vector2(.315,2.1),new THREE.Vector2(.39,2.29),new THREE.Vector2(.36,2.43),new THREE.Vector2(.23,2.49),new THREE.Vector2(.16,2.53)];
const torso = new THREE.Mesh(new THREE.LatheGeometry(profile,40),suit); torso.position.z=0; model.add(torso);
ellipsoid(model,seam,[0,1.47,.205],[.305,.025,.018]);
// Simple high-neck collar and shoulders
ellipsoid(model,suit,[0,2.43,0],[.17,.15,.17]);
ellipsoid(model,seam,[0,2.494,.01],[.125,.025,.13]);
ellipsoid(model,suit,[-.39,2.30,0],[.17,.16,.17]); ellipsoid(model,suit,[.39,2.30,0],[.17,.16,.17]);
// Legs, articulated with smooth rounded segments
for (const side of [-1,1]) {
  const x=side*.19;
  capsuleBetween(model,[x,1.39,0],[side*.22,.77,.015],.145,suit,24);
  capsuleBetween(model,[side*.22,.77,.015],[side*.225,.19,.04],.108,suit,22);
  ellipsoid(model,skin,[side*.225,.095,.105],[.14,.095,.25]);
  // seam details on the suit are subtle and purely anatomical landmarks
  ellipsoid(model,seam,[side*.19,.75,.095],[.119,.025,.015],20);
}
// Arms kept close to the body, relaxed neutral pose
for (const side of [-1,1]) {
  capsuleBetween(model,[side*.43,2.31,0],[side*.54,1.77,.02],.105,suit,20);
  capsuleBetween(model,[side*.54,1.77,.02],[side*.58,1.27,.09],.082,suit,18);
  ellipsoid(model,skin,[side*.58,1.18,.105],[.083,.13,.07]);
}
// Head, neck, ears and friendly adult anime-inspired face
capsuleBetween(model,[0,2.48,0],[0,2.66,0],.09,skin,20);
ellipsoid(model,skin,[0,2.91,.015],[.255,.32,.225],36);
for(const side of [-1,1]) ellipsoid(model,skinShade,[side*.252,2.9,0],[.052,.078,.04],18);
// Hair back, cap and locks frame the face
ellipsoid(model,hair,[0,3.015,-.09],[.275,.3,.205],32);
ellipsoid(model,skin,[0,2.93,.115],[.215,.26,.17],32);
ellipsoid(model,hair,[0,3.14,.085],[.235,.15,.175],32);
for(const side of [-1,1]) {
  const lock=ellipsoid(model,hair,[side*.2,2.93,.085],[.07,.23,.09],22); lock.rotation.z=side*-.13;
  ellipsoid(model,hairLite,[side*.083,3.18,.14],[.055,.035,.025],16);
  ellipsoid(model,eyeMat,[side*.091,2.958,.273],[.024,.037,.012],16);
  ellipsoid(model,mat('#fffaf1',.3),[side*.087,2.974,.284],[.008,.01,.004],12);
  ellipsoid(model,blushMat,[side*.15,2.88,.27],[.038,.017,.007],14);
}
// tiny calm smile
const smile = new THREE.Mesh(new THREE.TorusGeometry(.025,.003,6,20,Math.PI),skinShade); smile.position.set(0,2.858,.281); smile.rotation.z=Math.PI; model.add(smile);

// Ground and soft contact shadow
const ground = new THREE.Mesh(new THREE.CircleGeometry(.84,48),stageMat); ground.rotation.x=-Math.PI/2; ground.position.y=.008; ground.scale.set(1,.42,1); scene.add(ground);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.47,40),new THREE.MeshBasicMaterial({color:'#b8ccc0',transparent:true,opacity:.28})); shadow.rotation.x=-Math.PI/2; shadow.position.set(0,.012,0); shadow.scale.set(1.35,.55,1); scene.add(shadow);

// Clinical, translucent organ overlays are revealed only as educational diagrams.
const organGroup = new THREE.Group(); model.add(organGroup); organGroup.visible=false;
const organMat = new THREE.MeshStandardMaterial({color:'#d98575',roughness:.55,transparent:true,opacity:.88,emissive:'#5b2528',emissiveIntensity:.13,depthWrite:false});
const organLight = new THREE.MeshStandardMaterial({color:'#efb293',roughness:.5,transparent:true,opacity:.86,depthWrite:false});
const organTeal = new THREE.MeshStandardMaterial({color:'#85b5a2',roughness:.6,transparent:true,opacity:.8,depthWrite:false});
// lungs as two compact lobes and a simple central heart
ellipsoid(organGroup,organTeal,[-.105,2.13,.205],[.105,.18,.05],24); ellipsoid(organGroup,organTeal,[.105,2.13,.205],[.105,.18,.05],24);
ellipsoid(organGroup,organMat,[.015,2.09,.265],[.068,.092,.055],20);
// digestive path, intentionally diagrammatic rather than photorealistic
ellipsoid(organGroup,organLight,[0,1.81,.225],[.155,.145,.05],24);
for(let i=0;i<3;i++) { const y=1.77+i*.055; const tube=new THREE.Mesh(new THREE.TorusGeometry(.07-i*.005,.012,8,24),organMat); tube.position.set(0,y,.27); organGroup.add(tube); }
// Reproductive-system schematic: uterus, tubes and ovaries; no external genital depiction
const uterus=ellipsoid(organGroup,organMat,[0,1.55,.235],[.075,.095,.044],22);
for(const side of [-1,1]) { capsuleBetween(organGroup,[side*.04,1.61,.24],[side*.13,1.66,.24],.012,organMat,8); ellipsoid(organGroup,organLight,[side*.15,1.65,.24],[.035,.028,.025],12); }
ellipsoid(organGroup,organLight,[0,1.445,.238],[.024,.065,.025],14);

const hotspots = [
  {id:'chest',pos:[0,2.12,.32],r:.39},
  {id:'abdomen',pos:[0,1.82,.31],r:.31},
  {id:'pelvis',pos:[0,1.52,.29],r:.28}
];
const hitTargets=[];
for(const h of hotspots){ const o=new THREE.Mesh(new THREE.SphereGeometry(h.r,16,12),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})); o.position.set(...h.pos);o.userData.region=h.id;model.add(o);hitTargets.push(o); }
const highlight = new THREE.Mesh(new THREE.TorusGeometry(.22,.012,8,48),new THREE.MeshBasicMaterial({color:'#eca886',transparent:true,opacity:.85})); highlight.rotation.x=0; highlight.visible=false; model.add(highlight);

let selected='overview'; let angle=0, dragging=false, lastX=0, lastY=0, startX=0, startY=0;
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
function resize(){const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(root); resize();
function selectRegion(region){
  selected=region;
  document.querySelectorAll('.region-pill').forEach(b=>b.classList.toggle('active',b.dataset.region===region));
  updateLesson(region); organGroup.visible=region!=='overview';
  if(region==='chest') highlight.position.set(0,2.14,.37);
  if(region==='abdomen') highlight.position.set(0,1.83,.34);
  if(region==='pelvis') highlight.position.set(0,1.54,.34);
  highlight.visible=region!=='overview';
  const names={chest:'Tórax seleccionado · corazón y pulmones',abdomen:'Abdomen seleccionado · digestión y órganos',pelvis:'Pelvis seleccionada · aparato reproductor interno'};
  if(names[region]){const toast=$('#anatomyToast');toast.textContent=names[region];toast.classList.add('show');clearTimeout(selectRegion.timer);selectRegion.timer=setTimeout(()=>toast.classList.remove('show'),2100);}
  $('#announcement').textContent=region==='overview'?'Vista general':`Zona seleccionada: ${region}`;
  updateProgress();
}
function updateLesson(region){
 const d={
 overview:{num:'01',title:'Un cuerpo,<br/>muchos sistemas.',intro:'Explora las zonas del modelo para descubrir cómo trabajan en equipo. Este modelo representa a una persona adulta y está diseñado para aprender, no para definir un ideal.',label:'IDEA CLAVE',learn:'Los órganos y sistemas se comunican constantemente. El bienestar depende de muchos factores, no de una medida o apariencia.',facts:['El cuerpo cambia a lo largo de la vida.','La anatomía varía entre personas.']},
 chest:{num:'02',title:'Respirar, latir,<br/>seguir adelante.',intro:'En el tórax conviven estructuras que mantienen el flujo de oxígeno y sangre. Selecciona la zona en el modelo para ver un esquema interno.',label:'CORAZÓN Y PULMONES',learn:'El corazón impulsa la sangre. Los pulmones intercambian oxígeno y dióxido de carbono con el aire que respiramos.',facts:['La respiración y el pulso responden al movimiento.','El tórax protege órganos esenciales.']},
 abdomen:{num:'03',title:'Energía que<br/>se transforma.',intro:'El abdomen alberga gran parte del sistema digestivo. Sus órganos procesan alimentos y absorben nutrientes de distintas maneras.',label:'SISTEMA DIGESTIVO',learn:'La digestión es un proceso coordinado: el tubo digestivo y órganos asociados ayudan a transformar los alimentos en nutrientes.',facts:['Los hábitos pueden influir en la digestión.','El dolor persistente merece consulta profesional.']},
 pelvis:{num:'04',title:'Anatomía pélvica,<br/>sin mitos.',intro:'La pelvis contiene órganos urinarios y reproductivos internos. El esquema muestra estructuras de forma clínica y simplificada.',label:'SISTEMA REPRODUCTOR',learn:'El útero, las trompas y los ovarios son órganos internos. Su forma y función varían, y el ciclo menstrual no es idéntico en todas las personas.',facts:['La menstruación es una parte posible del ciclo, no una regla exacta.','El consentimiento y la privacidad siempre importan.']}
 }[region];
 $('#lessonTitle').innerHTML=d.title;$('#lessonIntro').textContent=d.intro;$('#learnLabel').textContent=d.label;$('#learnText').textContent=d.learn;$('#lessonContent .lesson-number').innerHTML=`${d.num} <span>/ 04</span>`;
 $('#factList').innerHTML=d.facts.map(x=>`<div class="fact-row"><span class="fact-check">✓</span><span>${x}</span></div>`).join('');
}
const visited=new Set(['overview']);
function updateProgress(){visited.add(selected);const n=visited.size;$('#progressText').textContent=`${n} de 4 zonas`;$('#progressBar').style.width=`${n*25}%`;}
document.querySelectorAll('.region-pill').forEach(b=>b.addEventListener('click',()=>selectRegion(b.dataset.region)));
$('#nextBtn').addEventListener('click',()=>{const order=['overview','chest','abdomen','pelvis'];selectRegion(order[(order.indexOf(selected)+1)%order.length]);});
$('#resetView').addEventListener('click',()=>{angle=0;model.rotation.y=0;camera.position.set(0,1.82,8.6);camera.lookAt(0,1.66,0);selectRegion('overview');});
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;startX=lastX=e.clientX;startY=lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX;lastX=e.clientX;lastY=e.clientY;angle+=dx*.009;model.rotation.y=angle;});
renderer.domElement.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;const moved=Math.hypot(e.clientX-startX,e.clientY-startY);if(moved<7){const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(hitTargets,false);if(hits.length)selectRegion(hits[0].object.userData.region);}});
renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
renderer.domElement.addEventListener('wheel',e=>{camera.position.z=THREE.MathUtils.clamp(camera.position.z+e.deltaY*.004,6.3,10);},{passive:true});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());

// Cycle explorer is a teaching illustration, not a prediction or diagnostic tool.
const slider=$('#cycleSlider');
function updateCycle(){const day=Number(slider.value),p=(day-1)/27, pct=p*100;$('#sliderProgress').style.width=`${pct}%`;$('#sliderThumb').style.left=`${pct}%`;
 let phase=day<=5?'MENSTRUACIÓN':day<=13?'FASE FOLICULAR':day===14?'OVULACIÓN':'FASE LÚTEA';$('#dayLabel').innerHTML=`DÍA ${day} <b>· ${phase}</b>`;
 const dotX=6+p*158;const dotY=46-Math.sin(p*Math.PI)*29;$('#curveDot').setAttribute('cx',dotX);$('#curveDot').setAttribute('cy',dotY);
}
slider.addEventListener('input',updateCycle);updateCycle();

const quiz=[
 {q:'¿Cuál afirmación sobre la anatomía es correcta?',opts:['Todas las personas tienen exactamente las mismas proporciones.','La anatomía presenta variaciones naturales entre personas.','La apariencia permite saber si alguien está sano.'],correct:1,explain:'Correcto: hay diversidad corporal y la apariencia por sí sola no determina la salud.'},
 {q:'¿Qué describe mejor el ciclo menstrual?',opts:['Un proceso que siempre dura exactamente 28 días.','Un proceso con variaciones normales entre personas y ciclos.','Una señal de que todas las personas pueden quedar embarazadas.'],correct:1,explain:'Así es. La duración y los síntomas pueden variar; 28 días es solo una referencia habitual.'},
 {q:'¿Qué hacer ante una molestia intensa o persistente?',opts:['Ignorarla porque siempre es normal.','Buscar orientación de un profesional de salud.','Comparar el cuerpo con una imagen en internet.'],correct:1,explain:'Correcto. Un profesional puede valorar cada situación y orientar de forma individual.'}
];let quizIndex=0,quizChoice=-1,quizScore=0,checked=false;
function renderQuiz(){const q=quiz[quizIndex];$('#quizCounter').textContent=`0${quizIndex+1} / 03`;$('#quizProgress').style.width=`${(quizIndex+1)/3*100}%`;$('#quizTitle').textContent=quizIndex===3?'¡Reto completado!':'¿Cuál afirmación es correcta?';$('#quizQuestion').textContent=quizIndex===3?`Tu resultado: ${quizScore} de 3 respuestas correctas. Sigue explorando las zonas del modelo.`:q.q;$('#quizFeedback').textContent='';$('#quizFeedback').className='quiz-feedback';$('#quizNext').disabled=true;$('#quizNext').innerHTML=quizIndex===3?'Volver al laboratorio <span>↗</span>':'Comprobar respuesta <span>→</span>';if(quizIndex===3){$('#quizOptions').innerHTML='';return;}$('#quizOptions').innerHTML=q.opts.map((o,i)=>`<button class="quiz-option" data-index="${i}">${o}</button>`).join('');checked=false;quizChoice=-1;document.querySelectorAll('.quiz-option').forEach(b=>b.addEventListener('click',()=>{if(checked)return;quizChoice=Number(b.dataset.index);document.querySelectorAll('.quiz-option').forEach(x=>x.classList.toggle('selected',x===b));$('#quizNext').disabled=false;}));}
$('#quizBtn').addEventListener('click',()=>{$('#quizModal').classList.add('open');$('#quizModal').setAttribute('aria-hidden','false');quizIndex=0;quizScore=0;renderQuiz();});
$('#closeQuiz').addEventListener('click',closeQuiz);$('#quizModal').addEventListener('click',e=>{if(e.target.id==='quizModal')closeQuiz();});function closeQuiz(){$('#quizModal').classList.remove('open');$('#quizModal').setAttribute('aria-hidden','true');}
$('#quizNext').addEventListener('click',()=>{if(quizIndex===3){closeQuiz();return;}const q=quiz[quizIndex];if(!checked){checked=true;const correct=quizChoice===q.correct;if(correct)quizScore++;document.querySelectorAll('.quiz-option').forEach((b,i)=>{if(i===q.correct)b.classList.add('correct');else if(i===quizChoice)b.classList.add('wrong');});$('#quizFeedback').textContent=correct?q.explain:'No exactamente. '+q.explain;$('#quizFeedback').classList.toggle('wrong-text',!correct);$('#quizNext').innerHTML='Continuar <span>→</span>';return;}quizIndex++;renderQuiz();});
$('#soundBtn').addEventListener('click',e=>{const b=e.currentTarget;b.classList.toggle('sound-on');b.title=b.classList.contains('sound-on')?'Sonido activado':'Sonido';b.setAttribute('aria-label',b.title);});
$('.info-button').addEventListener('click',()=>{const toast=$('#anatomyToast');toast.textContent='Los ciclos pueden variar: este control es solo una simulación educativa.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2600);});

camera.lookAt(0,1.66,0);
let firstFrame=true;
function animate(){requestAnimationFrame(animate);renderer.render(scene,camera);if(firstFrame){firstFrame=false;$('#loading').style.display='none';}}animate();
