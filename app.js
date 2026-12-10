if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>n.toFixed(2).replace('.',',');
const hm=d=>d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
let D={me:{n:'',w:70,s:'h'},drinks:[],ev:[],squad:[],act:[],coins:30,own:['nuit'],skin:'nuit',pen:'g',cards:0,peak:0};
try{const s=JSON.parse(localStorage.getItem('vrille2')||'null');if(s)D=Object.assign(D,s)}catch(e){}
const save=()=>{try{localStorage.setItem('vrille2',JSON.stringify(D))}catch(e){}};
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),1800)};
const me=()=>D.me.n||'Moi';

/* ---------- navigation ---------- */
const TABS=['home','soirees','shop','amis','profil'];let stack=['home'];
function go(v,push=true){if(TABS.includes(v))stack=[v];else if(push)stack.push(v);
document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-current',t.dataset.tab===stack[0]));
$('tabs').classList.toggle('hide',v==='play');window.scrollTo(0,0);refresh(v)}
const back=()=>{stack.pop();go(stack[stack.length-1]||'home',false)};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(g.dataset.go);const t=e.target.closest('[data-tab]');if(t)go(t.dataset.tab);if(e.target.closest('[data-back]'))back();const p=e.target.closest('[data-play]');if(p)startGame(p.dataset.play)});
$('tauxCard').onclick=()=>go('taux');$('tauxCard').onkeydown=e=>{if(e.key==='Enter')go('taux')};
$('hAv').onclick=()=>go('profil');

/* ---------- taux ---------- */
const DR=[['Bière 25 cl',10,'b'],['Pinte 50 cl',20,'p'],['Vin 12 cl',12,'v'],['Shot 4 cl',13,'s'],['Cocktail',15,'c'],['Champagne',12,'w']];
const DI={b:'<path d="M14 10h16v26a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="#ffb627"/><path d="M14 10h16v5H14z" fill="#fff"/><path d="M30 16h4a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-4" fill="none" stroke="#ffb627" stroke-width="3"/>',p:'<path d="M12 6h20l-2 32H14z" fill="#ffb627"/><path d="M12 6h20l-.5 6h-19z" fill="#fff"/>',v:'<path d="M12 6h20c0 12-4 16-10 16S12 18 12 6z" fill="#b3123c"/><path d="M22 22v12M15 38h14" stroke="#ccd" stroke-width="3"/>',s:'<path d="M15 14h14l-2 22H17z" fill="#ffd9a0" stroke="#ccd" stroke-width="2"/>',c:'<path d="M8 8h28L22 24z" fill="#ff4f8b"/><path d="M22 24v12M15 38h14" stroke="#ccd" stroke-width="3"/><circle cx="31" cy="9" r="4" fill="#16b26b"/>',w:'<path d="M17 4h10l-1 18a4 4 0 0 1-8 0z" fill="#f4d35e"/><path d="M22 26v10M16 38h12" stroke="#ccd" stroke-width="3"/>'};
$('drinks').innerHTML=DR.map((d,i)=>`<button class="drk" data-dr="${i}"><svg viewBox="0 0 44 44">${DI[d[2]]}</svg>${d[0]}<small>${d[1]} g d'alcool</small></button>`).join('');
$('drinks').onclick=e=>{const b=e.target.closest('[data-dr]');if(!b)return;const d=DR[+b.dataset.dr];D.drinks.push({t:Date.now(),g:d[1],k:d[2],n:d[0]});save();toast(d[0]+' ajouté');refresh('taux');pushLive()};
$('bReset').onclick=()=>{D.drinks=[];save();refresh('taux');pushLive()};
$('hist').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){D.drinks.splice(+b.dataset.rm,1);save();refresh('taux');pushLive()}};
function model(){
const now=Date.now(),ds=D.drinks.filter(d=>now-d.t<36e5*24);if(!ds.length)return{cur:0,peak:0,zero:null,pts:[],trend:0,n:0};
const k=(+D.me.w||70)*(D.me.s==='f'?.6:.7),st=Math.min(...ds.map(d=>d.t)),step=3e5;let b=0,pk=0,pts=[],cur=0,zero=null,prev=0;
for(let t=st;t<now+36e5*20;t+=step){let add=0;for(const d of ds){const a=Math.max(0,Math.min(t+step,d.t+18e5)-Math.max(t,d.t));add+=d.g*a/18e5}
b=Math.max(0,b+add/k-.15*step/36e5);pts.push([t,b]);if(b>pk)pk=b;if(t<=now){prev=cur;cur=b}if(t>now&&b<=0){zero=t;break}}
return{cur,peak:pk,zero,pts,trend:cur-prev,n:ds.length,st};
}
function status(b){return b<.2?['Sobre','#7be0a8']:b<.5?['Léger','#ffd25e']:b<.8?['Au-dessus de la limite','#ff9a3c']:b<1.5?['Élevé','#ff5a6e']:['Danger','#ff2a4a']}
function refreshTaux(){
const m=model(),[st,col]=status(m.cur);if(m.peak>D.peak){D.peak=m.peak;save()}
$('hVal').textContent=fmt(m.cur);$('hSt').textContent=st;$('hSt').style.color=col;$('hArc').style.stroke=col;$('hArc').style.strokeDashoffset=264-264*Math.min(1,m.cur/2);
$('hPeak').textContent=m.n?fmt(m.peak)+' g/L':'—';$('hZero').textContent=m.zero&&m.cur>0?hm(new Date(m.zero)):'—';$('hDr').textContent=m.n;
$('hTr').textContent=!m.n?'—':m.trend>.001?'En hausse':m.trend<-.001?'En baisse':'Stable';
$('tVal').textContent=fmt(m.cur)+' g/L';$('tSt').textContent=st;$('tSt').style.color=col;
$('tTxt').textContent=m.n?`${m.n} verre${m.n>1?'s':''} · pic ${fmt(m.peak)} g/L`+(m.zero&&m.cur>0?` · retour à 0 vers ${hm(new Date(m.zero))}`:''):'Aucun verre enregistré.';
$('tWarn').innerHTML=m.cur>=1.5?'<div class="warn"><b>Taux estimé très élevé.</b> Arrête l’alcool, bois de l’eau, ne reste pas seul. Malaise, vomissements ou personne qui ne répond plus : appelle le 15 ou le 112.</div>':m.cur>=.5?'<div class="warn"><b>Pas de volant.</b> Rentre à pied, en VTC ou avec un Sam sobre. Pense à boire un verre d’eau.</div>':'';
$('hist').innerHTML=D.drinks.map((d,i)=>`<li><span class="grow">${esc(d.n)}</span><span class="mut sm">${hm(new Date(d.t))}</span><button class="xb" data-rm="${i}" aria-label="Retirer">×</button></li>`).reverse().join('')||'<li class="mut sm">Rien pour l’instant</li>';
drawCurve(m);return m;
}
function drawCurve(m){const s=$('tSvg'),W=s.clientWidth||320,H=s.clientHeight||200;if(!m.pts.length){s.innerHTML=`<text x="${W/2}" y="${H/2}" fill="#9aa0c3" text-anchor="middle" font-size="14">Ta courbe apparaîtra ici</text>`;return}
const t0=m.pts[0][0],t1=m.pts[m.pts.length-1][0],mx=Math.max(1,m.peak*1.15),X=t=>8+(W-16)*(t-t0)/Math.max(1,t1-t0),Y=v=>H-24-(H-34)*v/mx,now=Date.now();
const d=m.pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
s.innerHTML=`<defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".45"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>
<line x1="8" x2="${W-8}" y1="${Y(.5)}" y2="${Y(.5)}" stroke="#ff9a3c" stroke-dasharray="4 4"/><text x="${W-10}" y="${Y(.5)-5}" fill="#ff9a3c" font-size="11" text-anchor="end">0,5 conduite</text>
<path d="${d} L${X(t1)} ${H-24} L${X(t0)} ${H-24}Z" fill="url(#gf)"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="3"/>
<line x1="${X(now)}" x2="${X(now)}" y1="6" y2="${H-24}" stroke="#fff" stroke-opacity=".5"/><text x="${X(now)}" y="${H-6}" fill="#fff" font-size="11" text-anchor="middle">maintenant</text>
<text x="8" y="${H-6}" fill="#9aa0c3" font-size="11">${hm(new Date(t0))}</text>${W>360?`<text x="${W-8}" y="${H-6}" fill="#9aa0c3" font-size="11" text-anchor="end">${hm(new Date(t1))}</text>`:''}`}
new ResizeObserver(()=>{if($('v-taux').classList.contains('on'))drawCurve(model())}).observe($('tFig'));

/* ---------- jeux : contenu ---------- */
const GM={cl:['Classique','Le mélange qui fait tout partir','#ff4f8b','#b0124f','<path d="M23 4l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#fff"/>'],
av:['Action ou vérité','Tu choisis, tu assumes','#ff9a3c','#c2410c','<path d="M8 36l16-26 16 26z" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 18v8" stroke="#fff" stroke-width="4"/><circle cx="24" cy="31" r="2.5" fill="#fff"/>'],
ja:["Je n'ai jamais",'Les secrets sortent','#22c97c','#0a7a49','<path d="M14 40V18a3 3 0 0 1 6 0v8-14a3 3 0 0 1 6 0v14-12a3 3 0 0 1 6 0v14-8a3 3 0 0 1 6 0v12c0 8-6 14-14 14h-2" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>'],
qp:['Qui pourrait','Votez, le plus désigné perd','#4f86ff','#1d3fc2','<circle cx="24" cy="16" r="8" fill="none" stroke="#fff" stroke-width="4"/><path d="M10 42c2-9 8-13 14-13s12 4 14 13" fill="none" stroke="#fff" stroke-width="4"/>'],
tp:['Tu préfères','Deux choix, la minorité perd','#1fc7b6','#0a7a70','<path d="M6 24h14M28 24h14M20 14l-8 10 8 10M28 14l8 10-8 10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
uc:['Undercover','Trouvez l’intrus parmi vous','#ff6fae','#a3135a','<path d="M4 20c6-9 34-9 40 0l-4 11c-5 4-11 2-16-2-5 4-11 6-16 2z" fill="#fff"/><circle cx="15" cy="24" r="3" fill="#a3135a"/><circle cx="33" cy="24" r="3" fill="#a3135a"/>'],
ro:['Le Roi','Chaque carte a sa règle','#ff4a5f','#8c0f25','<path d="M6 36l4-22 9 10 5-16 5 16 9-10 4 22z" fill="#fff"/>'],
bo:['La Bombe','Passe le téléphone avant BOUM','#9a6bff','#4b1fc9','<circle cx="22" cy="28" r="14" fill="#fff"/><path d="M30 16l6-6" stroke="#fff" stroke-width="4"/><path d="M38 6l2 4 4 1-4 2-1 4-2-4-4-1 4-2z" fill="#ffd25e"/>']};
const GAGES=["Imite une poule pendant 10 secondes","Parle avec un accent jusqu'à ton prochain tour","Fais 10 pompes","Chante un refrain choisi par le groupe","Montre la dernière photo de ta galerie","Danse 15 secondes sans musique","Raconte ta pire blague","Parle de toi à la 3e personne pendant 2 tours","Fais un compliment sincère à chaque joueur","Garde les bras en l'air jusqu'à la prochaine carte","Laisse le groupe choisir ta photo de profil pour 1 heure","Commente la soirée comme un match de foot pendant 20 secondes","Bois un grand verre d'eau cul sec"];
const THEMES=["marques de voitures","pays d'Afrique","joueurs de foot","rappeurs français","fruits","marques de fringues","villes de France","séries Netflix","choses dans une salle de bain","pokémons","fast-foods","capitales d'Europe","dessins animés","sports olympiques","applis sur ton téléphone"];
const CL=[
"{A}, fais ta meilleure imitation de {B}. Si personne ne rigole : {P2}.","{A}, parle sans la lettre « E » pendant 30 secondes. Raté : {P2}.","{A}, montre ta dernière recherche Google, ou {P3}.","{A}, fais 15 squats en chantant. Refus : {P2}.","{A} et {B}, concours de regard. Le premier qui rigole prend {P2}.","{A}, raconte ton pire râteau en 3 phrases, ou {P3}.","{A}, tiens-toi sur un pied jusqu'à la prochaine carte. Tu tombes : {P2}.","{A}, improvise un rap de 4 phrases sur {B}. Refus : {P2}.","{A}, mime un film. Personne ne trouve en 30 s : {P2}.","{A}, fais une déclaration d'amitié dramatique à {B}. Refus : {P2}.",
"Nouvelle règle : interdit de dire « oui » ou « non ». Chaque faute : {P1}.","Nouvelle règle : interdit de dire les prénoms. Chaque faute : {P1}.","Nouvelle règle : {A} est le maître des questions. Qui répond à ses questions prend {P1}.","Nouvelle règle : tout le monde finit ses phrases par « wesh ». Chaque oubli : {P1}.",
"Le dernier à toucher son nez prend {P2}.","Thème : {T}. {A} commence, chacun son tour. Celui qui bloque prend {P2}.","Pierre-feuille-ciseaux entre {A} et {B}. Le perdant prend {P2}.","Tout le monde montre sa batterie. Le plus bas prend {P2}.","Le dernier à lever la main prend {P2}.","{A} choisit deux personnes qui prennent {P1}.","{A} dit un mot, chacun enchaîne avec un mot qui commence par sa dernière lettre. Celui qui bloque prend {P2}.","{A}, distribue {P3} comme tu veux.","Ceux qui portent du noir prennent {P1}.","Le plus jeune de la soirée prend {P1}, le plus âgé aussi.","{A} et {B} échangent leur téléphone pendant 1 minute, ou {P3} chacun.","Tout le monde vote : qui a la plus belle tenue ce soir ? Les autres prennent {P1}."];
const PACKS={hard:["{A}, laisse {B} écrire un message à la personne de son choix dans tes contacts, ou {P4}.","{A}, lis à voix haute ton dernier message envoyé, ou {P4}.","{A}, dis franchement ce qui t'énerve chez {B}, ou {P3}.","{A}, appelle quelqu'un et chante-lui joyeux anniversaire, ou {P4}.","Tout le monde montre sa dernière photo. Le groupe vote pour la pire, son propriétaire prend {P3}.","{A}, avoue un truc que personne ici ne sait sur toi, ou {P4}."],
deb:["{A}, parle comme un robot jusqu'à ton prochain tour. Oubli : {P2}.","{A}, fais le bruit d'un dauphin. Pas convaincant : {P1}.","{A}, vends ta chaussure à {B} en 20 secondes. Il refuse : {P2}.","{A}, fais une pub pour l'eau du robinet. Personne ne rit : {P2}.","Tout le monde fait sa meilleure tête de poisson. Le plus moche selon {A} prend {P1}.","{A}, explique un film en mode bébé. Si personne ne trouve : {P2}."]};
const ACT=["Fais 20 secondes de danse sur une musique choisie par le groupe.","Laisse {B} poster une story de son choix sur ton compte (sans rien de méchant).","Imite {B} jusqu'à ce que quelqu'un devine.","Parle en chuchotant jusqu'à ton prochain tour.","Envoie « tu me manques » à la 3e personne de tes conversations.","Fais 10 pompes avec {B} assis à côté qui compte.","Chante le refrain d'une chanson que tout le monde connaît.","Mange une cuillère d'un condiment choisi par le groupe.","Fais un discours de mariage pour {A2} et {B}.","Mets tes chaussettes sur tes mains jusqu'à la fin du tour.","Laisse {B} te dessiner une moustache.","Raconte une histoire inventée avec 3 mots imposés par le groupe.","Garde un glaçon dans la main jusqu'à ce qu'il fonde, ou abandonne.","Fais un tutoriel maquillage en 30 secondes sur {B}."];
const VER=["Quel est ton plus gros mensonge à tes parents ?","À qui as-tu envoyé ton dernier message ? Montre.","Qui ici emmènerais-tu sur une île déserte ?","Ton crush le plus improbable ?","Montre ton temps d'écran d'aujourd'hui.","Quelle est ta plus grosse honte ?","Qui ici serait ton complice idéal pour un braquage ?","Qu'est-ce que tu penses vraiment de la tenue de {B} ?","Quel est ton pire date ?","Qu'as-tu fait de plus débile pour impressionner quelqu'un ?","Quelle appli tu supprimerais en premier si tes parents prenaient ton téléphone ?","Qui ici te ferait le plus peur en colère ?","Ton plus gros fail en soirée ?","Ton dernier gros mensonge, c'était quoi ?"];
const JA=["menti pour éviter une soirée","stalké un ex","envoyé un message à la mauvaise personne","fait semblant d'être malade","triché à un jeu de société","mangé un truc tombé par terre","oublié un prénom juste après qu'on me l'a dit","pleuré devant un film","dormi en cours ou au travail","liké une vieille photo par accident","fait un selfie dans un ascenseur","raté un train ou un avion","chanté à fond sous la douche","menti sur mon âge","ghosté quelqu'un","dit « je t'aime » sans le penser","fouillé le téléphone de quelqu'un","perdu mes clés en soirée","dansé sur une table","envoyé un vocal de plus de 5 minutes","inventé une excuse bidon pour être en retard","fait une sieste de plus de 4 heures"];
const QP=["s'endormir le premier ce soir","devenir célèbre sur TikTok","envoyer un message à son ex ce soir","rater son avion","dépenser tout son salaire en un jour","devenir millionnaire","pleurer devant un dessin animé","se perdre même avec un GPS","manger la part des autres","avoir un compte secret","mourir en premier dans un film d'horreur","tomber amoureux en vacances","oublier l'anniversaire de sa mère","finir en télé-réalité","se marier en premier","partir vivre à l'autre bout du monde","se battre avec un pigeon","perdre son téléphone ce soir","tout raconter à sa mère","rire à un enterrement"];
const TP=[["Ne plus jamais manger de pizza","Ne plus jamais manger de burger"],["Lire dans les pensées","Être invisible"],["Être riche et seul","Fauché avec tes potes"],["Parler à tous les animaux","Parler toutes les langues"],["Ne plus avoir de téléphone","Ne plus avoir de musique"],["Vivre à la plage","Vivre à la montagne"],["Revivre ta pire soirée","Perdre ta meilleure soirée de ta mémoire"],["Avoir toujours trop chaud","Avoir toujours trop froid"],["Que ton historique soit public","Que tes messages soient publics"],["Voyager dans le passé","Voyager dans le futur"],["Être célèbre","Être super riche en secret"],["Ne plus dormir","Ne plus manger"],["Chanter à chaque fois que tu parles","Danser à chaque fois que tu marches"],["Un ami très drôle","Un ami très loyal"],["Ton ex à ton mariage","Ton patron à ton mariage"],["Plus de réseaux sociaux","Plus de séries"],["Gagner 1 million maintenant","1 000 € par mois à vie"],["Sentir toujours l'oignon","Avoir toujours le hoquet"]];
const UC=[["Pizza","Burger"],["Chat","Chien"],["Plage","Piscine"],["Café","Thé"],["Netflix","YouTube"],["Avion","Train"],["Guitare","Piano"],["Football","Rugby"],["Soleil","Lune"],["Instagram","TikTok"],["Bière","Cidre"],["Paris","Londres"],["Pomme","Poire"],["Médecin","Infirmier"],["Vampire","Zombie"],["Mariage","Anniversaire"],["Ski","Snowboard"],["Fourchette","Cuillère"],["Ketchup","Mayonnaise"],["Prof","Directeur"],["Tacos","Kebab"],["Batman","Spider-Man"],["Noël","Nouvel an"],["Dentiste","Coiffeur"]];
const ROI={A:'Cascade : tout le monde prend {P1}, et personne ne s’arrête avant son voisin de gauche.',2:'{A} donne {P2} à qui il veut.',3:'{A} prend {P3}. C’est pour toi !',4:'Le dernier à toucher le sol prend {P2}.',5:'Thème : {T}. {A} commence, celui qui bloque prend {P2}.',6:'Je n’ai jamais : {A} lance une phrase, ceux qui l’ont fait prennent {P1}.',7:'Le dernier à lever la main prend {P2}.',8:'{A} choisit un partenaire : il prendra les mêmes pénalités que lui jusqu’au prochain 8.',9:'Rimes : {A} dit un mot, chacun trouve une rime. Celui qui bloque prend {P2}.',10:'{A} devient maître des questions jusqu’au prochain 10.',V:'Valet : {A} invente une nouvelle règle pour toute la partie.',D:'Dame : {A} pose son pouce sur la table quand il veut. Le dernier à l’imiter prend {P2}.',R:'Roi : {A} invente un gage que le 4e roi devra faire.'};

/* ---------- état des parties ---------- */
const S={g:null,n:0,bag:{},vote:null,role:'local',roi:{deck:[],k:0,turn:0},bombT:null};
let room=null,R=null,peers=[],liveHost=false,liveCode='';
const pen=n=>D.pen==='g'?`${n} gorgée${n>1?'s':''}`:(n>2?'un gros gage':'un gage');
const fill=(t,a,b)=>t.replace(/\{A2\}/g,a).replace(/\{A\}/g,a).replace(/\{B\}/g,b).replace(/\{T\}/g,pick(THEMES)).replace(/\{P(\d)\}/g,(_,n)=>pen(+n));
const gageSub=t=>D.pen==='x'&&/gage/.test(t)?'Le gage : '+pick(GAGES):'';
function draw(key,arr){if(!S.bag[key]||!S.bag[key].length)S.bag[key]=arr.map((_,i)=>i).sort(()=>Math.random()-.5);return arr[S.bag[key].pop()]}
function players(){if(S.role!=='local'){const seen=new Set(),o=[];for(const p of peers){const n=p.presence&&typeof p.presence.n==='string'?p.presence.n.slice(0,16):'';if(n&&!seen.has(n)){seen.add(n);o.push(n)}}return o}return D.act.slice()}
const online=()=>S.role==='host';
function newCard(gm){
const pl=players(),a=pick(pl),b=pick(pl.filter(x=>x!==a))||a;S.n++;S.vote=null;D.cards++;D.coins+=2;save();
let g={id:S.n,gm,t:'',s:'',pl,r:'',ph:''};
if(gm==='cl'){const deck=CL.concat(D.own.includes('hard')?PACKS.hard:[],D.own.includes('deb')?PACKS.deb:[]);g.t=fill(draw('cl'+deck.length,deck),a,b);g.s=gageSub(g.t)}
else if(gm==='av'){g.ph='choose';g.a=a;g.b=b;g.t=`${a}, action ou vérité ?`;g.s='Si tu refuses ce qui tombe : '+pen(3)+'.'}
else if(gm==='ja'){g.t='Je n’ai jamais '+draw('ja',JA)+'.';g.s='Ceux qui l’ont déjà fait prennent '+pen(1)+'.'+(D.pen==='x'?' Gage : '+pick(GAGES):'')}
else if(gm==='qp'){g.t='Qui est le plus susceptible de '+draw('qp',QP)+' ?';if(online()){g.v='p';g.s='Votez sur vos téléphones. Le plus désigné prend '+pen(2)+'.'}else g.s='À 3, tout le monde pointe quelqu’un ! Le plus désigné prend '+pen(2)+'.'}
else if(gm==='tp'){const o=draw('tp',TP);g.o=o;g.t='Tu préfères…';if(online()){g.v='ab';g.s='Votez. La minorité prend '+pen(2)+'.'}else g.s='À 3, levez la main pour votre choix. La minorité prend '+pen(2)+'.'}
else if(gm==='uc'){const w=draw('uc',UC),sw=Math.random()<.5,civ=sw?w[1]:w[0],und=sw?w[0]:w[1],spy=pick(pl);g.w={};pl.forEach(p=>g.w[p]=p===spy?und:civ);g.spy=spy;g.ph=online()?'talk':'deal';g.i=0;
g.t=online()?'Regarde ton mot en secret.':'Chacun regarde son mot, en secret.';g.s='Tous ont le même mot sauf un : l’undercover. Chacun dit un mot pour décrire le sien, sans le donner.'}
else if(gm==='ro'){const R2=S.roi;if(!R2.deck.length){R2.deck=[];for(const v of['A',2,3,4,5,6,7,8,9,10,'V','D','R'])for(const s of'♥♦♣♠')R2.deck.push([v,s]);R2.deck.sort(()=>Math.random()-.5);R2.k=0}
const c=R2.deck.pop(),who=pl[R2.turn++%pl.length];g.c=c;if(c[0]==='R'){R2.k++;g.t=R2.k>=4?`4e roi ! ${who} fait le gage des rois et prend ${pen(5)}. Nouvelle manche !`:fill(ROI.R,who,b)+` (${R2.k}/4)`;if(R2.k>=4){R2.deck=[];R2.k=0}}else g.t=fill(ROI[c[0]],who,b);g.s=`Au tour de ${who} · ${R2.deck.length} cartes restantes`}
else if(gm==='bo'){g.ph='ready';g.t='Thème : '+pick(THEMES);g.s='Dis un mot du thème puis passe le téléphone à ta gauche. Quand ça explose, celui qui le tient prend '+pen(3)+'.'}
S.g=g;pushGame();renderPlay();
}
function tally(){const c={};let tot=0;for(const p of peers){const v=p.presence&&p.presence.vote;if(v&&v.r===S.g.id&&(typeof v.t==='string'||typeof v.t==='number')){c[v.t]=(c[v.t]||0)+1;tot++}}return{c,tot}}
function reveal(){const g=S.g;
if(g.gm==='uc'){if(online()&&g.ph==='talk'){g.ph='vote';g.v='p';g.t='Qui est l’undercover ?';g.s='Votez sur vos téléphones.';S.vote=null;pushGame();renderPlay();return}
const w=g.w[g.spy],civ=Object.values(g.w).find(x=>x!==w);let r=`L’undercover était ${g.spy} (mot : ${w}). Les autres avaient : ${civ}.`;
if(online()){const {c}=tally(),mx=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(k=>c[k]===mx);r+=top.length===1&&top[0]===g.spy?` Démasqué ! ${g.spy} prend ${pen(3)}.`:` Raté ! Tout le monde sauf ${g.spy} prend ${pen(2)}.`}
else r+=` S’il a été démasqué, il prend ${pen(3)}. Sinon, tous les autres prennent ${pen(2)}.`;g.r=r;g.ph='res'}
else if(g.v==='p'){const {c}=tally(),mx=Math.max(0,...Object.values(c));if(!mx)g.r='Personne n’a voté : tout le monde prend '+pen(1)+' !';else{const w=Object.keys(c).filter(k=>c[k]===mx);g.r=`${w.join(' et ')} (${mx} vote${mx>1?'s':''}) ${w.length>1?'prennent':'prend'} ${pen(2)}.`+(D.pen==='x'?' Gage : '+pick(GAGES):'')}}
else if(g.v==='ab'){const {c}=tally(),a=c[0]||0,b=c[1]||0;g.r=a===b?`Égalité ${a}-${b} : tout le monde prend ${pen(1)} !`:`${a} contre ${b}. Ceux qui ont choisi « ${a<b?g.o[0]:g.o[1]} » prennent ${pen(2)}.`}
pushGame();renderPlay()}
function pushGame(){if(online()&&R)R.presence({h:1,g:S.g,vote:null}).catch(()=>{})}
function startGame(gm){
if(R&&liveHost)S.role='host';else if(R&&!liveHost){toast('C’est l’hôte de la soirée qui lance les jeux');return}else S.role='local';
if(players().length<2){go('games');toast('Ajoute au moins 2 joueurs');return}
if(gm==='ro')S.roi={deck:[],k:0,turn:0};go('play');newCard(gm)}
$('bPlayBack').onclick=()=>{clearTimeout(S.bombT);if(S.role==='host'){S.g=null;pushGame()}if(S.role==='guest')return go('live');S.g=null;back()};

function renderPlay(){
const g=S.g;if(!g)return;const G=GM[g.gm]||GM.cl,ctl=S.role!=='guest';$('pName').textContent=G[0];refreshCoins();
let body=`<div class="t">${esc(g.t)}</div>`;
if(g.gm==='tp')body=`<div class="t">${esc(g.t)}<div class="duo" style="margin-top:16px;font-size:19px"><div class="s">A · ${esc(g.o[0])}</div><div class="s">B · ${esc(g.o[1])}</div></div></div>`;
if(g.gm==='ro'&&Array.isArray(g.c)){const red='♥♦'.includes(g.c[1]);body=`<div class="pc"><small class="${red?'rd':''}">${esc(g.c[0])}${esc(g.c[1])}</small><span class="${red?'rd':''}">${esc(g.c[0])}</span></div><div class="t" style="font-size:22px">${esc(g.t)}</div>`}
if(g.gm==='bo'&&g.ph==='tick')body=`<svg class="bomb" viewBox="0 0 48 48"><circle cx="22" cy="28" r="15" fill="#161616" stroke="#fff" stroke-width="2"/><path d="M31 15l6-6" stroke="#fff" stroke-width="4"/><path d="M39 4l2 5 5 1-5 2-1 5-2-5-5-1 5-2z" fill="#ffd25e"/></svg><div class="t">${esc(g.t)}</div>`;
if(g.gm==='bo'&&g.ph==='boom')body=`<div class="t" style="font-family:Unbounded;font-size:56px;text-align:center">BOUM !</div>`;
if(g.gm==='uc'&&g.ph==='deal'&&g.i<g.pl.length)body=`<div class="t">Passe le téléphone à <u>${esc(g.pl[g.i])}</u></div>`+(g.show?`<div class="word">${esc(g.w[g.pl[g.i]])}</div>`:'');
if(g.gm==='uc'&&S.role!=='local'&&(g.ph==='talk'||g.ph==='vote')&&g.w&&g.w[me()])body+=`<button class="btn ghost" id="ucShow" style="color:#fff">${S.ucOpen?'Ton mot : '+esc(g.w[me()])+' (touche pour cacher)':'Touche pour voir ton mot en secret'}</button>`;
const key=g.id+g.ph+(g.show?1:0)+(S.ucOpen?1:0);
if($('pCard').dataset.k!==key){$('pCard').dataset.k=key;$('pCard').innerHTML=`<div class="card" style="background:linear-gradient(155deg,${G[2]},${G[3]})"><span class="k">${esc(G[0])}</span>${body}${g.s?`<div class="s">${esc(g.s)}</div>`:''}</div>`}
let c='';
if(g.v&&!g.r){const mine=S.vote&&S.vote.r===g.id?S.vote.t:null,opts=g.v==='ab'?[[0,'A · '+g.o[0]],[1,'B · '+g.o[1]]]:(g.pl||[]).map(n=>[n,n]);
c+='<h3 style="font-size:16px;margin:0 0 8px">Ton vote</h3><div class="votes">'+opts.map(([v,l])=>`<button class="btn" data-v="${esc(v)}" aria-pressed="${String(v)===String(mine)}">${esc(l)}</button>`).join('')+'</div>';
if(ctl){const {tot}=tally();c+=`<p class="sm mut">${tot} vote${tot>1?'s':''} sur ${(g.pl||[]).length}</p><button class="btn" data-a="reveal">Révéler</button>`}else c+=`<p class="sm mut" style="text-align:center">${mine!=null?'Vote envoyé, on attend les autres…':'Choisis !'}</p>`}
if(g.r)c+=`<div class="res">${esc(g.r)}</div>`;
if(ctl&&!(g.v&&!g.r)){
if(g.gm==='av'&&g.ph==='choose')c+='<div class="duo"><button class="btn" data-a="act" style="background:#ff7a1a">Action</button><button class="btn" data-a="ver" style="background:#2f6bff">Vérité</button></div>';
else if(g.gm==='uc'&&g.ph==='deal'&&g.i<g.pl.length)c+=g.show?'<button class="btn" data-a="hidep">Cacher et passer</button>':'<button class="btn" data-a="showw">Voir mon mot</button>';
else if(g.gm==='uc'&&g.ph==='deal')c+='<p class="sm mut">Tout le monde a vu son mot. Faites un tour de mots, discutez, puis votez à main levée.</p><button class="btn" data-a="reveal">Révéler l’undercover</button>';
else if(g.gm==='uc'&&g.ph==='talk')c+='<button class="btn" data-a="reveal">Passer au vote</button>';
else if(g.gm==='bo'&&g.ph==='ready')c+='<button class="btn" data-a="fuse">Allumer la mèche</button>';
else if(g.gm==='bo'&&g.ph==='tick')c+='<p class="sm mut" style="text-align:center">Elle peut exploser à tout moment…</p>';
else c+=`<button class="btn" data-a="next">${g.gm==='ro'?'Tirer une carte':'Carte suivante'}</button>`}
if(!ctl&&!g.v&&!g.r)c+='<p class="sm mut" style="text-align:center">L’hôte passe à la suite.</p>';
if(!ctl&&g.gm==='bo')c+='<p class="sm mut" style="text-align:center">La bombe tourne sur le téléphone de l’hôte.</p>';
$('pCtl').innerHTML=c;
}
$('pCard').onclick=e=>{if(e.target.closest('#ucShow')){S.ucOpen=!S.ucOpen;renderPlay()}};
$('pCtl').onclick=e=>{const v=e.target.closest('[data-v]');if(v&&R&&S.g){const raw=v.dataset.v;S.vote={r:S.g.id,t:S.g.v==='ab'?+raw:raw};R.presence({vote:S.vote}).catch(()=>{});renderPlay();return}
const b=e.target.closest('[data-a]');if(!b||!S.g)return;const a=b.dataset.a,g=S.g;
if(a==='next'){S.ucOpen=false;newCard(g.gm)}else if(a==='reveal')reveal();
else if(a==='act'||a==='ver'){g.ph='done';g.t=g.a+' · '+(a==='act'?'Action : ':'Vérité : ')+fill(a==='act'?draw('act',ACT):draw('ver',VER),g.a,g.b);pushGame();renderPlay()}
else if(a==='showw'){g.show=1;renderPlay()}else if(a==='hidep'){g.show=0;g.i++;renderPlay()}
else if(a==='fuse'){g.ph='tick';pushGame();renderPlay();S.bombT=setTimeout(()=>{g.ph='boom';g.r='Celui qui tient le téléphone prend '+pen(3)+'.'+(D.pen==='x'?' Gage : '+pick(GAGES):'');try{navigator.vibrate&&navigator.vibrate([300,100,300])}catch(e){}pushGame();renderPlay()},12000+Math.random()*33000)}};

/* ---------- écran jeux ---------- */
$('gGrid').innerHTML=Object.entries(GM).map(([k,g])=>`<button class="gt" data-play="${k}" style="background:linear-gradient(155deg,${g[2]},${g[3]})"><svg viewBox="0 0 48 48">${g[4]}</svg><b>${g[0]}</b><span>${g[1]}</span></button>`).join('');
function refreshGames(){const live=R&&liveHost;$('plBox').classList.toggle('hide',!!live);$('gLive').classList.toggle('hide',!live);
const all=[...new Set([me(),...D.squad])];if(!D.act.length&&D.me.n)D.act=[me()];
$('plChips').innerHTML=all.map(n=>`<button class="chip" data-ch="${esc(n)}" aria-pressed="${D.act.includes(n)}">${esc(n)}</button>`).join('');
$('plNote').textContent=`${D.act.length} joueur${D.act.length>1?'s':''} sélectionné${D.act.length>1?'s':''}. Minimum 2.`;
document.querySelectorAll('[data-pen]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pen===D.pen))}
$('plChips').onclick=e=>{const b=e.target.closest('[data-ch]');if(!b)return;const n=b.dataset.ch;D.act=D.act.includes(n)?D.act.filter(x=>x!==n):[...D.act,n];save();refreshGames()};
const addP=()=>{const n=$('plAdd').value.trim().slice(0,16);if(n){if(!D.squad.includes(n)&&n!==me())D.squad.push(n);if(!D.act.includes(n))D.act.push(n);save()}$('plAdd').value='';refreshGames()};
$('bPlAdd').onclick=addP;$('plAdd').onkeydown=e=>{if(e.key==='Enter')addP()};
document.querySelectorAll('[data-pen]').forEach(b=>b.onclick=()=>{D.pen=b.dataset.pen;save();refreshGames()});

/* ---------- soirée en direct ---------- */
function liveData(){const m=model(),now=Date.now(),c=[];for(let i=12;i>=0;i--){const t=now-i*9e5;let v=0;for(const p of m.pts)if(p[0]<=t)v=p[1];c.push(+v.toFixed(2))}return{n:me(),b:+m.cur.toFixed(2),p:+m.peak.toFixed(2),d:m.n,c}}
function pushLive(){if(R)R.presence(liveData()).catch(()=>{})}
async function joinLive(code,host){if(!room)return toast('Le mode en ligne n’est pas dispo ici');if(!D.me.n){go('profil');return toast('Choisis d’abord ton prénom')}
try{R=await room.join('vrille-'+code.toLowerCase())}catch(e){return toast('Impossible de rejoindre')}
liveHost=host;liveCode=code;S.role=host?'local':'guest';
R.onPeers(ch=>{peers=ch.peers;onRoom()},()=>{});await R.presence(Object.assign(liveData(),host?{h:1,g:null}:{})).catch(()=>{});go('live');refreshLive()}
function onRoom(){
if(!liveHost){const h=peers.find(p=>p.presence&&p.presence.h===1),g=h&&h.presence.g&&typeof h.presence.g==='object'?h.presence.g:null;
if(g&&GM[g.gm]){const was=S.g&&S.g.id;S.g=g;S.role='guest';if(!$('v-play').classList.contains('on'))go('play');if(was!==g.id)S.ucOpen=false;renderPlay()}
else if(S.g){S.g=null;if($('v-play').classList.contains('on'))go('live')}}
else if(S.g&&S.role==='host'&&$('v-play').classList.contains('on'))renderPlay();
if($('v-live').classList.contains('on'))refreshLive();if($('v-amis').classList.contains('on'))refreshAmis()}
function spark(c){if(!Array.isArray(c))return'';const mx=Math.max(.5,...c),pts=c.map((v,i)=>`${(i*84/(c.length-1||1)).toFixed(1)},${(32-30*(+v||0)/mx).toFixed(1)}`).join(' ');return`<svg class="spark" viewBox="0 0 84 34"><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/></svg>`}
function refreshLive(){const on=!!R;$('liveOff').classList.toggle('hide',on);$('liveOn').classList.toggle('hide',!on);if(!on)return;
$('lvCode').textContent=liveCode;$('bLiveGames').classList.toggle('hide',!liveHost);$('lvGuest').classList.toggle('hide',liveHost);
const ps=peers.filter(p=>p.presence&&typeof p.presence.n==='string').map(p=>({n:p.presence.n.slice(0,16),b:+p.presence.b||0,d:+p.presence.d||0,c:p.presence.c,me:p.sameTab})).sort((a,b)=>b.b-a.b);
$('lvList').innerHTML=ps.map((p,i)=>{const [st,col]=status(p.b);return`<li><b style="width:22px">${i+1}</b><div class="grow"><b>${esc(p.n)}</b>${p.me?'<span class="you">toi</span>':''}<div class="sm" style="color:${col}">${fmt(p.b)} g/L · ${st} · ${p.d} verre${p.d>1?'s':''}</div><div class="bar"><i style="width:${Math.min(100,p.b*50)}%;background:${col}"></i></div></div>${spark(p.c)}</li>`}).join('')||'<li class="mut sm">On attend tes potes…</li>'}
$('bLiveNew').onclick=()=>joinLive(Array.from({length:4},()=>pick('ABCDEFGHJKLMNPQRSTUVWXYZ')).join(''),true);
const codeJoin=id=>{const c=$(id).value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c))return toast('Le code fait 4 lettres');joinLive(c,false)};
$('bLiveJoin').onclick=()=>codeJoin('liveCode');$('bEvJoin').onclick=()=>codeJoin('evCode');
$('bLiveGames').onclick=()=>go('games');
$('bLiveQuit').onclick=()=>{if(R){R.leave().catch(()=>{});R=null}peers=[];liveHost=false;S.role='local';S.g=null;refreshLive()};
setInterval(()=>{refreshTaux();pushLive();if(S.g&&S.g.v&&!S.g.r&&S.role==='host')renderPlay()},30000);

/* ---------- soirées ---------- */
let evTab='mine';
document.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{evTab=b.dataset.ev;refreshEv()});
$('bEvNew').onclick=()=>{evTab='mine';refreshEv();$('evForm').classList.remove('hide');$('evN').focus()};
$('evCancel').onclick=()=>$('evForm').classList.add('hide');
$('evForm').onsubmit=e=>{e.preventDefault();D.ev.push({id:Date.now(),n:$('evN').value.trim(),d:$('evD').value,l:$('evL').value.trim()});save();$('evForm').reset();$('evForm').classList.add('hide');toast('Soirée créée');refreshEv()};
$('evMine').onclick=e=>{const d=e.target.closest('[data-evd]');if(d){D.ev=D.ev.filter(x=>String(x.id)!==d.dataset.evd);save();refreshEv()}if(e.target.closest('[data-evgo]'))go('live')};
function refreshEv(){document.querySelectorAll('[data-ev]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ev===evTab));$('nEv').textContent=D.ev.length;
$('evMine').classList.toggle('hide',evTab!=='mine');$('evJoin').classList.toggle('hide',evTab!=='join');$('evSquad').classList.toggle('hide',evTab!=='squad');
const ev=D.ev.slice().sort((a,b)=>a.d.localeCompare(b.d));
$('evMine').innerHTML=ev.length?ev.map(x=>{const d=new Date(x.d);return`<div class="panel ev"><div class="d">${d.getDate()}<small>${d.toLocaleDateString('fr-FR',{month:'short'})}</small></div><div class="grow"><b>${esc(x.n)}</b><div class="sm mut">${hm(d)}${x.l?' · '+esc(x.l):''}</div></div><button class="xb" data-evgo="1" aria-label="Lancer en direct">▶</button><button class="xb" data-evd="${x.id}" aria-label="Supprimer">×</button></div>`}).join(''):`<div class="sc"><div class="ic"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div><b style="font-size:20px">Aucune soirée planifiée</b><p class="mut">Appuie sur + pour créer ta première soirée.</p></div>`;
$('evSquad').innerHTML=`<div class="panel"><ul class="list">${D.squad.map(n=>`<li><span class="av" style="width:40px;height:40px">${esc(n[0]||'?').toUpperCase()}</span><span class="grow">${esc(n)}</span></li>`).join('')||'<li class="mut sm">Ajoute ta squad dans l’onglet Amis.</li>'}</ul></div>`}

/* ---------- boutique ---------- */
const SHOP=[['nuit','Thème Nuit','#8f86ff',0,'skin'],['feu','Thème Feu','#ff6a3d',50,'skin'],['ocean','Thème Océan','#2fd0e0',50,'skin'],['rose','Thème Rose','#ff5fae',50,'skin'],['deb','Pack Débile','#ffb627',80,'pack'],['hard','Pack Hardcore','#e0283f',120,'pack']];
function refreshShop(){$('shop').innerHTML=SHOP.map(([id,n,c,p,t])=>{const own=D.own.includes(id),act=t==='skin'&&D.skin===id;return`<div class="it"><div class="sw" style="background:linear-gradient(135deg,${c},#151a33)"></div><b>${n}</b><span class="sm mut">${t==='pack'?'+6 cartes dans Classique':'Change la couleur de l’appli'}</span><button class="btn${own&&!act?' ghost':''}" data-buy="${id}" ${act||(own&&t==='pack')?'disabled':''}>${act?'Utilisé':own?(t==='pack'?'Débloqué':'Utiliser'):p+' pièces'}</button></div>`}).join('')}
$('shop').onclick=e=>{const b=e.target.closest('[data-buy]');if(!b)return;const it=SHOP.find(x=>x[0]===b.dataset.buy);if(!D.own.includes(it[0])){if(D.coins<it[3])return toast(`Il te manque ${it[3]-D.coins} pièces`);D.coins-=it[3];D.own.push(it[0]);toast(it[1]+' débloqué !')}if(it[4]==='skin'){D.skin=it[0];applySkin()}save();refreshShop();refreshCoins()};
function applySkin(){document.documentElement.dataset.skin=D.skin}
function refreshCoins(){document.querySelectorAll('.cn').forEach(e=>e.textContent=D.coins)}

/* ---------- amis & profil ---------- */
const addF=()=>{const n=$('frAdd').value.trim().slice(0,16);if(n&&!D.squad.includes(n)){D.squad.push(n);save()}$('frAdd').value='';refreshAmis()};
$('bFrAdd').onclick=addF;$('frAdd').onkeydown=e=>{if(e.key==='Enter')addF()};
$('frList').onclick=e=>{const b=e.target.closest('[data-fr]');if(b){const n=b.dataset.fr;D.squad=D.squad.filter(x=>x!==n);D.act=D.act.filter(x=>x!==n);save();refreshAmis()}};
function refreshAmis(){$('frList').innerHTML=D.squad.map(n=>`<li><span class="av" style="width:40px;height:40px">${esc((n[0]||'?').toUpperCase())}</span><span class="grow">${esc(n)}</span><button class="xb" data-fr="${esc(n)}" aria-label="Retirer">×</button></li>`).join('')||'<li class="mut sm">Ajoute tes potes pour les retrouver dans les jeux.</li>';
const on=peers.filter(p=>!p.sameTab&&p.presence&&typeof p.presence.n==='string');$('frLive').innerHTML=R?(on.map(p=>`<li><span class="av" style="width:40px;height:40px;background:#16b26b">${esc((p.presence.n[0]||'?').toUpperCase())}</span><span class="grow">${esc(p.presence.n.slice(0,16))}</span><span class="sm mut">${fmt(+p.presence.b||0)} g/L</span></li>`).join('')||'<li class="mut sm">Personne d’autre pour l’instant.</li>'):'<li class="mut sm">Lance une soirée en direct depuis l’accueil.</li>'}
$('bCopy').onclick=()=>{const u=location.origin+location.pathname+(R&&liveCode?'#join-'+liveCode:''),t=`On joue à « Ça part en vrille » ce soir ! Gratuit, sans compte : ${u}`+(R&&liveCode?` (code ${liveCode})`:'');navigator.clipboard.writeText(t).then(()=>toast('Message copié')).catch(()=>toast('Copie impossible ici'))};
$('pf').onsubmit=e=>{e.preventDefault();const old=D.me.n;D.me.n=$('pfN').value.trim().slice(0,16);D.me.w=Math.min(200,Math.max(35,+$('pfW').value||70));D.me.s=$('pfS').value;if(old&&old!==D.me.n)D.act=D.act.map(x=>x===old?D.me.n:x);if(D.me.n&&!D.act.includes(D.me.n))D.act.unshift(D.me.n);save();$('pfOk').classList.remove('hide');setTimeout(()=>$('pfOk').classList.add('hide'),1500);refreshProfil();pushLive()};
function refreshProfil(){const n=D.me.n,i=(n[0]||'?').toUpperCase();$('hAv').textContent=i;$('pAv').textContent=i;$('pNm').textContent=n||'Choisis ton prénom';$('pfN').value=n;$('pfW').value=D.me.w;$('pfS').value=D.me.s;$('stC').textContent=D.cards;$('stE').textContent=D.ev.length;$('stP').textContent=D.peak?fmt(D.peak)+' g/L':'—';refreshCoins()}

function refresh(v){refreshTaux();refreshCoins();if(v==='games')refreshGames();if(v==='live')refreshLive();if(v==='soirees')refreshEv();if(v==='shop')refreshShop();if(v==='amis')refreshAmis();if(v==='profil')refreshProfil()}
applySkin();refreshProfil();go('home');if(!D.me.n)setTimeout(()=>{go('profil');toast('Commence par ton prénom')},400);

const off=m=>{$('roomMsg').textContent=m;$('bLiveNew').disabled=true;$('bLiveJoin').disabled=true};
/* Salle en ligne sans compte : serveur MQTT public, messages "retenus" = présence de chacun */
const BROKER=(new URLSearchParams(location.search).get('broker'))||'wss://broker.hivemq.com:8884/mqtt';
const NS='caparten-vrille/v1/';
const myId=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
room=window.mqtt?{join:name=>new Promise((ok,ko)=>{
const base=NS+name+'/p/',mine=base+myId,map=new Map(),hs=new Set();let st={},tm=null,dead=false;
const c=window.mqtt.connect(BROKER,{clientId:'v'+myId+Math.random().toString(36).slice(2,6),clean:true,reconnectPeriod:2000,connectTimeout:10000,keepalive:30,will:{topic:mine,payload:'',retain:true,qos:1}});
const emit=()=>{const now=Date.now(),arr=[];for(const [id,v] of map){if(id===myId||now-(v.ts||0)<9e4)arr.push({peer:id,sameTab:id===myId,isMe:id===myId,presence:v})}const ch={peers:arr};peersNow=arr;hs.forEach(f=>{try{f(ch)}catch(e){}})};
let peersNow=[];
const send=()=>{tm=null;if(!dead&&c.connected)c.publish(mine,JSON.stringify(Object.assign({},st,{ts:Date.now()})),{retain:true,qos:1})};
const R2={presence(p){for(const k in p){if(p[k]===null)delete st[k];else st[k]=p[k]}map.set(myId,Object.assign({},st,{ts:Date.now()}));emit();if(!tm)tm=setTimeout(send,120);return Promise.resolve()},
onPeers(f){hs.add(f);setTimeout(()=>f({peers:peersNow}),0);return()=>hs.delete(f)},peers:()=>peersNow,connected:()=>c.connected,
leave(){dead=true;clearInterval(hb);clearInterval(gc);return new Promise(r=>{try{c.publish(mine,'',{retain:true,qos:1},()=>{c.end(true);r()})}catch(e){r()}setTimeout(r,1500)})}};
const hb=setInterval(send,25000),gc=setInterval(emit,15000);
let first=true;
c.on('connect',()=>{c.subscribe(base+'+',{qos:1});send();if(first){first=false;ok(R2)}});
c.on('message',(t,buf)=>{const id=t.slice(base.length);if(!buf.length){map.delete(id)}else{try{const v=JSON.parse(buf.toString());if(v&&typeof v==='object'&&!Array.isArray(v))map.set(id,v)}catch(e){}}if(id!==myId||!buf.length)emit()});
c.on('error',()=>{if(first){first=false;dead=true;c.end(true);ko(new Error('net'))}});
setTimeout(()=>{if(first){first=false;dead=true;c.end(true);ko(new Error('timeout'))}},15000);
addEventListener('pagehide',()=>{if(!dead)try{c.publish(mine,'',{retain:true,qos:0})}catch(e){}});
})}:null;
if(room)$('roomMsg').textContent='Gratuit et sans compte : tes potes ouvrent le lien du jeu et tapent ton code.';else off('Connexion impossible. Les jeux sur un téléphone marchent quand même.');
const hm2=location.hash.match(/^#join-([A-Z]{4})$/);if(hm2&&room&&D.me.n){$('liveCode').value=hm2[1];setTimeout(()=>joinLive(hm2[1],false),300)}else if(hm2){$('liveCode').value=hm2[1];$('evCode').value=hm2[1]}
}
