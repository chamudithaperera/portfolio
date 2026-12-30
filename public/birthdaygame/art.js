// All sprites live on integer grids so they stay crisp on a phone.
const Art = (() => {
  const ink = '#50263b', line = '#6a3543', white = '#fffdf0';
  const pink = '#ff617e', deep = '#d52d60';
  const cv = (w,h) => {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    c.setAttribute('aria-hidden','true');
    return c;
  };
  function grid(c) {
    const g=c.getContext('2d');
    g.imageSmoothingEnabled=false;
    let lastStyle='';
    const rect=(x,y,w,h,col)=>{
      if(col!==lastStyle){g.fillStyle=col;lastStyle=col;}
      g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    };
    const dot=(x,y,col)=>rect(x,y,1,1,col);
    function oval(cx,cy,rx,ry,col) {
      for(let j=-ry;j<=ry;j++){
        const d=Math.round(rx*Math.sqrt(1-(j/(ry+.23))**2));
        rect(cx-d,cy+j,d*2+1,1,col);
      }
    }
    function pill(x,y,w,h,r,col){
      for(let i=0;i<h;i++){
        let v=Math.max(0,r-Math.min(i,h-1-i));
        let dx=v===r?r:Math.round(r-Math.sqrt(r*r-v*v));
        rect(x+dx,y+i,w-2*dx,1,col);
      }
    }
    function path(coords,col){
      let [x,y]=coords;
      for(let j=2;j<coords.length;j+=2) {
        const u=coords[j],v=coords[j+1],d=Math.max(Math.abs(u-x),Math.abs(v-y),1);
        for(let i=0;i<=d;i++) dot(x+(u-x)*i/d,y+(v-y)*i/d,col);
        x=u;y=v;
      }
    }
    function fill(points,col) {
      const ys=points.filter((p,i)=>i%2);
      for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
        let hits=[];
        for(let j=0;j<points.length;j+=2){
          const x1=points[j],y1=points[j+1],x2=points[(j+2)%points.length],y2=points[(j+3)%points.length];
          if((y1>y)!=(y2>y)) hits.push(Math.round(x1+(y-y1)*(x2-x1)/(y2-y1)));
        }
        hits.sort((a,b)=>a-b);
        for(let i=0;i<hits.length;i+=2)rect(hits[i],y,hits[i+1]-hits[i]+1,1,col);
      }
      path([...points,points[0],points[1]],col);
    }
    const stamp=(arr,x,y,pal)=>arr.forEach((row,j)=>[...row].forEach((k,i)=>{if(pal[k]) dot(x+i,y+j,pal[k])}));
    return {g,rect,dot,oval,pill,path,fill,stamp};
  }
  function outline(c,color=ink,size=1,drop=0){
    const copy=cv(c.width,c.height),ctx=copy.getContext('2d');
    ctx.drawImage(c,0,0); ctx.globalCompositeOperation='source-in';
    ctx.fillStyle=color;ctx.fillRect(0,0,c.width,c.height);
    let g=c.getContext('2d');g.globalCompositeOperation='destination-over';
    for(let y=-size;y<=size+drop;y++)for(let x=-size;x<=size;x++){
      if(x*x+Math.max(0,Math.abs(y)-(y>0?drop:0))**2<=size*size+size*.55) g.drawImage(copy,x,y);
    }
    g.globalCompositeOperation='source-over';
    return c;
  }

  const heartPixels=[
    '...kkkk...kkkk...',
    '..klllpk.kllppk..',
    '.klwwpppkllppppk.',
    '.klwpppppppppppk.',
    '.klppppppppppprk.',
    '.kpppppppppppprk.',
    '.kppppppppppprrk.',
    '..kppppppppprrk..',
    '...kppppppprrk...',
    '....kppppprrk....',
    '.....kppprrk.....',
    '......kprrk......',
    '.......krk.......',
    '........k........'
  ];
  function heart(empty=false,border=true) {
    const c=cv(19,16);
    grid(c).stamp(heartPixels,1,1,empty?{k:ink,l:'#e4acb7',p:'#fff4e7',w:white,r:'#ffe9d8'}:{k:ink,l:'#ffa8ab',w:white,p:'#ff4e70',r:'#c82d55'});
    return border?outline(c,white):c;
  }
  function star(tint='#ffd552'){
    const c=cv(15,17), {stamp}=grid(c);
    stamp(['.....k.....','....kyk....','....kyk....','...kyyyk...','..kywwyyk..','kkkywwyykkk','kyyyyyyyydk','kkkyyyydkkk','..kyyydk...','...kydk....','....kdk....','....kdk....','.....k.....'],2,2,{k:'#8a4938',y:tint,d:'#ffa337',w:white});
    return outline(c,white);
  }
  function tinyHeart(ctx,x,y,col=pink){
    ctx.stamp(['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'],x,y,{p:col});
  }
  function envelope() {
    const c=cv(31,22),s=grid(c),{rect,path,pill}=s;
    pill(2,2,27,18,2,line);
    rect(3,3,25,16,'#ffcd9f');rect(3,3,25,14,'#fff1d3');
    path([3,17,11,10,19,10,27,17],'#df8f83');
    s.fill([3,3,27,3,27,5,15,14,3,5],'#f7b597');
    s.fill([3,3,27,3,27,5,15,12,3,5],'#fff9e7');
    path([3,5,15,13,27,5],'#af6563');rect(4,3,23,1,'#fff');
    tinyHeart(s,12,9,deep);tinyHeart(s,12,8,'#ff4764');s.dot(13,9,'#ffcac4');
    return c;
  }
  function island(){
    const c=cv(116,40),s=grid(c),{rect,dot,oval,path,stamp}=s;
    const rim='#623344';
    // Layered cuts of earth. Each column has its own tucked-under shadow.
    let seed=55; const rand=n=>{seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)};
    const greens=['#559451','#74b94c','#92ce54','#c5e75b','#e6f984'];
    for(let x=9;x<107;x+=3){
      const h=Math.round(8+14*Math.sqrt(1-((x-58)/50)**2))+rand(6);
      rect(x,10,4,h,rim);rect(x,11,3,h-3,'#98504a');
    }
    oval(58,18,46,13,'#a65746');
    for(let i=0;i<145;i++){
      const x=14+rand(88), y=15+rand(15);
      if(Math.abs(x-58)>(31-y)*2+18)continue;
      rect(x,y,2+rand(4),1+rand(3),['#bf6c4f','#e08a5e','#823e42','#e6a069','#ac5446'][rand(5)]);
    }
    for(let x of [12,18,27,78,92,96]){
      const y=19+rand(12);
      rect(x,14,2,y-12,'#526337');
      for(let j=17;j<=y;j+=3){let d=rand(2)?-1:1;rect(x+d,j,2,2,greens[1+rand(2)]);}
    }
    for(let x=6;x<109;x+=4){
      let h=2+rand(7);
      oval(x,13,5,h+1,rim);oval(x,13,4,h,'#50874b');
      oval(x,12,4,h-1,'#77b849');rect(x-2,12,3,Math.max(1,h-2),'#99d649');
    }
    oval(57,10,54,10,'#516235');oval(57,10,53,9,'#8bbd4b');
    oval(57,10,51,8,'#c3e86e');oval(57,9,48,7,'#e1f48b');
    for(let i=0;i<150;i++){
      let x=5+rand(103),y=3+rand(14);
      if(((x-57)/53)**2+((y-10)/9)**2>1)continue;
      rect(x,y,1+rand(4),1,greens[1+rand(4)]);
    }
    oval(58,11,29,4,'#88bc4f');oval(58,11,23,3,'#669948');
    for(let [x,y] of [[5,12],[12,10],[20,13],[27,8],[89,11],[98,9],[104,13],[110,10]]){
      path([x-3,y-4,x,y,x+2,y-5],'#4f803c');rect(x-2,y-2,3,2,'#80be41');
    }
    return c;
  }
  function flower(color='#ff7893'){
    let c=cv(13,17);
    grid(c).stamp(['....kkk....','...kpppk...','..kkpwpkk..','.kpppppppk.','.kpwyyypwk.','.kppyhyppk.','..kkpppkk..','..kpppppk..','...kpkpk...','....kgk.kk.','.kk.kgkklgk','kllkkgkgkk.','.kkgkgkk...','...kkgk....','....kgk....'],1,1,{k:'#774041',p:color,w:'#fff7e7',y:'#ffcb31',h:'#ff9b34',g:'#62ae47',l:'#b3de58'});
    return c;
  }

  function veggie(){
    const c=cv(26,27),s=grid(c),{oval,rect,fill,dot}=s;
    fill([5,11,11,23,15,23,21,10],'#498b48');
    fill([10,12,12,22,14,22,17,12],'#b6df6a');
    for(const [x,y] of [[7,11],[18,11],[13,7],[12,10]]){
      oval(x,y,5,5,'#27694a'); oval(x,y-1,5,4,'#49a553');oval(x,y-2,4,3,'#79c740');
      rect(x-2,y-4,2,2,'#c1ed66');
    }
    rect(8,10,2,3,ink);rect(16,10,2,3,ink);
    rect(6,13,2,1,'#ffa1a0');rect(18,13,2,1,'#ffa1a0');
    dot(12,13,ink);dot(14,13,ink);dot(13,14,ink);
    return outline(outline(c,ink),white);
  }
  function berry(){
    const c=cv(28,28),s=grid(c),{rect,dot,fill}=s;
    fill([4,11,7,7,20,7,23,11,22,17,16,24,12,24,5,17],deep);
    fill([4,11,7,7,19,7,21,11,20,17,15,22,11,22,5,17],pink);
    rect(6,11,2,3,'#ffbfc7');
    for(let [x,y]of[[9,13],[14,13],[18,12],[11,17],[16,16],[14,20]])rect(x,y,1,2,'#ffecb6');
    fill([14,7,7,4,10,8,6,10,12,10,14,13,15,9,22,9,18,6,20,4],ink);
    fill([14,7,9,5,11,8,9,9,13,9,14,11,15,8,19,8,17,6,19,5],'#8ec848');
    rect(13,3,2,5,'#61a948');
    return outline(c,ink);
  }
  function cake(){
    const c=cv(114,74),s=grid(c),{rect,oval,pill,dot,path,g}=s;
    oval(57,61,54,11,ink);oval(57,61,52,9,'#d8919c');
    oval(57,59,52,9,ink);oval(57,59,50,8,'#fff2dd');oval(57,58,46,7,'#ffcdda');
    pill(12,15,91,47,6,ink);oval(57,56,45,10,ink);
    rect(14,17,87,39,'#eeb072');oval(57,55,43,9,'#d88754');
    rect(14,20,87,32,'#ffce82');oval(57,50,43,10,'#ffdc96');
    rect(14,32,87,15,'#ff7590');oval(57,44,43,9,'#ff7390');oval(57,40,43,9,'#cf4561');
    rect(14,22,87,18,'#ffdf94');oval(57,37,43,10,'#ffe1a2');
    for(let x=19;x<98;x+=11){
      const y=25+Math.round(Math.sin((x-15)/86*Math.PI)*9)+((x/11|0)%2)*4;
      pill(x-5,16,11,y-12,4,line);pill(x-4,16,9,y-14,4,'#ffadc2');pill(x-4,16,9,y-17,4,'#fff2e5');
    }
    oval(57,17,46,14,line);oval(57,17,45,12,'#fff3de');oval(57,16,40,10,'#ffc0ce');
    for(let i=0;i<19;i++){
      let x=57+Math.round(Math.cos(i/19*6.28)*41),y=17+Math.round(Math.sin(i/19*6.28)*11);
      oval(x,y,5,4,'#e38090');oval(x,y-1,5,4,'#fff9e8');rect(x-3,y,5,2,'#ffdacc');
    }
    for(let x of [26,42,57,72,88]) {
      let y=29-Math.round(((x-57)/16)**2*1.7);
      g.drawImage(berry(),x-7,y-12,14,14);
    }
    for(let x of [42,68]){pill(x,41,4,6,1,ink);dot(x+1,42,white);oval(x+(x===42?-4:7),47,4,1,'#ff728d');}
    path([53,45,55,47,58,47,60,45],ink);
    return c;
  }
  function candle(color){
    const c=cv(13,33),s=grid(c),{rect,path,pill}=s;
    rect(6,2,1,6,ink);
    pill(2,7,9,25,1,ink);rect(3,8,7,22,'#fff5da');rect(8,8,2,22,'#ffddb2');
    for(let i=0;i<3;i++)s.fill([3,11+i*6,9,8+i*6,9,10+i*6,3,13+i*6],color);
    return c;
  }
  function flame(){
    let c=cv(13,19),s=grid(c);
    s.fill([2,10,7,2,8,6,10,9,10,14,8,16,4,16,2,14],'#ff853d');
    s.fill([3,11,7,5,7,8,9,10,9,14,7,15,5,15,3,14],'#ffdd3a');
    s.fill([5,12,7,9,8,14,5,15],white);
    return outline(c,'#7b343c');
  }
  function icon(type) {
    const c=cv(21,21),s=grid(c),{rect,fill,path,oval,pill,dot}=s;
    if(type==='sound'||type==='mute'){
      fill([2,8,5,8,10,4,10,16,5,12,2,12],ink);
      if(type==='sound'){
        path([13,8,14,9,14,11,13,12],ink);
        path([16,5,18,8,18,12,16,15],ink);
        path([15,5,17,8,17,12,15,15],ink);
      }else {
        for(let i=0;i<2;i++){path([13,8+i,18,13+i],ink);path([13,13+i,18,8+i],ink);}
      }
    }else if(type==='home'){
      fill([1,10,10,2,19,10,16,10,16,18,4,18,4,10],ink);
      rect(8,12,5,6,'#fff3db');rect(13,4,3,4,ink);
    }else if(type==='play') {
      fill([5,2,6,2,17,10,6,18,5,18],white);
    }else if(type==='reset') {
      path([5,8,7,5,13,5,16,8,16,13,13,16,7,16,4,13],ink);
      fill([2,3,2,10,9,10],ink);outline(c,ink);
    }
    return c;
  }


  // Custom lettering. Large title glyphs use one character per pixel.
  const logo={
    L:['.###......','####......','####......','####......','####......','####......','####......','####......','####......','####......','####......','##########','##########','.#########'],
    o:['...#####...','.#########.','.#########.','####...####','####...####','####...####','####...####','####...####','.#########.','.#########.','...#####...'],
    v:['###.....###','####...####','####...####','####...####','####...####','.###...###.','.####.####.','..#######..','..#######..','...#####...','....###....'],
    e:['...#####...','.#########.','.#########.','####...####','###########','###########','####.......','####.......','.##########','.##########','...#######.'],
    Q:['....######....','..##########..','.############.','.####....####.','####......####','####......####','####......####','####......####','####...##.####','####...#######','.####...#####.','.############.','..############','....######.###','............##'],
    u:['###....####','####...####','####...####','####...####','####...####','####...####','####...####','####...####','.##########','.##########','..#####.###'],
    s:['..#######.','.#########','#########.','####......','.#######..','..#######.','......####','......####','##########','#########.','.#######..'],
    t:['..###....','..####...','..####...','########.','########.','########.','..####...','..####...','..####...','..####...','..####...','..#######','...######','....####.']
  };
  function title(){
    const c=cv(247,48);
    const s=grid(c);
    let x=8;
    for(let letter of 'Love Quest'){
      if(letter===' '){x+=10;continue;}
      const glyph=logo[letter];
      const y0=6+2*(14-Math.min(14,glyph.length));
      for(let j=0;j<glyph.length;j++)for(let i=0;i<glyph[j].length;i++){
        if(glyph[j][i]!== '#')continue;
        let y=y0+2*j; const col=y<13?'#ff9eaa':y<20?'#ff899c':y<26?'#ff708b':y<30?'#ff5575':'#fa4167';
        s.rect(x+i*2,y,2,2,col);
        if(glyph[j-1]?.[i]!=='#')s.rect(x+i*2,y,2,1,'#ffd8cd');
        if(glyph[j+1]?.[i]!=='#')s.rect(x+i*2,y+1,2,1,'#de3458');
      }
      let glint=letter==='L'?1:letter==='t'?3:letter==='u'||letter==='v'?1:letter==='Q'?4:3;
      s.rect(x+glint*2,y0+2,letter==='Q'?6:3,2,'#fff6dc');
      s.rect(x+glint*2-1,y0+4,2,2,'#fff6dc');
      x+=glyph[0].length*2+4;
    }
    // Crop the transparent right margin before adding the sticker edge.
    const dst=cv(x+4,49);
    dst.getContext('2d').drawImage(c,0,0);
    outline(dst,'#95304d',1,4);
    outline(dst,'#51283d',3,1);
    return outline(dst,'#fff9e6',3);
  }
  const alphabet = {
    A:'0e11111f111111', B:'1e11111e11111e', C:'0f10101010100f', D:'1e11111111111e',
    E:'1f10101e10101f', F:'1f10101e101010', G:'0e11101711110f', H:'1111111f111111',
    I:'1f04040404041f', J:'0f02020202120c', K:'11121418141211', L:'1010101010101f',
    M:'111b1515111111', N:'11191513111111', O:'0e11111111110e', P:'1e11111e101010',
    Q:'0e11111115120d', R:'1e11111e141211', S:'0f10100e01011e', T:'1f040404040404',
    U:'1111111111110e', V:'11111111110a04', W:'1111111515150a', X:'11110a040a1111',
    Y:'11110a04040404', Z:'1f01020408101f',
    a:'00000e010f110f', b:'10101e1111111e', c:'00000f1010100f', d:'01010f1111110f',
    e:'00000e111f100f', f:'0609081c080808', g:'00000f11110f010e',h:'10101e11111111',
    i:'04000c0404040e', j:'020006020202120c',k:'10101214181412', l:'0c04040404040e',
    m:'00001a15151515', n:'00001e11111111', o:'00000e1111110e', p:'00001e11111e1010',
    q:'00000f11110f0101',r:'00001619101010', s:'00000f100e011e', t:'08081e08080906',
    u:'0000111111110f',v:'00001111110a04', w:'0000111115150a',x:'0000110a040a11',
    y:'00001111110f010e',z:'00001f0204081f','!':'04040404040004', ',':'0000000000060604',
    '?':'0e110102040004','.':'00000000000004',"'":'04040800000000','1':'040c040404040e',
    '2':'0e11010608101f','3':'1e01010601011e','4':'02060a121f0202','5':'1f101e0101110e',
    '0':'0e11131519110e','+':'0004041f040400'
  };
  function letters(text,style='dark'){
    let symbols=[],off=0;
    for(let ch of text){
      if(ch===' '){off+=8;continue;}
      if(!alphabet[ch])continue;
      const rows=alphabet[ch].match(/../g).map(h=>parseInt(h,16));
      let left=5,right=0;
      const pixels=[];
      rows.forEach((row,j)=>{for(let i=0;i<5;i++)if(row&(16>>i)){
        left=Math.min(left,i);right=Math.max(right,i);pixels.push([i,j]);
      }});
      for(let [i,j] of pixels) symbols.push([off+(i-left)*2,2*j]);
      off+=(right+1-left)*2+3;
    }
    const c=cv(off+9,29),s=grid(c);
    const isLabel=style==='label';
    for(let [x,y] of symbols)s.rect(x+5,y+(isLabel?7:6),3,2,isLabel?white:style==='pink'?y<8?'#ff8a9a':'#ff5779':ink);
    if(isLabel)return outline(c,'#c62f59',0,2);
    if(style==='pink'){outline(c,'#8b244a',1,2);outline(c,ink,1,1);return outline(c,white,2);}
    outline(c,white,2,2);
    return c;
  }
  // Fixed-width glyphs keep the clock from shifting as its digits change.
  const timeGlyphs = [
    [14,17,17,17,17,17,14], [4,12,4,4,4,4,14],
    [30,1,1,14,16,16,31], [30,1,1,14,1,1,30],
    [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
    [14,16,16,30,17,17,14], [31,1,2,4,8,8,8],
    [14,17,17,14,17,17,14], [14,17,17,15,1,1,14]
  ];
  function clockDigits(value) {
    const c=cv(value.length*14-3,16),s=grid(c);
    for(const [yOffset,col] of [[2,'#ecadac'],[0,ink]]) {
      [...value].forEach((n,i)=>timeGlyphs[Number(n)].forEach((row,y)=>{
        for(let x=0;x<5;x++)if(row&(16>>x))s.rect(i*14+x*2,y*2+yOffset,3,2,col);
      }));
    }
    return c;
  }
  function padlock(){
    const c=cv(20,21),s=grid(c);
    s.stamp([
      '.....kkkkkk.....',
      '....kwwwwwwk....',
      '...kwggggggwk...',
      '...kwgkkkkgwk...',
      '...kwgk..kgwk...',
      '...kwgk..kgwk...',
      '...kwgk..kgwk...',
      '.kkkkkkkkkkkkkk.',
      'kwwwwwwwwwwwwwwk',
      'kwyyyyyyyyyyyyok',
      'kwyyyrryyrryyyok',
      'kwyyrrrrrrrryyok',
      'kyyyrrrrrrrryyok',
      'kyyyyrrrrrryyyok',
      'kyyyyyrrrryyyyok',
      'kyyyyyyrryyyyyok',
      'kooooooooooooook',
      '.kkkkkkkkkkkkkk.'
    ],2,1,{k:ink,w:white,g:'#be9db0',y:'#ffcd53',r:'#e73969',o:'#f29138'});
    return c;
  }
  function sprite(name, ...args) {
    const maker = {heart,star,flower,island,envelope,berry,veggie,cake,candle,flame,icon,letters,title,clockDigits,padlock}[name];
    return maker(...args);
  }
  return {cv,grid,sprite};
})();
