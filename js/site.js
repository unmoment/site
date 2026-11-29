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
  const ouverture=()=>{
    const t=vue();T.forEach(u=>{if(u!==t)depart(u)});
    const b=t.s.getBoundingClientRect(),k=b.width/t.s.viewBox.baseVal.width,w=innerWidth,h=innerHeight,cx=w/2,cy=h/2,N=(x,y)=>Math.hypot((x-cx)/cx,(y-cy)/cy);
    const Z=[];t.imp.concat(t.rest).forEach((p,i)=>{const q=p.getBBox(),x0=Math.max(0,b.left+q.x*k),y0=Math.max(0,b.top+q.y*k),x1=Math.min(w,b.left+(q.x+q.width)*k),y1=Math.min(h,b.top+(q.y+q.height)*k);
      if(x1>x0&&y1>y0)Z.push({p,garde:i<t.imp.length+t.n0,g:p.classList.contains('g'),a:N(Math.min(Math.max(cx,x0),x1),Math.min(Math.max(cy,y0),y1)),z:Math.max(N(x0,y0),N(x1,y0),N(x0,y1),N(x1,y1)),on:false})});
    const met=(z,v)=>{if(z.on!==v){z.on=v;z.p.classList.toggle('on',v)}};
    // le temps de l'ouverture, les zones réservées au titre ne sont plus tenues vierges : la vague les colore puis les délave comme
    // les autres, à l'aller comme au retour (sauf si l'on a déjà défilé : le titre est alors effacé et elles restent peintes)
    const G=[...t.s.querySelectorAll('.g')];
    vague=true;res.forEach(p=>p.classList.remove('r'));G.forEach(p=>p.classList.add('m'));
    C.add('vague');
    const t0=performance.now()+700,T1=1800,T2=2100,L=.3;
    const tour=m=>{const e=m-t0;
      if(e<T1){const r=1.45*(1-e/T1);Z.forEach(z=>met(z,r<=z.z&&r>=z.a-L))}
      else{const r=1.8*Math.min(1,(e-T1)/T2),lib=C.contains('loin'),rs=new Set(res);
        Z.forEach(z=>met(z,r>=z.a-L&&((z.garde&&(lib||!(z.g||rs.has(z.p))))||r<=z.z+L)))}
      if(e<T1+T2)requestAnimationFrame(tour);
      else{depart(t);vague=false;G.forEach(p=>p.classList.remove('m'));res.forEach(p=>p.classList.add('r'));setTimeout(fin,650)}};
    requestAnimationFrame(tour);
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
