  // Metro map. Each line is a client journey, each station a step; shared steps are interchanges.
  // Hover a line for a label, click it to ride it. With a mouse a station opens its drill-down on hover and a
  // click keeps it open; on touch one tap opens it. The drill-down shows an isometric scene (metroIso, from iso.js)
  // and the step's numbers.
  // Five hidden items: a closed ghost station, a bug on the tracks, sprint review confetti,
  // a terminus past Handover and a night train (Konami code). Quiet maps (opts.quiet) leave the bug out,
  // because it would stall the rides the offer cards start.
  // Needs metroData() from journeys.js; draws scenes with metroIso() when it exists.
  function procMetro(cv,opts){
    opts=opts||{};opts.total=5;
    var cx=cv.getContext('2d'),still=window.matchMedia('(prefers-reduced-motion: reduce)').matches,CAL=opts.cal||'https://cal.com/px-mihnea/talk';
    var C={bg:'#0b1a2e',navy:'#051223',text:'#e8edf3',muted:'#a7b3c2',coral:'#ea5a47',amber:'#f1b96a',teal:'#10c29e',blue:'#7fa6d9',red:'#ff5a4e',
           lilac:'#b9a3f0',mint:'#7fe0c4',sand:'#e8cfa0',sky:'#9fd3f5',azure:'#4c9be8',rose:'#f29ab0',ph:'#ffd84d',panel:'rgba(6,16,30,.96)',hair:'rgba(255,255,255,.08)'};
    if(opts.bg)C.bg=opts.bg; // lets a host section blend the map into its own background
    var HEAD='"Josefin Sans", sans-serif',BODY='"Lato", sans-serif',MONO='"JetBrains Mono", ui-monospace, Menlo, monospace';
    var D=metroData(C),ST=D.ST,LINES=D.LINES,NL=LINES.length,NC=1,HL=(NL-1)/2;LINES.forEach(function(l){l.stops.forEach(function(s){NC=Math.max(NC,s[1]+1);});});
    // stations: column, the lines that stop there, shared or not
    var STN={};
    LINES.forEach(function(l,li){l.stops.forEach(function(s){var o=STN[s[0]]||(STN[s[0]]={id:s[0],col:s[1],lines:[]});o.lines.push(li);});});
    Object.keys(STN).forEach(function(k){STN[k].shared=STN[k].lines.length>1;});
    var DAYS=['MON','TUE','WED','THU','FRI'],KON=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
    var S={w:0,h:0,V:false,t:0,dt:0,mx:-999,my:-999,inside:false,ptr:'mouse',armed:null,touchT:null,hov:null,f:0,em:{},act:0,ctx:null,
           tip:{a:0,spec:null,ax:0,ay:0},day:2.3,ai:false,aiE:0,night:false,nE:0,idle:[],ride:null,hop:null,end:null,pin:null,ui:{legend:[]},
           bug:null,bugNext:9,bugGone:false,splat:null,conf:[],sp:[],toast:null,found:{},kon:0,stars:[],geo:null,ext:-1,lastLh:-1,pk:null,pkT:0,lvT:null};
    for(var i0=0;i0<70;i0++)S.stars.push({x:Math.random(),y:Math.random(),r:.3+Math.random()*1.1,p:Math.random()*6.3});
    LINES.forEach(function(){S.idle.push({u:Math.random(),d:0,a:1,wait:0});});

    function lerp(a,b,k){return a+(b-a)*k;}
    function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
    function rnd(a,b){return a+Math.random()*(b-a);}
    function ease(key,target,k){var v=S.em[key];v=v==null?target:lerp(v,target,k);S.em[key]=v;return v;}
    function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath();}
    function inR(r,x,y){return r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;}
    function found(id,label){if(!S.found[id]){S.found[id]=1;if(opts.found)opts.found(id,label);}}
    function say(text,col){S.toast={text:text,col:col||C.text,life:5};}
    function open(){window.open(CAL,'_blank','noopener');}
    function wrap(text,maxW){var words=String(text).split(' '),out=[],ln='';
      words.forEach(function(wd){var t=ln?ln+' '+wd:wd;if(cx.measureText(t).width>maxW&&ln){out.push(ln);ln=wd;}else ln=t;});if(ln)out.push(ln);return out;}
    function weekday(){return Math.floor(S.day)%5;}
    function size(){var r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;S.w=r.width;S.h=r.height;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0);layout();}

    // Geometry. Columns run along the journey, lanes across it. Lines keep their own lane between
    // stations and squeeze together at an interchange. The same map runs left to right on desktop
    // and top to bottom on a phone.
    // top to bottom in a narrow box, or in a tall box up to 740px wide (the page's phone layout runs to 760px)
    function layout(){
      var w=S.w,h=S.h,V=w<560||(w<740&&h>500),a0,a1,c,G,TB=V?6:7;S.V=V;
      if(V){G=Math.min(NL>4?27:34,(w*.5-30)/Math.max(1,NL-1));a0=opts.quiet?40:176;a1=h-(opts.quiet?60:112);c=22+HL*G;}
      else{G=opts.roomBelow?62:clamp((h-250)/Math.max(1,NL-1),34,NL>4?54:62);a0=84;a1=w-112;c=opts.roomBelow?86+HL*G:Math.max(150+HL*G,Math.min(h*.5,h-120-HL*G));}
      var sp=(a1-a0)/(NC-1);
      function P(col,v){return V?{x:c+v,y:a0+col*sp}:{x:a0+col*sp,y:c+v};}
      function lane(i){return (i-(NL-1)/2)*G;}
      function off(li,col){var st=null;LINES[li].stops.forEach(function(s){if(s[1]===col)st=STN[s[0]];});
        if(!st||!st.shared)return lane(li);var n=st.lines.length,k=st.lines.indexOf(li),m=0;st.lines.forEach(function(j){m+=lane(j);});return m/n+(k-(n-1)/2)*TB;}
      LINES.forEach(function(l,li){var c0=l.stops[0][1],c1=l.stops[l.stops.length-1][1],pts=[],at={};
        for(var col=c0;col<=c1;col++){var v=off(li,col);at[col]=pts.length;pts.push(P(col,v));
          if(col<c1){var v2=off(li,col+1),dv=Math.abs(v2-v);if(dv>.5){var dd=Math.min(dv,sp*.8)/sp/2;pts.push(P(col+.5-dd,v),P(col+.5+dd,v2));}}}
        var cum=[0];for(var j=1;j<pts.length;j++)cum.push(cum[j-1]+Math.hypot(pts[j].x-pts[j-1].x,pts[j].y-pts[j-1].y));
        l.pts=pts;l.cum=cum;l.len=cum[cum.length-1];l.st=l.stops.map(function(s){return{st:s[0],d:cum[at[s[1]]]};});});
      Object.keys(STN).forEach(function(k){var s=STN[k];
        if(!s.shared){var p=P(s.col,lane(s.lines[0]));s.x=p.x;s.y=p.y;s.r={x:p.x-9,y:p.y-9,w:18,h:18};s.top=V?p.x:p.y-9;return;}
        var vs=s.lines.map(function(li){return off(li,s.col);}),lo=Math.min.apply(null,vs)-6,hi=Math.max.apply(null,vs)+6,pa=P(s.col,lo),pb=P(s.col,hi);
        s.x=(pa.x+pb.x)/2;s.y=(pa.y+pb.y)/2;s.r=V?{x:pa.x,y:pa.y-7,w:pb.x-pa.x,h:14}:{x:pa.x-7,y:pa.y,w:14,h:pb.y-pa.y};s.top=V?pb.x:pa.y;});
      // points along each line and over its station names: cards are placed to avoid them
      var bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
      LINES.forEach(function(l){var sm=[];for(var j=1;j<l.pts.length;j++){var a=l.pts[j-1],b2=l.pts[j],n=Math.max(1,Math.ceil(Math.hypot(b2.x-a.x,b2.y-a.y)/6));
          for(var q=0;q<=n;q++)sm.push({x:lerp(a.x,b2.x,q/n),y:lerp(a.y,b2.y,q/n)});}
        if(!V)l.stops.forEach(function(st){var o=STN[st[0]];[-36,-18,0,18,36].forEach(function(dx){sm.push({x:o.x+dx,y:o.top-12});sm.push({x:o.x+dx,y:o.top-24});});});
        sm.forEach(function(q){bx0=Math.min(bx0,q.x);bx1=Math.max(bx1,q.x);by0=Math.min(by0,q.y);by1=Math.max(by1,q.y);});l.samp=sm;});
      S.pc={};S.panel=opts.roomBelow&&!V?Math.min(h,Math.ceil(by1+22+(opts.roomBelow===true?64:opts.roomBelow))):h;if(opts.onLayout)opts.onLayout({V:V,band:Math.ceil(by1+22),panel:S.panel});
      var rs=STN.stabilise,ho=STN.handover;
      S.geo={band:{x0:bx0,x1:bx1,y0:by0,y1:by1},P:P,lane:lane,V:V,c:c,sp:sp,G:G,a1:a1,lx:c+HL*G+16,
        ghost:V?{x:rs.x+G*.5,y:rs.y+sp*.45}:{x:rs.x+sp*.42,y:rs.y+G*.5},
        term:V?{x:ho.x,y:ho.y+(ho.r.h/2)+30}:{x:ho.x+46,y:ho.y}};
      S.idle.forEach(function(t,i){t.d=t.u*LINES[i].len;});
      if(S.ride){var l=LINES[S.ride.li];S.ride.d=Math.min(S.ride.d,l.len);}
    }
    function posAt(l,d){var c=l.cum,p=l.pts,j=0;d=clamp(d,0,l.len);while(j<c.length-2&&c[j+1]<d)j++;
      var seg=c[j+1]-c[j]||1,k=(d-c[j])/seg,a=p[j],b=p[j+1]||a;return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),ang:Math.atan2(b.y-a.y,b.x-a.x)};}
    function nearLine(l,mx,my){var best={d:1e9,x:0,y:0};
      for(var j=0;j<l.pts.length-1;j++){var a=l.pts[j],b=l.pts[j+1],dx=b.x-a.x,dy=b.y-a.y,q=dx*dx+dy*dy||1,t=clamp(((mx-a.x)*dx+(my-a.y)*dy)/q,0,1),x=a.x+t*dx,y=a.y+t*dy,d=Math.hypot(mx-x,my-y);
        if(d<best.d)best={d:d,x:x,y:y};}return best;}
    function stPos(st){return{x:STN[st].x,y:STN[st].y};}
    function ctxLine(st){var c=S.ctx;if(c!=null&&STN[st].lines.indexOf(c)>=0)return c;return STN[st].lines[0];}

    // Hit testing, against the last drawn frame. Higher priority wins; lines go by distance.
    function hits(mx,my){
      var g=S.geo,u=S.ui,best=null;if(!g)return null;
      function cand(o,score){if(!best||score>best.score){o.score=score;best=o;}}
      if(u.pin){if(inR(u.pin.btn,mx,my))cand({kind:'cardbtn',key:'pinbtn'},1000);else if(inR(u.pin.x,mx,my))cand({kind:'cardx',key:'pinx'},1000);else if(inR(u.pin.r,mx,my))cand({kind:'cardbody',key:'pin'},900);}
      if(u.end){if(inR(u.end.btn,mx,my))cand({kind:'cardbtn',key:'endbtn'},1000);else if(inR(u.end.x,mx,my))cand({kind:'endx',key:'endx'},1000);else if(inR(u.end.r,mx,my))cand({kind:'cardbody',key:'end'},900);}
      if(best)return best;
      if(inR(u.cta,mx,my))cand({kind:'cta',key:'cta'},800);
      if(inR(u.ai,mx,my))cand({kind:'ai',key:'ai',ax:u.ai.x+u.ai.w-18,ay:u.ai.y+u.ai.h},800);
      if(inR(u.day,mx,my))cand({kind:'day',key:'day',ax:u.day.x+20,ay:u.day.y+u.day.h},800);
      u.legend.forEach(function(it){if(inR(it.r,mx,my))cand({kind:'line',li:it.li,key:'line:'+it.li,ax:it.r.x+10,ay:it.r.y+it.r.h,legend:true},700);});
      if(S.bug){var bp=posAt(LINES[S.bug.li],S.bug.d),bd=Math.hypot(mx-bp.x,my-bp.y);if(bd<14)cand({kind:'bug',key:'bug',ax:bp.x,ay:bp.y-8},600-bd);}
      var gd=Math.hypot(mx-g.ghost.x,my-g.ghost.y);if(gd<12)cand({kind:'ghost',key:'ghost',ax:g.ghost.x,ay:g.ghost.y-8},500-gd);
      var td=Math.hypot(mx-g.term.x,my-g.term.y);if(td<12)cand({kind:'term',key:'term',ax:g.term.x,ay:g.term.y-8},500-td);
      Object.keys(STN).forEach(function(k){var s=STN[k],r=s.r;if(mx>=r.x-4&&mx<=r.x+r.w+4&&my>=r.y-4&&my<=r.y+r.h+4)cand({kind:'station',st:k,key:'st:'+k,ax:s.x,ay:(g.V?s.y:r.y)-4},450-Math.hypot(mx-s.x,my-s.y)*.01);});
      LINES.forEach(function(l,i){var n=nearLine(l,mx,my);if(n.d<8)cand({kind:'line',li:i,key:'line:'+i,ax:n.x,ay:n.y-6},100-n.d);});
      return best;
    }
    function hintFor(h){var tap=S.ptr!=='mouse'?'Tap again':'Click';
      if(!h)return '';if(h.kind==='line')return tap+' to ride this line';if(h.kind==='station')return S.ptr==='mouse'?'Click to keep it open':'Tap to look inside';
      if(h.kind==='ghost')return tap+' to look closer';if(h.kind==='term')return tap+' to plan the trip';if(h.kind==='bug')return 'Click to fix it';
      if(h.kind==='ai')return 'Click to switch '+(S.ai?'off':'on');if(h.kind==='day')return 'Skip to the sprint review?';return '';}

    // Actions
    function startRide(li){var l=LINES[li];S.pin=null;S.end=null;S.act=li;S.ctx=li;S.hop=null;
      if(still){S.ride={li:li,d:l.len,si:l.st.length,dwell:0,done:true};S.end=opts.quiet?null:{li:li,t:0};return;}
      S.ride={li:li,d:0,si:0,dwell:0,done:false};arrive();}
    function arrive(){var R=S.ride,l=LINES[R.li],s=l.st[R.si];if(!s)return;
      R.d=s.d;R.dwell=opts.quiet?(R.si===0?.8:2.4):1.3;S.hop={li:R.li,st:s.st,t:0,first:R.si===0};
      if(s.st==='build'&&weekday()===4)friday();
      R.si++;if(R.si>=l.st.length){R.done=true;R.dwell=1.5;}}
    function friday(){var b=STN.build,cols=[C.coral,C.amber,C.teal,C.lilac,C.sky,C.rose,C.mint];
      for(var i=0;i<46;i++){var a=rnd(0,6.3),sp=rnd(60,190);S.conf.push({x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-90,col:cols[i%cols.length],life:still?1:rnd(1.2,1.9),rot:rnd(0,6.3),vr:rnd(-8,8)});}
      if(still)S.conf.forEach(function(p){p.x+=p.vx*.35;p.y+=p.vy*.35+30;});
      say('Sprint review · build '+(3+Math.floor(S.day/5))+'.'+(1+Math.floor(Math.random()*9))+' demoed to you',C.amber);found('friday','Sprint review');}
    function squash(){var b=S.bug;if(!b)return;var p=posAt(LINES[b.li],b.d);S.splat={x:p.x,y:p.y,t:0};S.bug=null;S.bugGone=true;S.bugNext=S.t+rnd(20,32);
      say('Bug fixed in 4 min · regression test added',C.teal);found('bug','Bug on the line');}
    function preview(h){S.end=null;S.lvT=null;
      if(h.kind==='ghost'){S.pin={kind:'ghost',t:0,hover:true};found('ghost','Rewrite everything');}
      else{var li=ctxLine(h.st);S.act=li;S.pin={kind:'station',st:h.st,li:li,t:0,hover:true};}}
    function act(h){
      if(!h)return;var k=h.kind;
      if(k==='cardbtn'){open();S.pin=null;S.end=null;}
      else if(k==='cta'){open();}
      else if(k==='cardx'){S.pin=null;}
      else if(k==='endx'){S.end=null;}
      else if(k==='ai'){S.ai=!S.ai;say(S.ai?'AI in our workflow: faster reviews, tests and docs. People still review every line.':'AI off · the same engineers, a little slower',S.ai?C.lilac:C.muted);}
      else if(k==='day'){S.day=Math.floor(S.day/5)*5+4.02;friday();}
      else if(k==='line'){startRide(h.li);if(opts.onPick)opts.onPick(h.li);}
      else if(k==='station'){S.end=null;var li=ctxLine(h.st);S.act=li;S.pin={kind:'station',st:h.st,li:li,t:0};if(opts.onPick)opts.onPick(li);}
      else if(k==='ghost'){S.end=null;S.pin={kind:'ghost',t:0};found('ghost','Rewrite everything');}
      else if(k==='term'){found('terminus','Your team, on its own');say('Next stop: your call. Opening the booking page.',C.amber);open();}
      else if(k==='bug')squash();
      if(still)frame(0);
    }

    // Where a W×H card goes: the spot near its anchor that covers the least of line li (the highlighted one,
    // weighted hardest) and of the other lines, and never the anchor itself. Cached per size and anchor.
    function place(W,H,ax,ay,li){
      var key=[W|0,H|0,Math.round(ax/4),Math.round(ay/4),li].join(':');if(S.pc[key])return S.pc[key];
      var w=S.w,h=S.h,b=S.geo.band,best=null;
      function score(x,y){var sc=0,m=6;
        LINES.forEach(function(l,i){var wt=i===li?1000:(li<0?40:12);l.samp.forEach(function(q){if(q.x>x-m&&q.x<x+W+m&&q.y>y-m&&q.y<y+H+m)sc+=wt;});});
        if(ax>x-6&&ax<x+W+6&&ay>y-6&&ay<y+H+6)sc+=1e6;
        return sc+Math.hypot(Math.max(x-ax,0,ax-x-W),Math.max(y-ay,0,ay-y-H))*.4;}
      function at(x,y){x=clamp(x,8,Math.max(8,w-W-8));y=clamp(y,8,Math.max(8,h-H-8));var sc=score(x,y);if(!best||sc<best.s)best={x:x,y:y,s:sc};}
      at(ax+16,ay-H-10);at(ax-W-16,ay-H-10);at(ax+16,ay+18);at(ax-W-16,ay+18);at(ax-W/2,ay-H-14);at(ax-W/2,ay+18);at(ax+24,ay-H/2);at(ax-W-24,ay-H/2);
      if(best.s>200){[b.y0-H-10,b.y1+12,8,h-H-8].forEach(function(y){for(var x=8;x<=w-W-8;x+=20)at(x,y);});
        [b.x0-W-12,b.x1+12].forEach(function(x){for(var y=8;y<=h-H-8;y+=20)at(x,y);});}
      S.pc[key]=best;return best;}

    // Small cards: hover labels, hop cards, the ride end card and the ghost card. sp.li is the line to keep clear.
    function card(ax,ay,sp,alpha){
      var W=Math.min(sp.w||252,S.w-24),iw=W-28,bl=[],gl=[],h=16;
      cx.font=sp.mono?'400 11px '+MONO:'400 12.5px '+BODY;if(sp.body)bl=wrap(sp.body,iw);
      cx.font='400 12px '+BODY;if(sp.get)gl=wrap(sp.get,iw);
      h+=16+(sp.sub?17:0)+bl.length*(sp.mono?15:17)+(gl.length?24+gl.length*16:0)+(sp.hint?18:0)+(sp.btn?42:0)+8;
      var pl=place(W,h,ax,ay,sp.li==null?-1:sp.li),x=pl.x,y=pl.y;
      cx.globalAlpha=alpha;cx.save();cx.shadowColor='rgba(0,0,0,.45)';cx.shadowBlur=24;cx.shadowOffsetY=8;cx.fillStyle=C.panel;rr(x,y,W,h,10);cx.fill();cx.restore();
      cx.globalAlpha=alpha;cx.strokeStyle=C.hair;cx.lineWidth=1;rr(x+.5,y+.5,W-1,h-1,10);cx.stroke();
      var yy=y+24;cx.textAlign='left';
      if(sp.col){cx.fillStyle=sp.col;cx.beginPath();cx.arc(x+18,yy-4,3.5,0,6.3);cx.fill();}
      cx.fillStyle=C.text;cx.font='700 13px '+HEAD;cx.fillText(sp.title,x+(sp.col?28:14),yy);
      var xr=null;if(sp.close){xr={x:x+W-30,y:y+6,w:24,h:24};cx.fillStyle=C.muted;cx.font='400 16px '+BODY;cx.textAlign='center';cx.fillText('×',x+W-18,y+23);cx.textAlign='left';}
      if(sp.sub){yy+=17;cx.fillStyle=C.amber;cx.font='500 11px '+MONO;cx.fillText(sp.sub,x+14,yy);}
      cx.fillStyle=sp.mono?C.text:C.muted;cx.font=sp.mono?'400 11px '+MONO:'400 12.5px '+BODY;
      bl.forEach(function(t){yy+=sp.mono?15:17;cx.fillText(t,x+14,yy);});
      if(gl.length){yy+=22;cx.fillStyle=C.muted;cx.font='600 9.5px '+HEAD;cx.fillText('YOU GET',x+14,yy);cx.fillStyle=C.text;cx.font='400 12px '+BODY;gl.forEach(function(t){yy+=16;cx.fillText(t,x+14,yy);});}
      if(sp.hint){yy+=18;cx.fillStyle=C.amber;cx.font='italic 400 11.5px '+BODY;cx.fillText(sp.hint,x+14,yy);}
      var br=null;if(sp.btn){yy+=14;br={x:x+14,y:yy,w:iw,h:30};cx.fillStyle=C.amber;rr(br.x,br.y,br.w,br.h,6);cx.fill();
        cx.fillStyle=C.navy;cx.font='700 12.5px '+HEAD;cx.textAlign='center';cx.fillText(sp.btn,br.x+br.w/2,br.y+19);cx.textAlign='left';}
      cx.globalAlpha=1;return{r:{x:x,y:y,w:W,h:h},btn:br,x:xr};
    }

    // Where a wide station card sits: under the lines, and along them in step with its station. A card for a
    // station near the start hangs to the right of it, one near the middle is centred on it, one near the end
    // hangs to its left.
    function anchorPos(ax,W,ph){var b=S.geo.band,f=clamp((ax-b.x0)/Math.max(1,b.x1-b.x0),0,1);
      return{x:clamp(ax-f*W,8,S.w-W-8),y:clamp(b.y1+12,8,Math.max(8,S.h-(ph||0)-8))};}
    function wideW(){return Math.min(640,S.w-24);}

    // Station drill-down, wide form for desktop: the scene on the left, the text on the right. It is short
    // enough to sit clear of the lines, and place() puts it where it covers the least of them.
    function drillWide(st,li,t,alpha,at){
      var s=ST[st],stn=STN[st],l=LINES[li],w=S.w,W=wideW(),LW=200,ISO=124,tx0=LW+18,iw=W-tx0-16;
      var what=(s.by&&s.by[l.id])||s.what,others=stn.lines.filter(function(j){return j!==li;});
      cx.font='400 12.5px '+BODY;var wl=wrap(what,iw);cx.font='400 12px '+BODY;var gl=wrap(s.get,iw);
      cx.font='italic 400 11px '+BODY;var chips=others.length?wrap('Also on '+others.map(function(j){return LINES[j].name;}).join(', '),iw):[];
      var lh=10+ISO+14;
      var rh=30+16+(chips.length?4+chips.length*15:0)+4+wl.length*17+22+gl.length*16+16;
      var ph=Math.max(lh,rh),p=stPos(st),pl=at||anchorPos(p.x,W,ph),x=pl.x,y=pl.y,tx=x+tx0;
      cx.globalAlpha=alpha;cx.save();cx.shadowColor='rgba(0,0,0,.5)';cx.shadowBlur=28;cx.shadowOffsetY=10;cx.fillStyle=C.panel;rr(x,y,W,ph,12);cx.fill();cx.restore();
      cx.globalAlpha=alpha;cx.strokeStyle=C.hair;cx.lineWidth=1;rr(x+.5,y+.5,W-1,ph-1,12);cx.stroke();
      // left: the scene on a soft glow in the line colour
      cx.save();rr(x+6,y+6,LW,ph-12,9);cx.clip();var gr=cx.createRadialGradient(x+6+LW/2,y+ISO*.7,4,x+6+LW/2,y+ISO*.7,LW*.7);
      gr.addColorStop(0,l.col);gr.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=alpha*.16;cx.fillStyle=gr;cx.fillRect(x,y,LW+12,ph);cx.restore();
      var ap=still?1:clamp(t/.7,0,1);cx.globalAlpha=alpha;
      if(typeof metroIso==='function')metroIso(cx,s.iso,x+6+LW/2,y+ph/2+ISO*.16,ISO/150,S.t,C,{col:l.col,appear:ap,still:still,num:s.num.v});
      cx.globalAlpha=alpha;cx.textAlign='left';
      // right: name, timing, who, what, what you get, the button
      var yy=y+30;cx.fillStyle=l.col;cx.beginPath();cx.arc(tx+4,yy-5,4,0,6.3);cx.fill();
      cx.fillStyle=C.text;cx.font='700 15px '+HEAD;cx.fillText(s.n,tx+16,yy);
      var xr={x:x+W-32,y:y+6,w:26,h:26};cx.fillStyle=C.muted;cx.font='400 18px '+BODY;cx.textAlign='center';cx.fillText('×',x+W-19,y+24);cx.textAlign='left';
      yy+=16;cx.fillStyle=C.amber;cx.font='500 11px '+MONO;cx.fillText(s.when+' · '+l.name,tx,yy);
      if(chips.length){yy+=4;cx.fillStyle=C.muted;cx.font='italic 400 11px '+BODY;chips.forEach(function(c){yy+=15;cx.fillText(c,tx,yy);});}
      yy+=4;
      cx.fillStyle=C.muted;cx.font='400 12.5px '+BODY;wl.forEach(function(q){yy+=17;cx.fillText(q,tx,yy);});
      yy+=22;cx.fillStyle=C.muted;cx.font='600 9.5px '+HEAD;cx.fillText('YOU GET',tx,yy);cx.fillStyle=C.text;cx.font='400 12px '+BODY;gl.forEach(function(q){yy+=16;cx.fillText(q,tx,yy);});
      cx.globalAlpha=1;return{r:{x:x,y:y,w:W,h:ph},btn:null,x:xr};
    }

    // Station drill-down on a phone: the isometric scene on top, then who, what and what you get.
    // Wider maps use drillWide.
    function drill(st,li,t,alpha,at){
      if(!S.V)return drillWide(st,li,t,alpha,at);
      var s=ST[st],stn=STN[st],l=LINES[li],w=S.w,h=S.h,V=S.V,W=Math.min(V?w-24:340,w-24),iw=W-28,ISO=V?118:132;
      var what=(s.by&&s.by[l.id])||s.what;
      cx.font='400 12.5px '+BODY;var wl=wrap(what,iw);cx.font='400 12px '+BODY;var gl=wrap(s.get,iw);
      var others=stn.lines.filter(function(j){return j!==li;}),chips=others.length?wrap('Also on '+others.map(function(j){return LINES[j].name;}).join(', '),iw-10):[];
      var ph=10+ISO+22+16+(chips.length?chips.length*15+4:0)+4+wl.length*17+22+gl.length*16+14;
      var p=stPos(st),x,y;
      if(V){x=12;y=clamp(p.y-ph-24,8,h-ph-8);if(p.y-ph-24<8)y=clamp(p.y+24,8,h-ph-8);}
      else{var pl=place(W,ph,p.x,p.y,li);x=pl.x;y=pl.y;}
      cx.globalAlpha=alpha;cx.save();cx.shadowColor='rgba(0,0,0,.5)';cx.shadowBlur=28;cx.shadowOffsetY=10;cx.fillStyle=C.panel;rr(x,y,W,ph,12);cx.fill();cx.restore();
      cx.globalAlpha=alpha;cx.strokeStyle=C.hair;cx.lineWidth=1;rr(x+.5,y+.5,W-1,ph-1,12);cx.stroke();
      // scene backdrop: a soft glow in the line colour
      cx.save();rr(x+6,y+6,W-12,ISO+4,9);cx.clip();var gr=cx.createRadialGradient(x+W/2,y+ISO*.7,4,x+W/2,y+ISO*.7,W*.6);
      gr.addColorStop(0,l.col);gr.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=alpha*.16;cx.fillStyle=gr;cx.fillRect(x,y,W,ISO+10);cx.restore();
      var ap=still?1:clamp(t/.7,0,1);cx.globalAlpha=alpha;
      if(typeof metroIso==='function')metroIso(cx,s.iso,x+W/2,y+10+ISO*.66,ISO/150,S.t,C,{col:l.col,appear:ap,still:still,num:s.num.v});
      cx.globalAlpha=alpha;var yy=y+10+ISO+22;cx.textAlign='left';
      cx.fillStyle=l.col;cx.beginPath();cx.arc(x+18,yy-5,4,0,6.3);cx.fill();
      cx.fillStyle=C.text;cx.font='700 15px '+HEAD;cx.fillText(s.n,x+30,yy);
      var xr={x:x+W-32,y:y+6,w:26,h:26};cx.fillStyle=C.muted;cx.font='400 18px '+BODY;cx.textAlign='center';cx.fillText('×',x+W-19,y+24);cx.textAlign='left';
      yy+=16;cx.fillStyle=C.amber;cx.font='500 11px '+MONO;cx.fillText(s.when+' · '+l.name,x+14,yy);
      if(chips.length){yy+=4;cx.fillStyle=C.muted;cx.font='italic 400 11px '+BODY;chips.forEach(function(c){yy+=15;cx.fillText(c,x+14,yy);});}
      yy+=4;
      cx.fillStyle=C.muted;cx.font='400 12.5px '+BODY;wl.forEach(function(t){yy+=17;cx.fillText(t,x+14,yy);});
      yy+=22;cx.fillStyle=C.muted;cx.font='600 9.5px '+HEAD;cx.fillText('YOU GET',x+14,yy);cx.fillStyle=C.text;cx.font='400 12px '+BODY;gl.forEach(function(t){yy+=16;cx.fillText(t,x+14,yy);});
      cx.globalAlpha=1;return{r:{x:x,y:y,w:W,h:ph},btn:null,x:xr};
    }

    function drawTrain(p,col,len,wd,a,big){
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);cx.globalAlpha=a;
      if(S.nE>.02){cx.globalAlpha=a*.22*S.nE;cx.fillStyle='#fff3d6';cx.beginPath();cx.moveTo(len/2,-wd/2);cx.lineTo(len/2+30,-wd*1.6);cx.lineTo(len/2+30,wd*1.6);cx.lineTo(len/2,wd/2);cx.closePath();cx.fill();cx.globalAlpha=a;}
      if(big){cx.globalAlpha=a*.25;cx.fillStyle=col;rr(-len/2-4,-wd/2-4,len+8,wd+8,6);cx.fill();cx.globalAlpha=a;}
      cx.fillStyle=col;rr(-len/2,-wd/2,len,wd,3);cx.fill();
      cx.fillStyle=S.nE>.5?'#fff3d6':C.navy;cx.globalAlpha=a*(big?.9:.7);cx.fillRect(len/2-4.5,-wd/2+1.5,2.5,wd-3);
      if(big){cx.globalAlpha=a;cx.strokeStyle='#ffffff';cx.lineWidth=1.3;rr(-len/2,-wd/2,len,wd,3);cx.stroke();}
      cx.restore();
    }
    function drawBug(p,t){
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);cx.strokeStyle=C.red;cx.lineWidth=1.1;
      for(var i=-1;i<=1;i++){var sw=Math.sin(t*14+i*2)*1.6;cx.beginPath();cx.moveTo(i*2.5,-2);cx.lineTo(i*2.5+sw,-6);cx.moveTo(i*2.5,2);cx.lineTo(i*2.5-sw,6);cx.stroke();}
      cx.fillStyle=C.red;cx.beginPath();cx.ellipse(0,0,5,3.4,0,0,6.3);cx.fill();
      cx.beginPath();cx.arc(5.5,0,2,0,6.3);cx.fill();cx.fillStyle=C.navy;cx.fillRect(-.4,-3.4,.8,6.8);
      cx.restore();
    }
    function path(l){cx.beginPath();l.pts.forEach(function(p,j){if(j)cx.lineTo(p.x,p.y);else cx.moveTo(p.x,p.y);});}

    function frame(dt){
      S.dt=dt;S.t+=dt;if(!S.geo)return;var w=S.w,h=S.h,g=S.geo,V=g.V,k=still?1:Math.min(1,dt*10);
      if(!still)S.day+=dt/1.8;
      S.aiE=still?(S.ai?1:0):lerp(S.aiE,S.ai?1:0,Math.min(1,dt*4));S.nE=still?(S.night?1:0):lerp(S.nE,S.night?1:0,Math.min(1,dt*3));
      var spd=1+.3*S.aiE;
      // bug: appears now and then, crawls along a track and stops trains behind it
      if(still){if(!S.bugGone&&!S.bug&&!opts.quiet)S.bug={li:2,d:LINES[2].len*.62,t:0,life:1e9};}
      else{if(!S.bug&&S.t>=S.bugNext&&!opts.quiet){var li=(Math.random()*NL)|0;S.bug={li:li,d:LINES[li].len*rnd(.42,.72),t:0,life:24};}
        if(S.bug){var b=S.bug;b.t+=dt;b.d+=dt*5;if(b.t>b.life||b.d>LINES[b.li].len-8){S.bug=null;S.bugNext=S.t+rnd(16,26);}}}
      function blocked(li,d){var b=S.bug;return b&&b.li===li&&b.d>d&&b.d-d<22;}

      // hover
      var hov=S.inside?hits(S.mx,S.my):null;S.hov=hov;
      // with a mouse, a station opens its full card on hover: after 100 ms on it, and it closes 300 ms after
      // the pointer leaves both the station and the card. A click pins the card; a pinned card ignores hover.
      if(S.ptr==='mouse'){var nowT=performance.now(),tk=hov&&(hov.kind==='station'||hov.kind==='ghost')?hov.key:null,
          onCard=hov&&(hov.key==='pin'||hov.key==='pinbtn'||hov.key==='pinx'),pinKey=S.pin?(S.pin.kind==='ghost'?'ghost':'st:'+S.pin.st):null;
        if(tk!==S.pk){S.pk=tk;S.pkT=nowT;}
        if(tk&&tk!==pinKey&&(!S.pin||S.pin.hover)&&nowT-S.pkT>=100)preview(hov);
        if(S.pin&&S.pin.hover&&!onCard&&tk!==pinKey){if(S.lvT==null)S.lvT=nowT;else if(nowT-S.lvT>=300){S.pin=null;S.lvT=null;}}else S.lvT=null;}
      var tipKinds={line:1,station:1,ghost:1,term:1,bug:1,ai:1,day:1};
      cv.style.cursor=hov&&hov.kind!=='cardbody'?'pointer':'default';
      var hl=hov&&hov.kind==='line'?hov.li:(hov&&S.ext<0?-1:S.ext),hs=hov&&hov.kind==='station'?hov.st:null;
      // tell the page which line the pointer is on, so offer cards outside the canvas can follow
      var lh=hov&&hov.kind==='line'?hov.li:hs?STN[hs].lines.length===1?STN[hs].lines[0]:-1:-1;if(lh!==S.lastLh){S.lastLh=lh;if(opts.onLine)opts.onLine(lh);}
      // and whether a card is open, so the page can lift the map above anything overlapping it
      var po=!!(S.pin||S.end);if(po!==S.lastPo){S.lastPo=po;if(opts.onCard)opts.onCard(po);}
      if(hl>=0){S.ctx=hl;if(V)S.act=hl;}
      function lineOn(i){if(hl>=0)return i===hl;if(hs)return STN[hs].lines.indexOf(i)>=0;if(S.pin&&S.pin.kind==='station')return STN[S.pin.st].lines.indexOf(i)>=0;
        if(S.ride&&!S.ride.done)return i===S.ride.li;return V?i===S.act:true;}

      // background
      var PH=S.panel||h;if(PH<h){cx.clearRect(0,0,w,h);cx.fillStyle=C.bg;rr(0,0,w,PH,16);cx.fill();}else{cx.fillStyle=C.bg;cx.fillRect(0,0,w,h);}
      if(S.nE>.01){cx.globalAlpha=.55*S.nE;cx.fillStyle='#02060d';if(PH<h){rr(0,0,w,PH,16);cx.fill();}else cx.fillRect(0,0,w,h);
        S.stars.forEach(function(s){cx.globalAlpha=S.nE*(.35+.3*Math.sin(S.t*1.3+s.p));cx.fillStyle='#ffffff';cx.beginPath();cx.arc(s.x*w,s.y*PH,s.r,0,6.3);cx.fill();});cx.globalAlpha=1;}

      // header: week clock, hint, AI switch. Quiet maps have none of them.
      if(opts.quiet){S.ui.day=null;S.ui.ai=null;}else{
      cx.textAlign='left';cx.fillStyle=C.amber;cx.font='500 11px '+MONO;
      var wk=3+Math.floor(S.day/5),dayTxt='WEEK '+(wk<10?' ':'')+wk+' · '+DAYS[weekday()];cx.fillText(dayTxt,20,28);
      var dw=cx.measureText('WEEK 99 · WED').width;S.ui.day={x:14,y:14,w:dw+12,h:20};
      var eDay=ease('day',hov&&hov.kind==='day'?1:0,k);if(eDay>.02){cx.globalAlpha=eDay;cx.fillRect(20,32,dw*eDay,1);cx.globalAlpha=1;}
      if(opts.hint!==false){cx.fillStyle=C.muted;cx.font='400 12px '+BODY;cx.fillText(V?'Tap a line to ride it, a station to look inside.':'Three routes, one per starting point. Hover a station to look inside, click a line to ride it.',20,47);}
      var tw2=36,th=20,tx2=w-20-tw2,ty2=16;cx.font='600 12px '+HEAD;var alw=cx.measureText('AI in our workflow').width;
      S.ui.ai={x:tx2-alw-12,y:ty2-4,w:alw+12+tw2+4,h:th+8};
      var eAi=ease('ai',hov&&hov.kind==='ai'?1:0,k);
      cx.textAlign='right';cx.fillStyle=S.ai?C.lilac:C.text;cx.fillText('AI in our workflow',tx2-10,ty2+14);
      cx.globalAlpha=.9;cx.fillStyle=S.aiE>.5?'rgba(185,163,240,.35)':'rgba(255,255,255,.12)';rr(tx2,ty2,tw2,th,10);cx.fill();
      cx.strokeStyle=eAi>.02?C.lilac:C.hair;cx.lineWidth=1;rr(tx2+.5,ty2+.5,tw2-1,th-1,10);cx.stroke();
      cx.globalAlpha=1;cx.fillStyle=S.aiE>.5?C.lilac:C.muted;cx.beginPath();cx.arc(tx2+10+S.aiE*16,ty2+10,7,0,6.3);cx.fill();
      if(S.aiE>.02&&!V){cx.globalAlpha=S.aiE;cx.fillStyle=C.lilac;cx.font='400 11.5px '+BODY;cx.fillText('Faster reviews, tests and docs',w-20,ty2+36);cx.globalAlpha=1;}
      }

      // legend: the six journeys
      S.ui.legend=[];cx.textAlign='left';
      if(opts.legend!==false)LINES.forEach(function(l,li){var cols=V?2:3,col=li%cols,row=Math.floor(li/cols),cw=(w-40)/cols,x=20+col*cw,y=(V?74:72)+row*18,on=ease('lg:'+li,lineOn(li)?1:0,k),em=ease('lh:'+li,hl===li||(V&&S.act===li)?1:0,k);
        cx.globalAlpha=lerp(.45,1,on);cx.strokeStyle=l.col;cx.lineWidth=3+em;cx.lineCap='round';cx.beginPath();cx.moveTo(x,y-4);cx.lineTo(x+14,y-4);cx.stroke();
        cx.fillStyle=em>.5?C.text:C.muted;cx.font=(em>.5?'700 ':'400 ')+'11.5px '+BODY;cx.fillText(l.name,x+20,y);
        S.ui.legend.push({li:li,r:{x:x-4,y:y-13,w:Math.min(cw-6,cx.measureText(l.name).width+28),h:17}});});
      cx.globalAlpha=1;

      // ghost spur (dashed, grey) off Stabilise, and the terminus past Handover
      var rs=STN.stabilise,ho=STN.handover,eG=ease('ghost',hov&&hov.kind==='ghost'?1:0,k),eT=ease('term',hov&&hov.kind==='term'?1:0,k);
      cx.setLineDash([3,5]);cx.lineWidth=3;cx.lineCap='round';cx.globalAlpha=.35+.35*eG;cx.strokeStyle=C.muted;cx.beginPath();cx.moveTo(rs.x,rs.y);cx.lineTo(g.ghost.x,g.ghost.y);cx.stroke();
      cx.globalAlpha=.22+.5*eT;cx.strokeStyle=C.coral;cx.beginPath();cx.moveTo(ho.x,ho.y);cx.lineTo(g.term.x,g.term.y);cx.stroke();cx.setLineDash([]);
      // lines
      LINES.forEach(function(l,i){var on=ease('ln:'+i,lineOn(i)?1:0,k),em=ease('lnh:'+i,hl===i?1:0,k);
        cx.lineJoin='round';cx.lineCap='round';
        // a highlighted line gets a wide glow and a thicker stroke; the others fade back further
        var dim=hl>=0?.16:.3;
        if(em>.02){cx.globalAlpha=.28*em;cx.strokeStyle=l.col;cx.lineWidth=18;path(l);cx.stroke();cx.globalAlpha=.5*em;cx.lineWidth=10;path(l);cx.stroke();}
        cx.globalAlpha=lerp(dim,1,on);cx.strokeStyle=l.col;cx.lineWidth=4.5+em*2;path(l);cx.stroke();});
      cx.globalAlpha=1;
      // stations: interchanges are white pills across the lines, single stops are rings
      Object.keys(STN).forEach(function(id){var s=STN[id],r=s.r,on=s.lines.some(lineOn),em=ease('st:'+id,hs===id||(S.pin&&S.pin.st===id)||(opts.quiet&&S.hop&&S.ride&&S.hop.st===id)?1:0,k),a=lerp(.4,1,ease('sa:'+id,on?1:0,k));
        cx.globalAlpha=a;
        if(s.shared){cx.fillStyle=C.text;rr(r.x,r.y,r.w,r.h,7);cx.fill();cx.strokeStyle=em>.02?C.amber:C.navy;cx.lineWidth=2+em;rr(r.x,r.y,r.w,r.h,7);cx.stroke();}
        else{var l=LINES[s.lines[0]];cx.fillStyle=C.text;cx.beginPath();cx.arc(s.x,s.y,5.5,0,6.3);cx.fill();cx.strokeStyle=em>.02?C.amber:l.col;cx.lineWidth=2.6;cx.beginPath();cx.arc(s.x,s.y,5.5+em,0,6.3);cx.stroke();}});
      // station names: all of them on desktop, the active line's on a phone
      if(!V){Object.keys(STN).forEach(function(id){var s=STN[id],on=s.lines.some(lineOn),em=S.em['st:'+id]||0;
          cx.globalAlpha=lerp(.45,1,ease('sl:'+id,on?1:0,k));cx.font=(s.shared?'700 11.5px ':'600 11px ')+HEAD;cx.textAlign='center';cx.fillStyle=em>.3?C.amber:C.text;
          var ln=wrap(ST[id].n,Math.max(70,g.sp-12)),by=s.top-(s.shared?8:7);
          ln.forEach(function(t,i){cx.fillText(t,s.x,by-(ln.length-1-i)*12);});});}
      else{var al=LINES[S.act],lx=g.lx;al.stops.forEach(function(st){var s=STN[st[0]],em=S.em['st:'+st[0]]||0;
          cx.globalAlpha=.5;cx.strokeStyle=al.col;cx.lineWidth=1;cx.setLineDash([1,3]);cx.beginPath();cx.moveTo(s.shared?s.r.x+s.r.w+3:s.x+9,s.y);cx.lineTo(lx-5,s.y);cx.stroke();cx.setLineDash([]);
          cx.globalAlpha=1;cx.textAlign='left';cx.fillStyle=em>.3?C.amber:C.text;cx.font='600 12px '+HEAD;cx.fillText(ST[st[0]].n,lx,s.y+1);
          cx.fillStyle=C.muted;cx.font='400 10px '+MONO;cx.fillText(ST[st[0]].when,lx,s.y+14);});}
      cx.globalAlpha=1;
      // ghost station and terminus
      cx.globalAlpha=.55+.45*eG;cx.setLineDash([2,3]);cx.strokeStyle=C.muted;cx.lineWidth=1.6;cx.beginPath();cx.arc(g.ghost.x,g.ghost.y,6,0,6.3);cx.stroke();cx.setLineDash([]);
      cx.fillStyle=C.muted;cx.font='italic 400 10.5px '+BODY;cx.textAlign='left';
      if(V){cx.setLineDash([1,3]);cx.lineWidth=1;cx.beginPath();cx.moveTo(g.ghost.x+9,g.ghost.y);cx.lineTo(g.lx-5,g.ghost.y);cx.stroke();cx.setLineDash([]);}
      cx.fillText('Rewrite?',V?g.lx:g.ghost.x+10,g.ghost.y+4);
      cx.globalAlpha=.3+.6*eT;cx.strokeStyle=C.coral;cx.lineWidth=1.6;cx.beginPath();cx.arc(g.term.x,g.term.y,5,0,6.3);cx.stroke();cx.globalAlpha=1;

      // idle trains: one per line, slow, looping
      var rideLi=S.ride?S.ride.li:-1;
      S.idle.forEach(function(t,i){var l=LINES[i];
        if(!still&&!blocked(i,t.d)){if(t.wait>0){t.wait-=dt;if(t.wait<=0){t.d=0;}}else{t.d+=dt*24*spd;if(t.d>=l.len){t.d=l.len;t.wait=1.2;}}}
        var target=i===rideLi?0:(t.wait>0?0:1);t.a=still?target:lerp(t.a,target,Math.min(1,dt*(target?3:6)));
        if(t.a>.02){var p=posAt(l,t.d);drawTrain(p,l.col,12,6.5,t.a*lerp(.45,1,ease('ln:'+i,lineOn(i)?1:0,0)),false);
          if(S.aiE>.3&&!still&&Math.random()<dt*10&&S.sp.length<160)S.sp.push({x:p.x+rnd(-3,3),y:p.y+rnd(-3,3),life:.7,col:i%2?'#ffffff':C.lilac});}});

      // the ride: a featured train with a card at every stop
      var R=S.ride;
      if(R&&!still){var lR=LINES[R.li];
        if(R.dwell>0){R.dwell-=dt*spd;if(R.dwell<=0&&R.done){S.end=opts.quiet?null:{li:R.li,t:0};S.ride=null;R=null;}}
        else if(!blocked(R.li,R.d)){var nx=lR.st[R.si];R.d+=dt*120*spd;if(nx&&R.d>=nx.d)arrive();}}
      if(R){var lr=LINES[R.li],pr=posAt(lr,R.d);drawTrain(pr,lr.col,18,9,1,true);
        if(S.aiE>.3&&!still&&S.sp.length<160)for(var q=0;q<2;q++)S.sp.push({x:pr.x+rnd(-4,4),y:pr.y+rnd(-4,4),life:.8,col:q?'#ffffff':C.lilac});}
      S.sp=S.sp.filter(function(p){p.life-=dt;if(p.life<=0)return false;cx.globalAlpha=clamp(p.life/.8,0,1)*.8*S.aiE;cx.fillStyle=p.col;cx.fillRect(p.x-1,p.y-1,2,2);return true;});
      cx.globalAlpha=1;
      // bug and splat
      if(S.bug){var bl=LINES[S.bug.li],bp=posAt(bl,S.bug.d),eB=ease('bug',hov&&hov.kind==='bug'?1:0,k);
        if(eB>.02){cx.globalAlpha=.3*eB;cx.strokeStyle=C.red;cx.lineWidth=1.2;cx.beginPath();cx.arc(bp.x,bp.y,11,0,6.3);cx.stroke();cx.globalAlpha=1;}
        drawBug(bp,still?0:S.t);}
      if(S.splat){var sp=S.splat;sp.t+=dt;var sa=still?1:clamp(1-sp.t/1.4,0,1);
        if(sa<=0&&!still)S.splat=null;else{cx.globalAlpha=sa;cx.strokeStyle=C.teal;cx.lineWidth=1.5;cx.beginPath();cx.arc(sp.x,sp.y,6+(1-sa)*14,0,6.3);cx.stroke();
          cx.fillStyle=C.teal;cx.font='700 12px '+HEAD;cx.textAlign='center';cx.fillText('✓',sp.x,sp.y+4);cx.globalAlpha=1;}}
      // confetti
      S.conf=S.conf.filter(function(p){if(!still){p.life-=dt;p.vy+=170*dt;p.vx*=1-dt*.6;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;}
        if(p.life<=0)return false;cx.save();cx.globalAlpha=clamp(p.life,0,1);cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=p.col;cx.fillRect(-3,-1.5,6,3);cx.restore();return true;});
      cx.globalAlpha=1;

      // hop card for the current stop: the step and its number
      S.ui.hop=null;
      if(S.hop){var H=S.hop;H.t+=dt;var hl2=LINES[H.li],hp=stPos(H.st),ha=still?0:clamp(Math.min(H.t/.2,(1.75-H.t)/.3),0,1),hs2=ST[H.st];
        // quiet rides: the card follows the train. While it travels between two stops, the card fades out over
        // the first half of the trip and the next stop's card fades in over the second, gliding between them.
        // The last card stays until the ride is let go.
        if(opts.quiet&&!S.pin){var RR=S.ride,lq=LINES[H.li],nx2=RR&&!RR.done&&RR.dwell<=0?lq.st[RR.si]:null,cu=RR?lq.st[RR.si-1]:null;
          if(nx2&&cu&&!still){var pq=clamp((RR.d-cu.d)/Math.max(1,nx2.d-cu.d),0,1),ps=pq*pq*(3-2*pq);
            var A=S.V?null:anchorPos(stPos(cu.st).x,wideW(),0),B=S.V?null:anchorPos(stPos(nx2.st).x,wideW(),0),at=A?{x:lerp(A.x,B.x,ps),y:lerp(A.y,B.y,ps)}:null;
            if(pq<.5){var fa=1-pq*2;S.ui.hop=drill(cu.st,H.li,9,fa*fa*(3-2*fa),at);}
            else{var fb=pq*2-1;S.ui.hop=drill(nx2.st,H.li,fb*.9,fb*fb*(3-2*fb),at);}}
          else{var tgq=S.V?null:anchorPos(stPos(H.st).x,wideW(),0);
            S.ui.hop=drill(H.st,H.li,H.t+(H.first?0:9),still||!H.first?1:clamp(H.t/.3,0,1),tgq);}}
        else if(H.t>1.75||still)S.hop=null;else if(ha>.01&&!opts.quiet)card(hp.x,hp.y-10,{w:236,li:H.li,col:hl2.col,title:hs2.n,sub:hs2.when,body:hs2.num.v+' · '+hs2.num.l},ha);}

      // CTA, always on screen
      cx.font='700 13px '+HEAD;var ctaT='Start with a free audit →',cw2=cx.measureText(ctaT).width+30,ch=32;
      var ctx2=V?(w-cw2)/2:w-20-cw2,cty=h-16-ch,eC=ease('cta',hov&&hov.kind==='cta'?1:0,k);S.ui.cta={x:ctx2,y:cty,w:cw2,h:ch};
      if(opts.cta===false)S.ui.cta=null;else{cx.globalAlpha=1;cx.fillStyle=eC>.5?'#ffd79f':C.amber;rr(ctx2,cty-eC*1.5,cw2,ch,7);cx.fill();cx.fillStyle=C.navy;cx.textAlign='center';cx.fillText(ctaT,ctx2+cw2/2,cty+21-eC*1.5);}

      // toast, bottom left on desktop and above the button on a phone
      if(S.toast){var T=S.toast;if(!still)T.life-=dt;if(T.life<=0)S.toast=null;else{cx.globalAlpha=clamp(T.life,0,1);cx.font='400 12px '+BODY;
        var lines=wrap(T.text,V?w-40:Math.max(160,w-cw2-70)),ty3=V?cty-14-(lines.length-1)*15:h-28-(lines.length-1)*15;cx.textAlign=V?'center':'left';
        lines.forEach(function(t,i){cx.fillStyle=C.text;cx.fillText(t,V?w/2:34,ty3+i*15);});
        if(!V){cx.fillStyle=T.col;cx.beginPath();cx.arc(24,ty3-4,3.5,0,6.3);cx.fill();}cx.globalAlpha=1;}}

      // the drill-down or ghost card, then the ride end card
      S.ui.pin=null;S.ui.end=null;
      if(S.pin){var pa=ease('pin',1,still?1:Math.min(1,dt*8));S.pin.t+=dt;
        if(S.pin.kind==='ghost')S.ui.pin=card(g.ghost.x,g.ghost.y-8,{li:1,title:'Rewrite everything',sub:'Station closed',body:'We fix code, we don’t throw it away. Rewrites restart the bugs you already paid to fix.',close:true},pa);
        else S.ui.pin=drill(S.pin.st,S.pin.li,S.pin.t,pa);}
      else S.em.pin=0;
      if(S.end){var E=S.end;E.t+=dt;var el=LINES[E.li],ls=el.st[el.st.length-1],ep=stPos(ls.st),names=el.st.map(function(s){return ST[s.st].n;});
        if(E.t>10&&!still&&!(hov&&(hov.key==='end'||hov.key==='endbtn')))S.end=null;
        else S.ui.end=card(ep.x,ep.y-8,{w:268,li:E.li,col:el.col,title:el.name,sub:'Ride complete · '+names.length+' stops',body:names.join(' → '),hint:'Click any station to look inside',close:true},clamp(E.t/.25,0,1)+(still?1:0));}

      // tell the page how far down the open cards reach, so it can size the map to them
      var cb=Math.ceil(Math.max(S.ui.hop?S.ui.hop.r.y+S.ui.hop.r.h:0,S.ui.pin?S.ui.pin.r.y+S.ui.pin.r.h:0,S.ui.end?S.ui.end.r.y+S.ui.end.r.h:0));
      if(opts.onCardBottom&&Math.abs(cb-(S.lastCb||0))>1){S.lastCb=cb;opts.onCardBottom(cb);}
      // hover label
      // on a quiet map the ride's station card is the label; the small hover label would sit on top of it
      var tipOn=hov&&tipKinds[hov.kind]&&!(opts.quiet&&S.ui.hop)&&!(S.pin&&hov.kind==='station'&&S.pin.st===hov.st)&&!(S.ptr==='mouse'&&(hov.kind==='station'||hov.kind==='ghost')&&!(S.pin&&!S.pin.hover));
      if(tipOn){var spc=null;
        if(hov.kind==='line'){var hl3=LINES[hov.li];spc={li:hov.li,col:hl3.col,title:hl3.name,body:hl3.one,sub:hl3.stops.length+' stops',hint:hintFor(hov)};}
        else if(hov.kind==='station'){var s3=ST[hov.st],sl=STN[hov.st];spc={li:ctxLine(hov.st),col:LINES[ctxLine(hov.st)].col,title:s3.n,sub:s3.when+(sl.shared?' · interchange, '+sl.lines.length+' lines':''),body:s3.get,hint:hintFor(hov)};}
        else if(hov.kind==='ghost')spc={title:'Rewrite everything',sub:'Closed',hint:hintFor(hov)};
        else if(hov.kind==='term')spc={col:C.coral,title:'Your team, on its own',body:'The stop after Handover. Your hires own the code and we are a call away.',hint:hintFor(hov)};
        else if(hov.kind==='bug')spc={col:C.red,title:'A bug on the line',body:'It holds up the train behind it.',hint:hintFor(hov)};
        else if(hov.kind==='ai')spc={col:C.lilac,title:'AI in our workflow',body:'Assistants draft tests, reviews and docs. People review every line before it merges.',hint:hintFor(hov)};
        else if(hov.kind==='day')spc={title:'Sprint review',body:'Every sprint ends with a demo of working software.',hint:hintFor(hov)};
        if(S.tip.key!==hov.key){S.tip.key=hov.key;if(S.tip.a<.1){S.tip.ax=hov.ax;S.tip.ay=hov.ay;}}
        S.tip.spec=spc;S.tip.ax=still?hov.ax:lerp(S.tip.ax,hov.ax,Math.min(1,dt*18));S.tip.ay=still?hov.ay:lerp(S.tip.ay,hov.ay,Math.min(1,dt*18));}
      S.tip.a=still?(tipOn?1:0):lerp(S.tip.a,tipOn?1:0,Math.min(1,dt*(tipOn?12:8)));
      if(S.tip.a>.02&&S.tip.spec)card(S.tip.ax,S.tip.ay,S.tip.spec,S.tip.a);
      cx.globalAlpha=1;
    }

    var last=0,running=false,visible=true;
    function loop(now){var dt=Math.min(.05,(now-last)/1000||0);last=now;frame(dt);if(!still&&visible&&!document.hidden)requestAnimationFrame(loop);else running=false;}
    function start(){if(!running&&!still){running=true;last=performance.now();requestAnimationFrame(loop);}}
    function point(e){var r=cv.getBoundingClientRect();S.mx=e.clientX-r.left;S.my=e.clientY-r.top;S.inside=true;}
    var NOW={cardbtn:1,cardx:1,endx:1,cardbody:1,cta:1,ai:1,day:1,bug:1,station:1,ghost:1};
    function settle(){if(!still)return;frame(0);clearTimeout(S.stT);S.stT=setTimeout(function(){frame(0);S.stT=setTimeout(function(){frame(0);},230);},110);}
    cv.addEventListener('pointermove',function(e){S.ptr=e.pointerType||'mouse';point(e);settle();});
    cv.addEventListener('pointerdown',function(e){
      S.ptr=e.pointerType||'mouse';point(e);var h=hits(S.mx,S.my);
      // a click outside the open card closes it, then the click goes through
      if(S.pin&&!(h&&(h.key==='pin'||h.key==='pinbtn'||h.key==='pinx'))){S.pin=null;h=hits(S.mx,S.my);}
      if(S.end&&!(h&&(h.key==='end'||h.key==='endbtn'||h.key==='endx'))&&h&&h.kind!=='line')S.end=null;
      if(h&&h.kind==='line'&&S.ptr!=='mouse')S.act=h.li;
      if(S.ptr==='mouse'||(h&&NOW[h.kind])){act(h);S.armed=null;if(still)frame(0);return;}
      clearTimeout(S.touchT);S.touchT=setTimeout(function(){S.inside=false;S.armed=null;if(still)frame(0);},4000);
      if(h&&S.armed===h.key){act(h);S.armed=null;}else S.armed=h?h.key:null;
      if(still)frame(0);
    });
    cv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){S.inside=false;settle();}});
    document.addEventListener('keydown',function(e){var key=String(e.key||'').toLowerCase();
      if(key==='escape'&&S.pin){S.pin=null;if(still)frame(0);return;}
      if(key===KON[S.kon]){S.kon++;if(S.kon===KON.length){S.kon=0;S.night=!S.night;
        if(S.night){found('konami','Night train');say('Night train. On-call covers launch weeks. The rest of the time we sleep, like you.',C.sky);}else say('Good morning. Day service resumes.',C.amber);
        start();if(still)frame(0);}}
      else S.kon=key===KON[0]?1:0;});
    new IntersectionObserver(function(en){visible=en[0].isIntersecting;if(visible)start();}).observe(cv);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)start();});
    window.addEventListener('resize',function(){size();frame(0);});
    // highlight(li) lights one line from outside the canvas (-1 clears it); ride(li) starts a train on it
    cv._metro={S:S,LINES:LINES,STN:STN,ST:ST,posAt:posAt,
      highlight:function(li){S.ext=li;start();if(still)frame(0);},
      ride:function(li){startRide(li);start();if(still)frame(0);},
      stop:function(){S.ride=null;S.hop=null;S.end=null;start();if(still)frame(0);}};
    size();frame(0);start();
  }
