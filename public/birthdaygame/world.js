// A small, deterministic landscape painted at the screen's aspect ratio.
const World = (() => {
  const canvas=document.querySelector('#landscape');
  const wisp=document.querySelector('#drift');
  let seed, last='';
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const int=n=>Math.floor(random()*n);
  const pick=colors=>colors[int(colors.length)];
  function paint(){
    const width=window.innerWidth, height=window.innerHeight;
    const unit=Math.max(2,Math.round(Math.min(width/195,height/244)));
    const w=Math.ceil(width/unit),h=Math.ceil(height/unit);
    if(last===w+'x'+h)return;
    last=w+'x'+h;canvas.width=w;canvas.height=h;seed=9315;
    const {g,rect,oval,path,dot,stamp}=Art.grid(canvas);
    const sky=g.createLinearGradient(0,0,0,h*.86);
    [[0,'#eeabdc'],[.26,'#ffb3d2'],[.58,'#ffcccd'],[.8,'#ffe0c4'],[1,'#fff0bf']].forEach(([stop,col])=>sky.addColorStop(stop,col));
    rect(0,0,w,h,sky);
    // Soft bars of light
    for(let y=2;y<h*.85;y+=3+int(6))rect(0,y,w,1+int(3),'#fff7ee0d');
    for(let i=0;i<w*h/530;i++){
      let x=int(w),y=int(h*.77);
      if(random()<.14){
        rect(x-1,y,3,1,'#fff5ce');rect(x,y-1,1,3,'#fffdf0');
      }else dot(x,y,pick(['#fff2c0','#fff4e8','#ffffffad','#fffaf0','#ffdee3']));
    }
    // Shaded banks of clouds, with different silhouettes near the horizon.
    function cloud(x,y,scale,small=false){
      x=Math.round(x);y=Math.round(y);
      const palette=small?['#ffc4c0','#ffd7bf','#ffeacb','#fff3d8']:['#f7afc0','#ffc3bf','#ffe2c9','#fff0d6'];
      let lumps=[];
      const add=(u,v,r)=>lumps.push([Math.round(x+u*scale),Math.round(y-v*scale),Math.max(1,Math.round(r*scale))]);
      const tall=12+int(6);
      add(-35,3,4);add(-28,4,7);add(-19,7,8);add(-8,tall*.58,tall);add(4,7,10);add(11,4,9);add(22,3,6);add(32,2,4);
      for(let i=0;i<9;i++)add(int(66)-33,int(5),3+int(6));
      for(let [offset,dy,col]of [[0,0,palette[0]],[0,-1,palette[2]],[1,-1,palette[3]],[4,1,palette[2]],[7,3,palette[1]]]){
        for(let [cx,cy,r] of lumps){
          let d=Math.max(0,Math.round(r-offset*scale*.62));
          if(!d)continue;
          let y1=cy+Math.round(dy*scale)+Math.round(offset*scale*.37);
          let x1=cx+Math.round(offset*scale*.3);
          for(let j=-d;j<=d;j++){
            if(y1+j>y)break;
            let dx=Math.round(Math.sqrt(d*d-j*j)*1.16);
            rect(x1-dx,y1+j,2*dx+1,1,col);
          }
        }
      }
      for(let i=0;i<16*scale;i++){
        let x1=x+(int(82)-42)*scale;
        rect(x1,y-int(6*scale),Math.max(2,int(11*scale)),1,pick(palette.slice(1,4)));
      }
      rect(x-33*scale,y+1,59*scale,1,palette[1]);
      rect(x-14*scale,y+2,29*scale,1,palette[2]);
      for(let i=0;i<5;i++)rect(x+(int(84)-42)*scale,y+int(5)+1,2+int(13*scale),1,palette[2]);
    }
    let q=h/255;
    const wide=w/h>1.16;
    cloud(w*.06,h*.27,q*1.25);
    cloud(w*.92,h*.23,q*.88);
    if(wide){cloud(w*.225,h*.125,q*.42,true);cloud(w*.79,h*.335,q*.46,true);}
    cloud(-q*6,h*.5,q*1.08);
    cloud(w*.95,h*.54,q*1.5);
    if(wide) cloud(w*.187,h*.585,q*.65,true);
    for(let i=-10;i<w+65;i+=35+int(24)){
      let side=Math.abs(i/w-.5)*2;
      cloud(i,h*(.795-.07*side)-int(11),q*(.55+random()*.48),true);
    }
    const ridge=(base,steepness,amplitude,frequency,col,highlight,sz=1)=>{
      let prev=h, jitter=0,phase=random()*10;
      for(let x=0;x<=w;x++){
        const wave=Math.sin(x/frequency+phase)+Math.sin(x/frequency/2+3)*.5+Math.sin(x/frequency*3+phase)*.13;
        jitter=(jitter+(random()-.5)*sz)*.87;
        let y=Math.round(base*h-h*steepness*Math.pow(Math.abs(x/w-.5)*2,1.4)+amplitude*wave+jitter);
        rect(x,y,1,h-y,col);
        if(highlight)rect(x,y,1,y<prev?2:1,highlight);
        prev=y;
      }
    };
    ridge(.839,.09,5*q,17*q,'#ec9dbc','#ffd2c1',1.5);
    ridge(.86,.08,5*q,19*q,'#c88ab2','#f5a3bb',1.2);
    ridge(.869,.062,3*q,24*q,'#ae81ac','#d48cb6',1);
    const waterY=Math.round(h*.864);
    const lake=g.createLinearGradient(0,waterY,0,h);
    lake.addColorStop(0,'#ffddba');lake.addColorStop(.29,'#feb4bd');lake.addColorStop(1,'#de8eb0');
    rect(0,waterY,w,h-waterY,lake);
    for(let i=0;i<w*.68;i++){
      let x=int(w),y=waterY+int(h-waterY);
      rect(x,y,2+int(10),1,pick(['#ffe6c6','#ffefbf','#d582aa','#fff5df99']));
    }
    // Several layers of leaves along the river banks.
    function bush(cx,cy,r,palette){
      oval(cx,cy,r,Math.round(r*.78),palette[0]);
      for(let i=0;i<r*1.1;i++){
        let a=random()*Math.PI,rad=r*.86;
        let x=Math.round(cx+Math.cos(a)*rad),y=Math.round(cy-Math.sin(a)*rad*.63);
        let size=1+int(r*.37)+1;
        oval(x,y,size,Math.round(size*.83),palette[1]);
        oval(x,y-Math.round(size*.23),size-1,Math.round(size*.57),palette[2]);
        for(let j=0;j<size*.96;j++)rect(x+int(size*1.4)-size*.7,y-int(size*.7)-1,1+int(3),1+int(2),pick(palette.slice(2)));
      }
      for(let i=0;i<r*1.2;i++){
        let x=cx+int(r*1.5)-r*.75,y=cy-int(r*.5)+1;
        rect(x,y,2+int(3),1+int(2),pick(palette.slice(0,3)));
      }
    }
    const purple=['#895d91','#9d70a1','#bc74a5','#e593bd','#f295b6'];
    const pink=['#b05983','#d4688e','#f387a8','#ffadc2','#ffdfcc'];
    const leaves=['#51744b','#679949','#93b646','#b9d957','#e4e770'];
    for(const dir of [1,-1]){
      let sx=dir===1?0:w;
      for(let dx=0;dx<w*.41;dx+=4+int(5)){
        let t=dx/(w*.41);let y=Math.round(h*(.82+.083*t));
        let x=sx+dx*dir;
        rect(x-6,y,14,(1-t)*.084*h+2,purple[0]);
        bush(x,y,Math.ceil(q*(3+10*(1-t))),purple);
      }
      for(let dx=0;dx<w*.31;dx+=7+int(5)){
        let t=dx/(w*.31),y=Math.round(h*(.85+.095*t)),x=sx+dx*dir;
        rect(x-8,y,17,h-y,pink[0]);
        bush(x,y,Math.ceil(q*(6+14*(1-t))),pink);
      }
    }
    function tree(x,base,r,side){
      const bark=['#693954','#894666','#ac5272'];
      let y=base-r*1.9;
      const branch=(x1,y1,x2,y2,a,b)=>{
        let n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1));
        for(let i=0;i<=n;i++){
          let x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n,sz=Math.round(a+(b-a)*i/n);
          rect(x-sz,y,2*sz+1,2,bark[0]);
          rect(x-sz+1,y,sz+1,1,bark[1]);dot(x-side*sz,y,bark[2]);
        }
      };
      branch(x,base,x-side*3,y+r*.45,r*.18,r*.1);
      branch(x-side*2,y+r,x+side*r*.77,y+r*.39,r*.11,r*.04);
      branch(x+side*r*.57,y+r*.55,x+side*r*.89,y-r*.1,r*.048,2);
      const petals=['#bd5780','#dc668c','#ff8ba8','#ffb8be','#ffe3cd'];
      for(const [u,v,size] of [[-.28,.43,.74],[.69,.29,.52],[1.15,.16,.38],[.32,-.08,.69],[.83,-.22,.39],[.04,-.64,.69],[-.56,-.37,.56]]){
        bush(Math.round(x+side*u*r),Math.round(y+v*r),Math.round(r*size),petals);
      }
      for(let i=0;i<r*.84;i++){
        let u=x+side*int(1.36*r),v=y+int(r*1.45)-r*.15;
        rect(u,v,2,1,pick(petals.slice(2)));
      }
    }
    const treeSize=Math.min(h*.149,w*.118);
    tree(w*.018,h*.93,Math.round(treeSize),1);
    tree(w*.982,h*.926,Math.round(treeSize*.89),-1);
    for(const dir of [1,-1]){
      let sx=dir===1?0:w;
      for(let dx=0;dx<w*.3;dx+=6+int(5)){
        let t=dx/(w*.3);let y=Math.round(h*(.906+.074*t)),x=sx+dx*dir;
        rect(x-7,y,15,h-y,leaves[0]);bush(x,y,Math.round(q*(6+6*(1-t))),leaves);
      }
    }
    // A meadow of grass blades, daisies and little strawberry-pink flowers.
    const edge=[];
    for(let x=0;x<=w;x++){
      let y=Math.round(h*(.994-.092*Math.pow(Math.abs(x-w*.48)/(w*.52),1.65))+2*Math.sin(x*.07));
      edge.push(y);
      rect(x,y,1,h-y,'#629343');
      rect(x,y,1,2+int(4),'#98c853');
      rect(x,y,1,1+int(2),'#ceea71');
      if(random()<.64)path([x,y+2,x+int(5)-2,y-1-int(5)],pick(leaves.slice(1,4)));
    }
    for(let i=0;i<w*.85;i++){
      let x=int(w),y=edge[x]+int(h-edge[x]);
      rect(x,y,1+int(3),1,pick(leaves));
    }
    for(let i=0;i<w*.085;i++){
      const x=int(w);
      if(x>w*.32&&x<w*.66)continue;
      const y=edge[x]-int(10)+int(7);
      rect(x,y,1,8,'#508342');
      rect(x-2,y+4,2,1,'#8bb249');
      if(int(3)){
        let p=pick(['#ffe5cf','#fff8df','#ffd954','#ff84a1','#ffabc2']);
        stamp(['.pp.','pyyp','pyyp','.pp.'],x-1,y-1,{p,y:'#ec913c'});
      }else{
        let p=pick(['#fffde9','#ff8dae','#ffb4c6']);
        stamp(['..ppp..','..ppp..','ppyyppp','ppyyypp','pppyypp','..ppp..','..ppp..'],x-3,y-3,{p,y:'#ffbc3c'});
      }
    }
    drift(w,h);
  }
  function drift(w,h){
    let f=document.createDocumentFragment();
    for(let i=0;i<Math.min(26,Math.max(10,Math.round(w/17)));i++){
      let p=document.createElement('i');p.className='petal';
      p.style.cssText='left:'+int(109)+'%;animation-duration:'+(11+int(13))+'s;animation-delay:-'+int(23)+'s;--s:'+(4+int(6))+'px';
      f.append(p);
    }
    for(let i=0;i<Math.min(21,Math.max(10,Math.round(w/23)));i++){
      let p=document.createElement('i');p.className='gleam';
      p.style.cssText='left:'+int(99)+'%;top:'+int(86)+'%;animation-delay:-'+int(30)/10+'s;--s:'+(8+int(14))+'px';
      f.append(p);
    }
    wisp.replaceChildren(f);
  }
  paint();
  let resize;
  window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(paint,120);});
})();
