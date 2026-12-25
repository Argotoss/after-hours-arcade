'use strict';

const FarSpectrum = (() => {
  const mint='#98ffe0', amber='#ffca7e', ice='#a4c7e4';
  const clamp=x=>Math.max(0,Math.min(1,x));

  // The newest line is at the top. Step back through three to five pulses,
  // with the same six ticks per pulse and blank final slot as the receiver.
  function ribbon(c,x,y,depth,bend,frame,unit,bits,color,alpha) {
    const slot=6*unit, pulse=i=>(bits[i]==='1'?4:2)*unit;
    const train=[pulse(2),slot-pulse(1),pulse(1),slot-pulse(0),pulse(0)];
    if(bits[3])train.unshift(pulse(3),slot-train[0]);
    if(bits[4])train.unshift(pulse(4),slot-train[0]);
    const gap=2*slot-train[0];
    train.push(gap);
    c.beginPath();
    c.moveTo(x,y);
    c.bezierCurveTo(x+bend,y+depth*.31,x-bend,y+depth*.64,x,y+depth);
    c.strokeStyle=color;
    c.globalAlpha=alpha*.17;c.lineWidth=4.5;c.stroke();
    c.globalAlpha=alpha*.34;c.lineWidth=.8;c.stroke();
    c.setLineDash(train);
    c.lineDashOffset=-gap-((frame+1)%(bits.length*6+6))*unit;
    c.globalAlpha=alpha;c.lineWidth=2;c.stroke();
    c.setLineDash([]);c.lineDashOffset=0;
  }

  function legend(c,w,y,span,paired,r,strip) {
    const x=w*r.p.at/1000;
    const size=Math.max(10,Math.min(13,Math.round(w*.021)));
    const width=size*3.4, offset=span+10;
    const fits=left=>left>=3 && left+width<=w-3 &&
      (y+size+5<=strip.top || left+width<=strip.left || left>=strip.right);
    const right=x+offset, left=x-offset-width;
    // On the centre field the two carriers can almost touch.
    const other=r.peaks[0].id===r.p.id?r.peaks[1]:r.peaks[0];
    const distance=other ? w*other.at/1000-x : Infinity;
    const preferRight=Math.abs(distance)<offset+width+span ? distance<0 : x<w/2;
    const side=fits(right) && (preferRight || !fits(left)) ? 1 : -1;
    if(side<0 && !fits(left))return;
    const near=x+side*offset, color=paired?amber:ice;
    c.globalAlpha=.86;c.fillStyle='#04121a';
    c.fillRect(near,y,side*width,size+5);
    c.globalAlpha=1;c.fillStyle=paired?mint:ice;
    c.fillRect(near,y,side*1.5,size+5);
    c.fillStyle=color;
    if(paired)c.fillRect(near+side*3,y,side*1.5,size+5);
    c.font='600 '+size+'px Menlo,Consolas,monospace';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(paired?'DUAL':'ECHO',near+side*(width*.5+2),y+size*.5+3);
  }

  function draw({c,w,h,edge,frame,s,r,code,target}) {
    if(!s.far || s.far.active===false || !target || !s.gain || h-edge<8 || !w)return;
    const here=s.field===target.field;
    const tracking=here && r.p.id===target.id;
    const near=clamp(1-Math.abs(s.freq-r.p.at)/48);
    if(!here && !near)return;
    const x=w*r.p.at/1000, y=edge+2, depth=h-y;
    const span=Math.max(5,Math.min(14,w*.021));
    // Magnify short pulses to at least 1.5 CSS pixels on shallow displays.
    const unit=Math.max(.75,(h-edge)/110);

    c.save();
    c.beginPath();c.rect(0,y,w,depth);
    let strip;
    if(r.locked) {
      const width=Math.max(10,Math.round(w*.024))*Math.min(12,r.p.code?.length||5)+20;
      const left=s.freq<500?w-width-9:7;
      strip={left,right:left+width+2,top:Math.max(y,h-27)};
      c.rect(left,strip.top,width+2,h-strip.top);
    }
    c.clip('evenodd');
    c.lineCap='butt';
    const carrier=w*target.at/1000;
    if(here && (tracking || Math.abs(carrier-x)>4*span)) {
      const power=clamp(s.gain/Math.max(1,target.min));
      const headroom=clamp(1-Math.max(0,s.gain-target.max)/22);
      const filter=target.filter==='either'||s.filter===target.filter;
      const focus=tracking?power*headroom*(filter?1:.25)*near:0;
      const locked=tracking && r.locked;
      const lift=locked?1:.81*focus;
      const side=s.far.mark==='0'?-1:1;
      const spread=side*span*(1+.8*(1-lift));
      // The 24-tick knocks and the 36-tick answer meet every 72 scans.
      const bend=span*(.18+1.6*(1-lift))*Math.sin((frame%72)*Math.PI/36);
      // The amber thread settles into a doublet on the side chosen by the mark.
      ribbon(c,carrier-spread,y,depth,bend,frame,unit,target.code.slice(0,3),mint,
        power*(.27+(tracking ? .54*near : 0)));
      ribbon(c,carrier+spread,y,depth,-bend,frame,unit,code,amber,
        locked ? .98 : power*.07+.69*focus);
      if(locked)ribbon(c,carrier+spread+side*3,y,depth,-bend,frame,unit,code,amber,.36);
    }
    if(!tracking && near) {
      // A delayed copy has a single, receding flank and no second clock.
      const side=x<w/2?1:-1;
      ribbon(c,x+side*span,y,depth,side*span*2,frame-3,unit,r.p.code||s.call,ice,
        clamp(s.gain/Math.max(1,r.p.min))*(.26+.54*near));
    }
    if(strip && depth>=20)legend(c,w,y+2,span,tracking,r,strip);
    c.restore();
  }

  function chart({c,w,R,ox,oy,xy,s,target}) {
    if(!s.far || s.far.active===false || !target || R<24)return;
    const [x,y]=xy(target.field);
    const here=s.field===target.field;
    const center=Math.hypot(x-ox,y-oy)<R*.2;
    const octant=Math.PI/4;
    const angle=Math.round(Math.atan2(y-oy,x-ox)/octant)*octant;
    const radius=Math.max(22,Math.min(33,Math.max(R*.19,w*.063)));
    c.save();
    c.lineCap='round';
    // Plot the original short–long–short on the outside of the compass.
    // With no fix, either end of the axis could be transmitting.
    function bearing(a) {
      const rim=R+Math.min(13,R*.12), tick=Math.min(6,rim*.034);
      const sweep=tick*4.5/rim;
      c.beginPath();c.arc(ox,oy,rim,a-sweep,a+sweep);
      c.lineWidth=4;c.strokeStyle='#ffcb7828';c.stroke();
      c.setLineDash([tick,2*tick,3*tick,2*tick,tick,2*tick]);
      c.strokeStyle=here?amber:'#ffe3add1';c.lineWidth=1.8;c.stroke();
      c.setLineDash([]);
    }
    if(!center) {
      bearing(angle);
      if(!here)bearing(angle+Math.PI);
    }
    if(here || center) {
      // The centre has no meaningful compass bearing. Keep its arcs local.
      c.translate(x,y);
      c.beginPath();c.arc(0,0,radius,-2.46,-.68);
      if(!here)c.setLineDash([2,4]);
      c.strokeStyle=here?'#95f8dcbb':'#ffe3adb3';c.lineWidth=1;c.stroke();
      c.setLineDash([]);
    }
    if(here) {
      // Four radial cuts above the selected star follow the operator's key.
      function notch(a,bit) {
        const u=Math.sin(a),v=-Math.cos(a);
        const outer=radius+(bit==='1'?7:3);
        c.beginPath();c.moveTo(u*radius,v*radius);c.lineTo(u*outer,v*outer);
        c.lineWidth=2;c.strokeStyle=mint;c.stroke();
      }
      notch(-.57,s.call[0]);notch(-.19,s.call[1]);
      notch(.19,s.call[2]);notch(.57,s.call[3]);
      // The fifth lamp has no corresponding key on the operator's strip.
      const a=s.far.mark==='0'?-1:1;
      const u=Math.sin(a)*radius, v=-Math.cos(a)*radius;
      c.beginPath();c.arc(u,v,3.8,0,Math.PI*2);
      c.fillStyle='#ffb95733';c.fill();
      c.beginPath();c.arc(u,v,1.8,0,Math.PI*2);
      if(s.far.choice==='cut' && s.far.stage==='end') {
        c.lineWidth=.85;c.strokeStyle=amber;c.stroke();
      } else {
        c.fillStyle=amber;c.fill();
      }
    }
    c.restore();
  }
  return {draw,chart};
})();
