'use strict';
// Miriel behind her counter, drawn on the hero's own frame; (x, y) is where her feet would be
function paintMiriel(g, x, y, f = 0) {
  const X = x - 6, Y = y - 16, C = ['#38246c', '#6644a8', '#9a78d8'], hair = ['#5a1e14', '#b0482a', '#e07c44'], shirt = ['#a89070', '#e4d6b4', '#fff8e4'];
  const o = { body: shirt, legs: C, trim: '#e8c050', step: 0 };
  g.r(C[1], X + 1, Y + 12, 10, 4); g.r(C[2], X + 1, Y + 12, 2, 4); g.r(C[0], X + 8, Y + 12, 3, 4);
  g.r(hair[1], X, Y + 2, 12, 8); g.r(hair[0], X + 10, Y + 3, 2, 8); // the hair behind
  folkChest(g, X, Y, o); folkArms(g, X, Y, o); g.r('#8a4a2c', X + 4, Y + 10, 4, 3);
  g.r(C[1], X + 1, Y + 8, 10, 2); g.r(C[2], X + 1, Y + 8, 4, 1); g.r(C[0], X + 8, Y + 9, 3, 1); g.r('#48d8c0', X + 5, Y + 9, 2, 2); g.r('#d0fff4', X + 5, Y + 9); // shawl and brooch
  folkHead(g, X, Y, { shut: false }); g.r('#e07a68', X + 3, Y + 6); g.r('#e07a68', X + 8, Y + 6); g.r('#a8443a', X + 5, Y + 6, 2, 1);
  g.r(hair[1], X + 1, Y, 10, 3); g.r(hair[2], X + 2, Y, 5, 1); g.r(hair[2], X + 3, Y + 3, 2, 1); g.r(hair[1], X + 1, Y + 3, 2, 2); g.r(hair[0], X + 9, Y + 3, 2, 3);
  g.r(C[1], X + 1, Y - 2, 10, 2); g.r(C[2], X + 2, Y - 2, 5, 1); g.r(C[1], X - 1, Y, 2, 8); g.r(C[2], X - 1, Y + 1, 1, 5); g.r(C[0], X + 11, Y, 2, 9); g.r(C[1], X, Y - 1, 2, 2); g.r(C[0], X + 9, Y - 1, 3, 2); // the hood, thrown wide
  for (let i = 0; i < 3; i++) { g.r(hair[2], X + (i % 2), Y + 5 + i * 2, 2, 1); g.r(hair[1], X + (i % 2 ? 0 : 1), Y + 6 + i * 2, 2, 1); } g.r('#40c8b8', X, Y + 11, 2, 1);
}
