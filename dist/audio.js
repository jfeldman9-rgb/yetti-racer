/* Original procedural sounds. Everything runs on the Web Audio clock. */
window.sfx = (() => {
  "use strict";
  let ctx, master, fx, noise, wind, windGain, music, goose, fart, toot;
  let muted = false, rolling = false, beat = 0, nextBeat = 0, lastWind = -1;
  let draftGain, draftTone, jetGain, jets, drafting = false, hovering = false;
  let lastStroke = -1, draftStart = 0, nextPulse = 0, lastBoost = -1, lastClick = -1;
  const voices = new Set();
  // Short-lived effects share a mixer. Cancel pending warning notes on pause,
  // even if iOS interrupted the context while the game was in the background.
  function startVoice(src, time, duration) {
    voices.add(src);
    src.onended = () => { voices.delete(src); src.disconnect(); };
    if (src.buffer === noise) src.start(time, Math.random() * Math.max(0, 1.97-duration));
    else src.start(time);
    src.stop(time + duration + .01);
  }
  function stopVoices() {
    if (!ctx) return;
    for (const src of voices) {
      try { src.stop(ctx.currentTime + .014); } catch {}
    }
    voices.clear();
    lastBoost = lastClick = -1;
  }

  // A vibrating reed, two nasal resonances and a raspy, uneven release.
  function makeGoose() {
    const rate = 22050;
    const buf = ctx.createBuffer(1, Math.round(rate * .66), rate);
    const pcm = buf.getChannelData(0);
    for (const [start, duration, base] of [[0, .34, 321], [.39, .26, 372]]) {
      let phase = 0;
      for (let i = 0; i < duration * rate; i++) {
        const t = i / rate, f = t / duration;
        const pitch = base * (.67 + .45 * (1 - Math.exp(-t * 55)) - .42 * f ** 3
          + .027 * Math.sin(132 * t) + .036 * Math.sin(78 * t) + .07 * (Math.random() - .5));
        phase += 2 * Math.PI * pitch / rate;
        const env = Math.min(1, t * 36, (1 - f) * 5) * (.86 + .14 * Math.sin(210 * t));
        let signal = .1 * (Math.random() - .5) + .28 * Math.sin(phase);
        for (let h = 2; h <= 12; h++) {
          const a = (pitch*h - 1000 + 320*f) / 285;
          const b = (pitch*h - 1860 + 330*f) / 340;
          signal += (.65 * Math.exp(-a*a) + .23 * Math.exp(-b*b)) * Math.sin(h*phase);
        }
        pcm[Math.floor(start*rate) + i] = env * Math.tanh(signal);
      }
    }
    return buf;
  }

  // Loose, sputtering lip pulses. A little filtered air escapes each time the
  // lips part. The pitch droops under pressure, then pinches up for the coda.
  function makeFart(short) {
    const rate = 22050, duration = short ? .305 : .575;
    const buf = ctx.createBuffer(1, Math.round(rate * duration), rate);
    const pcm = buf.getChannelData(0);
    let phase = 0, period = 1, air = 0, low = 0, dc = 0;
    for (let i = 0; i < pcm.length; i++) {
      const t = i/rate, f = t/duration;
      const tail = Math.exp(-(((f - .86) * 12) ** 2));
      const pitch = (short ? 124 : 92) + 27*Math.sin(43*t)*Math.exp(-t*6)
        - 58*f + 8*Math.sin(84*t) + 69*tail;
      phase += pitch * period / rate;
      if (phase >= 1) { phase--; period = .79 + Math.random()*.42; }
      const open = Math.max(0, 1 - Math.abs(phase - .29) * 3.5);
      air += .49 * (Math.random()*2 - 1 - air);
      low += .08 * (air - low);
      const puff = Math.sin(phase*6.283) + .39*Math.sin(phase*12.566);
      const rasp = Math.sin(phase*31.416 + .9*Math.sin(55*t));
      const lip = Math.tanh(3.5*puff + open*(1.2*rasp + 6*(air - low)));
      dc += .009 * (lip - dc);
      const env = Math.min(1, t*130, (1 - f)*9) * (1 - .55*f + .24*tail)
        * (.84 + .16*Math.sin(111*t)) * (1 - .76*Math.exp(-(((f - .726)*20)**2)));
      pcm[i] = env * (lip - dc) * .66;
    }
    return buf;
  }

  function bus(to, vol = 1) {
    const node = ctx.createGain();
    node.gain.value = vol;
    node.connect(to);
    return node;
  }

  function unlock() {
    if (!ctx || ctx.state === "running" || ctx.state === "closed") return;
    // Resume inside the original click/tap, before any asynchronous asset work.
    try { ctx.resume()?.catch(() => {}); } catch {}
  }
  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx || ctx.state === "closed") {
      try { ctx = new AC(); } catch { return; }
      voices.clear();
      rolling = drafting = hovering = false;
      lastWind = lastStroke = lastBoost = lastClick = -1;
      unlock();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.knee.value = 8;
      limiter.ratio.value = 8;
      limiter.attack.value = .003;
      limiter.release.value = .12;
      limiter.connect(ctx.destination);
      master = bus(limiter, muted ? 0 : .89);
      fx = bus(master);
      music = bus(master, 0);
      windGain = bus(master, 0);
      draftGain = bus(master, 0);
      jetGain = bus(master, 0);
      draftTone = ctx.createOscillator();
      draftTone.type = "sine";
      draftTone.frequency.value = 155;
      draftTone.connect(draftGain);
      draftTone.start();
      jets = ctx.createOscillator();
      jets.type = "triangle";
      jets.frequency.value = 94;
      jets.connect(jetGain);
      jets.start();
      // One short, dark echo gives pickups a sense of space.
      const delay = ctx.createDelay();
      delay.delayTime.value = .137;
      const dark = ctx.createBiquadFilter();
      dark.frequency.value = 2600;
      fx.connect(delay);
      delay.connect(dark);
      dark.connect(bus(master, .14));

      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random()*2 - 1;
      goose = makeGoose();
      fart = makeFart(false);
      toot = makeFart(true);
      const loop = ctx.createBufferSource();
      loop.buffer = noise;
      loop.loop = true;
      wind = ctx.createBiquadFilter();
      wind.type = "bandpass";
      wind.Q.value = .65;
      loop.connect(wind); wind.connect(windGain);
      loop.start();
    } else {
      unlock();
      fx.gain.setTargetAtTime(1,ctx.currentTime,.005);
    }
  }

  function mute(value) {
    muted = !!value;
    if (!muted) init();
    else stopVoices();
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : .89, ctx.currentTime, .007);
  }

  function note(from, to, duration, volume, wave = "sine", offset = 0, dest = fx, at = ctx.currentTime, swell = 0, hold = 0) {
    const t = at + offset, env = bus(dest, 0);
    const src = wave === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
    let freq;
    if (wave === "noise") {
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.45;
      src.connect(filter); filter.connect(env);
      freq = filter.frequency;
    } else {
      src.type = wave;
      src.connect(env);
      freq = src.frequency;
    }
    freq.setValueAtTime(from, t);
    freq.exponentialRampToValueAtTime(to, t + duration);
    env.gain.setValueAtTime(0, t);
    const attack = swell || Math.min(duration / 4, wave === "noise" ? .045 : .009);
    env.gain.linearRampToValueAtTime(volume, t + attack);
    if (hold) env.gain.linearRampToValueAtTime(volume * .68, t + attack + hold);
    env.gain.exponentialRampToValueAtTime(.0001, t + duration);
    startVoice(src, t, duration);
  }

  function bells(notes, spacing = .064, length = .44, level = .16) {
    notes.forEach((hz, i) => {
      note(hz, hz, length, level, "sine", i * spacing);
      note(hz * 2.004, hz * 2, length * .42, level * .31, "sine", i * spacing);
    });
  }
  // A little pre-delay lets a swoop grow in strength as it passes the camera.
  function swoop(from, to, duration, volume, attack, delay = 0) {
    note(from, to, duration, volume, "noise", delay, fx, ctx.currentTime, attack);
  }
  function fanfare(won) {
    const now = ctx.currentTime;
    if (!won) {
      // A bend down to a deliberately droopy, comic last note.
      [392, 370, 330, 196].forEach((f, i) => {
        note(f, f * (i === 3 ? .69 : .97), i === 3 ? 1.14 : .32, .17, "triangle", i*.215, fx, now, .025, i === 3 ? .49 : .09);
        note(f/2, f*.38, .56, .12, "sine", i*.215);
      });
      note(580, 145, .25, .16, "sine", 1.32);
      return;
    }
    // Three short calls, the answering high note, then a held major-sixth chord.
    for (const [time, hz, duration] of [[0,440,.38],[.16,554,.36],[.32,659,.4],[.56,880,.64],[.94,739,.42],[1.19,880,1.45]]) {
      note(hz*.97,hz,duration,.133,"triangle",time,fx,now,.022,duration*.39);
      note(hz*.5,hz*.501,duration,.132,"sine",time,fx,now,.022,duration*.39);
      note(143, 48, .32, .17, "sine", time);
    }
    [110, 165, 277, 370].forEach(hz => note(hz,hz,1.6,.078,"triangle",1.19,fx,now,.04,.41));
    swoop(3550,8200,.98,.14,.10,1.1);
    bells([880,1109,1318,1760,2217],.079,1.04,.108);
    [1318,1760,2217,2637].forEach((hz,i)=>note(hz,hz,1.06,.081,"sine",1.33+i*.078));
  }
  function play(name) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    switch (name) {
      case "click":
        if (now-lastClick<.035) break;
        lastClick=now; note(940, 440, .082, .12); break;
      case "tick": note(523, 523, .19, .23, "triangle"); note(260, 120, .095, .16); break;
      case "go": bells([523, 659, 784, 1047], .036, .75); note(160, 42, .42, .3); break;
      case "shake":
        bells([880, 1109, 1760], .061, .72, .178);
        note(2741, 2734, .28, .048);
        note(205, 610, .36, .15);
        swoop(1200, 4900, .34, .09, .085);
        break;
      case "boost":
        if (now-lastBoost<.24) break;
        lastBoost=now;
        swoop(260, 3100, .71, .29, .22);
        note(95, 295, .46, .112, "triangle", 0, fx, now, .042, .11);
        break;
      case "fart":
      case "toot": {
        const src = ctx.createBufferSource(), short = name === "toot";
        src.buffer = short ? toot : fart;
        src.connect(bus(fx, short ? .158 : .268));
        src.playbackRate.value = .91 + Math.random()*.18;
        startVoice(src, now, src.buffer.duration/src.playbackRate.value);
        break;
      }
      case "dash":
        swoop(860, 5150, .255, .28, .086);
        swoop(3100, 140, .46, .42, .035, .077);
        note(410, 50, .31, .2, "sine", .075);
        break;
      case "launch":
        bells([554, 830, 1109, 1661, 2218], .059, .66, .105);
        swoop(245, 3560, .89, .29, .28);
        note(116, 610, .83, .104, "triangle", 0, fx, now, .085, .16);
        break;
      case "gate":
        bells([740, 988, 1480, 1976], .038, .84, .127);
        swoop(5220, 480, .68, .33, .051);
        swoop(1660, 120, .65, .36, .19);
        note(210,45,.37,.19);
        break;
      case "bounce": note(230, 52, .48, .22, "triangle"); note(85, 248, .38, .18, "sine", .07); break;
      case "rush":
        // Three increasingly close warning pulses, then the passing wing sound.
        for (const offset of [0,.33,.56]) {
          note(614, 488, .205, .145, "triangle", offset, fx, now, .011, .058);
          note(1230, 976, .168, .056, "sine", offset, fx, now, .011, .04);
        }
        swoop(910, 245, .92, .49, .38, .89);
        note(315, 91, .61, .101, "triangle", 1.05, fx, now, .185);
        break;
      case "hit": note(1410, 88, .39, .58, "noise"); note(197, 38, .43, .31); note(156, 57, .27, .15, "triangle", .13); break;
      case "throw": note(162, 986, .24, .16, "triangle"); note(820, 3900, .21, .18, "noise"); break;
      case "splat":
        swoop(2200, 168, .31, .55, .008);
        note(195, 58, .38, .23);
        for (let i = 0; i < 8; i++) {
          const f = 120 + Math.random()*210;
          note(f, f*(2 + Math.random()*1.8), .084, .118, "sine", .028 + i*i*.005, fx, now, .005, .017);
        }
        break;
      case "papi": bells([370, 554, 740, 1109], .046, .32); break;
      case "drop": note(582, 72, .41, .21, "triangle"); note(150, 51, .17, .26, "sine", .23); break;
      case "spin":
        note(190, 32, .57, .3); note(750, 150, .65, .38, "noise");
        for (let i = 0; i < 4; i++) note(930 - 160*i, 240, .18, .146, "triangle", i*.12);
        break;
      case "honk": {
        const src = ctx.createBufferSource();
        src.buffer = goose;
        src.connect(bus(fx, .28));
        src.playbackRate.value = .95 + Math.random()*.1;
        startVoice(src, now, .72);
        break;
      }
      case "check": bells([659, 988], .085, .55, .135); break;
      case "respawn": bells([988, 740, 554, 740, 988], .12, .62); break;
      case "win": fanfare(true); break;
      case "lose": fanfare(false); break;
    }
  }

  function pause() {
    if (!ctx) return;
    fx.gain.setTargetAtTime(0, ctx.currentTime, .003);
    ride(0, false, false);
    stopVoices();
  }
  // The wing is phase-locked to the 3D flight animation. The three continuous
  // sources use AudioParam ramps so no new nodes are needed on ordinary frames.
  function ride(speed, boosted, racing, draft = false, hover = false, phase = 0) {
    if (!ctx) return;
    const now = ctx.currentTime;
    if (!!racing !== rolling) {
      rolling = !!racing;
      music.gain.setTargetAtTime(rolling ? .46 : 0, now, .04);
      nextBeat = now + .018;
      beat = 0;
      lastWind = lastStroke = -1;
    }
    const intensity = rolling ? Math.min(1.4, Math.max(0,Number(speed)||0) / 62 + (boosted ? .29 : 0)) : 0;
    const onJets = rolling && hover;
    if (Math.abs(lastWind - intensity) > .018 || hovering !== onJets) {
      hovering = onJets;
      wind.frequency.setTargetAtTime(115 + intensity * 805, now, .079);
      windGain.gain.setTargetAtTime(intensity*.168, now, .076);
      jets.frequency.setTargetAtTime(89 + 108*intensity, now, .089);
      jetGain.gain.setTargetAtTime(hovering ? .027 + intensity*.011 : 0, now, .065);
      lastWind = intensity;
    }
    const active = rolling && !!draft;
    if (active !== drafting) {
      drafting = active;
      draftGain.gain.cancelScheduledValues(now);
      draftTone.frequency.cancelScheduledValues(now);
      if (drafting) {
        draftStart = now;
        nextPulse = now + .065;
        draftTone.frequency.setValueAtTime(147, now);
        draftTone.frequency.exponentialRampToValueAtTime(392, now+1.35);
        draftGain.gain.setTargetAtTime(.054, now, .28);
        draftGain.gain.setTargetAtTime(.023, now + 1.3, .24);
      } else draftGain.gain.setTargetAtTime(0, now, .043);
    }
    if (!rolling || muted) return;
    if (drafting && now >= nextPulse && now-draftStart < 1.55) {
      const n=Math.min(1,(now-draftStart)/1.5);
      note(294*(1+n),392*(1+n),.28,.045+n*.019);
      nextPulse=now+.305-n*.17;
    }
    const cycle = Math.floor((phase + .68) / (2*Math.PI));
    if (!hovering && cycle !== lastStroke) {
      lastStroke = cycle;
      note(1090, 278, .31, .13 + .03*intensity, "noise", 0, music, now, .084);
    }
    if (nextBeat < now - .05) nextBeat = now + .01;
    while (nextBeat < now + .095) {
      const root = [55, 65.406, 49, 43.654][Math.floor(beat / 8) % 4];
      const step = beat % 8;
      if (!(step % 4)) note(155, 38, .3, .23, "sine", 0, music, nextBeat);
      if (step === 4) note(3150, 680, .16, .22, "noise", 0, music, nextBeat);
      if (step % 2) note(8700, 6200, .076, .09, "noise", 0, music, nextBeat);
      const bass = root * [1, 0, 2, 1, 0, 1.5, 1, 0][step];
      if (bass) note(bass, bass, .36, .176, "triangle", 0, music, nextBeat);
      const hz = root * [8, 0, 12, 16, 0, 12, 0, 6][step];
      if (hz) note(hz, hz, .44, .055, "sine", 0, music, nextBeat);
      beat++;
      nextBeat += 30 / 122;
    }
  }
  return { init, mute, ride, play, pause, get context(){return ctx}, get output(){return master} };
})();
