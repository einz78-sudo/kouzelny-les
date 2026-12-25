// Oči a čumák do omalovánky: dítě ťukne, kde na fotce jsou, a sem přijde čistá kresba, kterou jde vybarvit.
export const INK = '#4a3042';
const shapes = {
  eye: (c) => { const ring = (r, fill, line, x = 0, y = 0) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = line; c.stroke(); } }; ring(27, '#fff', 4.5); ring(18, INK, 0, 0, 3); ring(7.5, '#fff', 0, -6, -4); ring(3.4, '#fff', 0, 7, 10); c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 27, 3.6, 5.82); c.stroke(); },
  nose: (c) => { c.lineWidth = 5; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-8, 13, -27, -1, -25, -12); c.bezierCurveTo(-23, -21, 23, -21, 25, -12); c.bezierCurveTo(27, -1, 8, 13, 0, 14); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -10); c.quadraticCurveTo(-8, -13, 0, -13); c.moveTo(0, 14); c.lineTo(0, 25); c.moveTo(-22, 25); c.quadraticCurveTo(-11, 38, 0, 25); c.quadraticCurveTo(11, 38, 22, 25); c.stroke(); },
};
export function drawFace(c, { kind, x, y, r }) { c.save(); c.translate(x, y); c.scale(r / 30, r / 30); c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round'; shapes[kind](c); c.restore(); }
