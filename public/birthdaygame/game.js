(() => {
'use strict';
const $=id=>document.getElementById(id);
const game=$('game'),scene=$('scene'),sound=$('sound'),home=$('home'),lives=$('lives'),confirm=$('confirm');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const sprite=Art.sprite;
const el=(tag,cls='',str='')=>{
  let n=document.createElement(tag);
  n.className=cls;
  if(str)n.textContent=str;
  return n;
};
function btn(name,cls,fn){
  const b=el('button',cls);
  b.type='button';
  b.setAttribute('aria-label',name);
  b.addEventListener('click',fn);
  return b;
}
function decorate(c,cls){
  c.className=cls;return c;
}
let enabled=true,ctx;
let unlocked=false;
try{enabled=localStorage.getItem('lovequest-sfx')!=='off';}catch{}
function audioOpen(){
  if(!enabled)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!ctx)ctx=new AC();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
}
// Short synthesized game sound effects. No downloads, microphone or autoplay.
function fx(name){
  if(!enabled)return;
  audioOpen();
  if(!ctx)return;
  const patches={
    tap:[[500,840,.072]],catch:[[700,1310,.13],[1020,1800,.085,.065]],
    hop:[[280,880,.13]],flip:[[360,220,.075]],miss:[[300,180,.13],[220,134,.1,.12]],
    funny:[[210,480,.09],[475,173,.17,.075]],pair:[[610,880,.09],[880,1300,.15,.07]],
    poof:[[530,110,.15]],yay:[[477,847,.14],[770,1460,.17,.09],[1300,1850,.2,.2]]
  };
  try{
    for(const [f,end,len,delay=0] of patches[name]||patches.tap){
      const t=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();
      o.type='triangle';
      o.frequency.setValueAtTime(f,t);
      o.frequency.exponentialRampToValueAtTime(end,t+len);
      a.gain.setValueAtTime(.0001,t);
      a.gain.exponentialRampToValueAtTime(.105,t+.012);
      a.gain.exponentialRampToValueAtTime(.0001,t+len);
      o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+len+.01);
    }
  }catch{}
}
function showSound(){
  sound.replaceChildren(sprite('icon',enabled?'sound':'mute'));
  sound.setAttribute('aria-pressed',String(enabled));
  sound.title=enabled?'Mute sounds':'Turn on sounds';
}
sound.onclick=()=>{
  enabled=!enabled;
  try{localStorage.setItem('lovequest-sfx',enabled?'on':'off');}catch{}
  showSound();fx('tap');
};
home.append(sprite('icon','home'));
home.onclick=()=>{fx('tap');confirm.showModal();$('stay').focus();};
$('stay').onclick=()=>{confirm.close();fx('tap');};
$('exit').onclick=()=>{confirm.close();fx('tap');start();};
showSound();
const timers=new Set();
let onLeave=null;
function after(ms,fn) {
  const id=setTimeout(()=>{
    timers.delete(id);
    if(confirm.open){after(120,fn);return;}
    fn();
  },ms);
  timers.add(id);return id;
}
function say(str){$('live').textContent=str;}
function hud(filled){
  lives.replaceChildren(...[0,1,2,3].map(i=>sprite('heart',i>=filled)));
  lives.setAttribute('aria-label',filled+' of 4 quests complete');
}
function openScene(id,filled){
  if(onLeave){try{onLeave();}catch{}onLeave=null;}
  timers.forEach(t=>clearTimeout(t));timers.clear();
  const onTitle=id==='start'||id==='waiting';
  game.className=id;
  home.hidden=onTitle||id==='birthday'||id==='letter'||id==='hug';
  hud(filled);
  if(onTitle)lives.setAttribute('aria-label','Four hearts');
  scene.className='stage '+id+'-scene';
  scene.replaceChildren();
  say('');
  const panel=el('section','panel');
  scene.append(panel);
  requestAnimationFrame(()=>{
    if(!panel.isConnected)return;
    const h=panel.querySelector('h1');
    if(h&&!onTitle){h.tabIndex=-1;h.focus({preventScroll:true});}
  });
  return panel;
}
function heading(str,cls='',color='dark'){
  const h=el('h1','pixel-title '+cls);
  const glyphs=sprite('letters',str,color);
  glyphs.style.setProperty('--ratio',glyphs.width/29);
  h.append(el('span','sr',str),glyphs);
  return h;
}
function intro(str,hint){
  const div=el('div','intro');
  div.append(heading(str),el('p','subtitle',hint));
  return div;
}
function cta(label,action,icon=''){
  const b=btn(label,'primary',()=>{fx('tap');action();});
  const inner=el('span','inside');
  if(icon==='play')inner.append(decorate(sprite('icon','play'),'play-icon'));
  if(icon==='envelope')inner.append(decorate(sprite('envelope'),'mail-icon'));
  const type=sprite('letters',label,'label');
  type.className='button-text';
  type.style.setProperty('--ratio',type.width/29);
  inner.append(type);
  b.append(inner);return b;
}
function sprinkle(target,many=13){
  const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  if(motion.matches)return;
  for(let i=0;i<many;i++){
    const p=el('i','pop');
    let a=Math.random()*Math.PI*2,dist=30+Math.random()*72;
    p.style.cssText='top:'+y+'px;left:'+x+'px;--dx:'+Math.cos(a)*dist+'px;--dy:'+Math.sin(a)*dist+'px;background:'+['#fffdf0','#ff5878','#ffcc33','#ff8792'][i%4];
    $('particles').append(p);
    setTimeout(()=>p.remove(),650);
  }
}
function celebrate(){
  if(motion.matches)return;
  for(let i=0;i<76;i++){
    let p=el('span','confetti');
    if(i%9===0)p.append(sprite('heart'));
    const col=['#ffc840','#ff4673','#fff4db','#c782ed','#ff958c','#97cb62'][i%6];
    p.style.cssText='left:'+Math.random()*100+'%;--dx:'+(Math.random()*160-80)+'px;--a:'+(Math.random()*720+80)+'deg;--delay:'+Math.random()*1.35+'s;--time:'+(2.5+Math.random()*2.4)+'s;color:'+col;
    $('particles').append(p);setTimeout(()=>p.remove(),6700);
  }
}
// Individual poses come from a single transparent character sheet.
const descriptions={
  letter:'Hashi in her coral striped shirt, smiling and holding a sealed love letter',
  wink:'Hashi winking and hugging a heart',
  cheer:'Chamu in his cream shirt, cheering Hashi on',
  smitten:'Chamu making heart eyes at Hashi',
  party:'Hashi and Chamu holding a birthday cake together',
  hug:'Hashi and Chamu sharing a big hug'
};
function pose(node,name){
  node.dataset.pose=name;
  node.setAttribute('aria-label',descriptions[name]);
}
function person(name){
  const node=el('span','character');
  node.setAttribute('role','img');
  pose(node,name);
  return node;
}
function nameBubble(who){
  const label=el('span','name-bubble '+who.toLowerCase());
  label.setAttribute('aria-hidden','true');
  label.append(sprite('heart',false,false),el('span','',who));
  return label;
}
function perch(name='letter',interactive=true){
  const together=['waiting','match','party','hug'].includes(name);
  const area=el('div','perch '+(together?'together ':'')+'pose-'+name);
  const bob=el('div','float');
  const cast=el('div','cast');
  const lead=person(name==='match'?'wink':name==='waiting'?'letter':name);
  const partner=name==='match'?person('smitten'):name==='waiting'?person('cheer'):null;
  cast.append(lead);
  if(partner)cast.append(partner);
  bob.append(decorate(sprite('island'),'land'),cast,nameBubble('Hashi'));
  if(together)bob.append(nameBubble('Chamu'));
  for(const [pos,color] of [['a','#ff6786'],['b','#fffce6'],['c','#ff7199'],['d','#fffce6']])bob.append(decorate(sprite('flower',color),'flower flower-'+pos));
  const accents=el('div','accents');
  accents.setAttribute('aria-hidden','true');
  accents.append(...['heart','heart','heart','star','star'].map((type,i)=>decorate(sprite(type),'acc ac'+i)));
  if(interactive){
    let n=0,tid;
    const quips={
      letter:['Wait… is that me?!','He got my good side.','That smile works on him every time.','Shh… the letter comes later!'],
      wink:['Five hearts? I’ll take his too.','He’s going to need a bigger heart.','Okay, one more wink!'],
      match:['Look at his face!','Yes, he always looks at me like that.','He’s keeping me. I checked.'],
      party:['First slice is mine!','He gets the crumbs.','Okay, fine. We can share.']
    }[name];
    const boop=btn(together?'Tap the two of us':'Tap the birthday girl','pose-button',()=>{
      fx('hop');sprinkle(boop,9);
      if(name==='letter')pose(lead,'wink');
      if(name==='wink')pose(lead,'letter');
      if(partner)pose(partner,'cheer');
      hop(cast);
      const text=quips[n++%quips.length];
      say(text);
      clearTimeout(tid);
      area.querySelector('.bubble')?.remove();
      area.append(el('span','bubble',text));
      tid=after(2100,()=>{
        area.querySelector('.bubble')?.remove();
        if(partner)pose(partner,'smitten');
        else pose(lead,name);
      });
    });
    bob.append(boop);
  }
  area.append(bob,accents);return area;
}
function hop(node){
  if(!motion.matches&&node?.animate)node.animate([{transform:'translateY(0)'},{transform:'translateY(-13%)'},{transform:'translateY(0)'}],{duration:340,easing:'ease-out'});
}
function titleBlock(text){
  const header=el('div','title-wrap');
  const title=el('h1','logo');
  title.append(el('span','sr','Love Quest'),sprite('title'),decorate(sprite('star'),'logo-shine left'),decorate(sprite('star'),'logo-shine right'));
  header.append(title,el('p','subtitle',text));
  return header;
}
function start(){
  if(!unlocked)return;
  $('particles').replaceChildren();
  const p=openScene('start',3);
  p.append(titleBlock('A little adventure for my love'),perch('letter',true),cta('Start Game',catchHearts,'play'));
}
function waitingScreen(){
  const p=openScene('waiting',3);
  const board=el('section','countdown');
  board.setAttribute('aria-label','Countdown to Love Quest');
  const caption=el('h2','clock-caption');
  caption.append(sprite('padlock'),el('span','','You can play in'));
  const timer=el('div','timer');
  timer.setAttribute('role','timer');
  timer.setAttribute('aria-live','off');
  const digits=['Hours','Minutes','Seconds'].map(unit=>{
    const group=el('div','clock-group');
    group.setAttribute('aria-hidden','true');
    const value=el('span','clock-number');
    group.append(value,el('span','clock-unit',unit));
    timer.append(group);
    return value;
  });
  const when=el('time','release-time','December 31 · 12:01 AM Sri Lanka time');
  when.dateTime=Birthday.opensAt;
  board.append(caption,timer,when);
  p.append(titleBlock('Just a little longer, my love!'),perch('waiting',false),board);
  return parts=>{
    const [hours,minutes,seconds]=parts;
    timer.setAttribute('aria-label',hours+' hours, '+minutes+' minutes, '+seconds+' seconds');
    parts.forEach((text,i)=>{
      const box=digits[i];
      if(box.dataset.value===text)return;
      box.dataset.value=text;
      box.replaceChildren(sprite('clockDigits',text));
    });
  };
}
function next(filled,headline,caption,go){
  const p=openScene('win',filled);
  fx('yay');
  p.append(intro(headline,caption),perch(filled===1?'wink':'match'),cta('Continue',go));
  after(120,()=>sprinkle(p.querySelector('.cast'),26));
}
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}
function catchHearts(){
  const p=openScene('catch',0);
  const header=intro('Catch the hearts','Tap 5 hearts. Leave the broccoli for me.');
  const count=el('div','counter');
  count.setAttribute('role','img');
  const update=()=>{
    count.replaceChildren(sprite('heart',false,false),el('span','',total+' / 5'));
    count.setAttribute('aria-label',total+' of 5 hearts caught');
  };
  const field=el('div','field');
  const slots=Array.from({length:9},()=>el('div','slot'));
  field.append(...slots);
  const mascot=el('div','little-guide');
  const guide=person('cheer');
  const joke=el('span','bubble','I’m rooting for you, my love!');
  const guidePortrait=el('span','guide-portrait');
  guidePortrait.append(guide,nameBubble('Chamu'));
  mascot.append(guidePortrait,joke);
  let total=0,silly=0,done=false;
  update();
  header.append(count);
  p.append(header,field,mascot);
  let prevTimer;
  function speak(str,swooning=false){
    pose(guide,swooning?'smitten':'cheer');
    joke.textContent=str;
    clearTimeout(prevTimer);
    prevTimer=after(2200,()=>{pose(guide,'cheer');joke.textContent='You’ve got this, my love!';});
  }
  function add(type,index){
    if(done)return;
    const isHeart=type==='heart';
    let i=index;
    if(i==null||slots[i].children.length)i=shuffle([0,1,2,3,4,5,6,7,8]).find(z=>!slots[z].children.length);
    if(i==null)return;
    const s=slots[i];
    const obj=btn(isHeart?'Catch heart':'Broccoli','target '+type,()=>{
      if(done||obj.disabled)return;
      obj.disabled=true;
      const focused=obj.matches(':focus-visible');
      sprinkle(obj);obj.remove();hop(guide);
      if(isHeart){
        total++;update();fx('catch');
        const replies=['One for your smile!','Two for those eyes!','Okay, now I’m blushing.','One more, cutie!','Special delivery secured!'];
        speak(replies[total-1],true);
        say(total+' of 5 hearts caught.');
        if(total===5){
          done=true;hud(1);
          field.querySelectorAll('button').forEach(b=>{b.disabled=true;});
          after(650,()=>next(1,'You stole my heart!', 'All five, actually. I’m going to need a hug.',match));
          return;
        }
      }else{
        fx('funny');
        const gags=['That was my lunch!','Fine. We’re healthy now.','I said hearts, not salads!','Plot twist. It’s a tiny tree.'];
        const msg=gags[silly++%gags.length];speak(msg);say(msg);
      }
      if(focused)field.querySelector('.heart')?.focus({preventScroll:true});
      after(230,()=>add(type,shuffle([0,1,2,3,4,5,6,7,8]).find(z=>z!==i&&!slots[z].children.length)));
    });
    obj.append(sprite(type));obj.style.setProperty('--pace',1.6+Math.random()*1.3+'s');
    obj.style.setProperty('--delay',-Math.random()*3+'s');
    s.append(obj);
  }
  for(let num of [0,5,7])add('heart',num);
  add('veggie',4);
  after(370,()=>add('heart',2));
}
function match(){
  const p=openScene('match',1);
  const header=intro('Match the pairs','Match the berries, the letters, and us!');
  const board=el('div','board');
  const reaction=el('p','reaction','');
  const cards=shuffle(['berry','berry','her','him','envelope','envelope']);
  const pairKey=kind=>kind==='her'||kind==='him'?'us':kind;
  const names={berry:'strawberry',her:'Hashi',him:'Chamu',envelope:'letter'};
  let first=null,waiting=false,matches=0,miss=0;
  p.append(header,board,reaction);
  cards.forEach((kind,i)=>{
    const b=btn('Flip card '+(i+1),'card',()=>{
      if(waiting||b.classList.contains('open')||b.disabled)return;
      b.classList.add('open');
      b.setAttribute('aria-label','Card '+(i+1)+', '+names[kind]);
      fx('flip');
      if(!first){first={b,kind,i};say(names[kind]);return;}
      waiting=true;
      const partner=first;first=null;
      const pair=[b,partner.b];
      if(pairKey(kind)===pairKey(partner.kind)){
        matches++;
        const text={us:'There you are, my love!',berry:'I love you berry much.',envelope:'You’ve got mail!'}[pairKey(kind)];
        reaction.textContent=text;say(text+' '+matches+' of 3 pairs matched.');
        after(220,()=>{
          fx('pair');
          for(let item of pair){
            item.disabled=true;
            const picture=item.querySelector('.character');
            if(picture)pose(picture,picture.dataset.pose==='letter'?'wink':'smitten');
            item.classList.add('matched');sprinkle(item,8);
          }
          waiting=false;
          if(matches===3){
            hud(2);after(800,()=>next(2,'Perfect match!', 'You and me, obviously. Now come catch me!',maze));
          }
        });
      }else{
        const noPair=['A very short first date.','Cute, but zero chemistry.','Let’s pretend that never happened.'];
        reaction.textContent=noPair[miss++%noPair.length];
        say(names[kind]+'. Try another pair.');
        after(850,()=>{
          fx('miss');pair.forEach(item=>item.classList.remove('open'));
          b.setAttribute('aria-label','Flip card '+(i+1));
          partner.b.setAttribute('aria-label','Flip card '+(partner.i+1));
          waiting=false;
        });
      }
    });
    const face=el('span','face '+kind);
    face.setAttribute('aria-hidden','true');
    if(pairKey(kind)==='us')face.append(person(kind==='her'?'letter':'cheer'),nameBubble(names[kind]));
    else face.append(sprite(kind));
    const back=el('span','back');back.append(sprite('heart',false,false));
    b.append(back,face);board.append(b);
  });
}
function maze(){
  const p=openScene('maze',2);
  const header=intro('Catch Chamu!','Swipe, tap next to Hashi, or use the arrows.');
  const map=[
    '#########',
    '#...#...#',
    '#.#.#.#.#',
    '#.#...#.#',
    '#.#.#.#.#',
    '#...#...#',
    '#.#.#.#.#',
    '#...#...#',
    '#########'
  ];
  const rows=map.length,cols=map[0].length;
  const openAt=(x,y)=>y>=0&&y<rows&&x>=0&&x<cols&&map[y][x]!=='#';
  const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  let hashi={x:1,y:1},chamu={x:7,y:7};
  let dodges=0,berriesGot=0,done=false,resetting=false,dodgeTimer=null;
  const startPos={x:1,y:1};
  const berries=new Set(['7,1','1,7','4,3']);
  const veggies=new Set(['5,5','3,6']);
  const count=el('div','counter');
  count.setAttribute('role','img');
  const updateCount=()=>{
    count.replaceChildren(sprite('berry'),el('span','',berriesGot+' / 3'));
    count.setAttribute('aria-label',berriesGot+' of 3 strawberries collected');
  };
  updateCount();
  header.append(count);

  const board=el('div','maze-board');
  board.style.setProperty('--cols',cols);
  board.setAttribute('role','application');
  board.setAttribute('aria-label','Garden maze. Guide Hashi to catch Chamu.');
  const cells=[];
  for(let y=0;y<rows;y++){
    for(let x=0;x<cols;x++){
      const wall=map[y][x]==='#';
      const cell=el('div','maze-cell '+(wall?'wall':'path'));
      if(!wall){
        cell.dataset.x=x;cell.dataset.y=y;
      }
      if(wall&&(x+y)%3===0)cell.classList.add('blossom');
      board.append(cell);
      cells.push(cell);
    }
  }
  const hashiEl=el('div','maze-actor hashi');
  const hashiSprite=person('letter');
  hashiEl.append(hashiSprite);
  const chamuEl=el('div','maze-actor chamu');
  const chamuSprite=person('cheer');
  chamuEl.append(chamuSprite);
  const itemEls=new Map();
  for(const k of berries){
    const [bx,by]=k.split(',').map(Number);
    const it=el('div','maze-item berry-item');
    it.append(sprite('berry'));
    it.style.left=(bx*100/cols)+'%';it.style.top=(by*100/rows)+'%';
    it.style.width=(100/cols)+'%';it.style.height=(100/rows)+'%';
    board.append(it);itemEls.set(k,it);
  }
  for(const k of veggies){
    const [vx,vy]=k.split(',').map(Number);
    const it=el('div','maze-item veggie-item');
    it.append(sprite('veggie'));
    it.style.left=(vx*100/cols)+'%';it.style.top=(vy*100/rows)+'%';
    it.style.width=(100/cols)+'%';it.style.height=(100/rows)+'%';
    board.append(it);itemEls.set(k,it);
  }
  for(const actor of [hashiEl,chamuEl]){
    actor.style.width=(100/cols)+'%';actor.style.height=(100/rows)+'%';
    board.append(actor);
  }
  const placeActors=()=>{
    hashiEl.style.transform=`translate(${hashi.x*100}%, ${hashi.y*100}%)`;
    chamuEl.style.transform=`translate(${chamu.x*100}%, ${chamu.y*100}%)`;
  };
  placeActors();

  const mascot=el('div','little-guide maze-guide');
  const bubble=el('span','bubble','Catch me if you can, Hashi!');
  const guidePortrait=el('span','guide-portrait');
  const guide=person('cheer');
  guidePortrait.append(guide,nameBubble('Chamu'));
  mascot.append(guidePortrait,bubble);

  let bubbleTimer;
  function speak(str,pName='cheer',persist=false){
    pose(guide,pName);
    bubble.textContent=str;
    say(str);
    clearTimeout(bubbleTimer);
    if(!persist)bubbleTimer=after(2200,()=>{
      if(!done){pose(guide,dodges>=2?'smitten':'cheer');}
    });
  }

  function dodge(){
    dodgeTimer=null;
    if(done||resetting||dodges>=2)return false;
    const spots=[{x:7,y:1},{x:1,y:7},{x:1,y:1},{x:7,y:7}].filter(s=>dist(s,hashi)>=4&&dist(s,chamu)>=3);
    if(!spots.length)return false;
    const nextSpot=spots[Math.floor(Math.random()*spots.length)];
    sprinkle(chamuEl,8);
    chamu={...nextSpot};
    dodges++;
    placeActors();
    fx('hop');
    hop(chamuSprite);
    if(dodges===1)speak('Too slow, cutie! Over here!','cheer');
    else speak('Okay okay, last dodge! Come get me!','smitten');
    return true;
  }

  function step(dx,dy){
    if(done||resetting)return;
    const nx=hashi.x+dx,ny=hashi.y+dy;
    if(!openAt(nx,ny)){
      fx('miss');
      hop(hashiSprite);
      return;
    }
    const key=nx+','+ny;
    if(veggies.has(key)){
      if(dodgeTimer){clearTimeout(dodgeTimer);dodgeTimer=null;}
      resetting=true;
      hashi={x:nx,y:ny};
      placeActors();
      const it=itemEls.get(key);
      if(it)sprinkle(it,8);
      fx('funny');
      hop(hashiSprite);
      speak('Eek! Broccoli! Back to the start!','cheer');
      after(360,()=>{
        if(done)return;
        hashi={...startPos};
        placeActors();
        sprinkle(hashiEl,8);
        fx('hop');
        hop(hashiSprite);
        resetting=false;
      });
      return;
    }
    hashi={x:nx,y:ny};
    placeActors();
    fx('tap');
    if(berries.has(key)){
      berries.delete(key);
      berriesGot++;
      updateCount();
      const it=itemEls.get(key);
      if(it){sprinkle(it,10);it.remove();}
      fx('catch');
      speak(berriesGot===3?'Ooh, all the strawberries!':'Yum, save one for me!','smitten');
    }
    if(hashi.x===chamu.x&&hashi.y===chamu.y){
      if(dodgeTimer){clearTimeout(dodgeTimer);dodgeTimer=null;}
      done=true;
      pose(hashiSprite,'wink');
      pose(chamuSprite,'smitten');
      sprinkle(chamuEl,22);
      hud(3);
      speak('You caught me! Fine, I’m all yours.','smitten',true);
      celebrate();
      after(850,()=>next(3,'You caught me!','Okay, I let you win… mostly. Now make a wish!',wish));
      return;
    }
    if(dodges<2&&dist(hashi,chamu)<=2&&!dodgeTimer){
      dodgeTimer=after(140,dodge);
    }
  }

  const dpad=el('div','dpad');
  dpad.setAttribute('role','group');
  dpad.setAttribute('aria-label','Move Hashi');
  const mkArrow=(label,cls,dx,dy,glyph)=>{
    const b=btn(label,'dpad-btn '+cls,()=>step(dx,dy));
    b.textContent=glyph;
    return b;
  };
  dpad.append(
    mkArrow('Move up','up',0,-1,'▲'),
    mkArrow('Move left','left',-1,0,'◄'),
    mkArrow('Move down','down',0,1,'▼'),
    mkArrow('Move right','right',1,0,'►')
  );

  let startX=0,startY=0,tracking=false,pointerId=null;
  const onPointerDown=e=>{
    if(!e.isPrimary||e.target.closest('button'))return;
    tracking=true;pointerId=e.pointerId;startX=e.clientX;startY=e.clientY;
  };
  const onPointerCancel=()=>{
    tracking=false;pointerId=null;
  };
  const onPointerUp=e=>{
    if(!tracking||(pointerId!==null&&e.pointerId!==pointerId))return;
    tracking=false;pointerId=null;
    const dx=e.clientX-startX,dy=e.clientY-startY;
    if(Math.max(Math.abs(dx),Math.abs(dy))>=18){
      if(Math.abs(dx)>=Math.abs(dy))step(Math.sign(dx),0);
      else step(0,Math.sign(dy));
      return;
    }
    const targetCell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.maze-cell.path');
    if(!targetCell)return;
    const tx=Number(targetCell.dataset.x),ty=Number(targetCell.dataset.y);
    const mx=tx-hashi.x,my=ty-hashi.y;
    if(mx===0&&my===0)return;
    if(Math.abs(mx)>=Math.abs(my)){
      if(openAt(hashi.x+Math.sign(mx),hashi.y))step(Math.sign(mx),0);
      else if(my!==0)step(0,Math.sign(my));
      else step(Math.sign(mx),0);
    }else{
      if(openAt(hashi.x,hashi.y+Math.sign(my)))step(0,Math.sign(my));
      else if(mx!==0)step(Math.sign(mx),0);
      else step(0,Math.sign(my));
    }
  };
  board.addEventListener('pointerdown',onPointerDown);
  window.addEventListener('pointerup',onPointerUp);
  window.addEventListener('pointercancel',onPointerCancel);

  const onKey=e=>{
    if(confirm.open||done||resetting)return;
    const dir={
      ArrowUp:[0,-1],w:[0,-1],W:[0,-1],
      ArrowDown:[0,1],s:[0,1],S:[0,1],
      ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],
      ArrowRight:[1,0],d:[1,0],D:[1,0]
    }[e.key];
    if(!dir)return;
    e.preventDefault();
    step(dir[0],dir[1]);
  };
  window.addEventListener('keydown',onKey);
  onLeave=()=>{
    if(dodgeTimer){clearTimeout(dodgeTimer);dodgeTimer=null;}
    window.removeEventListener('keydown',onKey);
    window.removeEventListener('pointerup',onPointerUp);
    window.removeEventListener('pointercancel',onPointerCancel);
  };

  p.append(header,board,dpad,mascot);
}
function wish(){
  const p=openScene('wish',3);
  const header=intro('Make a wish!', 'Tap each flame to blow out the candles.');
  const dessert=el('div','dessert');
  dessert.append(decorate(sprite('cake'),'cake'));
  const line=el('p','reaction','Shh… keep your wish a secret.');
  p.append(header,dessert,line);
  let trick=false,remaining=3,waiting=false;
  const colors=['#ff6689','#a689ec','#ff6689'];
  colors.forEach((col,i)=>{
    const c=btn('Blow out candle '+(i+1),'candle candle-'+i,()=>{
      if(waiting||c.disabled)return;
      fx('poof');c.disabled=true;c.classList.add('out');
      c.setAttribute('aria-label','Candle '+(i+1)+' is out');
      remaining--;
      if(remaining===0&&!trick){
        trick=true;waiting=true;line.textContent='Wait for it…';
        after(750,()=>{
          fx('funny');remaining=1;waiting=false;
          c.disabled=false;c.classList.remove('out');c.setAttribute('aria-label','Blow out the trick candle');
          const str='A trick candle! One more tap, my love.';
          line.textContent=str;say(str);
          hop(c);
        });
      }else if(!remaining){
        waiting=true;hud(4);line.textContent='Wish sent with love!';
        after(720,birthday);
      }else say(remaining+' candles left.');
    });
    c.append(decorate(sprite('candle',col),'wax'),decorate(sprite('flame'),'flame'),el('span','smoke'));
    dessert.append(c);
  });
}
function replay(){
  const b=btn('Play again','link replay',()=>{fx('tap');start();});
  b.append(sprite('icon','reset'),el('span','','Play again'));
  return b;
}
function birthday(){
  const p=openScene('birthday',4);
  const h=el('h1','greeting');
  h.append(el('span','sr','Happy Birthday, my love!'),sprite('letters','Happy Birthday,','pink'),sprite('letters','my love!','pink'));
  const party=perch('party',true);
  p.append(h,party,cta('Open letter',letter,'envelope'),replay());
  fx('yay');celebrate();
}
function letter(){
  const p=openScene('letter',4);
  const note=el('article','note');
  const stamp=el('div','seal');stamp.append(sprite('heart'));
  const h=el('h1','','Happy birthday, my love!');
  const words=[
    'You’re still the first person I want to tell when something funny happens. Sometimes I start smiling before I even send it, just imagining your laugh.',
    'If I could give you one thing today, it would be a minute inside my head when I look at you. You’d see just how loved you are.',
    'I love you, birthday girl.'
  ];
  note.append(stamp,h,...words.map(t=>el('p','',t)),el('p','ps','P.S. This letter is good for one very long hug. Okay, unlimited hugs.'));
  const b=btn('Claim a hug','plain',()=>{fx('yay');showHug();});
  b.textContent='Claim a hug';
  note.append(b);
  p.append(note,replay());
}
function showHug(){
  const p=openScene('hug',4);
  const hugs=[
    'One giant hug. More in person!',
    'This one comes with a forehead kiss.',
    'Still hugging. You might be stuck with me.',
    'Okay, who gave you the unlimited button?'
  ];
  const header=intro('Hug delivered!',hugs[0]);
  const art=perch('hug',false);
  let claimed=0;
  const again=cta('Another hug',()=>{
    const text=hugs[++claimed%hugs.length];
    header.querySelector('.subtitle').textContent=text;
    say(text);
    hop(art.querySelector('.cast'));
    sprinkle(art.querySelector('.cast'),26);
    celebrate();
  });
  const back=btn('Back to letter','link replay',()=>{fx('tap');letter();});
  back.textContent='Back to letter';
  p.append(header,art,again,back);
  celebrate();
}
// Before the birthday, the game controls are never mounted.
let drawTime;
Birthday.watch(parts=>{
  if(!drawTime)drawTime=waitingScreen();
  drawTime(parts);
},()=>{
  const wasWaiting=Boolean(drawTime);
  drawTime=null;
  unlocked=true;
  start();
  if(wasWaiting){
    celebrate();
    say('It’s time, Hashi! You can play Love Quest now.');
  }
});
})();
