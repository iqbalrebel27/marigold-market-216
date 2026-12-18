// MARIGOLD MARKET — canvas drawing: suit glyphs, cards, patrons, market.
// Bright morning-market palette: cream, teal, marigold, coral. No images,
// no external fonts — every shape is drawn here.

import { SUITS, FINISHES, CHARM_FAMILIES } from './cards.js';

export const INK = '#3d2c1e';
export const CREAM = '#fff6e3';

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function pill(g, x, y, text, bg, fg, size = 13, align = 'left') {
  g.font = `bold ${size}px Verdana, sans-serif`;
  const w = g.measureText(text).width + 18;
  const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.fillStyle = bg; roundRect(g, px, y, w, size + 11, (size + 11) / 2); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, px + w / 2, y + (size + 11) / 2 + 1);
  return w;
}

// Suit glyphs differ by SHAPE as well as colour: sun disc+rays, river drop,
// chili flame, leaf. Also coin + heart for charms.
export function drawGlyph(g, shape, cx, cy, r, color) {
  g.save(); g.fillStyle = color; g.strokeStyle = color;
  if (shape === 'sun') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      g.lineWidth = r * 0.22; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
      g.lineTo(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 1.15);
      g.stroke();
    }
    g.beginPath(); g.arc(cx, cy, r * 0.62, 0, 7); g.fill();
    g.fillStyle = '#fff3d6';
    g.beginPath(); g.arc(cx - r * 0.18, cy - r * 0.18, r * 0.2, 0, 7); g.fill();
  } else if (shape === 'drop') {
    g.beginPath();
    g.moveTo(cx, cy - r * 1.15);
    g.bezierCurveTo(cx + r * 0.85, cy - r * 0.1, cx + r * 0.7, cy + r * 0.95, cx, cy + r * 0.95);
    g.bezierCurveTo(cx - r * 0.7, cy + r * 0.95, cx - r * 0.85, cy - r * 0.1, cx, cy - r * 1.15);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath(); g.ellipse(cx - r * 0.28, cy + r * 0.25, r * 0.16, r * 0.3, 0.4, 0, 7); g.fill();
  } else if (shape === 'flame') {
    g.beginPath();
    g.moveTo(cx, cy - r * 1.2);
    g.bezierCurveTo(cx + r * 0.75, cy - r * 0.35, cx + r * 0.8, cy + r * 0.35, cx + r * 0.42, cy + r * 0.85);
    g.bezierCurveTo(cx + r * 0.15, cy + r * 1.1, cx - r * 0.45, cy + r * 1.05, cx - r * 0.62, cy + r * 0.55);
    g.bezierCurveTo(cx - r * 0.85, cy - r * 0.05, cx - r * 0.35, cy - r * 0.55, cx, cy - r * 1.2);
    g.fill();
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.moveTo(cx, cy - r * 0.25);
    g.bezierCurveTo(cx + r * 0.42, cy + r * 0.25, cx + r * 0.3, cy + r * 0.85, cx, cy + r * 0.9);
    g.bezierCurveTo(cx - r * 0.35, cy + r * 0.8, cx - r * 0.4, cy + r * 0.2, cx, cy - r * 0.25);
    g.fill();
  } else if (shape === 'leaf') {
    g.beginPath();
    g.moveTo(cx - r * 0.75, cy + r * 0.85);
    g.bezierCurveTo(cx - r * 0.8, cy - r * 0.55, cx + r * 0.25, cy - r * 1.05, cx + r * 0.85, cy - r * 0.95);
    g.bezierCurveTo(cx + r * 0.8, cy + r * 0.35, cx + r * 0.1, cy + r * 0.95, cx - r * 0.75, cy + r * 0.85);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = r * 0.14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - r * 0.6, cy + r * 0.72);
    g.quadraticCurveTo(cx, cy, cx + r * 0.68, cy - r * 0.8); g.stroke();
  } else if (shape === 'coin') {
    g.beginPath(); g.arc(cx, cy, r * 0.92, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = r * 0.16;
    g.beginPath(); g.arc(cx, cy, r * 0.62, 0, 7); g.stroke();
    g.fillStyle = '#fff3d6'; g.font = `bold ${r * 1.05}px Verdana, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¢', cx, cy + 1);
  } else if (shape === 'heart') {
    g.beginPath();
    g.moveTo(cx, cy + r * 0.95);
    g.bezierCurveTo(cx - r * 1.25, cy + r * 0.1, cx - r * 0.72, cy - r * 0.95, cx, cy - r * 0.32);
    g.bezierCurveTo(cx + r * 0.72, cy - r * 0.95, cx + r * 1.25, cy + r * 0.1, cx, cy + r * 0.95);
    g.fill();
  }
  g.restore();
}

const FINISH_TINT = ['#ffffff', '#e8f4ff', '#ffe9e2', '#e6f7ef', '#f3eaff', '#fff3cf'];
const FINISH_EDGE = ['#c9b18c', '#7fb3d5', '#e07a5f', '#6fbf9a', '#9b7ede', '#d9a441'];

// One readable card. big=true for the player's hand (rank 40px+), small for
// the patron's face-up hand and lane slots.
export function drawCard(g, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit], finish = FINISHES[card.finish];
  const big = w >= 130;
  g.save();
  if (opts.lift) { g.shadowColor = 'rgba(61,44,30,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 8; }
  g.fillStyle = FINISH_TINT[card.finish];
  roundRect(g, x, y, w, h, 12); g.fill();
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.lineWidth = opts.selected ? 5 : 3;
  g.strokeStyle = opts.selected ? '#d1495b' : (card.finish === 0 ? '#c9b18c' : FINISH_EDGE[card.finish]);
  roundRect(g, x, y, w, h, 12); g.stroke();
  // suit band across the top
  g.fillStyle = suit.color;
  g.beginPath();
  g.moveTo(x + 3, y + (big ? 34 : 24)); g.lineTo(x + 3, y + 12);
  g.quadraticCurveTo(x + 3, y + 3, x + 12, y + 3);
  g.lineTo(x + w - 12, y + 3);
  g.quadraticCurveTo(x + w - 3, y + 3, x + w - 3, y + 12);
  g.lineTo(x + w - 3, y + (big ? 34 : 24)); g.closePath(); g.fill();
  g.fillStyle = '#ffffff';
  g.font = `bold ${big ? 17 : 12}px Verdana, sans-serif`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(suit.name.toUpperCase(), x + (big ? 10 : 7), y + (big ? 19 : 14));
  if (!big) {
    // small cards: single cost pill so the suit name never clips
    g.fillStyle = '#ffd166'; roundRect(g, x + w - 34, y + 4, 29, 19, 9); g.fill();
    g.fillStyle = '#7a5200'; g.font = 'bold 13px Verdana, sans-serif'; g.textAlign = 'center';
    g.fillText('¢' + card.cost, x + w - 19, y + 14);
  }
  // coin cost: filled coin pips, readable at thumbnail size
  for (let i = 0; big && i < 3; i++) {
    const cx = x + w - 16 - i * (big ? 24 : 19), cy = y + (big ? 18 : 14);
    g.beginPath(); g.arc(cx, cy, big ? 10 : 8, 0, 7);
    g.fillStyle = i < card.cost ? '#ffd166' : 'rgba(255,255,255,.35)'; g.fill();
    g.lineWidth = 2; g.strokeStyle = i < card.cost ? '#9a6b00' : 'rgba(255,255,255,.6)'; g.stroke();
    if (i < card.cost) {
      g.fillStyle = '#7a5200'; g.font = `bold ${big ? 13 : 10}px Verdana, sans-serif`;
      g.textAlign = 'center'; g.fillText('¢', cx, cy + 1);
    }
  }
  // giant rank + suit glyph
  g.fillStyle = suit.deep;
  g.font = `bold ${big ? 58 : 38}px Georgia, serif`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(String(card.rank), x + (big ? 14 : 9), y + h * (big ? 0.47 : 0.57));
  drawGlyph(g, suit.shape, x + w - (big ? 42 : 28), y + h * (big ? 0.47 : 0.57), big ? 30 : 19, suit.color);
  // finish name + effect (effect line only on big player cards)
  g.fillStyle = INK; g.textAlign = 'center';
  g.font = `bold ${big ? 18 : 14}px Verdana, sans-serif`;
  g.fillText(finish.name, x + w / 2, y + h - (big ? 42 : 15));
  if (big) {
    g.font = '14px Verdana, sans-serif';
    g.fillStyle = '#6b5138';
    g.fillText(finish.short, x + w / 2, y + h - 20);
  }
  if (opts.power !== undefined && big) {
    pill(g, x + w / 2, y + h - 78, `POWER ${opts.power}`,
      suit.deep, '#ffffff', 15, 'center');
  }
  if (opts.power !== undefined && !big) {
    pill(g, x + w / 2, y + 27, `POWER ${opts.power}`,
      suit.deep, '#ffffff', 11.5, 'center');
  }
  if (opts.dim) { g.fillStyle = 'rgba(255,246,227,.55)'; roundRect(g, x, y, w, h, 12); g.fill(); }
  g.restore();
}

// Patron portrait: distinct hat + hue + face, big enough to read as a person.
export function drawPatron(g, patron, cx, cy, r, mood = 'idle') {
  g.save();
  // body / robe
  g.fillStyle = patron.hue;
  g.beginPath();
  g.moveTo(cx - r * 0.95, cy + r * 1.35);
  g.quadraticCurveTo(cx - r * 0.8, cy + r * 0.35, cx, cy + r * 0.3);
  g.quadraticCurveTo(cx + r * 0.8, cy + r * 0.35, cx + r * 0.95, cy + r * 1.35);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.beginPath();
  g.moveTo(cx - r * 0.3, cy + r * 0.42); g.lineTo(cx, cy + r * 0.95); g.lineTo(cx + r * 0.3, cy + r * 0.42);
  g.closePath(); g.fill();
  drawGlyph(g, SUITS[patron.suit].shape, cx, cy + r * 1.08, r * 0.24, '#ffffff');
  // head
  g.fillStyle = patron.skin;
  g.beginPath(); g.arc(cx, cy, r * 0.62, 0, 7); g.fill();
  g.lineWidth = 3; g.strokeStyle = 'rgba(61,44,30,.35)'; g.stroke();
  // cheeks + eyes + mouth by mood
  g.fillStyle = 'rgba(224,74,56,.35)';
  g.beginPath(); g.arc(cx - r * 0.36, cy + r * 0.18, r * 0.13, 0, 7); g.fill();
  g.beginPath(); g.arc(cx + r * 0.36, cy + r * 0.18, r * 0.13, 0, 7); g.fill();
  g.fillStyle = INK;
  if (mood === 'beaten') {
    g.font = `bold ${r * 0.4}px Verdana, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('×', cx - r * 0.24, cy - r * 0.08); g.fillText('×', cx + r * 0.24, cy - r * 0.08);
  } else {
    g.beginPath(); g.arc(cx - r * 0.24, cy - r * 0.08, r * 0.07, 0, 7); g.fill();
    g.beginPath(); g.arc(cx + r * 0.24, cy - r * 0.08, r * 0.07, 0, 7); g.fill();
  }
  g.strokeStyle = INK; g.lineWidth = r * 0.06; g.lineCap = 'round';
  g.beginPath();
  if (mood === 'win') g.arc(cx, cy + r * 0.12, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'beaten') g.arc(cx, cy + r * 0.48, r * 0.2, 1.15 * Math.PI, 1.85 * Math.PI);
  else g.arc(cx, cy + r * 0.1, r * 0.2, 0.2 * Math.PI, 0.8 * Math.PI);
  g.stroke();
  // hats: cap / scarf / brim / crown / bun — silhouette per patron
  g.fillStyle = patron.hue; g.strokeStyle = 'rgba(61,44,30,.4)'; g.lineWidth = 2.5;
  if (patron.hat === 'cap') {
    g.beginPath(); g.arc(cx, cy - r * 0.32, r * 0.6, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(cx + r * 0.55, cy - r * 0.32, r * 0.42, r * 0.13, 0, 0, 7); g.fill(); g.stroke();
  } else if (patron.hat === 'scarf') {
    g.beginPath(); g.arc(cx, cy - r * 0.18, r * 0.68, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx + r * 0.5, cy - r * 0.72, r * 0.2, 0, 7); g.fill(); g.stroke();
    g.fillRect(cx + r * 0.55, cy - r * 0.3, r * 0.26, r * 0.75); g.strokeRect(cx + r * 0.55, cy - r * 0.3, r * 0.26, r * 0.75);
  } else if (patron.hat === 'brim') {
    g.beginPath(); g.ellipse(cx, cy - r * 0.42, r * 1.0, r * 0.22, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx, cy - r * 0.42, r * 0.48, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  } else if (patron.hat === 'crown') {
    g.beginPath();
    g.moveTo(cx - r * 0.55, cy - r * 0.45);
    g.lineTo(cx - r * 0.55, cy - r * 0.95); g.lineTo(cx - r * 0.27, cy - r * 0.62);
    g.lineTo(cx, cy - r * 1.05); g.lineTo(cx + r * 0.27, cy - r * 0.62);
    g.lineTo(cx + r * 0.55, cy - r * 0.95); g.lineTo(cx + r * 0.55, cy - r * 0.45);
    g.closePath(); g.fillStyle = '#ffd166'; g.fill(); g.stroke();
    drawGlyph(g, 'heart', cx, cy - r * 0.62, r * 0.13, '#d1495b');
  } else { // bun
    g.beginPath(); g.arc(cx, cy - r * 0.72, r * 0.34, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx, cy - r * 0.3, r * 0.62, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); g.stroke();
    drawGlyph(g, SUITS[patron.suit].shape, cx + r * 0.42, cy - r * 0.62, r * 0.16, '#ffd166');
  }
  g.restore();
}

// Morning market backdrop: sky gradient, sun, awning bunting, stall roofs.
export function drawMarketBackdrop(g, W, H, t = 0) {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#ffe9bd'); sky.addColorStop(0.45, '#fff6e3'); sky.addColorStop(1, '#ffe3c2');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // sun with rays, top-right corner
  drawGlyph(g, 'sun', W - 52, 52, 34, 'rgba(232,137,12,.5)');
  // distant stall roofs
  const roofCols = ['#f4a261', '#2a9d8f', '#e76f51', '#e9c46a', '#43aa8b', '#f28482'];
  for (let i = 0; i < 12; i++) {
    const x = i * (W / 12) - 10, w = W / 12 + 20;
    g.fillStyle = roofCols[i % roofCols.length];
    g.globalAlpha = 0.28;
    g.beginPath(); g.moveTo(x, 64); g.lineTo(x + w / 2, 30); g.lineTo(x + w, 64); g.closePath(); g.fill();
    g.globalAlpha = 1;
  }
  // bunting string with triangle flags
  g.strokeStyle = 'rgba(61,44,30,.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, 8);
  g.quadraticCurveTo(W / 2, 34, W, 8); g.stroke();
  for (let i = 0; i < 28; i++) {
    const u = (i + 0.5) / 28;
    const x = u * W, y = 8 + 26 * 2 * u * (1 - u) + Math.sin(t * 2 + i) * 1.5;
    g.fillStyle = roofCols[i % roofCols.length];
    g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.lineTo(x, y + 20); g.closePath(); g.fill();
  }
  // woven mat floor
  g.fillStyle = '#f7dcb0'; g.fillRect(0, H - 14, W, 14);
  g.fillStyle = 'rgba(188,108,37,.35)';
  for (let x = 0; x < W; x += 36) g.fillRect(x, H - 14, 18, 14);
}

export function drawHeartBar(g, x, y, w, hp, max, label) {
  g.fillStyle = 'rgba(61,44,30,.62)'; roundRect(g, x, y, w, 20, 10); g.fill();
  const frac = Math.max(0, hp / max);
  g.fillStyle = frac > 0.45 ? '#d1495b' : frac > 0.22 ? '#e76f51' : '#c1121f';
  if (frac > 0) { roundRect(g, x + 2, y + 2, (w - 4) * frac, 16, 8); g.fill(); }
  drawGlyph(g, 'heart', x + 14, y + 10, 8, '#ffffff');
  g.fillStyle = '#ffffff'; g.font = 'bold 14px Verdana, sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(`${label} ${Math.max(0, hp)}/${max}`, x + 28, y + 11);
}

export function drawCharmChip(g, charm, x, y, w) {
  const fam = CHARM_FAMILIES[charm.family];
  g.fillStyle = '#ffffff'; roundRect(g, x, y, w, 30, 9); g.fill();
  g.lineWidth = 2.5; g.strokeStyle = fam.color; roundRect(g, x, y, w, 30, 9); g.stroke();
  drawGlyph(g, fam.glyph, x + 17, y + 15, 11, fam.color);
  g.fillStyle = INK; g.font = 'bold 12.5px Verdana, sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(charm.name, x + 34, y + 15);
}
