// TRAIL, the official mascot: the Seedling from ThinkTrail.
// Canvas port of ThinkTrail's src/avatar/avatar.ts
// That file is the source of truth. Keep the shapes, colours and faces in step with it; don't redesign Trail here.
// TrailMascot.draw(ctx, x, y, {
//   r: half the body's width in px (the body is 86 units wide in the 120-unit design box)
//   mood: 'idle' | 'happy' | 'focused' | 'watching' | 'suspicious' | 'angry' | 'asleep'
//   t: ms (drives each mood's animation, as in AVATAR_CSS), look: angle|null (nudges the face that way),
//   blink: bool, squish: -0.3..0.3, shadow: bool (default true for big sizes)
// })
export const TrailMascot = (() => {
  const MOODS = ['idle', 'happy', 'focused', 'watching', 'suspicious', 'angry', 'asleep'];
  const MOOD_TEXT = {
    idle: "Hi, I'm Trail. Tell me what we're working on.", happy: 'Nicely done.', focused: 'On goal. Trail is meditating.',
    watching: 'Recording. Trail is keeping an eye out.', suspicious: 'Hmm. Is this part of the plan?', angry: "You've drifted. Back to your goal?", asleep: 'Paused. Trail is resting.',
  };
  const PALETTE = {
    idle: { body: '#efc98f', shade: '#d9a964', leaf: '#2fb37f', cheek: '#ff8a6655' },
    happy: { body: '#efc98f', shade: '#d9a964', leaf: '#2fb37f', cheek: '#ff8a6688' },
    focused: { body: '#1baf7a', shade: '#13895f', leaf: '#7fe0b5', cheek: '#ffffff33' },
    watching: { body: '#9a968c', shade: '#7d7a71', leaf: '#1baf7a', cheek: '#ffffff22' },
    suspicious: { body: '#f08a5d', shade: '#d9693e', leaf: '#1baf7a', cheek: '#ffffff22' },
    angry: { body: '#eb6834', shade: '#c94d1d', leaf: '#8a8a80', cheek: '#ff3b1f55' },
    asleep: { body: '#b9b5ab', shade: '#9a968c', leaf: '#9fd8bf', cheek: '#ffffff22' },
  };
  const INK = '#1b1a17';
  const P = {};
  const path = (d) => P[d] || (P[d] = new Path2D(d));
  const SEEDLING = 'M60 52 C 96 52 105 75.4 103.2 88.4 C 101.4 102 78 104 60 104 C 42 104 18.6 102 16.8 88.4 C 15 75.4 24 52 60 52 Z';
  const SHADE = 'M16.8 88.4 C 18.6 102 42 104 60 104 C 78 104 101.4 102 103.2 88.4 C 99 97 82 99.5 60 99.5 C 38 99.5 21 97 16.8 88.4 Z';
  const LEAVES = 'M60 46 q-3 -11 -14 -15 q1 13 14 15 z M60 46 q4 -12 16 -14 q-2 12 -16 14 z';
  const SPARK1 = 'M18 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z', SPARK2 = 'M100 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z';

  function face(c, mood, w, small, blink, t) {
    const line = (d, width) => { c.strokeStyle = INK; c.lineWidth = width * w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(path(d)); };
    const eye = (cx, cy, r) => { c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, r * (small ? 1.35 : 1), 0, 7); c.fill(); if (!small) { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + r * 0.35, cy - r * 0.4, r * 0.32, 0, 7); c.fill(); } };
    const blinkWrap = (f) => { if (!blink) return f(); c.save(); c.translate(0, 54); c.scale(1, 0.1); c.translate(0, -54); f(); c.restore(); };
    switch (mood) {
      case 'idle': blinkWrap(() => { eye(45, 54, 4.6); eye(75, 54, 4.6); }); line('M53 67 q7 5 14 0', 3); break;
      case 'happy':
        line('M38 55 q6 -7 12 0 M70 55 q6 -7 12 0', 3.2); line('M50 66 q10 11 20 0', 3.2);
        if (!small) { c.save(); c.translate(0, -21); c.globalAlpha *= 0.3 + 0.7 * (0.5 - 0.5 * Math.cos(t / 1600 * Math.PI * 2)); c.fillStyle = '#f5b83d'; c.fill(path(SPARK1)); c.fill(path(SPARK2)); c.restore(); }
        break;
      case 'focused': line('M38 52 q6 5 12 0 M70 52 q6 5 12 0', 3.2); line('M53 66 q7 5 14 0', 3); break;
      case 'watching':
        blinkWrap(() => { c.fillStyle = INK; const k = small ? 1.35 : 1, k2 = small ? 1.25 : 1; c.beginPath(); c.ellipse(44, 52, 4.2 * k, 5.4 * k2, 0, 0, 7); c.ellipse(76, 52, 4.2 * k, 5.4 * k2, 0, 0, 7); c.fill(); });
        line('M54 67 q6 3 12 0', 3); break;
      case 'suspicious': line('M36 49 h16 M68 49 h16', 3); eye(49, 55, 3.6); eye(81, 55, 3.6); line('M53 68 h15', 3); break;
      case 'angry':
        line('M35 43 l15 6 M85 43 l-15 6', 3.4); eye(45, 55, 4); eye(75, 55, 4); line('M51 71 q9 -7 18 0', 3.2);
        if (!small) { const k = (t / 1200) % 1; c.save(); c.translate(0, -21 + 6 - k * 12); c.globalAlpha *= 0.8 * Math.sin(k * Math.PI); c.strokeStyle = '#9a968c'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(path('M22 26 q-5 -6 0 -12 q5 -6 0 -12')); c.stroke(path('M98 26 q5 -6 0 -12 q-5 -6 0 -12')); c.restore(); }
        break;
      case 'asleep':
        line('M38 54 q6 4 12 0 M70 54 q6 4 12 0', 3); c.fillStyle = INK; c.beginPath(); c.ellipse(60, 68, 3.4, 2.6, 0, 0, 7); c.fill();
        if (!small) { const k = (t / 3000) % 1; c.save(); c.globalAlpha *= Math.min(1, k * 2.5) * (1 - k); c.fillStyle = '#7d7a71'; c.font = '700 16px -apple-system, Helvetica, sans-serif'; c.fillText('z', 88 + k * 6, 26 - 21 + 4 - k * 12); c.restore(); }
        break;
    }
  }

  function draw(c, x, y, o = {}) {
    const mood = PALETTE[o.mood] ? o.mood : 'idle', col = PALETTE[mood], t = o.t || 0;
    const r = o.r || 22, s = r / 43.2, small = o.small != null ? o.small : r < 30, w = small ? 1.9 : 1;
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-60, -78);
    // halo (focused) and shadow stay on the ground
    if (!small && mood === 'focused') { const k = 0.5 - 0.5 * Math.cos(t / 4000 * Math.PI * 2); c.save(); c.translate(60, 74); c.scale(0.92 + 0.12 * k, 0.92 + 0.12 * k); c.globalAlpha *= 0.12 + 0.12 * k; c.fillStyle = col.body; c.beginPath(); c.ellipse(0, 0, 54, 44, 0, 0, 7); c.fill(); c.restore(); }
    if (o.shadow !== false && !small) { c.save(); c.globalAlpha *= 0.12; c.fillStyle = '#000'; c.beginPath(); c.ellipse(60, 111, 36, 4.5, 0, 0, 7); c.fill(); c.restore(); }
    // each mood's motion (AVATAR_CSS), around the feet (60,104)
    c.translate(60, 104);
    const cyc = (p) => 0.5 - 0.5 * Math.cos(t / p * Math.PI * 2);
    if (mood === 'idle' || mood === 'watching') c.translate(0, -5 * cyc(5000));
    if (mood === 'focused') c.translate(0, -5 * cyc(4000));
    if (mood === 'happy') { const k = (t / 1600) % 1; if (k < 0.3) c.translate(0, -8 * Math.sin(k / 0.3 * Math.PI / 2)); else if (k < 0.55) c.translate(0, -8 * Math.cos((k - 0.3) / 0.25 * Math.PI / 2)); else { const q = Math.sin((k - 0.55) / 0.45 * Math.PI); c.scale(1 + 0.03 * q, 1 - 0.03 * q); } }
    if (mood === 'suspicious') c.rotate(Math.sin(t / 3000 * Math.PI * 2) * 4 * Math.PI / 180);
    if (mood === 'angry') c.translate(Math.sin(t / 500 * Math.PI * 2) * 2.5, 0);
    if (mood === 'asleep') { const k = cyc(4500); c.scale(1 + 0.03 * k, 1 - 0.03 * k); }
    if (o.squish) c.scale(1 + o.squish, 1 - o.squish);
    c.translate(-60, -104);
    // sprout, body, shade, cheeks
    c.fillStyle = col.leaf; c.fill(path(LEAVES));
    c.strokeStyle = col.leaf; c.lineWidth = 3 * w; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 46); c.lineTo(60, 53); c.stroke();
    c.fillStyle = col.body; c.fill(path(SEEDLING));
    if (small) { c.strokeStyle = col.shade; c.lineWidth = 4; c.stroke(path(SEEDLING)); }
    else { c.fillStyle = col.shade; c.fill(path(SHADE)); c.fillStyle = col.cheek; c.beginPath(); c.ellipse(34, 85, 6.5, 3.8, 0, 0, 7); c.ellipse(86, 85, 6.5, 3.8, 0, 0, 7); c.fill(); }
    // the face, nudged toward where Trail is looking
    c.translate(o.look == null ? 0 : Math.cos(o.look) * 3, (small ? 20 : 21) + (o.look == null ? 0 : Math.sin(o.look) * 2));
    face(c, mood, w, small, !!o.blink, t);
    c.restore();
  }
  return { draw, MOODS, MOOD_TEXT, PALETTE };
})();
