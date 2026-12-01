(()=>{
  const d=document,R=d.documentElement,C=R.classList,anime=C.contains('js');
  const dock=d.getElementById('dock'),book=d.getElementById('reserver'),titre=d.querySelector('.titre');
  // bouton flottant (téléphone) : il prend le relais des boutons du titre dès qu'on défile, sauf devant la réservation
  const cartes=[...d.querySelectorAll('main>.carte')];
  let resa=false;const maj=()=>dock.classList.toggle('on',C.contains('loin')&&!resa);
  if('IntersectionObserver' in window){
    new IntersectionObserver(e=>{resa=e[0].isIntersecting;maj()}).observe(book);
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
    cartes.forEach(c=>io.observe(c));
  }else cartes.forEach(c=>c.classList.add('vu'));

  const T=[...d.querySelectorAll('.toile')].map(s=>({s,imp:[...s.querySelectorAll('.o')],rest:[...s.querySelectorAll('path:not(.o)')],n0:+s.dataset.n0,cur:0}));
  const vue=()=>T.find(t=>t.s.getBoundingClientRect().width>0)||T[0];

  // le titre est écrit sur la toile : les zones qu'il recouvre restent vierges tant qu'il est affiché
  let res=[],vague=false;
  const reserve=()=>{
    res.forEach(p=>p.classList.remove('r'));res=[];
    const t=vue(),n=new Map();
    titre.querySelectorAll('.ecrit').forEach(e=>{const g=d.createRange();g.selectNodeContents(e);
      for(const b of g.getClientRects())for(let y=b.top+2;y<=b.bottom-3;y+=7)for(let x=b.left-4;x<=b.right+4;x+=10){
        const z=d.elementsFromPoint(x,y).find(q=>q.parentNode===t.s);if(z)n.set(z,(n.get(z)||0)+1)}});
    n.forEach((k,z)=>{if(k>1){vague||z.classList.add('r');res.push(z)}});
  };
  // un lot de zones ne change jamais d'un bloc : elles partent en rafale, à intervalles irréguliers
  const delai=(z,ms)=>z.style.setProperty('--d',(ms|0)+'ms');
  const rafale=(zs,duree,t)=>{const g=Math.min(46,duree/Math.max(1,zs.length));t=t||0;zs.forEach(z=>{t+=g*(.25+2.6*Math.random()**2.2)*(Math.random()<.1?3:1);delai(z,t)})};
  // dès qu'on défile, le titre s'efface et la peinture reprend sa place ; il revient quand on remonte
  const loin=()=>{const v=scrollY>innerHeight*.14;
    if(v!==C.contains('loin')){const zs=[...vue().s.querySelectorAll('.g,.r')];
      // dans l'ordre de la toile, pour qu'une zone déjà peinte ne vienne jamais foncer le contour d'une voisine encore vierge
      if(v&&anime)rafale(zs,1300,120);else rafale(zs.reverse(),220);
      C.toggle('loin',v)}
    maj()};
  titre.addEventListener('focusin',()=>{if(C.contains('loin'))scrollTo({top:0})});
  // liens internes (« Réserver », « Comment ça se passe »…) : la section arrive centrée si elle tient dans l'écran, sinon avec une marge en haut
  const doux=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aligne=(cible,anim)=>{const b=cible.getBoundingClientRect(),marge=Math.max(24,innerHeight*.04),libre=innerHeight-b.height;
    scrollTo({top:Math.max(0,scrollY+b.top-(libre>2*marge?libre/2:marge)),behavior:anim&&doux?'smooth':'instant'})};
  const section=id=>id&&id!=='contenu'&&d.getElementById(id);
  const vise=c=>{if(!c.hasAttribute('tabindex'))c.setAttribute('tabindex','-1');c.focus({preventScroll:true})};
  // les liens internes ne changent jamais l'adresse : un rafraîchissement ne fait donc pas défiler la page tout seul
  d.querySelectorAll('a[href^="#"]').forEach(a=>{const id=a.getAttribute('href').slice(1),cible=section(id);
    a.addEventListener('click',e=>{e.preventDefault();
      if(cible){aligne(cible,true);vise(cible)}
      else if(id==='contenu'){const m=d.getElementById('contenu');m.scrollIntoView({behavior:'instant'});vise(m)}
      else scrollTo({top:0,behavior:doux?'smooth':'instant'})})});
  // lien partagé avec l'adresse d'une section (#reserver…) : même placement qu'après un clic, puis l'adresse redevient propre
  const brut=decodeURIComponent(location.hash.slice(1)),arrivee=section(brut);
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  if(arrivee){if('scrollRestoration' in history)history.scrollRestoration='manual';
    const placer=()=>requestAnimationFrame(()=>aligne(arrivee,false));
    if(d.readyState==='complete')placer();else addEventListener('load',placer);
    if(d.fonts&&d.fonts.ready)d.fonts.ready.then(placer)}
  let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(reserve,180)});
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(reserve);
  reserve();loin();
  if(!anime){addEventListener('scroll',loin,{passive:true});return}

  // la toile : un seul mécanisme de remplissage. Le défilement peint, du sujet vers les bords, à mesure du chemin parcouru ;
  // le pinceau peint la zone survolée. Quand plus rien ne bouge, tout se délave ; un geste arrête l'effacement, sans rien repeindre d'office.
  const pose=p=>T.forEach(t=>{const n=Math.round(t.n0+p*(t.rest.length-t.n0));
    if(n>t.cur){const zs=t.rest.slice(t.cur,n);
      if(zs.length>3)rafale(zs,1300);else zs.forEach(z=>delai(z,Math.random()*260));
      zs.forEach(z=>z.classList.add('on'))}
    else for(let i=n;i<t.cur;i++){delai(t.rest[i],0);t.rest[i].classList.remove('on')}
    t.cur=n});
  const depart=t=>{t.imp.forEach(p=>p.classList.add('on'));t.rest.forEach((p,i)=>p.classList.toggle('on',i<t.n0));t.cur=t.n0};
  const course=()=>Math.max(1,(R.scrollHeight-innerHeight)*.8);
  let P=0,but=0,raf=0,repos=0,delave=0,pret=false,yy=0;const libres=[];
  const pas=()=>{raf=0;if(P<but){P=Math.min(but,P+Math.max(.007,(but-P)*.07));pose(P);raf=requestAnimationFrame(pas)}};
  const peins=()=>{if(!raf&&P<but)raf=requestAnimationFrame(pas)};

  // après une minute sans rien : les zones du bord redeviennent blanches, une à une, jusqu'au prochain geste
  const arret=()=>{clearInterval(delave);delave=0;C.remove('veille')};
  const efface=()=>{const z=libres.pop();if(z){delai(z,0);z.classList.remove(z.classList.contains('m')?'m':'on')}else if(P>0){P=Math.max(0,P-.012);but=P;pose(P)}else arret()};
  const veille=()=>{clearTimeout(repos);repos=setTimeout(()=>{if(!delave){C.add('veille');delave=setInterval(efface,750)}},60000)};
  const geste=()=>{if(!pret)return;if(delave)arret();veille()};
  const defile=()=>{const y=scrollY;if(pret){but=Math.min(1,Math.max(but,P)+Math.abs(y-yy)/course());peins();geste()}yy=y};
  // la vapeur : sa densité retombe puis remonte, à un rythme qui change d'une fois à l'autre. Chaque zone d'une volute va de sa
  // propre pâleur à une teinte limite qui lui est propre (un rien au-dessus du bois ou de la tasse qu'il y a derrière) : deux zones
  // voisines ne se calent jamais sur la même valeur. Chacune suit avec son petit décalage, et elles se rallument en rafale, de bas en haut.
  const vapeur=()=>{const V=[],S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
    T.forEach(t=>{const g={};t.s.querySelectorAll('[data-e]').forEach(p=>(g[p.dataset.v]=g[p.dataset.v]||[]).push(p));
      Object.values(g).forEach(zs=>{const ys=zs.map(p=>{const q=p.getBBox();return q.y+q.height/2}),bas=Math.max(...ys),h=bas-Math.min(...ys)||1;
        V.push({t0:performance.now()-1900*V.length,T:7000,prof:1,zs:zs.map((p,i)=>{const o=getComputedStyle(p).color.match(/\d+/g).map(Number),e=p.dataset.e,f=.08+.17*((i*.618+.27)%1);
          return {p,o,s:[0,2,4].map((k,n)=>{const c=parseInt(e.substr(k,2),16);return c+(o[n]-c)*f}),h:(bas-ys[i])/h,j:0,c:''}})})})});
    setInterval(()=>{const m=performance.now();V.forEach(v=>{let f=(m-v.t0)/v.T;
      if(f>=1){v.t0=m;v.T=5600+4100*Math.random();v.prof=.5+.5*Math.random();v.zs.forEach(z=>z.j=(Math.random()-.5)*.11);f=0}
      v.zs.forEach(z=>{const x=f-.15*z.h-z.j,a=1-v.prof*S(.24,.44,x)*(1-S(.56,.67,x)),c=a>.995?'':'rgb('+z.s.map((s,n)=>Math.round(s+(z.o[n]-s)*a))+')';
        if(c!==z.c){z.c=c;z.p.style.color=c}})})},380)};

  // le chat dort en boule : son flanc se soulève et retombe une vingtaine de fois par minute, le rythme d'un chat adulte endormi
  // (une inspiration, une expiration plus longue, une courte pause ; chaque cycle dure un rien de plus ou de moins que le précédent).
  // Seul le haut du tronc respire : la tête, les oreilles, les pattes et la cuisse ne bougent pas. Quand le flanc monte, son pelage
  // reçoit un peu plus de la lumière du feu : chaque zone va vers la teinte de la zone plus claire qui la touche, sans l'atteindre,
  // le milieu d'abord ; celles du pourtour suivent avec retard et retombent les premières. Aucune teinte étrangère à la peinture.
  // SOUFFLE : pour chaque toile, [rang de la zone, part du chemin vers la teinte voisine, retard] en centièmes, puis cette teinte.
  const SOUFFLE=[[[145,50,13,"774325"],[176,60,37,"613923"],[177,60,39,"503422"],[186,60,68,"402E21"]],[[103,60,77,"613923"],[131,60,60,"613923"],[141,50,57,"774325"],[161,60,42,"503422"],[173,31,33,"774325"],[213,60,5,"613923"],[215,60,29,"613923"],[217,60,31,"503422"],[222,50,28,"774325"],[223,60,50,"613923"],[227,60,43,"613923"]]];
  const souffle=()=>{if(!R.animate)return;
    const S=x=>x*x*(3-2*x),N=18;
    const niv=u=>u<.37?S(u/.37):u<.88?1-S(((u-.37)/.51)**.8):0;      // 0 : poumons au repos, 1 : pleins
    const Z=T.map((t,i)=>{const ps=t.s.querySelectorAll('path');
      return SOUFFLE[i].flatMap(([k,w,h,c])=>{const p=ps[k];if(!p||!p.classList.contains('o'))return [];
        const o=getComputedStyle(p).color.match(/\d+/g).map(Number);
        return [{p,o,s:o.map((v,n)=>(parseInt(c.substr(2*n,2),16)-v)*w*.01),h:h*.004}]})});
    const cycle=()=>{const D=2900*(.93+.14*Math.random()),a=.86+.14*Math.random();
      if(!d.hidden)Z[T.indexOf(vue())].forEach(z=>{const kf=[];
        for(let j=0;j<=N;j++){const u=.88*j/N,l=a*Math.min(1,Math.max(0,(niv(u)-z.h)/(1-z.h)));
          kf.push({offset:u,color:'rgb('+z.o.map((c,n)=>Math.round(c+z.s[n]*l))+')'})}
        kf.push({offset:1,color:kf[0].color});
        z.p.animate(kf,{duration:D,easing:'steps('+Math.round(D/60)+',end)'})});
      setTimeout(cycle,D)};
    cycle()};

  // à l'ouverture : la toile vierge, une vague de couleur qui vient des bords vers le centre, puis repart du centre et ne laisse peints que les éléments de départ
  const fin=()=>{C.remove('vague');C.add('prete');pret=true;yy=scrollY;but=Math.min(1,yy/course());peins();veille();vapeur();souffle()};
  // l'ouverture : toute la toile se peint dans l'ordre d'un peintre (tracé à la main au pinceau : la face du chat d'abord,
  // lentement, puis de plus en plus vite), puis se décolore rapidement en sens inverse en ne gardant que les objets du départ.
  // Les zones réservées au titre se peignent aussi pendant l'ouverture, puis s'effacent avec les autres.
  // ORDRE : rangs des zones (position du <path> dans chaque toile). À refaire si les zones de la toile changent
  // (outil : outils/visuels, page d'exercice « Ordre de peinture » ; copies dans outils/sources/ordre-tL.json et ordre-tP.json).
  const ORDRE={"tL":[184,189,172,179,192,195,178,194,183,187,196,188,200,198,205,210,208,212,211,185,180,174,169,175,201,199,193,190,203,206,204,207,177,186,191,182,214,213,215,209,308,176,160,173,103,145,125,96,86,137,152,146,123,163,143,161,167,65,168,122,134,113,110,78,26,29,100,47,171,162,216,218,352,217,197,202,225,99,346,15,224,222,221,337,1,324,312,310,338,2,25,28,38,40,64,339,36,74,30,319,81,55,322,328,320,85,46,57,87,58,101,73,93,327,374,67,43,10,4,95,303,304,104,82,41,362,60,17,14,219,0,332,385,345,106,344,386,318,377,309,314,156,159,165,109,112,158,151,132,116,135,149,154,144,150,127,141,153,166,164,157,148,62,124,170,181,133,316,147,138,228,107,226,136,220,115,97,111,92,118,98,84,102,88,108,39,59,91,77,53,54,18,35,23,8,13,48,37,11,32,16,3,56,61,51,71,75,76,68,80,83,27,359,353,379,354,375,363,360,355,366,372,357,335,371,370,381,326,376,334,383,323,325,52,117,307,142,306,94,128,79,105,114,42,44,20,45,331,89,49,7,5,21,6,19,351,24,350,315,9,343,373,313,12,22,31,305,50,69,63,90,119,140,66,34,72,33,70,131,129,126,120,121,130,139,155,230,229,330,329,240,231,232,235,238,252,244,250,254,258,259,267,264,262,277,284,283,280,255,269,257,294,298,288,261,295,281,263,275,265,245,246,236,247,251,276,272,297,287,291,278,273,289,296,266,271,270,274,243,239,249,242,234,233,223,237,227,241,253,248,256,260,361,365,388,369,317,342,311,321,390,382,348,349,394,398,400,395,279,286,282,290,285,299,336,378,404,399,401,380],"tP":[78,92,72,62,65,82,101,104,112,71,79,83,44,48,122,252,253,296,250,294,41,17,15,28,13,21,33,9,26,47,42,35,261,85,99,108,94,114,123,128,147,169,163,138,157,18,251,22,269,19,24,8,5,1,254,12,4,3,73,57,161,103,76,141,93,131,151,173,213,204,217,222,215,186,156,179,165,139,195,160,148,129,153,182,171,166,180,193,196,200,207,216,219,224,223,227,272,228,276,220,209,281,279,280,262,283,46,81,32,312,59,258,64,313,87,34,318,113,311,249,51,58,331,96,115,61,66,120,264,185,288,155,170,162,174,335,178,194,275,187,338,177,183,172,167,164,168,198,202,201,214,211,263,212,290,298,302,315,199,210,340,349,342,348,285,303,321,337,70,86,20,40,60,69,37,56,52,14,11,25,10,6,7,29,2,0,16,257,299,305,301,50,282,30,31,319,53,23,38,39,27,97,43,54,36,49,80,68,45,74,67,63,90,75,95,84,89,106,124,125,135,126,145,121,143,117,133,152,149,142,159,98,146,107,100,91,102,77,88,308,322,323,351,293,332,333,291,317,289,316,274,354,300,309,306,304,205,231,238,236,265,324,267,243,271,268,277,266,244,242,239,345,246,240,245,347,230,233,320,241,237,232,327,234,235,247,229,218,208,188,192,326,158,310,154,184,137,273,118,109,297,105,292,110,111,116,127,132,140,150,284,181,197,203,221,206,225,226,189,190,191,130,144,136,278,260,259,119,134,255,270,330,364,339,350,366,355,358,372,380,368,371,365,391,387,373,359,369,329,343,336,370,341,314,248,374,377,379,384,383,386,378,389,388,390,392,393,398,397,402,394,401,396,362,55,175,286,325,176,295,256,287,307,328,344]};
  const ouverture=()=>{
    const t=vue();T.forEach(u=>{if(u!==t)depart(u)});
    const ps=[...t.s.querySelectorAll('path')],k=t.s.classList.contains('tL')?'tL':'tP',garde=new Set(t.imp.concat(t.rest.slice(0,t.n0)));
    const seq=ORDRE[k].map(i=>ps[i]).filter(Boolean),vu=new Set(seq);ps.forEach(p=>{if(!vu.has(p))seq.push(p)});
    const G=[...t.s.querySelectorAll('.g')];
    vague=true;res.forEach(p=>p.classList.remove('r'));G.forEach(p=>p.classList.add('m'));
    ps.forEach(p=>p.classList.remove('on'));
    const t0=700,D1=3400,pause=350,D2=1600,N=seq.length,fin1=t0+D1+pause;
    seq.forEach((p,i)=>setTimeout(()=>{delai(p,0);p.classList.add('on')},t0+D1*Math.pow((i+1)/N,.45)));
    // en sens inverse : chaque zone redevient vierge à son tour, y compris celles du titre (l'objet qui le porte et les zones
    // sous les lettres), sauf si l'on a déjà défilé et que le titre est effacé
    const lettres=new Set(res),porte=new Set(G);
    const inv=seq.filter(p=>!garde.has(p)||lettres.has(p)||porte.has(p)).reverse(),M=inv.length;
    // pendant la décoloration, chaque zone pâlit vite (durée courte de la vague) : sinon les effacements se chevauchent et
    // la toile pâlit d'un bloc au lieu de se défaire dans l'ordre inverse
    setTimeout(()=>C.add('vague'),fin1);
    inv.forEach((p,i)=>setTimeout(()=>{delai(p,0);
      if(!garde.has(p))p.classList.remove('on');
      if(!C.contains('loin')){if(porte.has(p))p.classList.remove('m');if(lettres.has(p))p.classList.add('r')}},fin1+D2*(i+1)/M));
    // à la fin, les zones du titre redeviennent vierges tant que le titre est affiché (sauf si l'on a déjà défilé)
    setTimeout(()=>{depart(t);vague=false;G.forEach(p=>p.classList.remove('m'));res.forEach(p=>p.classList.add('r'));setTimeout(fin,650)},fin1+D2+300);
  };
  if(scrollY>innerHeight*.5){T.forEach(depart);fin()}else ouverture();

  let tic=0;
  addEventListener('scroll',()=>{if(!tic){tic=1;requestAnimationFrame(()=>{tic=0;loin();defile()})}},{passive:true});
  ['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,geste,{passive:true}));
  let dernier=0;addEventListener('pointermove',()=>{const n=Date.now();if(n-dernier>900){dernier=n;geste()}},{passive:true});
  // le pinceau : une zone encore blanche se peint quand on passe dessus (sauf sous le titre)
  const peindre=z=>{const c=z.classList;
    if(!pret||z.tagName!=='path'||c.contains('r'))return;
    delai(z,0);
    if(c.contains('g')&&c.contains('on')&&!C.contains('loin')){if(!c.contains('m')){c.add('m');libres.push(z)}}
    else if(!c.contains('on')){c.add('on');libres.push(z)}};
  d.querySelector('.bg').addEventListener('pointerover',e=>peindre(e.target));
  // à la souris, le pinceau a 16 px de rayon : chaque zone de la toile touchée par ce disque se peint (seulement sur la toile,
  // pas sur les cartes de texte). Entre deux positions, le trajet est peint aussi pour ne pas laisser de trous.
  // Pour trouver les zones sous le disque sans interroger le navigateur point par point (coûteux sur 400 zones), on garde une
  // carte des zones : chaque zone dessinée d'une couleur qui porte son rang, à demi-résolution, refaite quand la fenêtre change.
  {const RAY=16,K=.5,bg=d.querySelector('.bg');let carte=null,cw=0,ch=0,zs=null,pour=null;
   const dessine=()=>{const t=vue(),m=t.s.getScreenCTM();if(!m)return;zs=[...t.s.querySelectorAll('path')];pour=t.s;
     cw=Math.ceil(innerWidth*K);ch=Math.ceil(innerHeight*K);const c=d.createElement('canvas');c.width=cw;c.height=ch;
     const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(m.a*K,m.b*K,m.c*K,m.d*K,m.e*K,m.f*K);
     zs.forEach((p,i)=>{const n=i+1;x.fillStyle='rgb('+(n&255)+','+(n>>8)+','+((n*37+11)&255)+')';x.fill(new Path2D(p.getAttribute('d')))});
     carte=x.getImageData(0,0,cw,ch).data};
   const zone=(X,Y)=>{if(X<0||Y<0||X>=cw||Y>=ch)return null;const o=(Y*cw+X)*4;if(carte[o+3]<255)return null;
     const n=carte[o]+(carte[o+1]<<8);return n&&n<=zs.length&&carte[o+2]===((n*37+11)&255)?zs[n-1]:null};
   const R=RAY*K,disque=(x,y,vus)=>{const cx=x*K,cy=y*K;for(let Y=Math.floor(cy-R);Y<=cy+R;Y++)for(let X=Math.floor(cx-R);X<=cx+R;X++){
     if((X-cx)**2+(Y-cy)**2>R*R)continue;const z=zone(X,Y);if(z)vus.add(z)}};
   let der=null,att=null,raf2=0,rc=0;
   const trace2=()=>{raf2=0;if(!att)return;const [x,y]=att;att=null;if(!carte||pour!==vue().s)dessine();if(!carte)return;
     const vus=new Set();if(der){const dx=x-der[0],dy=y-der[1],k=Math.min(10,Math.ceil(Math.hypot(dx,dy)/RAY));for(let i=1;i<=k;i++)disque(der[0]+dx*i/k,der[1]+dy*i/k,vus)}else disque(x,y,vus);
     vus.forEach(peindre);der=[x,y];geste()};
   // la carte se prépare quand le navigateur est libre (après l'ouverture, ou après un changement de taille), pas au premier geste
   const plusTard=()=>(window.requestIdleCallback||(f=>setTimeout(f,200)))(()=>{if(!carte)dessine()},{timeout:2000});
   setTimeout(plusTard,7000);
   addEventListener('resize',()=>{clearTimeout(rc);rc=setTimeout(()=>{carte=null;plusTard()},300)});
   bg.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;att=[e.clientX,e.clientY];if(!raf2)raf2=requestAnimationFrame(trace2)});
   bg.addEventListener('pointerleave',()=>{der=null})}
  // au doigt : quand on balaie l'écran, le navigateur fait défiler la page et ne signale plus les zones survolées.
  // On suit donc le doigt soi-même et on peint chaque zone sur son trajet, points intermédiaires compris pour ne pas laisser de trous.
  let doigt=null,trajet=[],trace=0;
  const sous=(x,y)=>{const s=vue().s,z=d.elementsFromPoint(x,y).find(q=>q.tagName==='path'&&q.parentNode===s);if(z)peindre(z)};
  const suit=()=>{trace=0;let n=0;
    for(const [x,y] of trajet){
      if(doigt){const dx=x-doigt[0],dy=y-doigt[1],k=Math.min(8,Math.ceil(Math.hypot(dx,dy)/16));
        for(let i=1;i<=k&&n<40;i++,n++)sous(doigt[0]+dx*i/k,doigt[1]+dy*i/k)}
      else sous(x,y);
      doigt=[x,y]}
    trajet=[];geste()};
  addEventListener('touchstart',e=>{const t=e.touches[0];doigt=t?[t.clientX,t.clientY]:null},{passive:true});
  addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;trajet.push([t.clientX,t.clientY]);if(!trace)trace=requestAnimationFrame(suit)},{passive:true});
  addEventListener('touchend',()=>{doigt=null},{passive:true});
  addEventListener('touchcancel',()=>{doigt=null},{passive:true});
})();
