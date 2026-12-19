// A little back pressure. Draw on the same high-resolution layer as the flyer.
window.gas = (() => {
  'use strict';
  let cloud, pending, born, lastSound, lastManual, armed, power, side;
  function reset() {
    pending = power = 0;
    born = lastSound = lastManual = -10;
    side = 1;armed=true;
  }
  reset();

  // Several physics ticks can land in one frame. A draft pickup plays both
  // SHAKES and LAUNCH, so only emit the largest burst.
  function input(held) { if (!held) armed=true; }
  function trigger(name) {
    const force = name === 'boost' ? 1 : name === 'launch' ? .82 : name === 'shake' ? .68 : 0;
    if (force > pending) pending = force;
  }

  function paintCloud(g) {
    const fill = g.createLinearGradient(45, 16, 79, 143);
    fill.addColorStop(0, '#fff78b');
    fill.addColorStop(.43, '#c7fc37');
    fill.addColorStop(.77, '#80ce1a');
    fill.addColorStop(1, '#339139');
    g.strokeStyle = '#1a482e';
    g.lineWidth = 5;
    g.lineCap = g.lineJoin = 'round';
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(42, 42);
    g.bezierCurveTo(32, 8, 90, -2, 97, 37);
    g.bezierCurveTo(129, 23, 155, 68, 126, 88);
    g.bezierCurveTo(139, 118, 103, 139, 81, 122);
    g.bezierCurveTo(59, 151, 21, 131, 28, 104);
    g.bezierCurveTo(-10, 88, 5, 32, 42, 42);
    g.fill(); g.stroke();
    g.strokeStyle = '#ffffbb';
    g.beginPath();
    g.moveTo(52, 34); g.quadraticCurveTo(61, 9, 84, 29);
    g.moveTo(20, 67); g.quadraticCurveTo(24, 51, 40, 54);
    g.stroke();
    g.strokeStyle = '#549a2e';
    g.beginPath();
    g.moveTo(126, 88);
    g.bezierCurveTo(89, 113, 78, 52, 111, 65);
    g.moveTo(78, 86);
    g.bezierCurveTo(63, 50, 20, 91, 58, 105);
    g.stroke();
  }

  // Delay, sideways drift, size, lifetime. The first pair peel off on either
  // side of the next-jar indicator. The last pair follow the audio squeak.
  const puffs = [
    [0, -.79, .40, .60], [.018, .84, .43, .56], [.043, .07, .50, .49],
    [.115, -.34, .37, .46], [.153, .53, .32, .46], [.208, .04, .30, .45],
    [.27, -.78, .19, .43], [.35, .55, .26, .41], [.43, -.14, .29, .36]
  ];
  function draw(t, race) {
    if (pending) {
      const manual = pending === 1;
      if (t-born > .8 || (manual && power < 1)) {
        power = pending;
        side *= -1;
        born = t;
        if (manual ? (armed ? t-lastManual >= .84 : t-lastSound >= 3.3) : t-lastSound >= 3.85) {
          if (manual) {lastManual=t;armed=false;}
          sfx.play(manual ? 'fart' : 'toot');
          lastSound = t;
        }
      }
      pending = 0;
    }
    const age = t-born;
    if (!power || age > .8 || race.done) return;
    const body = scene.playerCards[0];
    if (!body) return;
    if (!cloud) cloud = makePaint(144, 144, paintCloud);
    const q = scene.project(body.x, body.y, body.z), size = H*q.scale*body.h;
    ctx.save();
    ctx.translate(W*q.x,H*q.y);
    ctx.rotate(-scene.bank-body.r);
    ctx.scale(size,size);
    ctx.translate(0,.12);
    // A tapered pair of jets joins the rolling gas to the racer's backside.
    const thrust = Math.min(1, (age+.02)*17) * Math.max(0, 1-age/(.48*power));
    if (thrust > 0) {
      ctx.save();
      ctx.scale(power, power*thrust);
      ctx.globalAlpha = .95*Math.sqrt(thrust);
      for (const d of [-1,1]) {
        ctx.fillStyle = '#b8fb28';
        ctx.beginPath();
        ctx.moveTo(.012*d,0);
        ctx.quadraticCurveTo(.09*d,.27,.39*d,.61);
        ctx.quadraticCurveTo(.018*d,.45,0,.13);
        ctx.fill();
      }
      ctx.fillStyle = '#fff998';
      ctx.beginPath(); ctx.moveTo(-.04,.08); ctx.lineTo(0,.48);
      ctx.lineTo(.04,.08); ctx.lineTo(0,0); ctx.fill();
      ctx.restore();
    }
    const limit = power === 1 ? puffs.length : 5;
    for (let i = 0; i < limit; i++) {
      const [delay, dx, diameter, duration] = puffs[i];
      const u = (age+.012-delay)/(duration*power);
      if (u < 0 || u >= 1) continue;
      const drift = dx * side;
      const x = u * (drift*(.51 + .71*u) - race.p.vx*.024);
      const y = u * (1 + u*.41 - Math.abs(dx)*.33);
      const scale = diameter*power*Math.min(1,.18+4*u);
      const speed = u*u;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(-Math.atan2(x,y) + drift*Math.sin(4*u)*.62);
      ctx.scale(scale*(1-.7*speed),scale*(1+speed));
      ctx.globalAlpha = Math.min(.95, (1-u)*1.66)*power;
      ctx.drawImage(cloud,-.5,-.5,1,1);
      ctx.restore();
    }
    ctx.restore();
  }
  return {reset,input,trigger,draw};
})();
