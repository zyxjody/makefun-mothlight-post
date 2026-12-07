// The Mothlight Post — every painted scene, drawn with canvas shapes.
// No image files: the harbour, the boathouse and the lamp room are all
// gradients, silhouettes and a little moonlight.

import { HOTSPOTS } from "./story.js";

export const SCENE_W = 1280;
export const SCENE_H = 540;

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function skyGradient(ctx, top, middle, bottom) {
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, top);
  grad.addColorStop(0.55, middle);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function drawStars(ctx, t, count, seed, maxY) {
  const rand = seeded(seed);
  for (let i = 0; i < count; i += 1) {
    const x = rand() * SCENE_W;
    const y = rand() * maxY;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.fillStyle = `rgba(255, 244, 200, ${(0.75 * twinkle).toFixed(3)})`;
    const r = rand() > 0.88 ? 2.1 : 1.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoon(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 4.2);
  glow.addColorStop(0, "rgba(255, 236, 170, 0.5)");
  glow.addColorStop(1, "rgba(255, 236, 170, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 4.2, y - r * 4.2, r * 8.4, r * 8.4);
  ellipse(ctx, x, y, r, r, "#f7e7b4");
  ellipse(ctx, x - r * 0.32, y - r * 0.18, r * 0.16, r * 0.13, "#e8d194");
  ellipse(ctx, x + r * 0.28, y + r * 0.3, r * 0.2, r * 0.16, "#ecd9a0");
  ellipse(ctx, x + r * 0.05, y - r * 0.45, r * 0.11, r * 0.09, "#e8d194");
}

function drawSea(ctx, t, top, bottom, moonX) {
  const grad = ctx.createLinearGradient(0, top, 0, bottom);
  grad.addColorStop(0, "#1d4e63");
  grad.addColorStop(1, "#0e2c40");
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, SCENE_W, bottom - top);
  const rand = seeded(77);
  for (let i = 0; i < 90; i += 1) {
    const y = top + 8 + rand() * (bottom - top - 16);
    const nearMoon = Math.abs((rand() * SCENE_W) - moonX) < 190;
    const x = nearMoon ? moonX + (rand() - 0.5) * 300 : rand() * SCENE_W;
    const len = 14 + rand() * 46;
    const shimmer = 0.25 + 0.5 * Math.abs(Math.sin(t * 1.3 + i * 2.1));
    ctx.strokeStyle = nearMoon
      ? `rgba(255, 226, 150, ${(0.55 * shimmer).toFixed(3)})`
      : `rgba(150, 205, 225, ${(0.35 * shimmer).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.quadraticCurveTo(x, y - 3, x + len / 2, y);
    ctx.stroke();
  }
}

function drawBoat(ctx, x, y, t, lit, scale = 1) {
  const bob = Math.sin(t * 1.1) * 4;
  const tilt = Math.sin(t * 0.9) * 0.02;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  poly(ctx, [[-86, 0], [86, 0], [58, 30], [-52, 30]], "#26355c");
  ctx.fillStyle = "#d94f3d";
  ctx.fillRect(-86, -5, 172, 7);
  ctx.fillStyle = "#e8ddc0";
  ctx.fillRect(-30, -42, 58, 38);
  ctx.fillStyle = "#31477e";
  ctx.fillRect(-38, -50, 74, 10);
  ctx.fillStyle = lit ? "#ffd873" : "#8fa3c8";
  ctx.fillRect(-20, -34, 14, 14);
  ctx.fillRect(4, -34, 14, 14);
  ctx.strokeStyle = "#10182e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, -4);
  ctx.lineTo(44, -88);
  ctx.stroke();
  poly(ctx, [[44, -88], [44, -30], [84, -30]], "rgba(240, 230, 205, 0.92)");
  ellipse(ctx, 44, -96, 6, 6, lit ? "#ffd873" : "#c8d4ee");
  if (lit) {
    const glow = ctx.createRadialGradient(44, -96, 2, 44, -96, 46);
    glow.addColorStop(0, "rgba(255, 216, 115, 0.75)");
    glow.addColorStop(1, "rgba(255, 216, 115, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-2, -142, 92, 92);
  }
  ctx.restore();
}

function drawLighthouse(ctx, state, t) {
  const lit = state.flags.lit;
  // Rocks
  poly(ctx, [[1030, 540], [1064, 452], [1130, 428], [1210, 448], [1280, 500], [1280, 540]], "#1b2440");
  poly(ctx, [[1064, 452], [1130, 428], [1170, 470], [1100, 492]], "#26335c");
  // Tower with painted bands, clipped to a gentle taper.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1108, 476);
  ctx.lineTo(1128, 150);
  ctx.lineTo(1196, 150);
  ctx.lineTo(1218, 476);
  ctx.closePath();
  ctx.clip();
  const bands = ["#e8ddc0", "#c8452f", "#e8ddc0", "#c8452f", "#e8ddc0", "#c8452f"];
  bands.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(1100, 150 + i * 56, 130, 56);
  });
  const shade = ctx.createLinearGradient(1108, 0, 1218, 0);
  shade.addColorStop(0, "rgba(10, 16, 40, 0.45)");
  shade.addColorStop(0.45, "rgba(10, 16, 40, 0)");
  shade.addColorStop(1, "rgba(10, 16, 40, 0.5)");
  ctx.fillStyle = shade;
  ctx.fillRect(1100, 140, 130, 345);
  ctx.restore();
  // Gallery and lamp room
  ctx.fillStyle = "#141d3a";
  ctx.fillRect(1112, 132, 104, 14);
  for (let i = 0; i < 7; i += 1) ctx.fillRect(1118 + i * 15, 112, 4, 22);
  ctx.fillRect(1112, 108, 104, 6);
  if (lit) {
    const beam = ctx.createLinearGradient(1164, 92, 240, 210);
    beam.addColorStop(0, "rgba(255, 222, 130, 0.55)");
    beam.addColorStop(1, "rgba(255, 222, 130, 0)");
    ctx.fillStyle = beam;
    const sway = Math.sin(t * 0.35) * 26;
    poly(ctx, [[1164, 78], [1164, 108], [220, 250 + sway], [220, 120 + sway]], beam);
    const glow = ctx.createRadialGradient(1164, 92, 4, 1164, 92, 130);
    glow.addColorStop(0, "rgba(255, 226, 140, 0.95)");
    glow.addColorStop(1, "rgba(255, 226, 140, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(1034, -38, 260, 260);
  }
  ctx.fillStyle = lit ? "#ffe49a" : "#2a3a66";
  ctx.fillRect(1136, 66, 56, 46);
  ctx.strokeStyle = "#10182e";
  ctx.lineWidth = 4;
  ctx.strokeRect(1136, 66, 56, 46);
  ctx.beginPath();
  ctx.moveTo(1164, 66);
  ctx.lineTo(1164, 112);
  ctx.stroke();
  poly(ctx, [[1126, 66], [1202, 66], [1164, 30]], "#8c3324");
  ellipse(ctx, 1164, 28, 6, 6, "#e8b34b");
  // Tower windows and the stairs door
  ctx.fillStyle = "#ffd873";
  rr(ctx, 1152, 236, 22, 32, 10);
  ctx.fill();
  rr(ctx, 1152, 330, 22, 32, 10);
  ctx.fill();
  ctx.fillStyle = "#3a2a18";
  rr(ctx, 1132, 392, 64, 86, 26);
  ctx.fill();
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = 3;
  rr(ctx, 1132, 392, 64, 86, 26);
  ctx.stroke();
  ellipse(ctx, 1182, 438, 5, 5, "#e8b34b");
}

function drawBoathouseExterior(ctx, state) {
  // Walls of weathered boards
  const wall = ctx.createLinearGradient(0, 250, 0, 480);
  wall.addColorStop(0, "#31536b");
  wall.addColorStop(1, "#1e3a4e");
  ctx.fillStyle = wall;
  ctx.fillRect(116, 262, 356, 216);
  ctx.strokeStyle = "rgba(8, 18, 30, 0.35)";
  ctx.lineWidth = 2;
  for (let x = 140; x < 472; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 262);
    ctx.lineTo(x, 478);
    ctx.stroke();
  }
  // Roof
  poly(ctx, [[92, 268], [294, 176], [496, 268]], "#5c2e22");
  poly(ctx, [[92, 268], [294, 176], [496, 268], [470, 268], [294, 196], [118, 268]], "#7a4030");
  ctx.strokeStyle = "rgba(30, 12, 8, 0.4)";
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(150 + i * 8, 244 - i * 14);
    ctx.lineTo(440 - i * 8, 244 - i * 14);
    ctx.stroke();
  }
  // Sign
  ctx.fillStyle = "#f0e2bc";
  rr(ctx, 196, 224, 196, 34, 6);
  ctx.fill();
  ctx.fillStyle = "#31405e";
  ctx.font = "small-caps 700 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("B O A T H O U S E", 294, 248);
  // Warm window with a cat silhouette
  const winGlow = ctx.createRadialGradient(196, 356, 6, 196, 356, 96);
  winGlow.addColorStop(0, "rgba(255, 190, 90, 0.5)");
  winGlow.addColorStop(1, "rgba(255, 190, 90, 0)");
  ctx.fillStyle = winGlow;
  ctx.fillRect(100, 260, 192, 192);
  ctx.fillStyle = "#ffca7a";
  rr(ctx, 152, 308, 92, 100, 8);
  ctx.fill();
  ctx.strokeStyle = "#14213c";
  ctx.lineWidth = 6;
  rr(ctx, 152, 308, 92, 100, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(198, 308);
  ctx.lineTo(198, 408);
  ctx.moveTo(152, 358);
  ctx.lineTo(244, 358);
  ctx.stroke();
  ellipse(ctx, 198, 392, 17, 13, "#22304f");
  poly(ctx, [[186, 384], [188, 368], [196, 380]], "#22304f");
  poly(ctx, [[202, 380], [210, 368], [212, 384]], "#22304f");
  // Door, open or locked
  if (state.flags.doorOpen) {
    ctx.fillStyle = "#ffca7a";
    rr(ctx, 290, 296, 92, 182, 10);
    ctx.fill();
    poly(ctx, [[382, 296], [424, 322], [424, 478], [382, 478]], "#4a3421");
  } else {
    ctx.fillStyle = "#4a3421";
    rr(ctx, 290, 296, 92, 182, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 12, 6, 0.55)";
    ctx.lineWidth = 3;
    for (let x = 308; x < 382; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 300);
      ctx.lineTo(x, 474);
      ctx.stroke();
    }
    ctx.fillStyle = "#c8ccd8";
    rr(ctx, 322, 372, 28, 34, 5);
    ctx.fill();
    ctx.strokeStyle = "#8a90a4";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(336, 372, 11, Math.PI, 0);
    ctx.stroke();
    ellipse(ctx, 336, 388, 4.5, 6, "#31405e");
  }
  ctx.strokeStyle = "#10182e";
  ctx.lineWidth = 4;
  rr(ctx, 290, 296, 92, 182, 10);
  ctx.stroke();
}

function drawDockProps(ctx, state, t) {
  // Gull on its post
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(88, 330, 16, 150);
  ctx.fillRect(76, 322, 40, 12);
  const gullBob = Math.sin(t * 2.2) * 2;
  ellipse(ctx, 98, 306 + gullBob, 34, 22, "#e9edf2");
  ellipse(ctx, 126, 288 + gullBob, 15, 14, "#f4f6f9");
  poly(ctx, [[138, 288 + gullBob], [160, 294 + gullBob], [138, 298 + gullBob]], "#e8a13c");
  ellipse(ctx, 130, 285 + gullBob, 3, 3, "#14213c");
  poly(ctx, [[70, 300 + gullBob], [38, 288 + gullBob], [66, 318 + gullBob]], "#c3ccd8");
  ctx.strokeStyle = "#e8a13c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(94, 326 + gullBob);
  ctx.lineTo(94, 338);
  ctx.moveTo(108, 326 + gullBob);
  ctx.lineTo(108, 338);
  ctx.stroke();

  // Tide bell on its frame
  ctx.fillStyle = "#2c2114";
  ctx.fillRect(460, 300, 12, 178);
  ctx.fillRect(512, 300, 12, 178);
  ctx.fillRect(448, 288, 88, 14);
  const swing = state.flags.rangBell ? Math.sin(t * 5) * 0.12 : Math.sin(t * 0.8) * 0.03;
  ctx.save();
  ctx.translate(492, 302);
  ctx.rotate(swing);
  const bellGrad = ctx.createLinearGradient(-26, 0, 26, 0);
  bellGrad.addColorStop(0, "#9a6b1e");
  bellGrad.addColorStop(0.5, "#f0c25e");
  bellGrad.addColorStop(1, "#8a5f18");
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-26, 30, -30, 58);
  ctx.lineTo(30, 58);
  ctx.quadraticCurveTo(26, 30, 10, 0);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0, 66, 8, 8, "#6e4c12");
  ctx.restore();

  // Fish crate, magnet glinting until taken
  ctx.fillStyle = "#6e4f2a";
  ctx.fillRect(684, 402, 112, 74);
  ctx.strokeStyle = "#3f2c14";
  ctx.lineWidth = 4;
  ctx.strokeRect(684, 402, 112, 74);
  ctx.beginPath();
  ctx.moveTo(684, 426);
  ctx.lineTo(796, 426);
  ctx.moveTo(684, 450);
  ctx.lineTo(796, 450);
  ctx.moveTo(684, 402);
  ctx.lineTo(796, 476);
  ctx.stroke();
  ellipse(ctx, 740, 398, 52, 13, "#8a6a3c");
  if (!state.flags.tookMagnet) {
    ctx.strokeStyle = "#d84a3a";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(742, 388, 19, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    ctx.fillStyle = "#e9edf2";
    ctx.fillRect(718, 384, 11, 14);
    ctx.fillRect(756, 384, 11, 14);
    const glint = 0.5 + 0.5 * Math.sin(t * 3);
    ellipse(ctx, 742, 366, 3 + glint * 2, 3 + glint * 2, "rgba(255, 240, 190, 0.9)");
  }

  // Fishing net on a drying frame, twine ball until taken
  ctx.fillStyle = "#2c2114";
  ctx.fillRect(824, 306, 10, 172);
  ctx.fillRect(932, 306, 10, 172);
  ctx.fillRect(816, 298, 134, 10);
  ctx.strokeStyle = "rgba(210, 220, 200, 0.55)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(830 + i * 18, 308);
    ctx.quadraticCurveTo(836 + i * 18, 392, 830 + i * 18, 462);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(826, 322 + i * 24);
    ctx.quadraticCurveTo(883, 336 + i * 24, 940, 322 + i * 24);
    ctx.stroke();
  }
  ellipse(ctx, 848, 470, 15, 10, "#7a8a99");
  ellipse(ctx, 918, 470, 15, 10, "#7a8a99");
  if (!state.flags.tookTwine) {
    ellipse(ctx, 884, 448, 24, 21, "#c8a86a");
    ctx.strokeStyle = "#8a6f3c";
    ctx.lineWidth = 2.4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(884, 448, 20 - Math.abs(i) * 3, i * 0.5, i * 0.5 + 2.4);
      ctx.stroke();
    }
  }

  // Oil drum with a tap
  const drum = ctx.createLinearGradient(966, 0, 1044, 0);
  drum.addColorStop(0, "#274b63");
  drum.addColorStop(0.5, "#3f7396");
  drum.addColorStop(1, "#1d3a4e");
  ctx.fillStyle = drum;
  rr(ctx, 966, 382, 78, 96, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(10, 24, 36, 0.6)";
  ctx.lineWidth = 3;
  [404, 430, 456].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(966, y);
    ctx.lineTo(1044, y);
    ctx.stroke();
  });
  ctx.fillStyle = "#f0e2bc";
  rr(ctx, 982, 410, 46, 30, 4);
  ctx.fill();
  ctx.fillStyle = "#31405e";
  ctx.font = "small-caps 700 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("OIL", 1005, 431);
  ctx.fillStyle = "#c8a13c";
  ctx.fillRect(1036, 452, 18, 9);
  ellipse(ctx, 1056, 456, 6, 6, "#c8a13c");
}

export function drawDock(ctx, state, view) {
  skyGradient(ctx, "#0d1734", "#1c2c58", "#2c4470");
  drawStars(ctx, view.t, 130, 41, 300);
  drawMoon(ctx, 1058, 84, 40);
  // Distant headland
  poly(ctx, [[0, 318], [180, 272], [420, 306], [700, 284], [980, 312], [1280, 296], [1280, 340], [0, 340]], "#16244a");
  drawSea(ctx, view.t, 322, 466, 1058);
  drawBoat(ctx, state.flags.lit ? 726 : 700, 386, view.t, state.flags.lit, 0.78);
  // Dock boards in the foreground
  const boards = ctx.createLinearGradient(0, 452, 0, 540);
  boards.addColorStop(0, "#5a4226");
  boards.addColorStop(1, "#382818");
  ctx.fillStyle = boards;
  ctx.fillRect(0, 452, SCENE_W, 88);
  ctx.strokeStyle = "rgba(24, 14, 6, 0.55)";
  ctx.lineWidth = 3;
  for (let x = -60; x < 1340; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x + 130, 452);
    ctx.stroke();
  }
  [470, 496, 522].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  });
  ctx.fillStyle = "rgba(255, 226, 150, 0.08)";
  ctx.fillRect(0, 452, SCENE_W, 10);
  // The dark water gap between boards, where the key fell
  ellipse(ctx, 684, 506, 96, 22, "#081426");
  ellipse(ctx, 684, 502, 88, 18, "#0e2c40");
  if (!state.flags.fishedKey) {
    const glint = 0.45 + 0.55 * Math.abs(Math.sin(view.t * 2.4));
    ctx.fillStyle = `rgba(255, 220, 130, ${(0.85 * glint).toFixed(3)})`;
    ctx.save();
    ctx.translate(684, 502);
    ctx.rotate(0.5);
    ctx.fillRect(-16, -3, 32, 6);
    ellipse(ctx, -20, 0, 7, 7, `rgba(255, 220, 130, ${(0.85 * glint).toFixed(3)})`);
    ctx.restore();
  }
  drawBoathouseExterior(ctx, state);
  drawLighthouse(ctx, state, view.t);
  drawDockProps(ctx, state, view.t);
  drawBram(ctx, 594, 478, view.t);
}

// ---- people ---------------------------------------------------------------

function shadow(ctx, x, y, rx) {
  ellipse(ctx, x, y, rx, rx * 0.22, "rgba(4, 8, 20, 0.45)");
}

export function drawWren(ctx, x, feetY, view) {
  const walking = view.walking;
  const swing = walking ? Math.sin(view.walkPhase) * 16 : 0;
  const bob = walking ? Math.abs(Math.sin(view.walkPhase)) * 4 : Math.sin(view.t * 1.6) * 1.6;
  const face = view.facing;
  shadow(ctx, x, feetY + 4, 34);
  ctx.save();
  ctx.translate(x, feetY - bob);
  ctx.scale(face, 1);
  // Legs and boots
  ctx.strokeStyle = "#2c3350";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, -62);
  ctx.lineTo(-6 + swing, -8);
  ctx.moveTo(8, -62);
  ctx.lineTo(10 - swing, -8);
  ctx.stroke();
  ctx.fillStyle = "#241a12";
  rr(ctx, -16 + swing, -12, 24, 10, 4);
  ctx.fill();
  rr(ctx, 0 - swing, -12, 24, 10, 4);
  ctx.fill();
  // Teal coat with a skirt flare
  const coat = ctx.createLinearGradient(0, -150, 0, -52);
  coat.addColorStop(0, "#2e7d86");
  coat.addColorStop(1, "#1d5560");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-20, -148);
  ctx.quadraticCurveTo(24, -152, 26, -118);
  ctx.lineTo(34, -54);
  ctx.quadraticCurveTo(2, -44, -30, -54);
  ctx.lineTo(-26, -118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8b34b";
  [-128, -108, -88].forEach((y) => ellipse(ctx, 14, y, 3.4, 3.4, "#e8b34b"));
  // Satchel with letters
  ctx.strokeStyle = "#6e4f2a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(18, -142);
  ctx.lineTo(-24, -84);
  ctx.stroke();
  ctx.fillStyle = "#8a5f30";
  rr(ctx, -46, -96, 40, 34, 6);
  ctx.fill();
  ctx.fillStyle = "#f0e2bc";
  ctx.save();
  ctx.translate(-30, -100);
  ctx.rotate(-0.18);
  ctx.fillRect(-11, -12, 22, 15);
  ctx.restore();
  ctx.fillStyle = "#6e4f2a";
  rr(ctx, -46, -96, 40, 13, 6);
  ctx.fill();
  // Arm
  ctx.strokeStyle = "#256a73";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(16, -136);
  ctx.lineTo(30 - swing * 0.7, -88);
  ctx.stroke();
  ellipse(ctx, 31 - swing * 0.7, -84, 7, 7, "#f2c49b");
  // Head, bob hair, red scarf streaming behind
  ellipse(ctx, 4, -168, 21, 24, "#f2c49b");
  ctx.fillStyle = "#33241c";
  ctx.beginPath();
  ctx.arc(2, -176, 23, Math.PI * 0.85, Math.PI * 2.05);
  ctx.quadraticCurveTo(-22, -138, -12, -136);
  ctx.quadraticCurveTo(-14, -162, -4, -168);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 13, -168, 3, 3.6, "#241a12");
  ctx.strokeStyle = "#b06a4a";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(12, -156, 6, 0.15, Math.PI * 0.75);
  ctx.stroke();
  const flutter = Math.sin(view.t * 3.1) * 5;
  ctx.fillStyle = "#d94f3d";
  ctx.beginPath();
  ctx.moveTo(-8, -146);
  ctx.quadraticCurveTo(-52, -140 + flutter, -72, -118 + flutter);
  ctx.quadraticCurveTo(-44, -116, -12, -128);
  ctx.closePath();
  ctx.fill();
  rr(ctx, -14, -150, 34, 13, 6);
  ctx.fill();
  ctx.restore();
}

export function drawBram(ctx, x, feetY, t) {
  const sway = Math.sin(t * 0.9) * 1.6;
  shadow(ctx, x, feetY + 4, 38);
  ctx.save();
  ctx.translate(x, feetY);
  ctx.rotate(sway * 0.004);
  // Boots and trousers
  ctx.fillStyle = "#2c2c38";
  ctx.fillRect(-20, -58, 16, 52);
  ctx.fillRect(6, -58, 16, 52);
  ctx.fillStyle = "#1c1410";
  rr(ctx, -26, -12, 28, 11, 4);
  ctx.fill();
  rr(ctx, 2, -12, 28, 11, 4);
  ctx.fill();
  // Yellow oilskin coat
  const coat = ctx.createLinearGradient(0, -168, 0, -50);
  coat.addColorStop(0, "#e8a83c");
  coat.addColorStop(1, "#c07f22");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -160);
  ctx.quadraticCurveTo(0, -172, 30, -160);
  ctx.lineTo(38, -52);
  ctx.quadraticCurveTo(0, -42, -38, -52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(110, 70, 10, 0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -164);
  ctx.lineTo(0, -50);
  ctx.stroke();
  // Folded arms
  ctx.strokeStyle = "#d1942e";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-30, -140);
  ctx.quadraticCurveTo(-6, -104, 26, -112);
  ctx.moveTo(30, -140);
  ctx.quadraticCurveTo(6, -96, -24, -102);
  ctx.stroke();
  ellipse(ctx, 28, -112, 8, 8, "#e0aa7e");
  ellipse(ctx, -26, -102, 8, 8, "#e0aa7e");
  // Head, beard, sou'wester hat
  ellipse(ctx, 0, -186, 23, 25, "#e0aa7e");
  ctx.fillStyle = "#d8d2c4";
  ctx.beginPath();
  ctx.moveTo(-20, -182);
  ctx.quadraticCurveTo(-16, -138, 0, -132);
  ctx.quadraticCurveTo(16, -138, 20, -182);
  ctx.quadraticCurveTo(8, -168, 0, -168);
  ctx.quadraticCurveTo(-8, -168, -20, -182);
  ctx.fill();
  ellipse(ctx, -8, -190, 3, 3.6, "#241a12");
  ellipse(ctx, 9, -190, 3, 3.6, "#241a12");
  ctx.strokeStyle = "#8a5a3c";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -176, 7, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = "#c8452f";
  ctx.beginPath();
  ctx.ellipse(0, -206, 38, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -206, 23, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawMiso(ctx, x, y, t) {
  shadow(ctx, x, y + 8, 62);
  const tail = Math.sin(t * 1.8) * 10;
  const blink = Math.sin(t * 0.6) > 0.97;
  // Tail
  ctx.strokeStyle = "#3a3f52";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 52, y - 16);
  ctx.quadraticCurveTo(x + 96, y - 26, x + 92, y - 66 + tail);
  ctx.stroke();
  // Body curled on the rug
  ellipse(ctx, x, y - 24, 64, 34, "#454b63");
  ellipse(ctx, x - 8, y - 34, 46, 26, "#525a75");
  ctx.strokeStyle = "rgba(20, 24, 40, 0.5)";
  ctx.lineWidth = 5;
  [-30, -8, 14].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(x + dx, y - 30, 22, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  });
  // Head resting on paws
  ellipse(ctx, x - 52, y - 34, 27, 23, "#525a75");
  poly(ctx, [[x - 74, y - 48], [x - 70, y - 72], [x - 56, y - 54]], "#454b63");
  poly(ctx, [[x - 48, y - 56], [x - 36, y - 74], [x - 30, y - 50]], "#454b63");
  poly(ctx, [[x - 70, y - 52], [x - 68, y - 64], [x - 60, y - 54]], "#d98a94");
  if (blink) {
    ctx.strokeStyle = "#141a2c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 64, y - 36);
    ctx.lineTo(x - 50, y - 36);
    ctx.stroke();
  } else {
    ellipse(ctx, x - 57, y - 37, 4.5, 5.5, "#9fe8b0");
    ellipse(ctx, x - 57, y - 37, 1.8, 4, "#141a2c");
  }
  poly(ctx, [[x - 76, y - 28], [x - 68, y - 28], [x - 72, y - 22]], "#d98a94");
  ellipse(ctx, x - 44, y - 8, 20, 9, "#454b63");
  ellipse(ctx, x - 8, y - 6, 20, 9, "#454b63");
}

// ---- boathouse interior ---------------------------------------------------

export function drawBoathouse(ctx, state, view) {
  skyGradient(ctx, "#3a2a1c", "#4a3421", "#2c1e12");
  // Board walls
  ctx.strokeStyle = "rgba(16, 10, 4, 0.4)";
  ctx.lineWidth = 3;
  for (let x = 40; x < SCENE_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 452);
    ctx.stroke();
  }
  // Rafters
  ctx.fillStyle = "#2c1e12";
  ctx.fillRect(0, 0, SCENE_W, 34);
  for (let x = 120; x < SCENE_W; x += 240) {
    poly(ctx, [[x, 34], [x + 34, 34], [x + 17, 96]], "#2c1e12");
  }
  // Floorboards
  const floor = ctx.createLinearGradient(0, 452, 0, 540);
  floor.addColorStop(0, "#6e4f2a");
  floor.addColorStop(1, "#453015");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 452, SCENE_W, 88);
  ctx.strokeStyle = "rgba(24, 14, 6, 0.55)";
  for (let x = -40; x < 1340; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x + 90, 452);
    ctx.stroke();
  }
  // Round window with the moon
  ellipse(ctx, 330, 150, 62, 62, "#16244a");
  drawStars(ctx, view.t, 14, 9, 210);
  drawMoon(ctx, 356, 128, 17);
  ctx.strokeStyle = "#8a5f30";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(330, 150, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(268, 150);
  ctx.lineTo(392, 150);
  ctx.moveTo(330, 88);
  ctx.lineTo(330, 212);
  ctx.stroke();

  // Dock door, ajar with night beyond
  ctx.fillStyle = "#101c3c";
  rr(ctx, 72, 240, 104, 236, 10);
  ctx.fill();
  drawStars(ctx, view.t, 8, 21, 330);
  poly(ctx, [[176, 240], [226, 272], [226, 476], [176, 476]], "#5a3d20");
  ctx.strokeStyle = "#2c1e12";
  ctx.lineWidth = 4;
  rr(ctx, 72, 240, 104, 236, 10);
  ctx.stroke();
  ellipse(ctx, 196, 366, 6, 6, "#e8b34b");

  // Keeper's shelf: jars, wicks, and the oil can until taken
  ctx.fillStyle = "#5a3d20";
  ctx.fillRect(396, 322, 190, 14);
  ctx.fillRect(396, 392, 190, 14);
  const jarColours = ["#7a9a8a", "#b08850", "#8a6a9a", "#6a8aa8"];
  jarColours.forEach((colour, i) => {
    ctx.fillStyle = colour;
    rr(ctx, 412 + i * 42, 282, 30, 40, 7);
    ctx.fill();
    ctx.fillStyle = "#3a2a18";
    ctx.fillRect(418 + i * 42, 274, 18, 9);
  });
  ctx.fillStyle = "#c8ccd8";
  rr(ctx, 416, 356, 52, 36, 5);
  ctx.fill();
  ctx.fillStyle = "#31405e";
  ctx.font = "small-caps 700 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("WICKS", 442, 379);
  ellipse(ctx, 536, 374, 24, 18, "#c8a86a");
  if (!state.flags.tookCan) {
    const can = ctx.createLinearGradient(486, 0, 540, 0);
    can.addColorStop(0, "#8a4a2a");
    can.addColorStop(0.5, "#c87a44");
    can.addColorStop(1, "#7a3e20");
    ctx.fillStyle = can;
    rr(ctx, 492, 262, 46, 60, 8);
    ctx.fill();
    poly(ctx, [[532, 268], [560, 240], [568, 248], [540, 282]], "#a85f30");
    ctx.strokeStyle = "#7a3e20";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(515, 262, 17, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#f0e2bc";
    rr(ctx, 500, 286, 30, 22, 3);
    ctx.fill();
    ctx.fillStyle = "#31405e";
    ctx.font = "small-caps 700 13px Georgia, serif";
    ctx.fillText("OIL", 515, 302);
  }

  // Chart table with the match tin until taken
  ctx.fillStyle = "#5a3d20";
  ctx.fillRect(612, 408, 204, 16);
  ctx.fillRect(628, 424, 16, 56);
  ctx.fillRect(784, 424, 16, 56);
  ctx.fillStyle = "#e8ddc0";
  ctx.save();
  ctx.translate(706, 392);
  ctx.rotate(-0.03);
  ctx.fillRect(-84, -34, 168, 56);
  ctx.strokeStyle = "#8aa8c0";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-84, 4);
  ctx.quadraticCurveTo(-30, -22, 20, -4);
  ctx.quadraticCurveTo(52, 8, 84, -10);
  ctx.stroke();
  ellipse(ctx, 44, -16, 5, 5, "#c8452f");
  ctx.restore();
  ellipse(ctx, 646, 384, 17, 13, "#c8452f");
  ctx.fillStyle = "#f0e2bc";
  ctx.font = "italic 11px Georgia, serif";
  ctx.fillText("keeper", 646, 388);
  if (!state.flags.tookMatches) {
    ctx.fillStyle = "#31477e";
    rr(ctx, 748, 376, 52, 26, 5);
    ctx.fill();
    ctx.fillStyle = "#f0e2bc";
    ctx.font = "small-caps 700 13px Georgia, serif";
    ctx.fillText("MATCHES", 774, 393);
    const glint = 0.5 + 0.5 * Math.sin(view.t * 3);
    ellipse(ctx, 800, 370, 2.6 + glint * 2, 2.6 + glint * 2, "rgba(255, 240, 190, 0.9)");
  }

  // Rug and Miso
  ellipse(ctx, 916, 486, 150, 34, "#7a3040");
  ellipse(ctx, 916, 486, 122, 26, "#8c3a4c");
  ellipse(ctx, 916, 486, 92, 19, "#7a3040");
  drawMiso(ctx, 916, 478, view.t);

  // Tide chart pinned to the wall
  ctx.fillStyle = "#e8ddc0";
  rr(ctx, 946, 158, 182, 150, 6);
  ctx.fill();
  ctx.strokeStyle = "#8a6a3c";
  ctx.lineWidth = 4;
  rr(ctx, 946, 158, 182, 150, 6);
  ctx.stroke();
  ctx.fillStyle = "#31405e";
  ctx.font = "small-caps 700 20px Georgia, serif";
  ctx.fillText("TIDES", 1037, 190);
  ctx.strokeStyle = "#3f7396";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const x = 962 + i * 3.7;
    const y = 248 - Math.sin(i / 40 * Math.PI * 2) * 34;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = "#c8452f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1096, 206);
  ctx.lineTo(1096, 292);
  ctx.stroke();
  ctx.fillStyle = "#c8452f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText("12:00", 1096, 202);

  // Iron stove with a ticking kettle
  const stoveGlow = ctx.createRadialGradient(1148, 420, 8, 1148, 420, 130);
  stoveGlow.addColorStop(0, "rgba(255, 150, 60, 0.4)");
  stoveGlow.addColorStop(1, "rgba(255, 150, 60, 0)");
  ctx.fillStyle = stoveGlow;
  ctx.fillRect(1018, 290, 260, 260);
  ctx.fillStyle = "#22242e";
  rr(ctx, 1096, 356, 106, 118, 14);
  ctx.fill();
  ctx.fillRect(1136, 250, 26, 112);
  const fire = 0.75 + 0.25 * Math.sin(view.t * 7);
  ctx.fillStyle = `rgba(255, ${Math.round(140 + fire * 60)}, 50, 0.95)`;
  rr(ctx, 1122, 398, 54, 48, 10);
  ctx.fill();
  ctx.fillStyle = "#3a3e4c";
  ellipse(ctx, 1149, 346, 30, 17, "#3a3e4c");
  poly(ctx, [[1172, 340], [1196, 326], [1200, 336], [1178, 350]], "#3a3e4c");
  ctx.strokeStyle = "rgba(240, 230, 210, 0.65)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  const steam = Math.sin(view.t * 2.4) * 6;
  ctx.moveTo(1198, 322);
  ctx.quadraticCurveTo(1190 + steam, 296, 1202 + steam, 272);
  ctx.stroke();
}

// ---- lamp room --------------------------------------------------------------

export function drawLampRoom(ctx, state, view) {
  skyGradient(ctx, "#232c4c", "#2c3860", "#1a2340");
  // Stone courses
  ctx.strokeStyle = "rgba(10, 14, 30, 0.45)";
  ctx.lineWidth = 3;
  for (let y = 60; y < 460; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row += 1) {
    for (let x = (row % 2) * 70; x < SCENE_W; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, row * 56 + 4);
      ctx.lineTo(x, row * 56 + 60);
      ctx.stroke();
    }
  }
  // Floor
  const floor = ctx.createLinearGradient(0, 452, 0, 540);
  floor.addColorStop(0, "#4a3a26");
  floor.addColorStop(1, "#2e2214");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 452, SCENE_W, 88);

  // Harbour window: sea, moon, and the mail boat feeling her way in
  ctx.save();
  rr(ctx, 962, 112, 232, 236, 16);
  ctx.clip();
  skyGradient(ctx, "#101c3c", "#1c2c58", "#2c4470");
  drawStars(ctx, view.t, 40, 63, 240);
  drawMoon(ctx, 1108, 164, 26);
  drawSea(ctx, view.t, 268, 348, 1108);
  drawBoat(ctx, state.flags.lit ? 1064 : 1010, 316, view.t, true);
  ctx.restore();
  ctx.strokeStyle = "#8a5f30";
  ctx.lineWidth = 9;
  rr(ctx, 962, 112, 232, 236, 16);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1078, 112);
  ctx.lineTo(1078, 348);
  ctx.moveTo(962, 230);
  ctx.lineTo(1194, 230);
  ctx.stroke();

  // Stairs down, through a stone arch
  ctx.fillStyle = "#0d1428";
  ctx.beginPath();
  ctx.moveTo(92, 480);
  ctx.lineTo(92, 360);
  ctx.quadraticCurveTo(150, 306, 208, 360);
  ctx.lineTo(208, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2c3860";
  [448, 420, 392].forEach((y, i) => ctx.fillRect(100 + i * 14, y, 100 - i * 14, 12));
  ctx.strokeStyle = "#8a5f30";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(92, 480);
  ctx.lineTo(92, 360);
  ctx.quadraticCurveTo(150, 306, 208, 360);
  ctx.lineTo(208, 480);
  ctx.stroke();

  // Rafters with sleeping moths
  ctx.fillStyle = "#3a2a18";
  ctx.fillRect(240, 66, 560, 20);
  ctx.fillStyle = "#2c1e12";
  ctx.fillRect(240, 82, 560, 5);
  poly(ctx, [[268, 86], [300, 86], [268, 128]], "#2c1e12");
  poly(ctx, [[800, 86], [768, 86], [800, 128]], "#2c1e12");
  const rand = seeded(1234);
  for (let i = 0; i < 26; i += 1) {
    const x = 268 + rand() * 500;
    const y = 96 + rand() * 110;
    const flap = state.flags.lit ? Math.sin(view.t * 9 + i * 2.3) * 0.7 : 0.12;
    const drift = state.flags.lit ? Math.sin(view.t * 0.8 + i) * 26 : 0;
    ctx.save();
    ctx.translate(x + drift, y + (state.flags.lit ? Math.cos(view.t + i) * 12 : 0));
    ctx.fillStyle = i % 3 === 0 ? "#e8dcc0" : "#cbb98f";
    ctx.save();
    ctx.rotate(-0.5 - flap);
    ellipse(ctx, -9, 0, 11, 5.5, ctx.fillStyle);
    ctx.restore();
    ctx.save();
    ctx.rotate(0.5 + flap);
    ellipse(ctx, 9, 0, 11, 5.5, ctx.fillStyle);
    ctx.restore();
    ellipse(ctx, 0, 0, 3.4, 6, "#8a6f3c");
    ctx.restore();
  }

  // Logbook desk
  ctx.fillStyle = "#5a3d20";
  ctx.fillRect(322, 446, 176, 14);
  ctx.fillRect(338, 460, 14, 34);
  ctx.fillRect(468, 460, 14, 34);
  ctx.fillStyle = "#e8ddc0";
  ctx.save();
  ctx.translate(410, 430);
  ctx.rotate(-0.02);
  ctx.fillRect(-62, -20, 124, 34);
  ctx.strokeStyle = "#9a8a68";
  ctx.lineWidth = 2;
  [-10, 0, 10].forEach((dy) => {
    ctx.beginPath();
    ctx.moveTo(-52, dy);
    ctx.lineTo(-6, dy);
    ctx.moveTo(8, dy);
    ctx.lineTo(52, dy);
    ctx.stroke();
  });
  ctx.restore();
  ctx.fillStyle = "#7a3040";
  rr(ctx, 344, 414, 132, 10, 4);
  ctx.fill();
  ellipse(ctx, 478, 424, 9, 12, "#31477e");
  const candle = 0.8 + 0.2 * Math.sin(view.t * 8);
  ellipse(ctx, 478, 406, 5 * candle, 9 * candle, "#ffd873");

  // The Mothlight itself: pedestal, brass tank, great lens
  const lit = state.flags.lit;
  if (lit) {
    const glow = ctx.createRadialGradient(646, 252, 10, 646, 252, 330);
    glow.addColorStop(0, "rgba(255, 224, 140, 0.8)");
    glow.addColorStop(0.4, "rgba(255, 200, 90, 0.32)");
    glow.addColorStop(1, "rgba(255, 200, 90, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(316, -78, 660, 660);
  }
  ctx.fillStyle = "#31405e";
  poly(ctx, [[596, 480], [696, 480], [676, 396], [616, 396]], "#31405e");
  ctx.fillStyle = "#c8a13c";
  rr(ctx, 600, 356, 92, 44, 10);
  ctx.fill();
  ctx.fillStyle = "#31405e";
  ctx.font = "small-caps 700 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(state.flags.lampOiled || lit ? "OIL · FULL" : "OIL · EMPTY", 646, 384);
  // Lens rings
  for (let i = 0; i < 5; i += 1) {
    const y = 168 + i * 40;
    const w = 196 - Math.abs(i - 2) * 22;
    const lensGrad = ctx.createLinearGradient(646 - w / 2, 0, 646 + w / 2, 0);
    if (lit) {
      lensGrad.addColorStop(0, "#c87f22");
      lensGrad.addColorStop(0.5, "#ffe9a8");
      lensGrad.addColorStop(1, "#c87f22");
    } else {
      lensGrad.addColorStop(0, "#2a3a5c");
      lensGrad.addColorStop(0.5, "#4a6496");
      lensGrad.addColorStop(1, "#2a3a5c");
    }
    ctx.fillStyle = lensGrad;
    rr(ctx, 646 - w / 2, y, w, 34, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(16, 22, 44, 0.65)";
    ctx.lineWidth = 3;
    rr(ctx, 646 - w / 2, y, w, 34, 14);
    ctx.stroke();
  }
  // Brass mullions over the lens glass
  ctx.strokeStyle = "rgba(200, 161, 60, 0.9)";
  ctx.lineWidth = 5;
  [-58, 0, 58].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(646 + dx, 164);
    ctx.lineTo(646 + dx, 352);
    ctx.stroke();
  });
  ctx.strokeStyle = "rgba(255, 244, 200, 0.35)";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(596, 182);
  ctx.quadraticCurveTo(578, 258, 598, 336);
  ctx.stroke();
  if (lit) {
    const flame = 1 + Math.sin(view.t * 9) * 0.08;
    ellipse(ctx, 646, 252, 17 * flame, 30 * flame, "#fff3c4");
    ellipse(ctx, 646, 262, 9, 17, "#ffb84d");
  } else {
    ctx.fillStyle = "#e8ddc0";
    ctx.fillRect(640, 238, 12, 30);
    ctx.strokeStyle = "#8a6f3c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(646, 238);
    ctx.lineTo(646, 226);
    ctx.stroke();
  }
  // Brass crown and finial
  poly(ctx, [[566, 168], [726, 168], [646, 108]], "#8c3324");
  ellipse(ctx, 646, 102, 9, 9, "#e8b34b");
  ctx.strokeStyle = "#c8a13c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(560, 356);
  ctx.lineTo(732, 356);
  ctx.stroke();
}

// ---- hotspot nameplates and the scene dispatcher ----------------------------

export function drawNameplates(ctx, state, view) {
  ctx.textAlign = "center";
  for (const spot of HOTSPOTS[state.scene]) {
    const active = spot.id === view.hoverId || spot.id === view.focusId;
    const cx = spot.x + spot.w / 2;
    const cy = Math.max(24, spot.y - 14);
    ctx.font = "small-caps 700 15px Georgia, serif";
    const w = ctx.measureText(spot.label).width + 26;
    if (active) {
      ctx.strokeStyle = "rgba(255, 217, 115, 0.95)";
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = active ? "#f0c25e" : "rgba(24, 32, 60, 0.88)";
    rr(ctx, cx - w / 2, cy - 15, w, 30, 15);
    ctx.fill();
    ctx.strokeStyle = active ? "#fff0bc" : "rgba(232, 179, 75, 0.85)";
    ctx.lineWidth = 2;
    rr(ctx, cx - w / 2, cy - 15, w, 30, 15);
    ctx.stroke();
    ellipse(ctx, cx - w / 2 + 13, cy, 3.6, 3.6, active ? "#7c5514" : "#e8b34b");
    ctx.fillStyle = active ? "#2a1c05" : "#f4ead2";
    ctx.fillText(spot.label, cx + 6, cy + 5.5);
  }
}

export function drawScene(ctx, state, view) {
  if (state.scene === "dock") drawDock(ctx, state, view);
  else if (state.scene === "boathouse") drawBoathouse(ctx, state, view);
  else drawLampRoom(ctx, state, view);
  const feetY = state.scene === "dock" ? 500 : 498;
  drawWren(ctx, view.wrenX, feetY, view);
  drawNameplates(ctx, state, view);
}
