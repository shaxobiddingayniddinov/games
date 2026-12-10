/* Procedural canvas textures for three.js r158 (global THREE): no image files, tiny download.
 * Copy what you need into a game. Every maker returns a THREE.CanvasTexture (sRGB, repeat-wrapped).
 */
function texFrom(w, h, draw, o) {
  o = o || {}; var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); draw(g, w, h);
  var t = new THREE.CanvasTexture(c); if (o.data !== true) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (o.repeat) t.repeat.set(o.repeat, o.repeat); return t;
}
function _rng(seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
/* Value noise field drawn into ImageData: base for grass, dirt, rock, sand. */
function noiseTex(size, c1, c2, scale, seed) {
  var r = _rng(seed), grid = 8 * (scale || 1), vals = []; for (var i = 0; i < (grid + 1) * (grid + 1); i++) vals.push(r());
  var A = new THREE.Color(c1), B = new THREE.Color(c2);
  return texFrom(size, size, function (g) {
    var im = g.createImageData(size, size), d = im.data, col = new THREE.Color();
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var fx = x / size * grid, fy = y / size * grid, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      var gi = function (a, b) { return vals[((b % grid) * (grid + 1)) + (a % grid)]; }; // wraps -> tileable
      tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      var v = (gi(ix, iy) * (1 - tx) + gi(ix + 1, iy) * tx) * (1 - ty) + (gi(ix, iy + 1) * (1 - tx) + gi(ix + 1, iy + 1) * tx) * ty;
      v = v * .75 + r() * .25; col.copy(A).lerp(B, v);
      var o = (y * size + x) * 4; d[o] = col.r * 255; d[o + 1] = col.g * 255; d[o + 2] = col.b * 255; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
}
/* Stone tiles / bricks with mortar, bevel highlight and random tint per tile. */
function tileTex(size, cols, rows, base, mortar, offsetRows, seed) {
  var r = _rng(seed);
  return texFrom(size, size, function (g, w, h) {
    g.fillStyle = mortar; g.fillRect(0, 0, w, h); var tw = w / cols, th = h / rows, c = new THREE.Color();
    for (var y = 0; y < rows; y++) for (var x = -1; x < cols; x++) {
      var ox = offsetRows && y % 2 ? tw / 2 : 0, px = x * tw + ox + 2, py = y * th + 2;
      c.set(base).offsetHSL(0, 0, (r() - .5) * .12); g.fillStyle = '#' + c.getHexString(); g.fillRect(px, py, tw - 4, th - 4);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(px, py, tw - 4, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px, py + th - 7, tw - 4, 3);
      for (var k = 0; k < 6; k++) { g.fillStyle = 'rgba(0,0,0,' + (r() * .15) + ')'; g.beginPath(); g.arc(px + r() * tw, py + r() * th, r() * 3 + 1, 0, 6.3); g.fill(); }
    }
  });
}
/* Wood planks with grain lines. */
function woodTex(size, base, seed) {
  var r = _rng(seed);
  return texFrom(size, size, function (g, w, h) {
    var planks = 4, pw = w / planks, c = new THREE.Color();
    for (var i = 0; i < planks; i++) { c.set(base).offsetHSL(0, 0, (r() - .5) * .1); g.fillStyle = '#' + c.getHexString(); g.fillRect(i * pw, 0, pw, h);
      for (var l = 0; l < 14; l++) { g.strokeStyle = 'rgba(40,20,5,' + (.08 + r() * .14) + ')'; g.lineWidth = 1 + r() * 1.5; g.beginPath(); var x0 = i * pw + r() * pw; g.moveTo(x0, 0);
        for (var y = 0; y <= h; y += 16) g.lineTo(x0 + Math.sin(y * .03 + l) * 3, y); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * pw, 0, 2, h); }
  });
}
/* Glowing rune/crack emissive map: use as emissiveMap with emissive colour for sci-fi or magic floors. */
function glowLinesTex(size, seed) {
  var r = _rng(seed);
  return texFrom(size, size, function (g, w, h) {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (var i = 0; i < 6; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); var x = r() * w, y = r() * h; g.moveTo(x, y);
      for (var k = 0; k < 6; k++) { x += (r() - .5) * w * .3; y += (r() - .5) * h * .3; g.lineTo(x, y); } g.stroke(); }
  });
}
/* Gradient sky dome texture (put on a big inverted sphere or use as scene.background). */
function skyTex(top, mid, bottom) {
  return texFrom(4, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
