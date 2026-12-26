// The two stars. Everything about how they look lives here.
import * as THREE from 'three';
import { cap, ell, box, cyl, ring, Rig } from './sculpt.js';
const mir = f => [...f(-1, 'L'), ...f(1, 'R')];
const A = Math.PI / 4;
export function charMaterial(rim = 0xfff0d0) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0, envMapIntensity: .55 });
  m.userData.rim = { value: new THREE.Color(rim) }; m.userData.rimI = { value: .55 };
  m.onBeforeCompile = s => { s.uniforms.uRim = m.userData.rim; s.uniforms.uRimI = m.userData.rimI; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim; uniform float uRimI;').replace('#include <opaque_fragment>', 'float rf=pow(1.0-saturate(dot(normal,normalize(vViewPosition))),3.0); outgoingLight+=uRim*uRimI*rf*(.35+.65*saturate(normal.y*.7+.5))*(.25+diffuseColor.rgb);\n#include <opaque_fragment>'); };
  return m;
}
const fingers = (s, S, hx, hy, r, curl = 1) => { // little four-finger hand on the end of an A-pose arm
  const d = [s * Math.SQRT1_2, -Math.SQRT1_2], b = 'hand' + S, out = [ell([hx + d[0] * .045, hy + d[1] * .045, 0], [r * 1.12, r * 1.2, r * .95], b, { k: .02 })];
  for (let i = 0; i < 4; i++) { const z = (-.6 + i * .4) * r * 1.35, a = [hx + d[0] * .085, hy + d[1] * .085, z - .004], m = [a[0] + d[0] * .035 - s * .004, a[1] + d[1] * .035, z - .012 * curl], e = [m[0] + d[0] * .012 - s * .03 * curl, m[1] + d[1] * .012 - .012 * curl, z - .012]; out.push(cap(a, m, r * .33, r * .3, b, { k: .008 }), cap(m, e, r * .3, r * .26, b, { k: .01 })); }
  out.push(cap([hx + d[0] * .03, hy + d[1] * .03, -r * .8], [hx + d[0] * .075, hy + d[1] * .075, -r * 1.75], r * .4, r * .32, b, { k: .015 })); return out;
};

export function makeStudent(mat) {
  const sh = .185, sy = 1.2, ex = sh + .22 * Math.SQRT1_2, ey = sy - .22 * Math.SQRT1_2, wx = ex + .2 * Math.SQRT1_2, wy = ey - .2 * Math.SQRT1_2;
  const J = { hips: [null, 0, .8, 0], spine: ['hips', 0, .92, 0], chest: ['spine', 0, 1.06, 0], neck: ['chest', 0, 1.27, 0], head: ['neck', 0, 1.34, 0], hair: ['head', 0, 1.62, .02], pack: ['chest', 0, 1.2, .12], card: ['chest', 0, 1.16, -.14],
    browL: ['head', -.055, 1.56, -.135], browR: ['head', .055, 1.56, -.135], pupL: ['head', -.053, 1.508, -.12], pupR: ['head', .053, 1.508, -.12], lidL: ['head', -.053, 1.508, -.115], lidR: ['head', .053, 1.508, -.115], smile: ['head', 0, 1.425, -.13], ooh: ['head', 0, 1.42, -.125], frown: ['head', 0, 1.42, -.125] };
  for (const [s, S] of [[-1, 'L'], [1, 'R']]) Object.assign(J, { ['arm' + S]: ['chest', s * sh, sy, 0], ['fore' + S]: ['arm' + S, s * ex, ey, 0], ['hand' + S]: ['fore' + S, s * wx, wy, 0], ['thigh' + S]: ['hips', s * .085, .77, 0], ['shin' + S]: ['thigh' + S, s * .095, .43, 0], ['foot' + S]: ['shin' + S, s * .1, .1, .01] });
  const skin = '#c9814c', ink = '#1d1730', yel = '#ffae0d', den = '#2f62c4', teal = '#0fb3ac', pink = '#f0337f';
  const parts = [
    { color: skin, cell: .0145, prims: [ell([0, 1.505, 0], [.143, .16, .148], 'head'), ell([0, 1.425, -.035], [.098, .075, .098], 'head', { k: .07 }), ell([-.075, 1.455, -.075], .05, 'head', { k: .05 }), ell([.075, 1.455, -.075], .05, 'head', { k: .05 }), ell([0, 1.472, -.152], [.021, .02, .024], 'head', { k: .02 }), ell([-.146, 1.49, .0], [.018, .036, .026], 'head', { k: .015 }), ell([.146, 1.49, .0], [.018, .036, .026], 'head', { k: .015 }), cap([0, 1.24, .01], [0, 1.38, .005], .058, .052, 'neck', { k: .03 })] },
    { color: ink, cell: .0165, prims: [ell([0, 1.55, .02], [.163, .14, .163], 'head'), ell([0, 1.47, .05], [.152, .12, .125], 'head', { k: .04 }), ell([0, 1.46, -.16], [.125, .105, .13], 'head', { sub: 1, k: .03 }),
      ...[[-.09, 1.6, -.1, -.14, 1.555, -.16, .042], [-.03, 1.625, -.11, -.055, 1.578, -.178, .045], [.045, 1.63, -.1, .035, 1.585, -.18, .043], [.105, 1.6, -.08, .145, 1.56, -.145, .04]].map(a => cap(a.slice(0, 3), a.slice(3, 6), a[6], .012, 'head', { k: .025 })),
      ...[[0, 1.66, .02, .03, 1.76, -.045, .055], [-.07, 1.65, .04, -.12, 1.74, .02, .05], [.075, 1.65, .05, .14, 1.725, .06, .05], [0, 1.64, .1, -.03, 1.72, .17, .052], [-.09, 1.58, .12, -.15, 1.6, .2, .05], [.09, 1.57, .12, .14, 1.58, .21, .05]].map(a => cap(a.slice(0, 3), a.slice(3, 6), a[6], .008, 'hair', { k: .03 })), ...[[-.06, 1.42, .13, -.08, 1.35, .16, .04], [.05, 1.42, .135, .06, 1.345, .165, .04]].map(a => cap(a.slice(0, 3), a.slice(3, 6), a[6], .01, 'head', { k: .03 }))] },
    // headphones
    { color: '#fbfbff', cell: .012, prims: Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI, b = (i + 1) / 9 * Math.PI, R = .182, f = t => [Math.cos(t) * R, 1.505 + Math.sin(t) * .19, .012]; return cap(f(a), f(b), .0165, .0165, 'head', { k: .004 }); }) },
    { color: pink, cell: .013, prims: [cyl([-.172, 1.495, .012], .058, .024, .014, 'head', { rot: [0, 0, Math.PI / 2] }), cyl([.172, 1.495, .012], .058, .024, .014, 'head', { rot: [0, 0, Math.PI / 2] })] },
    // hoodie
    { color: yel, cell: .0185, ao: (x, y) => .82 + .18 * Math.min(1, Math.max(0, (y - .78) / .25)), prims: [ell([0, 1.1, 0], [.172, .19, .118], 'chest', { k: .06 }), ell([0, .93, 0], [.152, .15, .118], 'spine', { k: .08 }), cap([-.12, 1.2, 0], [.12, 1.2, 0], .068, .068, 'chest', { k: .06 }), cyl([0, .815, 0], .15, .035, .022, 'hips', { k: .03, sx: .95 }), ell([0, 1.285, .055], [.115, .052, .1], 'chest', { k: .03 })] },
    { color: yel, cell: .0165, paint: (x, y) => { const t = (Math.abs(x) - sh + sy - y) * Math.SQRT1_2; return t > .27 && t < .315 ? '#fff6df' : t > .315 && t < .355 ? pink : yel; }, prims: mir((s, S) => [cap([s * (sh - .035), sy + .005, 0], [s * ex, ey, 0], .07, .058, 'arm' + S, { k: .03 }), cap([s * ex, ey, 0], [s * (wx - .03), wy + .03, 0], .058, .05, 'fore' + S, { k: .03 }), cap([s * (wx - .04), wy + .04, 0], [s * (wx - .015), wy + .015, 0], .053, .05, 'fore' + S, { k: .008 })]) },
    { color: skin, cell: .0105, blend: .01, prims: mir((s, S) => fingers(s, S, s * wx, wy, .04)) },
    // jeans and shoes
    { color: den, cell: .0175, blend: .035, paint: (x, y) => y < .175 ? '#a9c6f2' : y > .4 && y < .44 && Math.abs(Math.abs(x) - .095) < .02 ? '#27509f' : den, prims: [ell([0, .795, .005], [.143, .095, .115], 'hips', { k: .05 }), ...mir((s, S) => [cap([s * .083, .77, 0], [s * .095, .44, -.003], .084, .062, 'thigh' + S, { k: .035 }), cap([s * .095, .43, 0], [s * .1, .16, .008], .06, .054, 'shin' + S, { k: .035 }), cap([s * .1, .165, .008], [s * .1, .14, .008], .062, .062, 'shin' + S, { k: .006 })])] },
    { color: '#f4f4f8', cell: .014, paint: (x, y, z) => y < .034 ? '#fff' : z < -.12 ? '#fff' : (z > -.055 && z < -.02) ? '#fff' : '#ef3340', prims: mir((s, S) => [ell([s * .1, .075, .02], [.058, .07, .075], 'foot' + S, { k: .04 }), ell([s * .102, .058, -.095], [.06, .052, .095], 'foot' + S, { k: .05 }), box([s * .101, .02, -.04], [.056, .02, .138], .019, 'foot' + S, { k: .008 })]) },
    // backpack, tube, bottle
    { color: teal, cell: .0165, prims: [box([0, 1.06, .205], [.148, .185, .092], .06, 'pack', { k: .02 }), cap([-.05, 1.255, .2], [0, 1.29, .2], .014, .014, 'pack', { k: .01 }), cap([0, 1.29, .2], [.05, 1.255, .2], .014, .014, 'pack', { k: .01 }), ...mir((s) => [cap([s * .1, 1.21, .13], [s * .11, 1.282, -.01], .025, .025, 'chest', { k: .01 }), cap([s * .11, 1.282, -.01], [s * .112, 1.17, -.124], .025, .025, 'chest', { k: .01 }), cap([s * .112, 1.17, -.124], [s * .125, .98, -.085], .024, .02, 'chest', { k: .01 }), cap([s * .125, .98, -.085], [s * .13, .95, .1], .018, .018, 'chest', { k: .01 })])] },
    { color: pink, cell: .015, paint: (x, y) => Math.abs(y - 1.055) < .009 ? '#ffd34d' : pink, prims: [box([0, .995, .3], [.112, .088, .032], .028, 'pack')] },
    { color: '#ffd34d', cell: .012, prims: [ell([-.065, 1.165, .298], [.03, .03, .012], 'pack'), box([.06, 1.165, .296], [.03, .022, .012], .008, 'pack', { rot: [0, 0, .3] })] },
    { color: '#fff3d9', cell: .015, paint: (x, y) => y > 1.4 ? '#ef3340' : y > 1.2 && y < 1.225 ? '#ef3340' : '#fff3d9', prims: [cap([.115, .98, .22], [.215, 1.47, .225], .035, .035, 'pack')] },
    { color: '#b9c8d6', cell: .014, prims: [cyl([-.172, 1.0, .19], .034, .085, .015, 'pack'), cyl([-.172, 1.098, .19], .021, .018, .008, 'pack', { k: .004 })] },
    { color: '#fff', cell: .012, paint: (x, y, z) => y > 1.03 ? '#2a5bd0' : y > .985 ? '#fff' : Math.abs(x) < .02 && y > .95 ? '#c9814c' : '#fff', prims: [box([0, .975, -.142], [.036, .048, .008], .005, 'card'), cap([-.07, 1.24, -.09], [0, 1.03, -.142], .008, .008, 'chest', { k: .003 }), cap([.07, 1.24, -.09], [0, 1.03, -.142], .008, .008, 'chest', { k: .003 })] },
    // face
    { color: '#fff', cell: .009, prims: mir((s) => [ell([s * .057, 1.51, -.11], [.046, .052, .037], 'head')]) },
    { color: ink, cell: .0062, paint: (x, y, z) => Math.hypot(Math.abs(x + .007) - .055, y - 1.521) < .008 ? '#fff' : ink, prims: mir((s, S) => [ell([s * .055, 1.508, -.1435], [.0235, .029, .0095], 'pup' + S)]) },
    { color: ink, cell: .0085, prims: mir((s, S) => [cap([s * .024, 1.578, -.146], [s * .092, 1.584, -.12], .0115, .008, 'brow' + S, { k: .004 })]) },
    { color: skin, cell: .0095, prims: mir((s, S) => [ell([s * .057, 1.51, -.11], [.0505, .0565, .0415], 'lid' + S), box([s * .057, 1.45, -.12], [.07, .06, .08], .003, 'lid' + S, { sub: 1, k: .004 })]) },
    { color: '#fff', cell: .008, prims: [ell([.008, 1.43, -.138], [.05, .026, .016], 'smile'), box([.008, 1.45, -.138], [.07, .017, .04], .002, 'smile', { sub: 1, k: .006 })] },
    { color: '#6b1626', cell: .008, prims: [ell([0, 1.42, -.133], [.03, .038, .018], 'ooh')] },
    { color: '#6b1626', cell: .007, prims: [cap([-.034, 1.403, -.13], [0, 1.424, -.142], .008, .009, 'frown', { k: .006 }), cap([0, 1.424, -.142], [.034, 1.403, -.13], .009, .008, 'frown', { k: .006 })] },
  ];
  const R = new Rig(J, parts, mat, A); for (const n of ['ooh', 'frown', 'smile']) R.show(n, n === 'smile' ? 1 : 0); R.kind = 'student'; R.headScale(1.2); return R;
}

export function makeChecker(mat) {
  const sh = .29, sy = 1.36, ex = sh + .25 * Math.SQRT1_2, ey = sy - .25 * Math.SQRT1_2, wx = ex + .23 * Math.SQRT1_2, wy = ey - .23 * Math.SQRT1_2;
  const J = { hips: [null, 0, .8, 0], spine: ['hips', 0, .92, 0], belly: ['spine', 0, 1.02, -.08], chest: ['spine', 0, 1.16, 0], neck: ['chest', 0, 1.44, 0], head: ['neck', 0, 1.5, 0], cap: ['head', 0, 1.79, .02], tie1: ['chest', 0, 1.4, -.17], tie2: ['tie1', 0, 1.2, -.37], tailL: ['hips', -.12, .92, .14], tailR: ['hips', .12, .92, .14],
    browL: ['head', -.065, 1.752, -.15], browR: ['head', .065, 1.752, -.15], pupL: ['head', -.062, 1.695, -.14], pupR: ['head', .062, 1.695, -.14], lidL: ['head', -.062, 1.695, -.135], lidR: ['head', .062, 1.695, -.135], mL1: ['head', -.02, 1.615, -.19], mL2: ['mL1', -.15, 1.61, -.165], mR1: ['head', .02, 1.615, -.19], mR2: ['mR1', .15, 1.61, -.165], shout: ['head', 0, 1.565, -.15], grin: ['head', 0, 1.575, -.15] };
  for (const [s, S] of [[-1, 'L'], [1, 'R']]) Object.assign(J, { ['arm' + S]: ['chest', s * sh, sy, 0], ['fore' + S]: ['arm' + S, s * ex, ey, 0], ['hand' + S]: ['fore' + S, s * wx, wy, 0], ['thigh' + S]: ['hips', s * .12, .74, 0], ['shin' + S]: ['thigh' + S, s * .125, .42, 0], ['foot' + S]: ['shin' + S, s * .13, .1, .01] });
  const skin = '#ad6a3a', coat = '#232a4d', red = '#d61f3a', ink = '#17121f', cream = '#f3e8cf', gold = '#ffc232';
  const wedge = [cap([0, 1.44, -.17], [0, 1.2, -.38], .075, .16, 'chest', { sub: 1, k: .02 }), cap([0, 1.2, -.38], [0, .88, -.45], .16, .25, 'chest', { sub: 1, k: .02 })];
  const parts = [
    { color: skin, cell: .0155, paint: (x, y, z) => z < -.09 && Math.hypot(Math.abs(x) - .105, y - 1.625) < .035 ? '#bd6640' : z < -.17 && Math.abs(x) < .05 && Math.abs(y - 1.65) < .05 ? '#c07a47' : skin, prims: [ell([0, 1.68, 0], [.163, .175, .165], 'head'), ell([0, 1.595, -.02], [.165, .115, .15], 'head', { k: .07 }), ell([0, 1.52, -.05], [.12, .07, .1], 'head', { k: .06 }), ell([0, 1.652, -.186], [.043, .038, .045], 'head', { k: .02 }), ell([-.034, 1.64, -.168], .025, 'head', { k: .015 }), ell([.034, 1.64, -.168], .025, 'head', { k: .015 }), ell([-.17, 1.665, .0], [.024, .048, .034], 'head', { k: .015 }), ell([.17, 1.665, .0], [.024, .048, .034], 'head', { k: .015 }), cap([0, 1.4, .02], [0, 1.54, .01], .085, .08, 'neck', { k: .03 })] },
    { color: '#6e6a78', cell: .016, prims: [ell([0, 1.7, .035], [.17, .135, .155], 'head'), box([0, 1.62, -.17], [.3, .3, .165], .02, 'head', { sub: 1, k: .02 }), box([0, 1.5, 0], [.3, .1, .3], .02, 'head', { sub: 1, k: .02 })] },
    // peaked cap
    { color: coat, cell: .0175, prims: [ell([0, 1.862, .015], [.215, .062, .215], 'cap'), cyl([0, 1.815, .005], .178, .045, .02, 'cap', { k: .04 })] },
    { color: red, cell: .013, prims: [cyl([0, 1.797, .002], .189, .022, .008, 'cap')] },
    { color: '#10101f', cell: .0115, prims: [ell([0, 1.792, -.165], [.15, .018, .108], 'cap', { rot: [-.12, 0, 0] })] },
    { color: gold, cell: .0095, prims: [ell([0, 1.845, -.197], [.034, .036, .018], 'cap'), cap([-.075, 1.8, -.172], [0, 1.8, -.19], .007, .007, 'cap', { k: .003 }), cap([.075, 1.8, -.172], [0, 1.8, -.19], .007, .007, 'cap', { k: .003 }), ell([-.158, 1.255, -.158], [.034, .017, .012], 'chest')] },
    // coat that has given up on closing over the belly
    { color: coat, cell: .0205, ao: (x, y) => .75 + .25 * Math.min(1, Math.max(0, (y - .75) / .3)), prims: [ell([0, 1.24, .01], [.265, .225, .185], 'chest', { k: .08 }), cap([-.2, 1.36, .01], [.2, 1.36, .01], .1, .1, 'chest', { k: .08 }), ell([0, 1.03, -.075], [.295, .27, .275], 'belly', { k: .08 }), cyl([0, .87, .01], .255, .09, .05, 'hips', { k: .07, sx: .95 }), ...wedge] },
    { color: coat, cell: .018, prims: mir((s, S) => [cap([s * .1, .9, .16], [s * .115, .68, .235], .1, .118, 'tail' + S, { flat: 3.2 })]) },
    { color: '#fffdf4', cell: .0205, prims: [ell([0, 1.24, 0], [.23, .21, .165], 'chest', { k: .06 }), ell([0, 1.03, -.077], [.278, .253, .262], 'belly', { k: .06 }), cyl([0, 1.425, -.005], .096, .035, .02, 'neck', { k: .02 })] },
    { color: gold, cell: .008, prims: [ell([0, 1.13, -.335], .011, 'belly'), ell([0, 1.02, -.342], .011, 'belly'), box([0, .867, -.258], [.036, .03, .012], .006, 'hips')] },
    { color: red, cell: .0125, prims: [box([0, 1.395, -.123], [.032, .026, .024], .014, 'tie1', { k: .01 }), cap([0, 1.39, -.14], [0, 1.23, -.262], .021, .029, 'tie1', { k: .012 }), cap([0, 1.23, -.262], [0, 1.1, -.345], .029, .036, 'tie2', { k: .015 }), cap([0, 1.1, -.345], [0, 1.03, -.352], .036, .01, 'tie2', { k: .01 })] },
    { color: coat, cell: .0185, paint: (x, y) => { const t = (Math.abs(x) - sh + sy - y) * Math.SQRT1_2; return t > .4 && t < .425 ? gold : coat; }, prims: mir((s, S) => [cap([s * (sh - .06), sy, 0], [s * ex, ey, 0], .1, .078, 'arm' + S, { k: .03 }), cap([s * ex, ey, 0], [s * (wx - .035), wy + .035, 0], .078, .07, 'fore' + S, { k: .03 })]) },
    { color: '#fffdf4', cell: .014, prims: mir((s, S) => [cap([s * (wx - .02), wy + .02, 0], [s * (wx - .005), wy + .005, 0], .058, .056, 'fore' + S)]) },
    { color: skin, cell: .0115, blend: .01, prims: mir((s, S) => fingers(s, S, s * (wx + .005), wy - .005, .049)) },
    { color: cream, cell: .0195, blend: .035, prims: [ell([0, .8, -.01], [.23, .115, .2], 'hips', { k: .06 }), ...mir((s, S) => [cap([s * .115, .74, 0], [s * .125, .43, 0], .115, .082, 'thigh' + S, { k: .04 }), cap([s * .125, .42, 0], [s * .13, .13, .008], .08, .076, 'shin' + S, { k: .035 })])] },
    { color: '#5b341d', cell: .016, prims: [cyl([0, .868, -.01], .248, .024, .01, 'hips', { sx: .98 })] },
    { color: '#1a1420', cell: .0145, prims: mir((s, S) => [ell([s * .13, .07, .02], [.066, .07, .085], 'foot' + S, { k: .04 }), ell([s * .135, .056, -.11], [.07, .054, .12], 'foot' + S, { k: .05 }), box([s * .133, .016, -.045], [.064, .016, .165], .015, 'foot' + S, { k: .006 })]) },
    // face
    { color: '#fff', cell: .0095, prims: mir((s) => [ell([s * .066, 1.697, -.13], [.0475, .05, .037], 'head')]) },
    { color: ink, cell: .0066, paint: (x, y) => Math.hypot(Math.abs(x + .007) - .063, y - 1.706) < .0075 ? '#fff' : ink, prims: mir((s, S) => [ell([s * .063, 1.695, -.1625], [.0225, .0255, .0095], 'pup' + S)]) },
    { color: skin, cell: .01, prims: mir((s, S) => [ell([s * .066, 1.697, -.13], [.052, .0545, .0415], 'lid' + S), box([s * .066, 1.637, -.14], [.07, .06, .09], .003, 'lid' + S, { sub: 1, k: .004 })]) },
    { color: ink, cell: .0105, prims: mir((s, S) => [cap([s * .022, 1.757, -.172], [s * .112, 1.768, -.135], .0205, .013, 'brow' + S, { k: .008 })]) },
    { color: '#7a1626', cell: .0095, prims: [ell([0, 1.553, -.158], [.056, .052, .026], 'shout')] },
    { color: '#fff', cell: .0095, prims: [ell([0, 1.568, -.153], [.09, .044, .034], 'grin'), box([0, 1.602, -.153], [.1, .024, .06], .003, 'grin', { sub: 1, k: .006 })] },
    // THE MOUSTACHE
    { color: ink, cell: .0108, blend: .02, prims: mir((s, S) => [cap([s * .012, 1.622, -.198], [s * .075, 1.603, -.2], .029, .038, 'm' + S + '1', { k: .018 }), cap([s * .075, 1.603, -.2], [s * .15, 1.607, -.168], .038, .027, 'm' + S + '1', { k: .02 }), cap([s * .15, 1.607, -.168], [s * .215, 1.645, -.15], .027, .018, 'm' + S + '2', { k: .015 }), cap([s * .215, 1.645, -.15], [s * .212, 1.7, -.15], .018, .013, 'm' + S + '2', { k: .01 }), cap([s * .212, 1.7, -.15], [s * .178, 1.703, -.152], .013, .008, 'm' + S + '2', { k: .008 })]) },
  ];
  const R = new Rig(J, parts, mat, A); R.show('shout', 0); R.show('grin', 0); R.kind = 'checker';
  // ticket punch, always in the right hand
  const g = R.grip('R'), pm = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, metalness: .85, roughness: .28 }), P = new THREE.Group();
  const a = new THREE.Mesh(new THREE.CapsuleGeometry(.014, .17, 3, 8), pm), b = a.clone(), hd = new THREE.Mesh(new THREE.BoxGeometry(.05, .045, .1), pm); a.position.set(0, 0, -.02); a.rotation.x = .16; b.position.set(0, 0, .03); b.rotation.x = -.16; hd.position.set(0, -.1, 0); P.add(a, b, hd); P.position.set(0, -.11, -.01); P.rotation.x = Math.PI / 2.3; P.children.forEach(m => m.castShadow = true); g.add(P); R.punch = P; R.jawA = a; R.headScale(1.13); return R;
}
