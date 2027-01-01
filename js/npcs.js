'use strict';
// The goblin merchant: as tall as the hero, a sack bigger than him, a coin always in the air.
PROPS.goblin = f => paint(25, 17, g => {
  const X = 8, Y = 1, G3 = ['#47701f', '#78aa3c', '#aed85c'], sack = ['#6a4c28', '#a88450', '#d6b67c'], y = Y + f;
  ball(g, sack, 6, 9 + f, 6, 6); g.r('#5a3a1c', 4, 2 + f, 5, 2); g.p(sack[1], [[4, 3 + f], [2, f], [10, f], [8, 3 + f]]); g.r('#c84a3a', 2, 9 + f, 3, 3); g.r('#f2c230', 8, f, 2, 1);
  const o = { body: ['#5a2420', '#94402e', '#c46a48'], legs: ['#2c2018', '#4c3a28', '#6e583c'], skin: G3, trim: '#f2c230', step: 0, skip: 1, eye: '#1c1018' };
  folkLegs(g, X, Y, o); folkChest(g, X, Y, o); folkArms(g, X, Y, o); g.l('#5a3820', [[X + 2, Y + 7], [X + 8, Y + 11]]);
  g.p(G3[1], [[X + 2, y + 3], [X - 3, y + 1], [X - 1, y + 5], [X + 2, y + 6]]); g.p(G3[0], [[X + 10, y + 3], [X + 15, y + 1], [X + 13, y + 5], [X + 10, y + 6]]); g.r('#d88a8a', X - 1, y + 3, 2, 1);
  folkHead(g, X, y, o); g.r(G3[1], X + 3, y + 1, 6, 1); g.r('#ffe95c', X + 3, y + 3, 2, 3); g.r('#ffe95c', X + 7, y + 3, 2, 3); g.r(EYE, X + 4, y + 4, 1, 2); g.r(EYE, X + 7, y + 4, 1, 2); g.r(G3[2], X + 5, y + 5, 2, 1); g.r(G3[0], X + 5, y + 6, 3, 1); g.r('#2a3a10', X + 4, y + 7, 5, 1); g.r('#fff', X + 7, y + 7);
  g.r('#94402e', X + 3, y - 1, 6, 2); g.r('#c46a48', X + 3, y - 1, 3, 1); g.r('#f2c230', X + 2, y + 1, 8, 1);
  limb(g, o.body, [[X + 11, Y + 8], [X + 13, Y + 8]], 2); g.r(G3[1], X + 13, Y + 7, 2, 2); g.e('#a8720c', X + 14, Y + 3 - f, 2, 2); g.e('#f2c230', X + 13.5, Y + 2.5 - f, 1.5, 1.5); g.r('#fff2b0', X + 13, Y + 2 - f);
});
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
