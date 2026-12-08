import * as THREE from 'three';

/**
 * Paleta oficial metálica del Mercedes-Benz AMG GT Coupé
 */
export const MERCEDES_AMG_GT_COLORS = {
  sharkBlue: '#0b3d7a',
  seleniteGrey: '#4b5563',
  designoRed: '#9e131e',
  obsidianBlack: '#14181f',
  amgGreenHell: '#236b32',
  polarWhite: '#e6ebf0',
  solarbeamYellow: '#d4a017'
};

/**
 * Dimensiones reales del Mercedes-Benz AMG GT Coupé (en metros, escala 1:1)
 */
export const MERCEDES_AMG_GT_SPECS = {
  length: 4.57,
  width: 1.92,
  height: 1.285,
  wheelbase: 2.63,
  frontAxleZ: 1.34,
  rearAxleZ: -1.29,
  trackWidth: 1.64,
  wheelRadius: 0.345,
  frontTireWidth: 0.265,
  rearTireWidth: 0.295,
  maxSteerAngle: 0.56,
  steeringWheelRatio: 8.5
};

// Vectores temporales reutilizados para IK y actualizaciones (0 asignaciones/fotograma)
const _vTarget = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vDirNorm = new THREE.Vector3();
const _vPole = new THREE.Vector3();
const _vBend = new THREE.Vector3();
const _vElbow = new THREE.Vector3();
const _vSeg = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);

/**
 * Calcula un FOV adaptativo recomendado para la cámara 1P según el ratio de aspecto.
 * En móvil vertical (aspect < 1) amplía el FOV (74°–82°) para ver siempre el volante
 * completo, ambas manos y el cuadro digital HD.
 *
 * @param {number} aspect - width / height del viewport
 * @returns {number} FOV vertical en grados
 */
export function calcularFov1PMercedesAMGGT(aspect = 16 / 9) {
  if (!Number.isFinite(aspect) || aspect <= 0) return 60;
  if (aspect < 1) {
    return THREE.MathUtils.clamp(82 - (aspect - 0.45) * 14, 74, 82);
  }
  return THREE.MathUtils.clamp(62 - (aspect - 1) * 5, 56, 62);
}

function conSombras(obj, cast = true, receive = true) {
  obj.castShadow = cast;
  obj.receiveShadow = receive;
  return obj;
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ============================================================================
// ECUACIONES PARAMÉTRICAS MAESTRAS DE CARROCERÍA (CIERRE HERMÉTICO COMPARTIDO)
// ============================================================================
const Z_FRONT = 2.28;
const Z_REAR = -2.28;
const Z_COWL = 0.62;
const Z_REAR_GLASS_BASE = -1.58;
const Z_DOOR_FRONT = 0.58;
const Z_DOOR_REAR = -0.56;
const Z_FA = MERCEDES_AMG_GT_SPECS.frontAxleZ;
const Z_RA = MERCEDES_AMG_GT_SPECS.rearAxleZ;
const R_ARCH_F = 0.398;
const R_ARCH_R = 0.408;
const Y_WHEEL_C = MERCEDES_AMG_GT_SPECS.wheelRadius;

function xBelt(z) {
  const zn = THREE.MathUtils.clamp(z, Z_REAR, Z_FRONT);
  let w = 0.905;
  // Ensanchamiento muscular sobre pasos de rueda delanteros y traseros
  const fFlare = Math.exp(-Math.pow((zn - Z_FA) / 0.56, 2)) * 0.048;
  const rFlare = Math.exp(-Math.pow((zn - Z_RA) / 0.62, 2)) * 0.062;
  // Cintura ligeramente esculpida en la zona de puertas
  const waistDip = Math.exp(-Math.pow((zn - 0.02) / 0.52, 2)) * -0.022;
  w += fFlare + rFlare + waistDip;

  // Estrechamiento fluido en el morro (+Z)
  if (zn > 1.48) {
    const t = (zn - 1.48) / (Z_FRONT - 1.48);
    w -= Math.pow(t, 2.05) * 0.24;
  }
  // Estrechamiento fluido en la zaga (-Z)
  if (zn < -1.45) {
    const t = (-1.45 - zn) / (-1.45 - Z_REAR);
    w -= Math.pow(t, 2.0) * 0.19;
  }
  return w;
}

function yBelt(z) {
  const zn = THREE.MathUtils.clamp(z, Z_REAR, Z_FRONT);
  if (zn >= Z_COWL) {
    // Capó largo descendente hacia el morro con abombamiento sobre aleta delantera
    const t = (zn - Z_COWL) / (Z_FRONT - Z_COWL);
    const fenderArc = Math.exp(-Math.pow((zn - Z_FA) / 0.55, 2)) * 0.045;
    return 0.805 - Math.pow(t, 1.55) * 0.245 + fenderArc;
  }
  if (zn >= Z_REAR_GLASS_BASE) {
    // Línea de cintura subiendo ligeramente hacia los hombros traseros
    const t = (Z_COWL - zn) / (Z_COWL - Z_REAR_GLASS_BASE);
    const haunch = Math.exp(-Math.pow((zn - Z_RA) / 0.52, 2)) * 0.035;
    return 0.805 + t * 0.055 + haunch;
  }
  // Tapa trasera fastback cayendo suavemente hacia el spoiler/zaga
  const t = (Z_REAR_GLASS_BASE - zn) / (Z_REAR_GLASS_BASE - Z_REAR);
  return 0.86 - Math.pow(t, 1.5) * 0.075;
}

function yBottomBase(z) {
  const zn = THREE.MathUtils.clamp(z, Z_REAR, Z_FRONT);
  let y = 0.165;
  if (zn > 1.68) {
    const t = (zn - 1.68) / (Z_FRONT - 1.68);
    y += t * t * 0.045;
  } else if (zn < -1.62) {
    const t = (-1.62 - zn) / (-1.62 - Z_REAR);
    y += t * t * 0.075;
  }
  return y;
}

function ySideLower(z) {
  let y = yBottomBase(z);
  const df = Math.abs(z - Z_FA);
  if (df < R_ARCH_F) {
    const arcY = Y_WHEEL_C + Math.sqrt(Math.max(0, R_ARCH_F * R_ARCH_F - df * df));
    y = Math.max(y, arcY);
  }
  const dr = Math.abs(z - Z_RA);
  if (dr < R_ARCH_R) {
    const arcY = Y_WHEEL_C + Math.sqrt(Math.max(0, R_ARCH_R * R_ARCH_R - dr * dr));
    y = Math.max(y, arcY);
  }
  return y;
}

function evalSideX(z, y) {
  const yB = yBottomBase(z);
  const yT = yBelt(z);
  const frac = THREE.MathUtils.clamp((y - yB) / Math.max(0.05, yT - yB), 0, 1);
  const xb = xBelt(z);
  // Perfil esculpido con ligero abombamiento medio y recorte inferior aerodinámico
  const belly = Math.sin(frac * Math.PI) * 0.045;
  const lowerTuck = Math.pow(1 - frac, 2.2) * -0.055;
  return xb + belly + lowerTuck;
}

function evalSidePoint(z, t, sideSign) {
  const yLow = ySideLower(z);
  const yHigh = yBelt(z);
  const y = THREE.MathUtils.lerp(yLow, yHigh, t);
  const x = evalSideX(z, y) * sideSign;
  return new THREE.Vector3(x, y, z);
}

// Ecuación del techo/greenhouse (z en [Z_REAR_GLASS_BASE, Z_COWL])
function evalRoofProfile(z) {
  const zn = THREE.MathUtils.clamp(z, Z_REAR_GLASS_BASE, Z_COWL);
  // Altura del arco del techo: pico en z = -0.28 (y = 1.28)
  let yEdge;
  let crown;
  let xEdge;
  if (zn >= 0.02) {
    // Parabrisas -> cabecera delantera
    const t = (Z_COWL - zn) / (Z_COWL - 0.02); // 0 en cowl, 1 en cabecera delantera
    const s = Math.pow(t, 0.86);
    yEdge = THREE.MathUtils.lerp(yBelt(Z_COWL) - 0.005, 1.225, s);
    xEdge = THREE.MathUtils.lerp(xBelt(Z_COWL) - 0.055, 0.615, s);
    crown = THREE.MathUtils.lerp(0.025, 0.048, s);
  } else if (zn >= -0.68) {
    // Sección central del techo abombado
    const t = (0.02 - zn) / 0.70;
    const arch = Math.sin(t * Math.PI);
    yEdge = THREE.MathUtils.lerp(1.225, 1.195, t) + arch * 0.028;
    xEdge = THREE.MathUtils.lerp(0.615, 0.585, t);
    crown = 0.048 + arch * 0.014;
  } else {
    // Fastback luneta trasera y pilar C cayendo hacia la zaga
    const t = (-0.68 - zn) / (-0.68 - Z_REAR_GLASS_BASE);
    const s = Math.pow(t, 1.18);
    yEdge = THREE.MathUtils.lerp(1.195, yBelt(Z_REAR_GLASS_BASE) + 0.005, s);
    xEdge = THREE.MathUtils.lerp(0.585, xBelt(Z_REAR_GLASS_BASE) - 0.075, s);
    crown = THREE.MathUtils.lerp(0.048, 0.022, s);
  }
  return { xEdge, yEdge, yCenter: yEdge + crown };
}

/**
 * Superficie continua única: capó largo AMG con powerdomes + morro + paragolpes delantero.
 * u in [-1, 1] (ancho), v in [0, 1] (0 = cowl parabrisas, 0.76 = nariz, 1.0 = labio inferior).
 */
function evalFrontSurface(u, v) {
  const absU = Math.abs(u);
  const sU = u >= 0 ? 1 : -1;

  if (v <= 0.76) {
    const vh = v / 0.76; // 0 en cowl (z=0.62) -> 1 en punta nariz (z=2.28)
    const zBase = THREE.MathUtils.lerp(Z_COWL, Z_FRONT - 0.015, vh);
    // Ligera curvatura en planta hacia atrás en las esquinas del morro
    const cornerPull = Math.pow(absU, 2.3) * Math.pow(vh, 1.8) * 0.14;
    const z = zBase - cornerPull;

    const xEdge = xBelt(z);
    const x = u * xEdge;

    // Altura de la línea central del capó + powerdomes AMG
    const yEdge = yBelt(z);
    const domeCenter = (1 - absU * absU) * (0.055 * (1 - vh * 0.55));
    const powerDome =
      Math.exp(-Math.pow((absU - 0.34) / 0.17, 2)) *
      Math.sin(smoothstep(0.06, 0.88, vh) * Math.PI) *
      0.026;
    const fenderCrest =
      Math.exp(-Math.pow((absU - 0.84) / 0.16, 2)) *
      Math.exp(-Math.pow((z - Z_FA) / 0.58, 2)) *
      0.022;
    const y = yEdge + domeCenter + powerDome + fenderCrest;
    return new THREE.Vector3(x, y, z);
  } else {
    // Bajada curva del paragolpes delantero desde la nariz hasta yBottomBase
    const vf = (v - 0.76) / 0.24; // 0 = borde superior morro, 1 = borde inferior
    const zTop = Z_FRONT - 0.015 - Math.pow(absU, 2.3) * 0.14;
    const yTop = yBelt(zTop) + (1 - absU * absU) * 0.025;
    const yBot = yBottomBase(zTop);
    const y = THREE.MathUtils.lerp(yTop, yBot, vf);
    // Morro ligeramente proyectado en la zona media (nariz tiburón AMG)
    const noseBulge = Math.sin(vf * Math.PI) * 0.042 * (1 - absU * absU * 0.5);
    const lowerRecess = Math.pow(vf, 2.2) * -0.04;
    const z = zTop + noseBulge + lowerRecess;
    const x = evalSideX(z, y) * sU * absU;
    return new THREE.Vector3(x, y, z);
  }
}

/**
 * Superficie continua única: maletero fastback + spoiler cola de pato + paragolpes trasero.
 * u in [-1, 1], v in [0, 1] (0 = base luneta trasera, 0.52 = borde spoiler, 1.0 = labio difusor).
 */
function evalRearSurface(u, v) {
  const absU = Math.abs(u);
  const sU = u >= 0 ? 1 : -1;

  if (v <= 0.52) {
    const vd = v / 0.52;
    const zBase = THREE.MathUtils.lerp(Z_REAR_GLASS_BASE, Z_REAR + 0.02, vd);
    const cornerPull = Math.pow(absU, 2.2) * Math.pow(vd, 1.6) * 0.11;
    const z = zBase + cornerPull;

    const x = u * xBelt(z);
    const yEdge = yBelt(z);
    const deckCrown = (1 - absU * absU) * 0.032 * (1 - vd * 0.45);
    const ducktail = Math.pow(vd, 3.2) * 0.018 * (1 - absU * absU * 0.4);
    const y = yEdge + deckCrown + ducktail;
    return new THREE.Vector3(x, y, z);
  } else {
    const vr = (v - 0.52) / 0.48;
    const zTop = Z_REAR + 0.02 + Math.pow(absU, 2.2) * 0.11;
    const yTop = yBelt(zTop) + (1 - absU * absU) * 0.024;
    const yBot = yBottomBase(zTop);
    const y = THREE.MathUtils.lerp(yTop, yBot, vr);
    const rearBulge = Math.sin(vr * Math.PI) * -0.045 * (1 - absU * absU * 0.4);
    const z = zTop + rearBulge + Math.pow(vr, 2.0) * 0.03;
    const x = evalSideX(z, y) * sU * absU;
    return new THREE.Vector3(x, y, z);
  }
}

/**
 * Acota cualquier vértice interno estrictamente dentro de la envolvente de la carrocería
 * para garantizar 0 polígonos sobresaliendo de la chapa pintada.
 */
function acotarVerticeInterno(p, margenX = 0.035, margenY = 0.03) {
  const z = THREE.MathUtils.clamp(p.z, Z_REAR + 0.06, Z_FRONT - 0.06);
  const yMaxBelt = yBelt(z) - margenY;
  const yMin = yBottomBase(z) + 0.01;
  const y = THREE.MathUtils.clamp(p.y, yMin, yMaxBelt);
  const xMax = Math.max(0.05, evalSideX(z, y) - margenX);
  const x = THREE.MathUtils.clamp(p.x, -xMax, xMax);
  p.set(x, y, z);
  return p;
}

/**
 * Crea una BufferGeometry paramétrica verificando matemáticamente el sentido de los triángulos
 * (normales hacia el exterior respecto a refCentro) antes de llamar a computeVertexNormals().
 */
function crearMallaParametrica(evalFn, segU, segV, refCentro = new THREE.Vector3(0, 0.55, 0)) {
  const cols = segU + 1;
  const rows = segV + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);

  let ptr = 0;
  let uvPtr = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const p = evalFn(u, v);
      positions[ptr++] = p.x;
      positions[ptr++] = p.y;
      positions[ptr++] = p.z;
      uvs[uvPtr++] = u;
      uvs[uvPtr++] = v;
    }
  }

  const indices = [];
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Verificación matemática de orientación de normales hacia el exterior
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const pC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const triCenter = new THREE.Vector3();
  let outwardScore = 0;

  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i] * 3;
    const ib = indices[i + 1] * 3;
    const ic = indices[i + 2] * 3;
    pA.set(positions[ia], positions[ia + 1], positions[ia + 2]);
    pB.set(positions[ib], positions[ib + 1], positions[ib + 2]);
    pC.set(positions[ic], positions[ic + 1], positions[ic + 2]);
    e1.subVectors(pB, pA);
    e2.subVectors(pC, pA);
    nrm.crossVectors(e1, e2);
    triCenter.copy(pA).add(pB).add(pC).multiplyScalar(1 / 3).sub(refCentro);
    outwardScore += nrm.dot(triCenter);
  }

  if (outwardScore < 0) {
    for (let i = 0; i < indices.length; i += 3) {
      const tmp = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = tmp;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Crea un parche conformal desplazado sobre la normal exterior de una superficie paramétrica
 * (ideal para faros, pilotos, entradas de aire y molduras sin z-fighting ni cortes).
 */
function crearParcheConformal(surfaceFn, u0, u1, v0, v1, segU, segV, offsetNormal, refCentro) {
  const eps = 0.0025;
  const evalOffset = (su, sv) => {
    const u = THREE.MathUtils.lerp(u0, u1, su);
    const v = THREE.MathUtils.lerp(v0, v1, sv);
    const p = surfaceFn(u, v);
    const pu = surfaceFn(THREE.MathUtils.clamp(u + eps, -1, 1), v).sub(p);
    const pv = surfaceFn(u, THREE.MathUtils.clamp(v + eps, 0, 1)).sub(p);
    const n = new THREE.Vector3().crossVectors(pu, pv);
    if (n.lengthSq() > 1e-10) {
      n.normalize();
      if (n.dot(p.clone().sub(refCentro)) < 0) n.negate();
      p.addScaledVector(n, offsetNormal);
    }
    return p;
  };
  return crearMallaParametrica(evalOffset, segU, segV, refCentro);
}

// ============================================================================
// TEXTURAS PROCEDURALES HD (CanvasTexture SRGBColorSpace)
// ============================================================================

function crearTexturaMatricula(texto = '4829 MNG') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f4f6f8';
  ctx.fillRect(0, 0, 512, 112);
  ctx.strokeStyle = '#181c22';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 106);

  ctx.fillStyle = '#003399';
  ctx.fillRect(6, 6, 56, 100);

  ctx.fillStyle = '#ffcc00';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(34 + Math.cos(a) * 14, 34 + Math.sin(a) * 14, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 34, 82);

  ctx.fillStyle = '#11151b';
  ctx.font = 'bold 70px monospace';
  ctx.fillText(texto, 286, 59);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function crearTexturaNeumatico() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1a1d22';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#0e1014';
  for (const x of [48, 98, 158, 208]) {
    ctx.fillRect(x, 0, 12, 256);
  }
  ctx.strokeStyle = '#101216';
  ctx.lineWidth = 5;
  for (let y = -32; y < 288; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(48, y + 14);
    ctx.moveTo(256, y);
    ctx.lineTo(208, y + 14);
    ctx.moveTo(110, y + 8);
    ctx.lineTo(148, y - 4);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 7);
  return tex;
}

function crearTexturaFibraCarbono() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#171a1f';
  ctx.fillRect(0, 0, 128, 128);
  const step = 16;
  for (let y = 0; y < 128; y += step) {
    for (let x = 0; x < 128; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = diag ? '#252a32' : '#111419';
      ctx.fillRect(x, y, step - 1, step - 1);
      ctx.fillStyle = diag ? '#313844' : '#191d24';
      ctx.fillRect(x + 2, y + 2, step - 6, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

function crearTexturaCueroRombosAMG() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1d2027';
  ctx.fillRect(0, 0, 256, 256);

  // Grano fino de cuero
  for (let i = 0; i < 900; i++) {
    const rx = (i * 73) % 256;
    const ry = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(rx, ry, 2, 2);
  }

  // Acolchado en rombos AMG con pespunte rojo/gris sutil
  const step = 32;
  ctx.strokeStyle = '#0c0e12';
  ctx.lineWidth = 3;
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

function crearTexturaPielOrganica() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 160);
  g.addColorStop(0, '#e3b08e');
  g.addColorStop(0.65, '#d59d7a');
  g.addColorStop(1, '#c38764');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Micro-variación natural de poros y pliegues sutiles
  for (let i = 0; i < 1400; i++) {
    const x = (i * 53 + 17) % 256;
    const y = (i * 97 + 29) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(150,82,58,0.06)' : 'rgba(255,230,210,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaEstrellaMercedes() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = '#0e131b';
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#dce4ec';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 104, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#eef4fa';
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a - 0.14) * 26, 128 + Math.sin(a - 0.14) * 26);
    ctx.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98);
    ctx.lineTo(128 + Math.cos(a + 0.14) * 26, 128 + Math.sin(a + 0.14) * 26);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaMBUX() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, '#070d18');
  bg.addColorStop(1, '#101d32');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  // Barra superior MBUX
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('MBUX · AMG TRACK PACE', 16, 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('5G · 20°C · VIGO', 496, 22);
  ctx.textAlign = 'left';

  // Mapa Ría de Vigo
  ctx.fillStyle = '#0e2036';
  ctx.fillRect(14, 46, 300, 220);
  ctx.fillStyle = '#0b3859';
  ctx.beginPath();
  ctx.moveTo(14, 46);
  ctx.lineTo(314, 46);
  ctx.lineTo(314, 114);
  ctx.quadraticCurveTo(185, 142, 14, 124);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(148,184,218,0.34)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 232);
  ctx.lineTo(295, 160);
  ctx.moveTo(100, 126);
  ctx.lineTo(155, 256);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(132, 248);
  ctx.lineTo(160, 192);
  ctx.lineTo(260, 168);
  ctx.stroke();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(160, 180);
  ctx.lineTo(170, 202);
  ctx.lineTo(160, 197);
  ctx.lineTo(150, 202);
  ctx.closePath();
  ctx.fill();

  // Panel telemetría AMG V8 Biturbo
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(326, 46, 172, 104);
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('V8 BITURBO 4.0L', 338, 70);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('585 CV', 338, 106);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '12px sans-serif';
  ctx.fillText('RACE · ESP SPORT', 338, 134);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(326, 162, 172, 104);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('BURMESTER 3D', 338, 186);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('AMG Performance', 338, 212);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(338, 234, 96, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(434, 234, 50, 5);

  ctx.fillStyle = 'rgba(6, 10, 18, 0.94)';
  ctx.fillRect(0, 276, 512, 44);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('21.0°    NAV   AMG   MEDIA   21.0°', 36, 304);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Cuadro de instrumentos digital HD 12.3" (1024×256) estilo AMG Supersport con caché por hash.
 */
function crearCuadroDigitalAMG() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  let ultimoHash = '';

  function dibujar(kmh = 0, rpm = 900, gear = 'D1', turnSignal = 0, lightsOn = false, brake = false) {
    const kInt = Math.round(Math.abs(kmh));
    const rpmBucket = Math.round(rpm / 120);
    const hash = `${kInt}|${rpmBucket}|${gear}|${turnSignal}|${lightsOn ? 1 : 0}|${brake ? 1 : 0}`;
    if (hash === ultimoHash) return;
    ultimoHash = hash;

    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 1016, 248);

    // Intermitentes
    if (turnSignal === 1) {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(64, 34);
      ctx.lineTo(94, 18);
      ctx.lineTo(94, 50);
      ctx.closePath();
      ctx.fill();
    } else if (turnSignal === -1) {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(960, 34);
      ctx.lineTo(930, 18);
      ctx.lineTo(930, 50);
      ctx.closePath();
      ctx.fill();
    }

    // Dial izquierdo: Velocímetro
    const lx = 200;
    const cy = 136;
    ctx.strokeStyle = 'rgba(56,189,248,0.22)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(lx, cy, 86, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    const speedFrac = THREE.MathUtils.clamp(kInt / 320, 0, 1);
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(lx, cy, 86, Math.PI * 0.75, Math.PI * 0.75 + speedFrac * Math.PI * 1.5);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(kInt), lx, cy + 16);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('KM/H', lx, cy + 44);

    // Centro AMG Supersport: barra RPM + Marcha gigante
    const rpmFrac = THREE.MathUtils.clamp((rpm - 800) / 6800, 0, 1);
    const barX = 340;
    const barY = 38;
    const barW = 344;
    const segs = 24;
    for (let i = 0; i < segs; i++) {
      const f = i / segs;
      const active = f <= rpmFrac;
      ctx.fillStyle = !active
        ? 'rgba(255,255,255,0.1)'
        : f > 0.82
        ? '#ef4444'
        : f > 0.62
        ? '#f59e0b'
        : '#38bdf8';
      ctx.fillRect(barX + i * (barW / segs), barY, barW / segs - 4, 18);
    }

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 78px sans-serif';
    ctx.fillText(gear, 512, 154);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('AMG SUPERSPORT · V8 BITURBO', 512, 198);

    ctx.fillStyle = lightsOn ? '#38bdf8' : '#475569';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(lightsOn ? 'LUCES ON' : 'DRL AUTO', 430, 232);
    ctx.fillStyle = brake ? '#ef4444' : '#22c55e';
    ctx.fillText(brake ? 'FRENO' : 'ESP SPORT', 594, 232);

    // Dial derecho: Tacómetro RPM
    const rx = 824;
    ctx.strokeStyle = 'rgba(239,68,68,0.22)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(rx, cy, 86, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    ctx.strokeStyle = rpmFrac > 0.82 ? '#ef4444' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(rx, cy, 86, Math.PI * 0.75, Math.PI * 0.75 + rpmFrac * Math.PI * 1.5);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText((rpm / 1000).toFixed(1), rx, cy + 12);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('x1000 RPM', rx, cy + 40);

    tex.needsUpdate = true;
  }

  dibujar(0, 900, 'P', 0, false, false);
  return { canvas, tex, dibujar };
}

// ============================================================================
// COMPONENTES: RUEDAS LATHEGEOMETRY + RIG ACKERMAN + FOSOS CONFORMALES
// ============================================================================

function crearUnidadRuedaAMG(lado, esDelantera, materiales, registrarGeo) {
  const R = MERCEDES_AMG_GT_SPECS.wheelRadius;
  const W = esDelantera ? MERCEDES_AMG_GT_SPECS.frontTireWidth : MERCEDES_AMG_GT_SPECS.rearTireWidth;
  const rRim = 0.242;

  const steerPivot = new THREE.Group();
  steerPivot.name = `WheelSteer_${esDelantera ? 'F' : 'R'}_${lado > 0 ? 'L' : 'R'}`;

  const spinPivot = new THREE.Group();
  spinPivot.name = `WheelSpin_${esDelantera ? 'F' : 'R'}_${lado > 0 ? 'L' : 'R'}`;
  steerPivot.add(spinPivot);

  // Neumático de perfil curvo real con hombros redondeados (LatheGeometry)
  const hw = W * 0.5;
  const perfilNeumatico = [
    new THREE.Vector2(rRim - 0.006, -hw * 0.90),
    new THREE.Vector2(rRim + 0.025, -hw * 0.98),
    new THREE.Vector2(R - 0.036, -hw),
    new THREE.Vector2(R - 0.010, -hw * 0.91),
    new THREE.Vector2(R, -hw * 0.72),
    new THREE.Vector2(R, hw * 0.72),
    new THREE.Vector2(R - 0.010, hw * 0.91),
    new THREE.Vector2(R - 0.036, hw),
    new THREE.Vector2(rRim + 0.025, hw * 0.98),
    new THREE.Vector2(rRim - 0.006, hw * 0.90)
  ];
  const geoTire = registrarGeo(new THREE.LatheGeometry(perfilNeumatico, 32));
  geoTire.rotateZ(Math.PI / 2);
  const tire = conSombras(new THREE.Mesh(geoTire, materiales.neumatico));
  spinPivot.add(tire);

  // Barril interior de llanta negra mate AMG
  const geoBarrel = registrarGeo(new THREE.CylinderGeometry(rRim, rRim, W * 0.86, 24, 1, true));
  geoBarrel.rotateZ(Math.PI / 2);
  spinPivot.add(new THREE.Mesh(geoBarrel, materiales.llantaNegra));

  // Aro exterior diamantado
  const geoLip = registrarGeo(new THREE.TorusGeometry(rRim - 0.004, 0.009, 10, 30));
  geoLip.rotateY(Math.PI / 2);
  const lip = new THREE.Mesh(geoLip, materiales.aluminioPulido);
  lip.position.x = lado * (hw * 0.84);
  spinPivot.add(lip);

  // 10 radios AMG forjados en Y (5 pares)
  const geoRadio = registrarGeo(new THREE.BoxGeometry(0.022, 0.195, 0.016));
  const xExt = lado * (hw * 0.76);
  for (let i = 0; i < 5; i++) {
    const baseA = (i / 5) * Math.PI * 2;
    for (const s of [-1, 1]) {
      const a = baseA + s * 0.14;
      const radio = new THREE.Mesh(geoRadio, materiales.llantaNegra);
      radio.position.set(xExt, Math.cos(a) * 0.125, Math.sin(a) * 0.125);
      radio.rotation.x = a + s * 0.18;
      spinPivot.add(radio);
    }
  }

  // Buje central con estrella Mercedes
  const geoHub = registrarGeo(new THREE.CylinderGeometry(0.052, 0.056, 0.032, 16));
  geoHub.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(geoHub, materiales.llantaNegra);
  hub.position.x = lado * (hw * 0.78);
  spinPivot.add(hub);

  const geoCap = registrarGeo(new THREE.CircleGeometry(0.044, 18));
  const cap = new THREE.Mesh(geoCap, materiales.emblemaEstrella);
  cap.position.x = lado * (hw * 0.855);
  cap.rotation.y = lado > 0 ? Math.PI / 2 : -Math.PI / 2;
  spinPivot.add(cap);

  // Disco de freno carbono-cerámico ventilado (gira con spinPivot)
  const geoDisco = registrarGeo(new THREE.CylinderGeometry(0.185, 0.185, 0.024, 24));
  geoDisco.rotateZ(Math.PI / 2);
  const disco = new THREE.Mesh(geoDisco, materiales.discoFreno);
  disco.position.x = lado * 0.018;
  spinPivot.add(disco);

  // Pinza AMG amarilla fija a steerPivot (gira con dirección, NO con spin)
  const geoPinza = registrarGeo(new THREE.BoxGeometry(0.068, 0.145, 0.092));
  const pinza = new THREE.Mesh(geoPinza, materiales.pinzaAmarilla);
  pinza.position.set(lado * 0.028, 0.025, esDelantera ? -0.145 : 0.145);
  steerPivot.add(pinza);

  const rigHelper = new THREE.AxesHelper(0.42);
  rigHelper.visible = false;
  steerPivot.add(rigHelper);

  return { steerPivot, spinPivot, rigHelper };
}

/**
 * Crea un foso interior de paso de rueda 100 % conformal a la chapa pintada
 * (nace 8 mm por dentro de evalSideX y barre hacia el centro sin sobresalir jamás).
 */
function crearFosoRuedaConformal(zAxle, rArch, sideSign, matFoso, registrarGeo) {
  const grp = new THREE.Group();
  const depth = 0.36;
  const refCenter = new THREE.Vector3(0, Y_WHEEL_C, zAxle);

  // Bóveda semicircular conformal
  const geoBoveda = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const ang = THREE.MathUtils.lerp(-0.18, Math.PI + 0.18, u);
        const z = zAxle + Math.cos(ang) * (rArch - 0.004);
        const yRaw = Y_WHEEL_C + Math.sin(ang) * (rArch - 0.004);
        const y = Math.max(yBottomBase(z), yRaw);
        const xOuter = evalSideX(z, y) - 0.008;
        const x = (xOuter - v * depth) * sideSign;
        return new THREE.Vector3(x, y, z);
      },
      22,
      4,
      refCenter
    )
  );
  grp.add(new THREE.Mesh(geoBoveda, matFoso));

  // Tapa interior vertical opaca del foso
  const geoTapa = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const ang = THREE.MathUtils.lerp(-0.18, Math.PI + 0.18, u);
        const z = zAxle + Math.cos(ang) * (rArch - 0.004);
        const yArch = Math.max(yBottomBase(z), Y_WHEEL_C + Math.sin(ang) * (rArch - 0.004));
        const y = THREE.MathUtils.lerp(yBottomBase(z), yArch, v);
        const xInner = Math.max(0.18, evalSideX(z, y) - 0.008 - depth);
        return new THREE.Vector3(xInner * sideSign, y, z);
      },
      18,
      3,
      refCenter
    )
  );
  grp.add(new THREE.Mesh(geoTapa, matFoso));

  return grp;
}

// ============================================================================
// MANOS ORGÁNICAS ESCULPIDAS + ANTEBRAZOS MOLDEADOS + IK ANALÍTICA (0-GC)
// ============================================================================

function crearManoOrganicaAMG(esIzquierda, materiales, registrarGeo) {
  const s = esIzquierda ? 1 : -1; // +1 izq (+X del volante), -1 der (-X del volante)
  const mano = new THREE.Group();
  mano.name = esIzquierda ? 'ManoIzqOrganica' : 'ManoDerOrganica';

  // Palma y dorso en malla paramétrica orgánica (eminencia tenar, hipotenar y arco dorsal)
  const geoPalma = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const theta = u * Math.PI * 2;
        const y = THREE.MathUtils.lerp(-0.044, 0.044, v);
        const taper = Math.sin(THREE.MathUtils.clamp((v + 0.08) / 1.14, 0.05, 0.98) * Math.PI);
        const rx = 0.038 * (0.65 + 0.35 * taper);
        const rz = 0.017 * (0.72 + 0.28 * taper);
        let x = Math.cos(theta) * rx;
        let z = Math.sin(theta) * rz;
        // Eminencia tenar (base del pulgar hacia el lado interior -s)
        const tenar = Math.exp(-Math.pow((v - 0.28) / 0.24, 2)) * Math.max(0, -s * Math.cos(theta)) * 0.012;
        z -= tenar;
        // Curvatura ergonómica de la palma abrazando el aro del volante (+Z)
        z += Math.pow(x / 0.04, 2) * 0.007;
        return new THREE.Vector3(x, y, z);
      },
      16,
      10,
      new THREE.Vector3(0, 0, 0)
    )
  );
  const palma = new THREE.Mesh(geoPalma, materiales.pielOrganica);
  mano.add(palma);

  // Creador de falange ahusada orgánica con LatheGeometry
  function crearSegmentoDedo(rBase, rTip, len) {
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(rBase, 0.003),
      new THREE.Vector2(rBase * 0.96, len * 0.45),
      new THREE.Vector2(rTip, len * 0.88),
      new THREE.Vector2(rTip * 0.65, len * 0.97),
      new THREE.Vector2(0.001, len)
    ];
    return registrarGeo(new THREE.LatheGeometry(pts, 10));
  }

  // 4 dedos articulados de 3 falanges abrazando el aro (r = 0.021 m) + nudillos + uñas
  const fingerSpecs = [
    { y: 0.031, len: [0.028, 0.022, 0.018], r: 0.0086 },
    { y: 0.011, len: [0.031, 0.024, 0.019], r: 0.0090 },
    { y: -0.009, len: [0.029, 0.022, 0.018], r: 0.0085 },
    { y: -0.028, len: [0.023, 0.018, 0.015], r: 0.0074 }
  ];
  const geoNudillo = registrarGeo(new THREE.SphereGeometry(0.009, 8, 8));
  const geoUna = registrarGeo(new THREE.SphereGeometry(0.006, 6, 6));

  for (const f of fingerSpecs) {
    const nudillo = new THREE.Mesh(geoNudillo, materiales.pielOrganica);
    nudillo.position.set(-s * 0.024, f.y, 0.012);
    mano.add(nudillo);

    const p1 = new THREE.Group();
    p1.position.set(-s * 0.024, f.y, 0.012);
    // Falange proximal saliendo hacia +Z y abrazando el aro hacia -s
    p1.rotation.z = s * 0.36;
    p1.rotation.x = 1.18;
    const m1 = new THREE.Mesh(crearSegmentoDedo(f.r, f.r * 0.88, f.len[0]), materiales.pielOrganica);
    p1.add(m1);

    const p2 = new THREE.Group();
    p2.position.y = f.len[0] * 0.94;
    p2.rotation.z = s * 0.92;
    const m2 = new THREE.Mesh(crearSegmentoDedo(f.r * 0.86, f.r * 0.74, f.len[1]), materiales.pielOrganica);
    p2.add(m2);
    p1.add(p2);

    const p3 = new THREE.Group();
    p3.position.y = f.len[1] * 0.92;
    p3.rotation.z = s * 0.85;
    const m3 = new THREE.Mesh(crearSegmentoDedo(f.r * 0.72, f.r * 0.56, f.len[2]), materiales.pielOrganica);
    p3.add(m3);

    const una = new THREE.Mesh(geoUna, materiales.una);
    una.scale.set(0.85, 1.0, 0.35);
    una.position.set(0, f.len[2] * 0.78, -f.r * 0.52);
    p3.add(una);

    p2.add(p3);
    mano.add(p1);
  }

  // Pulgar oponible de 2 falanges apoyado en el borde interior del volante
  const pulgarBase = new THREE.Group();
  pulgarBase.position.set(-s * 0.028, 0.032, -0.008);
  pulgarBase.rotation.z = s * 0.82;
  pulgarBase.rotation.x = -0.32;
  const mP1 = new THREE.Mesh(crearSegmentoDedo(0.011, 0.0096, 0.028), materiales.pielOrganica);
  pulgarBase.add(mP1);

  const pulgarTip = new THREE.Group();
  pulgarTip.position.y = 0.026;
  pulgarTip.rotation.z = s * 0.42;
  const mP2 = new THREE.Mesh(crearSegmentoDedo(0.0094, 0.0076, 0.023), materiales.pielOrganica);
  pulgarTip.add(mP2);
  pulgarBase.add(pulgarTip);
  mano.add(pulgarBase);

  // Punto exacto de anclaje de muñeca para la IK
  const wristAnchor = new THREE.Object3D();
  wristAnchor.name = esIzquierda ? 'WristAnchorL' : 'WristAnchorR';
  wristAnchor.position.set(s * 0.012, -0.048, -0.018);
  mano.add(wristAnchor);

  // Cronógrafo AMG / IWC en la muñeca izquierda
  if (esIzquierda) {
    const reloj = new THREE.Group();
    reloj.position.set(0.014, -0.052, -0.020);
    const correa = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.033, 0.033, 0.022, 16)),
      materiales.cueroNegro
    );
    correa.rotation.x = Math.PI / 2;
    const bisel = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.011, 20)),
      materiales.cromo
    );
    bisel.position.set(0.014, 0, -0.026);
    bisel.rotation.x = Math.PI / 2;
    const esfera = new THREE.Mesh(
      registrarGeo(new THREE.CircleGeometry(0.017, 18)),
      materiales.esferaReloj
    );
    esfera.position.set(0.014, 0, -0.0325);
    esfera.rotation.y = Math.PI;
    reloj.add(correa, bisel, esfera);
    mano.add(reloj);
  }

  return { mano, wristAnchor };
}

function resolverBrazoIK(hombroPos, targetLocal, poleLocal, L1, L2, brazoMesh, antebrazoMesh, codoMesh) {
  _vDir.subVectors(targetLocal, hombroPos);
  const distRaw = _vDir.length();
  const maxReach = L1 + L2 - 0.004;
  const minReach = Math.abs(L1 - L2) + 0.02;
  const dist = THREE.MathUtils.clamp(distRaw, minReach, maxReach);

  if (distRaw > 1e-5) {
    _vDirNorm.copy(_vDir).divideScalar(distRaw);
  } else {
    _vDirNorm.set(0, 0, 1);
  }

  const cosAlpha = THREE.MathUtils.clamp(
    (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist),
    -1,
    1
  );
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  _vPole.copy(poleLocal);
  const proj = _vPole.dot(_vDirNorm);
  _vBend.copy(_vPole).addScaledVector(_vDirNorm, -proj);
  if (_vBend.lengthSq() < 1e-6) {
    _vBend.set(0, -1, 0);
  } else {
    _vBend.normalize();
  }

  _vElbow
    .copy(hombroPos)
    .addScaledVector(_vDirNorm, L1 * cosAlpha)
    .addScaledVector(_vBend, L1 * sinAlpha);

  if (codoMesh) codoMesh.position.copy(_vElbow);

  // Brazo superior (hombro -> codo)
  _vSeg.subVectors(_vElbow, hombroPos);
  const len1 = Math.max(_vSeg.length(), 1e-4);
  _vMid.addVectors(hombroPos, _vElbow).multiplyScalar(0.5);
  brazoMesh.position.copy(_vMid);
  brazoMesh.scale.set(1, len1 / L1, 1);
  brazoMesh.quaternion.setFromUnitVectors(_vUp, _vSeg.divideScalar(len1));

  // Antebrazo moldeado (codo -> muñeca)
  _vSeg.subVectors(targetLocal, _vElbow);
  const len2 = Math.max(_vSeg.length(), 1e-4);
  _vMid.addVectors(_vElbow, targetLocal).multiplyScalar(0.5);
  antebrazoMesh.position.copy(_vMid);
  antebrazoMesh.scale.set(1, len2 / L2, 1);
  antebrazoMesh.quaternion.setFromUnitVectors(_vUp, _vSeg.divideScalar(len2));
}

// ============================================================================
// CONSTRUCTOR PRINCIPAL: crearMercedesAMGGT(opciones)
// ============================================================================

/**
 * Construye el Mercedes-Benz AMG GT Coupé 3D modularizado y listo para motor de juego.
 *
 * Convenciones:
 * - Escala real 1:1 (1 unidad = 1 metro), apoyo exacto en y = 0, centrado en X/Z.
 * - Frente hacia +Z por defecto (`{ frenteEnMenosZ: true }` para invertir a -Z).
 * - Carrocería paramétrica curva y hermética (0 bloques salientes, 0 rendijas).
 * - Interior 2+2 AMG de lujo, 3 retrovisores con soporte de reflejo real opcional y
 *   conductor articulado con manos orgánicas e IK de 2 segmentos (0-GC).
 *
 * @param {object} [opciones]
 * @param {string} [opciones.color='sharkBlue'] - Clave de MERCEDES_AMG_GT_COLORS o hex CSS.
 * @param {string} [opciones.matricula='4829 MNG'] - Texto de la matrícula.
 * @param {boolean} [opciones.frenteEnMenosZ=false] - Orienta el frente hacia -Z si es true.
 * @param {boolean} [opciones.conConductor=true] - Incluye conductor 3D articulado con IK.
 * @param {boolean} [opciones.conInteriorDetallado=true] - Incluye interior 2+2 (false para tráfico lejano).
 * @param {boolean} [opciones.mostrarRigDebug=false] - Muestra ejes de pivote en las ruedas.
 * @returns {THREE.Group}
 */
export function crearMercedesAMGGT(opciones = {}) {
  const {
    color = 'sharkBlue',
    matricula = '4829 MNG',
    frenteEnMenosZ = false,
    conConductor = true,
    conInteriorDetallado = true,
    mostrarRigDebug = false
  } = opciones;

  const colorHex = MERCEDES_AMG_GT_COLORS[color] || color;

  const coche = new THREE.Group();
  coche.name = 'Mercedes_AMG_GT';

  const modelo = new THREE.Group();
  modelo.name = 'Mercedes_AMG_GT_Modelo';
  if (frenteEnMenosZ) {
    modelo.rotation.y = Math.PI;
  }
  coche.add(modelo);

  const recursos = { geometrias: [], materiales: [], texturas: [] };
  const registrarGeo = (g) => {
    recursos.geometrias.push(g);
    return g;
  };
  const registrarMat = (m) => {
    recursos.materiales.push(m);
    return m;
  };
  const registrarTex = (t) => {
    recursos.texturas.push(t);
    return t;
  };

  // --- Texturas procedurales ---
  const texMatricula = registrarTex(crearTexturaMatricula(matricula));
  const texNeumatico = registrarTex(crearTexturaNeumatico());
  const texEstrella = registrarTex(crearTexturaEstrellaMercedes());
  const texCarbono = conInteriorDetallado ? registrarTex(crearTexturaFibraCarbono()) : null;
  const texCueroRombos = conInteriorDetallado ? registrarTex(crearTexturaCueroRombosAMG()) : null;
  const texPiel = conConductor && conInteriorDetallado ? registrarTex(crearTexturaPielOrganica()) : null;
  const texMBUX = conInteriorDetallado ? registrarTex(crearTexturaMBUX()) : null;
  const cuadroDigital = conInteriorDetallado ? crearCuadroDigitalAMG() : null;
  if (cuadroDigital) registrarTex(cuadroDigital.tex);

  // --- Materiales PBR ---
  const materiales = {
    pintura: registrarMat(new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.78,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide
    })),
    negroPiano: registrarMat(new THREE.MeshStandardMaterial({
      color: '#101318',
      metalness: 0.35,
      roughness: 0.16,
      side: THREE.DoubleSide
    })),
    fosoNegro: registrarMat(new THREE.MeshStandardMaterial({
      color: '#090b0f',
      metalness: 0.05,
      roughness: 0.92,
      side: THREE.DoubleSide
    })),
    gomaJunta: registrarMat(new THREE.MeshStandardMaterial({
      color: '#15181e',
      metalness: 0.08,
      roughness: 0.85,
      side: THREE.DoubleSide
    })),
    cromo: registrarMat(new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.95,
      roughness: 0.12
    })),
    aluminioPulido: registrarMat(new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.88,
      roughness: 0.22
    })),
    llantaNegra: registrarMat(new THREE.MeshStandardMaterial({
      color: '#161a21',
      metalness: 0.72,
      roughness: 0.26
    })),
    discoFreno: registrarMat(new THREE.MeshStandardMaterial({
      color: '#889098',
      metalness: 0.84,
      roughness: 0.34
    })),
    pinzaAmarilla: registrarMat(new THREE.MeshStandardMaterial({
      color: '#eab308',
      metalness: 0.45,
      roughness: 0.26
    })),
    neumatico: registrarMat(new THREE.MeshStandardMaterial({
      map: texNeumatico,
      roughness: 0.86,
      metalness: 0.04
    })),
    cristalExterior: registrarMat(new THREE.MeshPhysicalMaterial({
      color: '#122230',
      metalness: 0.08,
      roughness: 0.06,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
      side: THREE.DoubleSide
    })),
    cristalFaro: registrarMat(new THREE.MeshPhysicalMaterial({
      color: '#d8e8f8',
      metalness: 0.1,
      roughness: 0.05,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide
    })),
    carcasaFaro: registrarMat(new THREE.MeshStandardMaterial({
      color: '#0c1016',
      metalness: 0.5,
      roughness: 0.25,
      side: THREE.DoubleSide
    })),
    faroLED: registrarMat(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#dbeafe',
      emissiveIntensity: 1.7,
      roughness: 0.15,
      side: THREE.DoubleSide
    })),
    drlLED: registrarMat(new THREE.MeshStandardMaterial({
      color: '#f0f9ff',
      emissive: '#bae6fd',
      emissiveIntensity: 2.0,
      roughness: 0.15,
      side: THREE.DoubleSide
    })),
    pilotoRojo: registrarMat(new THREE.MeshStandardMaterial({
      color: '#7f1d1d',
      emissive: '#ef4444',
      emissiveIntensity: 1.2,
      roughness: 0.2,
      side: THREE.DoubleSide
    })),
    intermitenteIzq: registrarMat(new THREE.MeshStandardMaterial({
      color: '#452406',
      emissive: '#f59e0b',
      emissiveIntensity: 0.0,
      roughness: 0.25,
      side: THREE.DoubleSide
    })),
    intermitenteDer: registrarMat(new THREE.MeshStandardMaterial({
      color: '#452406',
      emissive: '#f59e0b',
      emissiveIntensity: 0.0,
      roughness: 0.25,
      side: THREE.DoubleSide
    })),
    matricula: registrarMat(new THREE.MeshStandardMaterial({
      map: texMatricula,
      roughness: 0.42,
      metalness: 0.08,
      side: THREE.FrontSide
    })),
    emblemaEstrella: registrarMat(new THREE.MeshStandardMaterial({
      map: texEstrella,
      metalness: 0.82,
      roughness: 0.22
    })),
    espejoRetrovisor: registrarMat(new THREE.MeshPhysicalMaterial({
      color: '#b8c8d8',
      metalness: 0.96,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03
    })),
    cueroNegro: registrarMat(new THREE.MeshStandardMaterial({
      color: '#1b1f26',
      roughness: 0.62,
      metalness: 0.06
    })),
    alcantara: registrarMat(new THREE.MeshStandardMaterial({
      color: '#181b21',
      roughness: 0.92,
      metalness: 0.02,
      side: THREE.DoubleSide
    })),
    cueroRombos: registrarMat(new THREE.MeshStandardMaterial({
      map: texCueroRombos,
      color: '#ffffff',
      roughness: 0.58,
      metalness: 0.05
    })),
    fibraCarbono: registrarMat(new THREE.MeshPhysicalMaterial({
      map: texCarbono,
      color: '#ffffff',
      metalness: 0.28,
      roughness: 0.25,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12
    })),
    ledAmbiente: registrarMat(new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 1.8,
      roughness: 0.2
    })),
    rojoAMG: registrarMat(new THREE.MeshStandardMaterial({
      color: '#dc2626',
      roughness: 0.42,
      metalness: 0.18
    })),
    pielOrganica: registrarMat(new THREE.MeshPhysicalMaterial({
      map: texPiel,
      color: '#ffffff',
      roughness: 0.64,
      metalness: 0.02,
      sheen: 0.28,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color('#f4c8ae')
    })),
    una: registrarMat(new THREE.MeshStandardMaterial({
      color: '#f2d3c4',
      roughness: 0.35,
      metalness: 0.05
    })),
    ropaConductor: registrarMat(new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.86,
      metalness: 0.02
    })),
    peloConductor: registrarMat(new THREE.MeshStandardMaterial({
      color: '#231914',
      roughness: 0.9
    })),
    esferaReloj: registrarMat(new THREE.MeshStandardMaterial({
      color: '#0c1522',
      emissive: '#38bdf8',
      emissiveIntensity: 0.7,
      roughness: 0.15
    }))
  };

  // =========================================================================
  // 1. PIVOTE DE SUSPENSIÓN (bodyPivot)
  // =========================================================================
  const bodyPivot = new THREE.Group();
  bodyPivot.name = 'BodySuspensionPivot';
  modelo.add(bodyPivot);

  // =========================================================================
  // 2. CARROCERÍA EXTERIOR PARAMÉTRICA CURVA Y HERMÉTICA
  // =========================================================================
  const exteriorGrupo = new THREE.Group();
  exteriorGrupo.name = 'CarroceriaExterior';
  bodyPivot.add(exteriorGrupo);

  const cristalesParaEspejo = [];
  const refCentro = new THREE.Vector3(0, 0.56, 0);

  // 2.1 Capó largo con powerdomes + morro + paragolpes delantero (1 superficie continua)
  const geoFront = registrarGeo(
    crearMallaParametrica((u, v) => evalFrontSurface(u * 2 - 1, v), 36, 26, refCentro)
  );
  const meshFront = conSombras(new THREE.Mesh(geoFront, materiales.pintura));
  meshFront.frustumCulled = false;
  exteriorGrupo.add(meshFront);

  // 2.2 Maletero fastback + spoiler + paragolpes trasero (1 superficie continua)
  const geoRear = registrarGeo(
    crearMallaParametrica((u, v) => evalRearSurface(u * 2 - 1, v), 32, 22, refCentro)
  );
  const meshRear = conSombras(new THREE.Mesh(geoRear, materiales.pintura));
  meshRear.frustumCulled = false;
  exteriorGrupo.add(meshRear);

  // 2.3 Costados esculpidos con recortes circulares reales (Aleta delantera + Aleta trasera)
  // La sección de puerta (Z_DOOR_REAR a Z_DOOR_FRONT) va en el pivote articulado con la MISMA ecuación.
  for (const s of [1, -1]) {
    // Aleta delantera (Z_DOOR_FRONT -> Z_FRONT)
    const geoAletaDel = registrarGeo(
      crearMallaParametrica(
        (u, v) => evalSidePoint(THREE.MathUtils.lerp(Z_DOOR_FRONT, Z_FRONT, u), v, s),
        28,
        10,
        refCentro
      )
    );
    const mAletaDel = conSombras(new THREE.Mesh(geoAletaDel, materiales.pintura));
    mAletaDel.frustumCulled = false;
    exteriorGrupo.add(mAletaDel);

    // Aleta trasera y hombros abombados (Z_REAR -> Z_DOOR_REAR)
    const geoAletaTras = registrarGeo(
      crearMallaParametrica(
        (u, v) => evalSidePoint(THREE.MathUtils.lerp(Z_REAR, Z_DOOR_REAR, u), v, s),
        28,
        10,
        refCentro
      )
    );
    const mAletaTras = conSombras(new THREE.Mesh(geoAletaTras, materiales.pintura));
    mAletaTras.frustumCulled = false;
    exteriorGrupo.add(mAletaTras);

    // Talonera inferior continua bajo la puerta
    const geoTalonera = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const z = THREE.MathUtils.lerp(Z_DOOR_REAR, Z_DOOR_FRONT, u);
          const yLow = yBottomBase(z);
          const yTop = yLow + 0.085;
          const y = THREE.MathUtils.lerp(yLow, yTop, v);
          const x = (evalSideX(z, y) + 0.006 * Math.sin(v * Math.PI)) * s;
          return new THREE.Vector3(x, y, z);
        },
        14,
        4,
        refCentro
      )
    );
    exteriorGrupo.add(conSombras(new THREE.Mesh(geoTalonera, materiales.negroPiano)));
  }

  // 2.4 Cierre hermético inferior: fondo plano paramétrico + mamparos inscritos + 4 fosos conformales
  const geoSueloPlano = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const z = THREE.MathUtils.lerp(Z_REAR + 0.06, Z_FRONT - 0.06, v);
        const y = yBottomBase(z) + 0.006;
        let maxHalfX = evalSideX(z, y) - 0.045;
        // Estrechamiento suave en la zona de las ruedas
        const dF = Math.abs(z - Z_FA);
        if (dF < R_ARCH_F + 0.08) {
          maxHalfX = Math.min(maxHalfX, 0.52);
        }
        const dR = Math.abs(z - Z_RA);
        if (dR < R_ARCH_R + 0.08) {
          maxHalfX = Math.min(maxHalfX, 0.49);
        }
        const x = (u * 2 - 1) * maxHalfX;
        return new THREE.Vector3(x, y, z);
      },
      12,
      30,
      new THREE.Vector3(0, 0.9, 0)
    )
  );
  exteriorGrupo.add(new THREE.Mesh(geoSueloPlano, materiales.fosoNegro));

  // Mamparos delantero (cortafuegos) y trasero (maletero) estrictamente inscritos
  for (const zMamparo of [0.60, -1.36]) {
    const geoMamparo = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const y = THREE.MathUtils.lerp(yBottomBase(zMamparo) + 0.01, yBelt(zMamparo) - 0.02, v);
          const xMax = Math.max(0.15, evalSideX(zMamparo, y) - 0.035);
          const p = new THREE.Vector3((u * 2 - 1) * xMax, y, zMamparo);
          return acotarVerticeInterno(p, 0.035, 0.02);
        },
        10,
        8,
        refCentro
      )
    );
    exteriorGrupo.add(new THREE.Mesh(geoMamparo, materiales.fosoNegro));
  }

  // 4 fosos interiores de paso de rueda conformales (cero huecos y cero bloques salientes)
  for (const s of [1, -1]) {
    exteriorGrupo.add(crearFosoRuedaConformal(Z_FA, R_ARCH_F, s, materiales.fosoNegro, registrarGeo));
    exteriorGrupo.add(crearFosoRuedaConformal(Z_RA, R_ARCH_R, s, materiales.fosoNegro, registrarGeo));
  }

  // 2.5 Techo abombado de doble curvatura, headliner, arcos continuos A-Techo-C y cristales
  const geoTecho = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const z = THREE.MathUtils.lerp(-0.74, 0.06, v);
        const prof = evalRoofProfile(z);
        const uu = u * 2 - 1;
        const x = uu * (prof.xEdge + 0.015);
        const y = THREE.MathUtils.lerp(prof.yCenter, prof.yEdge, uu * uu);
        return new THREE.Vector3(x, y, z);
      },
      18,
      14,
      refCentro
    )
  );
  exteriorGrupo.add(conSombras(new THREE.Mesh(geoTecho, materiales.pintura)));

  // Forro interior de techo (headliner en Alcántara oscura)
  const geoHeadliner = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const z = THREE.MathUtils.lerp(-0.72, 0.04, v);
        const prof = evalRoofProfile(z);
        const uu = u * 2 - 1;
        const x = uu * (prof.xEdge - 0.01);
        const y = THREE.MathUtils.lerp(prof.yCenter, prof.yEdge, uu * uu) - 0.022;
        return new THREE.Vector3(x, y, z);
      },
      14,
      10,
      refCentro
    )
  );
  exteriorGrupo.add(new THREE.Mesh(geoHeadliner, materiales.alcantara));

  // Arcos estructurales continuos (Pilar A -> Larguero techo -> Pilar C) enterrados en aletas
  for (const s of [1, -1]) {
    const ptsArco = [];
    // Nace enterrado dentro de la aleta delantera
    ptsArco.push(new THREE.Vector3((xBelt(0.68) - 0.055) * s, yBelt(0.68) - 0.03, 0.68));
    for (let i = 0; i <= 18; i++) {
      const z = THREE.MathUtils.lerp(Z_COWL, Z_REAR_GLASS_BASE, i / 18);
      const prof = evalRoofProfile(z);
      ptsArco.push(new THREE.Vector3(prof.xEdge * s, prof.yEdge - 0.008, z));
    }
    // Muere enterrado dentro de la aleta trasera
    ptsArco.push(new THREE.Vector3((xBelt(-1.64) - 0.065) * s, yBelt(-1.64) - 0.03, -1.64));

    const curvaArco = new THREE.CatmullRomCurve3(ptsArco);
    const geoArco = registrarGeo(new THREE.TubeGeometry(curvaArco, 36, 0.034, 10, false));
    exteriorGrupo.add(conSombras(new THREE.Mesh(geoArco, materiales.pintura)));

    // Pilar B estilizado en negro piano
    const pBTop = evalRoofProfile(-0.56);
    const curvaB = new THREE.CatmullRomCurve3([
      new THREE.Vector3((xBelt(-0.56) - 0.025) * s, yBelt(-0.56) - 0.02, -0.56),
      new THREE.Vector3(((xBelt(-0.56) + pBTop.xEdge) * 0.5) * s, (yBelt(-0.56) + pBTop.yEdge) * 0.5, -0.58),
      new THREE.Vector3(pBTop.xEdge * s, pBTop.yEdge - 0.01, -0.58)
    ]);
    exteriorGrupo.add(new THREE.Mesh(registrarGeo(new THREE.TubeGeometry(curvaB, 10, 0.022, 8, false)), materiales.negroPiano));

    // Ventanilla fija trasera lateral (entre pilar B y pilar C)
    const geoVentTras = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const z = THREE.MathUtils.lerp(-1.42, -0.58, u);
          const prof = evalRoofProfile(z);
          const yB = yBelt(z) - 0.005;
          const xB = (xBelt(z) - 0.02) * s;
          const yT = prof.yEdge - 0.01;
          const xT = prof.xEdge * s;
          return new THREE.Vector3(
            THREE.MathUtils.lerp(xB, xT, v),
            THREE.MathUtils.lerp(yB, yT, v),
            z
          );
        },
        12,
        4,
        refCentro
      )
    );
    const mVentT = new THREE.Mesh(geoVentTras, materiales.cristalExterior);
    cristalesParaEspejo.push(mVentT);
    exteriorGrupo.add(mVentT);
  }

  // Travesaños delantero y trasero del techo
  for (const zTr of [0.05, -0.72]) {
    const prof = evalRoofProfile(zTr);
    const curvaTr = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-prof.xEdge, prof.yEdge - 0.01, zTr),
      new THREE.Vector3(0, prof.yCenter - 0.008, zTr),
      new THREE.Vector3(prof.xEdge, prof.yEdge - 0.01, zTr)
    ]);
    exteriorGrupo.add(new THREE.Mesh(registrarGeo(new THREE.TubeGeometry(curvaTr, 16, 0.026, 8, false)), materiales.gomaJunta));
  }

  // Parabrisas curvo orgánico (z: 0.05 -> Z_COWL)
  const geoParabrisas = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const z = THREE.MathUtils.lerp(0.05, Z_COWL, v);
        const prof = evalRoofProfile(z);
        const uu = u * 2 - 1;
        const x = uu * (prof.xEdge - 0.005);
        const y = THREE.MathUtils.lerp(prof.yCenter, prof.yEdge, uu * uu) - 0.006;
        const zCurva = z + (1 - uu * uu) * 0.042 * Math.sin(v * Math.PI);
        return new THREE.Vector3(x, y, zCurva);
      },
      18,
      12,
      refCentro
    )
  );
  const meshParabrisas = new THREE.Mesh(geoParabrisas, materiales.cristalExterior);
  cristalesParaEspejo.push(meshParabrisas);
  exteriorGrupo.add(meshParabrisas);

  // Luneta trasera fastback curva (z: Z_REAR_GLASS_BASE -> -0.72)
  const geoLuneta = registrarGeo(
    crearMallaParametrica(
      (u, v) => {
        const z = THREE.MathUtils.lerp(Z_REAR_GLASS_BASE, -0.72, v);
        const prof = evalRoofProfile(z);
        const uu = u * 2 - 1;
        const x = uu * (prof.xEdge - 0.005);
        const y = THREE.MathUtils.lerp(prof.yCenter, prof.yEdge, uu * uu) - 0.006;
        return new THREE.Vector3(x, y, z);
      },
      16,
      12,
      refCentro
    )
  );
  const meshLuneta = new THREE.Mesh(geoLuneta, materiales.cristalExterior);
  cristalesParaEspejo.push(meshLuneta);
  exteriorGrupo.add(meshLuneta);

  // 2.6 Puertas articuladas derivadas de la MISMA ecuación paramétrica evalSidePoint()
  const espejosMeshes = [];
  function crearPuertaAMG(s) {
    const pivote = new THREE.Group();
    pivote.name = s > 0 ? 'PuertaIzq' : 'PuertaDer';
    const xHinge = evalSideX(Z_DOOR_FRONT, 0.50) * s;
    pivote.position.set(xHinge, 0.50, Z_DOOR_FRONT);

    // Chapa exterior de puerta (coordenadas locales respecto a la bisagra)
    const geoPanel = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const z = THREE.MathUtils.lerp(Z_DOOR_REAR, Z_DOOR_FRONT, u);
          const yLow = yBottomBase(z) + 0.075;
          const yHigh = yBelt(z);
          const y = THREE.MathUtils.lerp(yLow, yHigh, v);
          const x = evalSideX(z, y) * s;
          return new THREE.Vector3(x - xHinge, y - 0.50, z - Z_DOOR_FRONT);
        },
        18,
        10,
        new THREE.Vector3(-xHinge, 0.05, -0.55)
      )
    );
    const panel = conSombras(new THREE.Mesh(geoPanel, materiales.pintura));
    pivote.add(panel);

    // Panel interior tapizado de puerta + tira LED ambiental + altavoz Burmester
    if (conInteriorDetallado) {
      const geoPanelInt = registrarGeo(
        crearMallaParametrica(
          (u, v) => {
            const z = THREE.MathUtils.lerp(Z_DOOR_REAR + 0.03, Z_DOOR_FRONT - 0.03, u);
            const yLow = yBottomBase(z) + 0.14;
            const yHigh = yBelt(z) - 0.025;
            const y = THREE.MathUtils.lerp(yLow, yHigh, v);
            const x = (evalSideX(z, y) - 0.07) * s;
            return new THREE.Vector3(x - xHinge, y - 0.50, z - Z_DOOR_FRONT);
          },
          10,
          6,
          new THREE.Vector3(-xHinge, 0.05, -0.55)
        )
      );
      pivote.add(new THREE.Mesh(geoPanelInt, materiales.cueroNegro));

      const ledPuerta = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.012, 0.010, 0.84)),
        materiales.ledAmbiente
      );
      ledPuerta.position.set(-s * 0.068, 0.21, -0.54);
      pivote.add(ledPuerta);

      const altavoz = new THREE.Mesh(
        registrarGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 16)),
        materiales.aluminioPulido
      );
      altavoz.rotation.z = Math.PI / 2;
      altavoz.position.set(-s * 0.068, -0.05, -0.26);
      pivote.add(altavoz);
    }

    // Manilla exterior enrasada cromada
    const manilla = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.022, 0.026, 0.15)),
      materiales.cromo
    );
    manilla.position.set(s * 0.024, 0.22, -0.82);
    pivote.add(manilla);

    // Ventanilla sin marco de puerta
    const geoCristalP = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const z = THREE.MathUtils.lerp(Z_DOOR_REAR + 0.01, Z_DOOR_FRONT - 0.06, u);
          const prof = evalRoofProfile(z);
          const yB = yBelt(z) - 0.008;
          const xB = (xBelt(z) - 0.02) * s;
          const yT = prof.yEdge - 0.012;
          const xT = prof.xEdge * s;
          return new THREE.Vector3(
            THREE.MathUtils.lerp(xB, xT, v) - xHinge,
            THREE.MathUtils.lerp(yB, yT, v) - 0.50,
            z - Z_DOOR_FRONT
          );
        },
        14,
        4,
        new THREE.Vector3(-xHinge, 0.5, -0.55)
      )
    );
    const cristalP = new THREE.Mesh(geoCristalP, materiales.cristalExterior);
    cristalesParaEspejo.push(cristalP);
    pivote.add(cristalP);

    // Retrovisor exterior aerodinámico bicolor con intermitente LED y espejo reflectante
    const espejoGrp = new THREE.Group();
    espejoGrp.position.set(s * 0.01, 0.305, -0.20);

    const soporte = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.016, 0.022, 0.095, 10)),
      materiales.negroPiano
    );
    soporte.position.set(s * 0.042, 0.015, 0);
    soporte.rotation.z = -s * 1.15;
    espejoGrp.add(soporte);

    const carcasa = conSombras(
      new THREE.Mesh(registrarGeo(new THREE.SphereGeometry(0.082, 16, 12)), materiales.pintura)
    );
    carcasa.scale.set(1.22, 0.62, 0.72);
    carcasa.position.set(s * 0.135, 0.042, -0.02);
    espejoGrp.add(carcasa);

    // Intermitente LED lateral en la carcasa
    const tiraInterm = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.11, 0.010, 0.012)),
      s > 0 ? materiales.intermitenteIzq : materiales.intermitenteDer
    );
    tiraInterm.position.set(s * 0.145, 0.042, 0.036);
    tiraInterm.rotation.y = -s * 0.22;
    espejoGrp.add(tiraInterm);

    // Cristal de espejo reflectante orientado hacia el conductor (-Z)
    const caraEspejo = new THREE.Mesh(
      registrarGeo(new THREE.PlaneGeometry(0.145, 0.076)),
      materiales.espejoRetrovisor
    );
    caraEspejo.position.set(s * 0.135, 0.042, -0.078);
    caraEspejo.rotation.y = Math.PI - s * 0.14;
    espejosMeshes.push(caraEspejo);
    espejoGrp.add(caraEspejo);

    pivote.add(espejoGrp);
    return pivote;
  }

  const puertaIzq = crearPuertaAMG(1);
  const puertaDer = crearPuertaAMG(-1);
  exteriorGrupo.add(puertaIzq, puertaDer);

  // 2.7 Parrilla Panamericana AMG + Estrella 3D + Faros conformales + Pilotos conformales + Escapes
  // Respaldo oscuro de la parrilla estrictamente inscrito
  const geoParrillaBack = registrarGeo(
    crearParcheConformal(evalFrontSurface, -0.44, 0.44, 0.785, 0.945, 16, 6, 0.004, refCentro)
  );
  exteriorGrupo.add(new THREE.Mesh(geoParrillaBack, materiales.fosoNegro));

  // Marco cromado de la parrilla + 13 lamas verticales Panamericana
  for (let i = -6; i <= 6; i++) {
    const uLama = (i / 6) * 0.41;
    const ptsLama = [];
    for (let k = 0; k <= 5; k++) {
      const vL = THREE.MathUtils.lerp(0.79, 0.94, k / 5);
      const p = evalFrontSurface(uLama, vL);
      p.z += 0.014;
      ptsLama.push(p);
    }
    const curvaLama = new THREE.CatmullRomCurve3(ptsLama);
    exteriorGrupo.add(
      new THREE.Mesh(registrarGeo(new THREE.TubeGeometry(curvaLama, 8, 0.0055, 6, false)), materiales.cromo)
    );
  }

  // Estrella Mercedes 3D en el centro de la parrilla
  const centroParrilla = evalFrontSurface(0, 0.855);
  const emblemaDel = new THREE.Group();
  emblemaDel.position.set(0, centroParrilla.y, centroParrilla.z + 0.022);
  const aroEstrella = new THREE.Mesh(registrarGeo(new THREE.TorusGeometry(0.072, 0.007, 10, 28)), materiales.cromo);
  const discoEstrella = new THREE.Mesh(registrarGeo(new THREE.CircleGeometry(0.068, 22)), materiales.fosoNegro);
  discoEstrella.position.z = -0.004;
  emblemaDel.add(aroEstrella, discoEstrella);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const punta = new THREE.Mesh(registrarGeo(new THREE.ConeGeometry(0.012, 0.068, 4)), materiales.cromo);
    punta.position.set(Math.sin(a) * 0.034, Math.cos(a) * 0.034, 0.003);
    punta.rotation.z = -a;
    emblemaDel.add(punta);
  }
  exteriorGrupo.add(emblemaDel);

  // Splitter delantero en negro piano
  const geoSplitter = registrarGeo(
    crearParcheConformal(evalFrontSurface, -0.88, 0.88, 0.96, 1.0, 20, 3, 0.018, refCentro)
  );
  exteriorGrupo.add(new THREE.Mesh(geoSplitter, materiales.negroPiano));

  // Faros delanteros conformales (carcasa ahumada + DRL boomerang + 2 proyectores LED + tulipa)
  for (const s of [1, -1]) {
    const u0 = s > 0 ? 0.50 : -0.88;
    const u1 = s > 0 ? 0.88 : -0.50;
    const geoCarcasa = registrarGeo(
      crearParcheConformal(evalFrontSurface, u0, u1, 0.64, 0.77, 12, 6, 0.004, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoCarcasa, materiales.carcasaFaro));

    // Ceja DRL luminosa en boomerang
    const geoDRL = registrarGeo(
      crearParcheConformal(evalFrontSurface, u0 + 0.02, u1 - 0.02, 0.655, 0.678, 12, 2, 0.009, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoDRL, materiales.drlLED));

    // 2 proyectores LED principales conformales
    for (const fProj of [0.35, 0.68]) {
      const uP = THREE.MathUtils.lerp(u0, u1, fProj);
      const pProj = evalFrontSurface(uP, 0.715);
      const proj = new THREE.Mesh(registrarGeo(new THREE.SphereGeometry(0.026, 12, 10)), materiales.faroLED);
      proj.scale.set(1.2, 0.78, 0.5);
      proj.position.copy(pProj).add(new THREE.Vector3(s * 0.008, 0.004, 0.009));
      exteriorGrupo.add(proj);
    }

    // Intermitente delantero conformal
    const geoIntF = registrarGeo(
      crearParcheConformal(evalFrontSurface, u0 + 0.04, u1 - 0.04, 0.742, 0.762, 10, 2, 0.009, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoIntF, s > 0 ? materiales.intermitenteIzq : materiales.intermitenteDer));

    // Tulipa cristal transparente protectora
    const geoTulipa = registrarGeo(
      crearParcheConformal(evalFrontSurface, u0, u1, 0.635, 0.775, 12, 6, 0.013, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoTulipa, materiales.cristalFaro));
  }

  // Pilotos traseros AMG conformales (finos horizontales + intermitentes + difusor + 4 escapes)
  for (const s of [1, -1]) {
    const u0 = s > 0 ? 0.34 : -0.88;
    const u1 = s > 0 ? 0.88 : -0.34;
    const geoPilotoFondo = registrarGeo(
      crearParcheConformal(evalRearSurface, u0, u1, 0.56, 0.65, 14, 4, 0.004, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoPilotoFondo, materiales.carcasaFaro));

    const geoPilotoLED = registrarGeo(
      crearParcheConformal(evalRearSurface, u0 + 0.02, u1 - 0.02, 0.578, 0.618, 14, 3, 0.009, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoPilotoLED, materiales.pilotoRojo));

    const geoIntR = registrarGeo(
      crearParcheConformal(evalRearSurface, u0 + 0.04, u1 - 0.04, 0.625, 0.642, 12, 2, 0.009, refCentro)
    );
    exteriorGrupo.add(new THREE.Mesh(geoIntR, s > 0 ? materiales.intermitenteIzq : materiales.intermitenteDer));
  }

  // Difusor trasero conformal + 4 salidas de escape cromadas AMG
  const geoDifusor = registrarGeo(
    crearParcheConformal(evalRearSurface, -0.78, 0.78, 0.84, 1.0, 20, 5, 0.012, refCentro)
  );
  exteriorGrupo.add(new THREE.Mesh(geoDifusor, materiales.negroPiano));

  const geoEscape = registrarGeo(new THREE.CylinderGeometry(0.040, 0.042, 0.14, 16, 1, true));
  geoEscape.rotateX(Math.PI / 2);
  const geoEscapeInt = registrarGeo(new THREE.CircleGeometry(0.036, 14));
  for (const ex of [-0.56, -0.45, 0.45, 0.56]) {
    const pEsc = evalRearSurface(ex / xBelt(Z_REAR + 0.08), 0.92);
    const tubo = new THREE.Mesh(geoEscape, materiales.cromo);
    tubo.position.set(ex, pEsc.y + 0.01, pEsc.z - 0.015);
    const fondoTubo = new THREE.Mesh(geoEscapeInt, materiales.fosoNegro);
    fondoTubo.position.set(ex, pEsc.y + 0.01, pEsc.z - 0.05);
    fondoTubo.rotation.y = Math.PI;
    exteriorGrupo.add(tubo, fondoTubo);
  }

  // Estrella trasera centrada en la tapa del maletero
  const pEstTras = evalRearSurface(0, 0.60);
  const estTras = new THREE.Mesh(registrarGeo(new THREE.CircleGeometry(0.048, 20)), materiales.emblemaEstrella);
  estTras.position.set(0, pEstTras.y, pEstTras.z - 0.012);
  estTras.rotation.y = Math.PI;
  exteriorGrupo.add(estTras);

  // Matrículas delantera y trasera correctamente orientadas (FrontSide, E a la izquierda)
  const geoPlaca = registrarGeo(new THREE.PlaneGeometry(0.50, 0.108));
  const geoPortaPlaca = registrarGeo(new THREE.BoxGeometry(0.52, 0.122, 0.014));

  const pMatDel = evalFrontSurface(0, 0.93);
  const portaDel = new THREE.Mesh(geoPortaPlaca, materiales.negroPiano);
  portaDel.position.set(0, pMatDel.y, pMatDel.z + 0.014);
  const placaDel = new THREE.Mesh(geoPlaca, materiales.matricula);
  placaDel.position.set(0, pMatDel.y, pMatDel.z + 0.023);
  placaDel.rotation.y = 0;
  exteriorGrupo.add(portaDel, placaDel);

  const pMatTras = evalRearSurface(0, 0.77);
  const portaTras = new THREE.Mesh(geoPortaPlaca, materiales.negroPiano);
  portaTras.position.set(0, pMatTras.y, pMatTras.z - 0.014);
  const placaTras = new THREE.Mesh(geoPlaca, materiales.matricula);
  placaTras.position.set(0, pMatTras.y, pMatTras.z - 0.023);
  placaTras.rotation.y = Math.PI;
  exteriorGrupo.add(portaTras, placaTras);

  // =========================================================================
  // 3. RIG DE RUEDAS CON GEOMETRÍA ACKERMAN
  // =========================================================================
  const halfTrack = MERCEDES_AMG_GT_SPECS.trackWidth * 0.5;
  const wheelFL = crearUnidadRuedaAMG(1, true, materiales, registrarGeo);
  wheelFL.steerPivot.position.set(halfTrack, Y_WHEEL_C, Z_FA);
  const wheelFR = crearUnidadRuedaAMG(-1, true, materiales, registrarGeo);
  wheelFR.steerPivot.position.set(-halfTrack, Y_WHEEL_C, Z_FA);
  const wheelRL = crearUnidadRuedaAMG(1, false, materiales, registrarGeo);
  wheelRL.steerPivot.position.set(halfTrack, Y_WHEEL_C, Z_RA);
  const wheelRR = crearUnidadRuedaAMG(-1, false, materiales, registrarGeo);
  wheelRR.steerPivot.position.set(-halfTrack, Y_WHEEL_C, Z_RA);

  const ruedas = { FL: wheelFL, FR: wheelFR, RL: wheelRL, RR: wheelRR };
  Object.values(ruedas).forEach((w) => {
    w.rigHelper.visible = mostrarRigDebug;
    modelo.add(w.steerPivot);
  });

  // =========================================================================
  // 4. INTERIOR 2+2 MERCEDES-AMG WIDESCREEN (Agrupado para LOD)
  // =========================================================================
  const interiorGrupo = new THREE.Group();
  interiorGrupo.name = 'InteriorDetallado';
  bodyPivot.add(interiorGrupo);

  let steeringWheelPivot = null;
  let gripLeft = null;
  let gripRight = null;
  let wristTargetLeft = null;
  let wristTargetRight = null;

  if (conInteriorDetallado) {
    // Moqueta y alfombrillas con ribete rojo AMG
    const sueloInt = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(1.36, 0.025, 1.88)),
      materiales.alcantara
    );
    sueloInt.position.set(0, 0.21, -0.34);
    interiorGrupo.add(sueloInt);

    for (const sx of [0.39, -0.39]) {
      const alfombra = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.42, 0.012, 0.62)),
        materiales.cueroNegro
      );
      alfombra.position.set(sx, 0.228, 0.14);
      const ribete = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.435, 0.008, 0.635)),
        materiales.rojoAMG
      );
      ribete.position.set(sx, 0.225, 0.14);
      interiorGrupo.add(ribete, alfombra);
    }

    // Pedales deportivos AMG en aluminio cepillado (lado conductor x = +0.39)
    const pedalAcel = new THREE.Mesh(registrarGeo(new THREE.BoxGeometry(0.055, 0.13, 0.014)), materiales.aluminioPulido);
    pedalAcel.position.set(0.28, 0.34, 0.50);
    pedalAcel.rotation.x = -0.38;
    const pedalFreno = new THREE.Mesh(registrarGeo(new THREE.BoxGeometry(0.095, 0.075, 0.016)), materiales.aluminioPulido);
    pedalFreno.position.set(0.40, 0.37, 0.49);
    pedalFreno.rotation.x = -0.32;
    interiorGrupo.add(pedalAcel, pedalFreno);

    // 4.1 Salpicadero curvo tipo ala en cuero Nappa (Parabrisas > Salpicadero > Cuadro > Volante)
    const geoDash = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const uu = u * 2 - 1;
          const x = uu * 0.72;
          const z = THREE.MathUtils.lerp(0.28, 0.60, v) - uu * uu * 0.055;
          const archDash = Math.sin(v * Math.PI) * 0.032;
          const visorBump = Math.exp(-Math.pow((x - 0.39) / 0.22, 2)) * Math.sin(v * Math.PI) * 0.048;
          const y = THREE.MathUtils.lerp(0.755, 0.795, v) + archDash + visorBump;
          return new THREE.Vector3(x, y, z);
        },
        24,
        10,
        new THREE.Vector3(0, 0.55, 0.42)
      )
    );
    interiorGrupo.add(new THREE.Mesh(geoDash, materiales.cueroNegro));

    // Frente esculpido del salpicadero en fibra de carbono + tira LED ambiental cian
    const geoDashFront = registrarGeo(
      crearMallaParametrica(
        (u, v) => {
          const uu = u * 2 - 1;
          const x = uu * 0.71;
          const zTop = 0.28 - uu * uu * 0.055;
          const y = THREE.MathUtils.lerp(0.61, 0.76, v);
          const z = zTop + (1 - v) * 0.065;
          return new THREE.Vector3(x, y, z);
        },
        20,
        6,
        new THREE.Vector3(0, 0.65, 0.45)
      )
    );
    interiorGrupo.add(new THREE.Mesh(geoDashFront, materiales.fibraCarbono));

    // Tira LED ambiental cian a todo lo ancho del salpicadero
    const ptsLedDash = [];
    for (let i = 0; i <= 14; i++) {
      const uu = (i / 14) * 2 - 1;
      ptsLedDash.push(new THREE.Vector3(uu * 0.69, 0.732, 0.276 - uu * uu * 0.055));
    }
    interiorGrupo.add(
      new THREE.Mesh(
        registrarGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsLedDash), 24, 0.0055, 6, false)),
        materiales.ledAmbiente
      )
    );

    // 4 salidas de aire tipo turbina AMG con aro LED y aspas
    const geoTurbinaAro = registrarGeo(new THREE.TorusGeometry(0.036, 0.0055, 8, 20));
    const geoTurbinaLED = registrarGeo(new THREE.TorusGeometry(0.030, 0.0028, 6, 18));
    const geoTurbinaCentro = registrarGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 10));
    geoTurbinaCentro.rotateX(Math.PI / 2);
    for (const tx of [-0.58, -0.10, 0.04, 0.62]) {
      const uu = tx / 0.72;
      const tz = 0.278 - uu * uu * 0.055;
      const turb = new THREE.Group();
      turb.position.set(tx, 0.695, tz);
      turb.add(
        new THREE.Mesh(geoTurbinaAro, materiales.cromo),
        new THREE.Mesh(geoTurbinaLED, materiales.ledAmbiente),
        new THREE.Mesh(geoTurbinaCentro, materiales.aluminioPulido)
      );
      interiorGrupo.add(turb);
    }

    // 4.2 Cuadro digital HD 12.3" AMG Supersport (100 % visible detrás del volante)
    const marcoCuadro = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.32, 0.102, 0.016)),
      materiales.negroPiano
    );
    marcoCuadro.position.set(0.39, 0.805, 0.345);
    marcoCuadro.rotation.x = 0.12;
    const matCuadro = registrarMat(new THREE.MeshStandardMaterial({
      map: cuadroDigital.tex,
      emissiveMap: cuadroDigital.tex,
      emissive: '#ffffff',
      emissiveIntensity: 0.92,
      roughness: 0.14
    }));
    const caraCuadro = new THREE.Mesh(registrarGeo(new THREE.PlaneGeometry(0.305, 0.090)), matCuadro);
    caraCuadro.position.set(0.39, 0.805, 0.335);
    caraCuadro.rotation.x = 0.12;
    caraCuadro.rotation.y = Math.PI;
    interiorGrupo.add(marcoCuadro, caraCuadro);

    // Pantalla central flotante MBUX
    const marcoMBUX = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.28, 0.175, 0.016)),
      materiales.negroPiano
    );
    marcoMBUX.position.set(0, 0.805, 0.295);
    marcoMBUX.rotation.x = 0.10;
    const matMBUX = registrarMat(new THREE.MeshStandardMaterial({
      map: texMBUX,
      emissiveMap: texMBUX,
      emissive: '#ffffff',
      emissiveIntensity: 0.82,
      roughness: 0.14
    }));
    const caraMBUX = new THREE.Mesh(registrarGeo(new THREE.PlaneGeometry(0.266, 0.162)), matMBUX);
    caraMBUX.position.set(0, 0.805, 0.285);
    caraMBUX.rotation.x = 0.10;
    caraMBUX.rotation.y = Math.PI;
    interiorGrupo.add(marcoMBUX, caraMBUX);

    // 4.3 Consola central inclinada AMG V8 (8 botones + Start/Stop + touchpad + apoyabrazos)
    const consolaBase = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.27, 0.34, 1.05)),
      materiales.cueroNegro
    );
    consolaBase.position.set(0, 0.42, -0.08);
    interiorGrupo.add(consolaBase);

    const rampaConsola = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.24, 0.024, 0.46)),
      materiales.fibraCarbono
    );
    rampaConsola.position.set(0, 0.615, 0.14);
    rampaConsola.rotation.x = 0.36;
    interiorGrupo.add(rampaConsola);

    // 8 interruptores V8 (4 izquierda, 4 derecha) + botón rojo ENGINE START/STOP
    const geoBtnV8 = registrarGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10));
    for (let i = 0; i < 4; i++) {
      for (const bx of [-0.072, 0.072]) {
        const btn = new THREE.Mesh(geoBtnV8, materiales.aluminioPulido);
        btn.position.set(bx, 0.655 - i * 0.026, 0.25 - i * 0.068);
        btn.rotation.x = 0.36;
        interiorGrupo.add(btn);
      }
    }
    const btnStart = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 14)),
      materiales.rojoAMG
    );
    btnStart.position.set(0, 0.635, 0.18);
    btnStart.rotation.x = 0.36;
    interiorGrupo.add(btnStart);

    // Touchpad central + apoyabrazos delantero en cuero
    const touchpad = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.095, 0.016, 0.115)),
      materiales.negroPiano
    );
    touchpad.position.set(0, 0.595, -0.08);
    const apoyabrazos = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.24, 0.065, 0.34)),
      materiales.cueroNegro
    );
    apoyabrazos.position.set(0, 0.60, -0.38);
    interiorGrupo.add(touchpad, apoyabrazos);

    // 4.4 Columna de dirección + Volante AMG Performance achatado abajo con Drive Unit y levas
    const columnaDir = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.036, 0.044, 0.20, 12)),
      materiales.cueroNegro
    );
    columnaDir.position.set(0.39, 0.745, 0.245);
    columnaDir.rotation.x = Math.PI / 2 - 0.30;
    interiorGrupo.add(columnaDir);

    steeringWheelPivot = new THREE.Group();
    steeringWheelPivot.name = 'VolanteAMG';
    steeringWheelPivot.position.set(0.39, 0.772, 0.145);
    steeringWheelPivot.rotation.x = -0.30;

    const wheelR = 0.168;
    // Aro deportivo AMG achatado en la parte inferior
    const ptsAro = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      let ax = Math.cos(a) * wheelR;
      let ay = Math.sin(a) * wheelR;
      if (ay < -wheelR * 0.82) ay = -wheelR * 0.82;
      ptsAro.push(new THREE.Vector3(ax, ay, 0));
    }
    const curvaAro = new THREE.CatmullRomCurve3(ptsAro, true);
    steeringWheelPivot.add(
      new THREE.Mesh(registrarGeo(new THREE.TubeGeometry(curvaAro, 44, 0.020, 10, true)), materiales.cueroNegro)
    );

    // Marca roja a las 12 en punto
    const marca12 = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.022, 0.044, 0.044)),
      materiales.rojoAMG
    );
    marca12.position.set(0, wheelR, 0);
    steeringWheelPivot.add(marca12);

    // Núcleo airbag + estrella Mercedes central
    const nucleo = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.058, 0.054, 0.042, 18)),
      materiales.cueroNegro
    );
    nucleo.rotation.x = Math.PI / 2;
    const estrellaVol = new THREE.Mesh(
      registrarGeo(new THREE.CircleGeometry(0.032, 18)),
      materiales.emblemaEstrella
    );
    estrellaVol.position.z = -0.023;
    estrellaVol.rotation.y = Math.PI;
    steeringWheelPivot.add(nucleo, estrellaVol);

    // Radios dobles AMG + 2 diales satélite AMG Drive Unit + levas metálicas
    const geoRadioH = registrarGeo(new THREE.BoxGeometry(0.115, 0.022, 0.015));
    const rIzq = new THREE.Mesh(geoRadioH, materiales.aluminioPulido);
    rIzq.position.set(0.095, 0.006, 0);
    const rDer = new THREE.Mesh(geoRadioH, materiales.aluminioPulido);
    rDer.position.set(-0.095, 0.006, 0);
    const rInf = new THREE.Mesh(registrarGeo(new THREE.BoxGeometry(0.036, 0.105, 0.015)), materiales.aluminioPulido);
    rInf.position.set(0, -0.088, 0);
    steeringWheelPivot.add(rIzq, rDer, rInf);

    // Diales satélite AMG Drive Unit
    const geoDial = registrarGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.016, 14));
    geoDial.rotateX(Math.PI / 2);
    const dIzq = new THREE.Mesh(geoDial, materiales.rojoAMG);
    dIzq.position.set(0.068, -0.052, -0.016);
    const dDer = new THREE.Mesh(geoDial, materiales.negroPiano);
    dDer.position.set(-0.068, -0.052, -0.016);
    steeringWheelPivot.add(dIzq, dDer);

    // Levas de cambio tras el volante
    const geoLeva = registrarGeo(new THREE.BoxGeometry(0.032, 0.078, 0.008));
    for (const sx of [0.105, -0.105]) {
      const leva = new THREE.Mesh(geoLeva, materiales.aluminioPulido);
      leva.position.set(sx, 0.035, 0.028);
      steeringWheelPivot.add(leva);
    }

    // Puntos de agarre exactos a las 9 (+X) y las 3 (-X)
    gripLeft = new THREE.Object3D();
    gripLeft.position.set(wheelR, 0.005, -0.006);
    gripRight = new THREE.Object3D();
    gripRight.position.set(-wheelR, 0.005, -0.006);
    steeringWheelPivot.add(gripLeft, gripRight);
    interiorGrupo.add(steeringWheelPivot);

    // 4.5 Retrovisor interior sin marco con espejo reflectante orientado al piloto
    const retroIntGrp = new THREE.Group();
    retroIntGrp.position.set(0, 1.135, 0.21);
    const talloRetro = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.009, 0.011, 0.08, 8)),
      materiales.negroPiano
    );
    talloRetro.position.set(0, 0.045, 0.02);
    talloRetro.rotation.x = 0.35;
    const cuerpoRetro = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.225, 0.058, 0.018)),
      materiales.negroPiano
    );
    const espejoInt = new THREE.Mesh(
      registrarGeo(new THREE.PlaneGeometry(0.215, 0.050)),
      materiales.espejoRetrovisor
    );
    espejoInt.position.z = -0.0105;
    espejoInt.rotation.y = Math.PI - 0.14; // Ligero giro hacia el conductor (+X)
    espejosMeshes.push(espejoInt);
    retroIntGrp.add(talloRetro, cuerpoRetro, espejoInt);
    interiorGrupo.add(retroIntGrp);

    // 4.6 Asientos delanteros AMG Performance Bucket (rombos Nappa + carcasa carbono + cinturón rojo)
    function crearAsientoDelanteroAMG(sx) {
      const seat = new THREE.Group();
      seat.position.set(sx, 0.25, -0.22);

      // Banqueta contorneada con soporte de muslos
      const geoBanq = registrarGeo(
        crearMallaParametrica(
          (u, v) => {
            const uu = u * 2 - 1;
            const x = uu * 0.225;
            const z = THREE.MathUtils.lerp(-0.22, 0.26, v);
            const bolster = Math.pow(Math.abs(uu), 2.4) * 0.055;
            const thighLift = Math.pow(v, 1.8) * 0.032;
            const y = 0.085 + bolster + thighLift;
            return new THREE.Vector3(x, y, z);
          },
          14,
          10,
          new THREE.Vector3(0, 0.0, 0)
        )
      );
      seat.add(new THREE.Mesh(geoBanq, materiales.cueroRombos));

      // Base lateral oscura del cojín
      const baseCojin = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.44, 0.075, 0.46)),
        materiales.cueroNegro
      );
      baseCojin.position.set(0, 0.055, 0.02);
      seat.add(baseCojin);

      // Respaldo esculpido AMG con pétalos laterales y reposacabezas integrado
      const geoRespFront = registrarGeo(
        crearMallaParametrica(
          (u, v) => {
            const uu = u * 2 - 1;
            // Se estrecha en la zona del reposacabezas integrado (v > 0.78)
            const widthFactor = v > 0.74 ? THREE.MathUtils.lerp(1.0, 0.56, (v - 0.74) / 0.26) : 1.0 - Math.sin(v * Math.PI) * 0.05;
            const x = uu * 0.23 * widthFactor;
            const y = THREE.MathUtils.lerp(0.10, 0.84, v);
            const reclineZ = -0.18 - v * 0.16;
            const wingCurve = Math.pow(Math.abs(uu), 2.1) * 0.065 * (1 - smoothstep(0.70, 0.95, v));
            const z = reclineZ + wingCurve;
            return new THREE.Vector3(x, y, z);
          },
          16,
          16,
          new THREE.Vector3(0, 0.45, -0.35)
        )
      );
      seat.add(new THREE.Mesh(geoRespFront, materiales.cueroRombos));

      // Carcasa trasera curva en fibra de carbono
      const geoRespShell = registrarGeo(
        crearMallaParametrica(
          (u, v) => {
            const uu = u * 2 - 1;
            const widthFactor = v > 0.74 ? THREE.MathUtils.lerp(1.0, 0.56, (v - 0.74) / 0.26) : 1.0;
            const x = uu * 0.235 * widthFactor;
            const y = THREE.MathUtils.lerp(0.09, 0.845, v);
            const z = -0.235 - v * 0.16 - (1 - uu * uu) * 0.028;
            return new THREE.Vector3(x, y, z);
          },
          14,
          14,
          new THREE.Vector3(0, 0.45, -0.15)
        )
      );
      seat.add(new THREE.Mesh(geoRespShell, materiales.fibraCarbono));

      // Abertura pasacinturones en aluminio cepillado bajo el reposacabezas
      const pasacint = new THREE.Mesh(
        registrarGeo(new THREE.TorusGeometry(0.038, 0.008, 8, 18)),
        materiales.aluminioPulido
      );
      pasacint.scale.set(1.5, 0.65, 1);
      pasacint.position.set(0, 0.67, -0.295);
      pasacint.rotation.x = -0.22;
      seat.add(pasacint);

      // Cinturón de seguridad rojo AMG
      const bandaRoja = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.036, 0.46, 0.008)),
        materiales.rojoAMG
      );
      bandaRoja.position.set(sx > 0 ? 0.16 : -0.16, 0.46, -0.21);
      bandaRoja.rotation.x = -0.24;
      bandaRoja.rotation.z = sx > 0 ? 0.28 : -0.28;
      seat.add(bandaRoja);

      return seat;
    }

    interiorGrupo.add(crearAsientoDelanteroAMG(0.39), crearAsientoDelanteroAMG(-0.39));

    // 4.7 Plazas traseras deportivas 2+2 inscritas bajo el techo fastback + consola divisoria
    for (const rx of [0.35, -0.35]) {
      const rearSeat = new THREE.Group();
      rearSeat.position.set(rx, 0.25, -0.88);

      const geoBanqR = registrarGeo(
        crearMallaParametrica(
          (u, v) => {
            const uu = u * 2 - 1;
            const x = uu * 0.215;
            const z = THREE.MathUtils.lerp(-0.18, 0.19, v);
            const bolster = Math.pow(Math.abs(uu), 2.3) * 0.042;
            const y = 0.095 + bolster + v * 0.025;
            return new THREE.Vector3(x, y, z);
          },
          12,
          8,
          new THREE.Vector3(0, 0, 0)
        )
      );
      rearSeat.add(new THREE.Mesh(geoBanqR, materiales.cueroRombos));

      const geoRespR = registrarGeo(
        crearMallaParametrica(
          (u, v) => {
            const uu = u * 2 - 1;
            const wf = v > 0.72 ? THREE.MathUtils.lerp(1.0, 0.62, (v - 0.72) / 0.28) : 1.0;
            const x = uu * 0.21 * wf;
            const y = THREE.MathUtils.lerp(0.11, 0.65, v);
            const z = -0.16 - v * 0.16 + Math.pow(Math.abs(uu), 2.1) * 0.048;
            return new THREE.Vector3(x, y, z);
          },
          12,
          12,
          new THREE.Vector3(0, 0.35, -0.35)
        )
      );
      rearSeat.add(new THREE.Mesh(geoRespR, materiales.cueroRombos));
      interiorGrupo.add(rearSeat);
    }

    // Consola divisoria trasera 2+2 (doble posavasos + aireadores + apoyabrazos)
    const consolaTras = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(0.21, 0.26, 0.56)),
      materiales.cueroNegro
    );
    consolaTras.position.set(0, 0.38, -0.90);
    interiorGrupo.add(consolaTras);

    for (const cz of [-0.74, -0.84]) {
      const vaso = new THREE.Mesh(
        registrarGeo(new THREE.TorusGeometry(0.032, 0.005, 8, 16)),
        materiales.aluminioPulido
      );
      vaso.rotation.x = Math.PI / 2;
      vaso.position.set(0, 0.514, cz);
      interiorGrupo.add(vaso);
    }

    // Paneles laterales traseros con altavoces Burmester y luz ambiental + bandeja trasera
    for (const s of [1, -1]) {
      const panelLatR = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.045, 0.42, 0.74)),
        materiales.cueroNegro
      );
      panelLatR.position.set(s * 0.66, 0.54, -0.92);
      const ledLatR = new THREE.Mesh(
        registrarGeo(new THREE.BoxGeometry(0.012, 0.010, 0.66)),
        materiales.ledAmbiente
      );
      ledLatR.position.set(s * 0.635, 0.68, -0.92);
      const spkR = new THREE.Mesh(
        registrarGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 14)),
        materiales.aluminioPulido
      );
      spkR.rotation.z = Math.PI / 2;
      spkR.position.set(s * 0.634, 0.52, -0.86);
      interiorGrupo.add(panelLatR, ledLatR, spkR);
    }

    const bandejaTras = new THREE.Mesh(
      registrarGeo(new THREE.BoxGeometry(1.22, 0.03, 0.36)),
      materiales.alcantara
    );
    bandejaTras.position.set(0, 0.81, -1.34);
    interiorGrupo.add(bandejaTras);
  }

  // =========================================================================
  // 5. CONDUCTOR 3D ARTICULADO CON MANOS ORGÁNICAS E IK BLINDADA
  // =========================================================================
  let driverRig = null;

  if (conConductor && conInteriorDetallado && steeringWheelPivot) {
    const driverGroup = new THREE.Group();
    driverGroup.name = 'ConductorAMG';
    driverGroup.position.set(0.39, 0.36, -0.26);
    interiorGrupo.add(driverGroup);

    // Torso ergonómico (chaqueta deportiva oscura)
    const torso = conSombras(
      new THREE.Mesh(registrarGeo(new THREE.CapsuleGeometry(0.155, 0.24, 6, 12)), materiales.ropaConductor)
    );
    torso.scale.set(1.12, 1.0, 0.66);
    torso.position.set(0, 0.27, -0.05);
    torso.rotation.x = -0.22;
    driverGroup.add(torso);

    // Muslos y piernas
    const geoMuslo = registrarGeo(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10));
    for (const lx of [0.095, -0.095]) {
      const muslo = new THREE.Mesh(geoMuslo, materiales.alcantara);
      muslo.position.set(lx, 0.035, 0.20);
      muslo.rotation.x = Math.PI / 2 - 0.14;
      driverGroup.add(muslo);
    }

    // Cabeza y cuello en subgrupo independiente (ocultado automáticamente en 1P)
    const cabezaGrupo = new THREE.Group();
    cabezaGrupo.name = 'CabezaConductor';
    cabezaGrupo.position.set(0, 0.50, -0.10);

    const cuello = new THREE.Mesh(
      registrarGeo(new THREE.CylinderGeometry(0.048, 0.056, 0.09, 12)),
      materiales.pielOrganica
    );
    cuello.position.y = 0.04;

    const cabeza = conSombras(
      new THREE.Mesh(registrarGeo(new THREE.SphereGeometry(0.106, 16, 14)), materiales.pielOrganica)
    );
    cabeza.scale.set(0.92, 1.06, 0.98);
    cabeza.position.y = 0.165;

    const pelo = new THREE.Mesh(
      registrarGeo(new THREE.SphereGeometry(0.110, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      materiales.peloConductor
    );
    pelo.scale.set(0.94, 1.06, 1.0);
    pelo.position.set(0, 0.175, -0.008);

    cabezaGrupo.add(cuello, cabeza, pelo);
    driverGroup.add(cabezaGrupo);

    // Brazos superiores (manga) + antebrazos moldeados con LatheGeometry (sin z-fighting)
    const L1 = 0.285;
    const L2 = 0.265;
    const geoBrazoSup = registrarGeo(new THREE.CylinderGeometry(0.044, 0.052, L1, 12));

    // Antebrazo anatómico ahusado (más grueso cerca del codo, fino hacia la muñeca)
    const ptsAntebrazo = [
      new THREE.Vector2(0.036, -L2 * 0.5),
      new THREE.Vector2(0.039, -L2 * 0.28),
      new THREE.Vector2(0.033, 0.0),
      new THREE.Vector2(0.027, L2 * 0.30),
      new THREE.Vector2(0.024, L2 * 0.5)
    ];
    const geoAntebrazo = registrarGeo(new THREE.LatheGeometry(ptsAntebrazo, 14));
    const geoCodo = registrarGeo(new THREE.SphereGeometry(0.043, 10, 10));

    const brazoIzq = new THREE.Mesh(geoBrazoSup, materiales.ropaConductor);
    const antebrazoIzq = new THREE.Mesh(geoAntebrazo, materiales.pielOrganica);
    const codoIzq = new THREE.Mesh(geoCodo, materiales.ropaConductor);

    const brazoDer = new THREE.Mesh(geoBrazoSup, materiales.ropaConductor);
    const antebrazoDer = new THREE.Mesh(geoAntebrazo, materiales.pielOrganica);
    const codoDer = new THREE.Mesh(geoCodo, materiales.ropaConductor);

    driverGroup.add(brazoIzq, antebrazoIzq, codoIzq, brazoDer, antebrazoDer, codoDer);

    // Manos orgánicas esculpidas fijadas a gripLeft / gripRight
    const mIzq = crearManoOrganicaAMG(true, materiales, registrarGeo);
    const mDer = crearManoOrganicaAMG(false, materiales, registrarGeo);
    gripLeft.add(mIzq.mano);
    gripRight.add(mDer.mano);
    wristTargetLeft = mIzq.wristAnchor;
    wristTargetRight = mDer.wristAnchor;

    driverRig = {
      driverGroup,
      cabezaGrupo,
      L1,
      L2,
      hombroIzq: new THREE.Vector3(0.185, 0.42, -0.06),
      hombroDer: new THREE.Vector3(-0.185, 0.42, -0.06),
      poloIzq: new THREE.Vector3(0.62, -0.78, -0.18),
      poloDer: new THREE.Vector3(-0.62, -0.78, -0.18),
      brazoIzq,
      antebrazoIzq,
      codoIzq,
      brazoDer,
      antebrazoDer,
      codoDer,
      wristTargetLeft,
      wristTargetRight
    };
  }

  // =========================================================================
  // 6. ANCLAJES DE CÁMARA + CÁMARA OPCIONAL PARA RETROVISORES REALES
  // =========================================================================
  const camFirstPerson = new THREE.Object3D();
  camFirstPerson.name = 'CameraAnchor_FirstPerson';
  camFirstPerson.position.set(0.39, 0.995, -0.26);
  camFirstPerson.rotation.y = Math.PI; // Mira hacia +Z (parabrisas)
  bodyPivot.add(camFirstPerson);

  const camChase = new THREE.Object3D();
  camChase.name = 'CameraAnchor_Chase';
  camChase.position.set(0, 1.95, -5.15);
  camChase.rotation.y = Math.PI;
  modelo.add(camChase);

  const camHood = new THREE.Object3D();
  camHood.name = 'CameraAnchor_Hood';
  camHood.position.set(0, 0.96, 0.72);
  camHood.rotation.y = Math.PI;
  bodyPivot.add(camHood);

  // Cámara trasera para reflejo real en los 3 retrovisores (creación diferida del RenderTarget)
  const mirrorCam = new THREE.PerspectiveCamera(58, 2.0, 0.25, 220);
  mirrorCam.position.set(0, 0.94, -1.78);
  mirrorCam.rotation.set(0, 0, 0); // Mira recto hacia -Z local (detrás del coche)
  bodyPivot.add(mirrorCam);

  let mirrorRT = null;
  let mirrorLiveMat = null;
  let mirrorFrameCounter = 0;

  /**
   * Actualiza los 3 retrovisores con reflejo real en tiempo real.
   * Llámalo opcionalmente desde el bucle de tu juego SOLO cuando el jugador esté en 1P.
   */
  function updateMirrors(renderer, scene, everyNFrames = 2) {
    if (!renderer || !scene || espejosMeshes.length === 0) return;
    mirrorFrameCounter++;
    if (mirrorFrameCounter % Math.max(1, everyNFrames) !== 0) return;

    if (!mirrorRT) {
      mirrorRT = new THREE.WebGLRenderTarget(512, 256, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true
      });
      mirrorRT.texture.colorSpace = THREE.SRGBColorSpace;
      mirrorRT.texture.wrapS = THREE.RepeatWrapping;
      mirrorRT.texture.repeat.x = -1; // Inversión óptica horizontal de espejo
      mirrorRT.texture.offset.x = 1;

      mirrorLiveMat = registrarMat(new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: mirrorRT.texture,
        emissive: '#ffffff',
        emissiveMap: mirrorRT.texture,
        emissiveIntensity: 0.72,
        metalness: 0.15,
        roughness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03
      }));

      for (const m of espejosMeshes) {
        m.material = mirrorLiveMat;
      }
    }

    const prevTarget = renderer.getRenderTarget();
    const prevXr = renderer.xr ? renderer.xr.enabled : false;
    if (renderer.xr) renderer.xr.enabled = false;

    // Ocultar temporalmente cristales para reflejo limpio sin autorreflexión
    for (const c of cristalesParaEspejo) c.visible = false;
    renderer.setRenderTarget(mirrorRT);
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(prevTarget);
    for (const c of cristalesParaEspejo) c.visible = true;

    if (renderer.xr) renderer.xr.enabled = prevXr;
  }

  // =========================================================================
  // 7. ESTADO INTERNO Y API EN coche.userData
  // =========================================================================
  const estadoInterno = {
    steerActual: 0,
    wheelSpin: 0,
    doorsOpen: false,
    doorAngle: 0,
    lightsOn: false,
    blinkTimer: 0,
    lastSpeed: 0,
    ikInitialized: false
  };

  coche.userData = {
    type: 'Mercedes_AMG_GT',
    dimensions: { ...MERCEDES_AMG_GT_SPECS },
    modelo,
    bodyPivot,
    exteriorGrupo,
    interiorGrupo,
    ruedas,
    puertas: { izq: puertaIzq, der: puertaDer },
    steeringWheelPivot,
    cuadroDigital,
    driverRig,
    materiales,
    estadoInterno,
    mirrorCam,
    cameraAnchors: {
      firstPerson: camFirstPerson,
      chase: camChase,
      hood: camHood
    },

    setColor(nuevoColor) {
      const hex = MERCEDES_AMG_GT_COLORS[nuevoColor] || nuevoColor;
      materiales.pintura.color.set(hex);
    },

    setDoorsOpen(abiertas) {
      estadoInterno.doorsOpen = Boolean(abiertas);
    },

    setLights(encendidas) {
      estadoInterno.lightsOn = Boolean(encendidas);
      materiales.faroLED.emissiveIntensity = encendidas ? 3.4 : 1.7;
      materiales.drlLED.emissiveIntensity = encendidas ? 2.8 : 2.0;
    },

    setDetailLOD(mostrarDetalle) {
      interiorGrupo.visible = Boolean(mostrarDetalle);
    },

    setRigDebugVisible(visible) {
      Object.values(ruedas).forEach((w) => {
        w.rigHelper.visible = Boolean(visible);
      });
    },

    updateMirrors,

    getRecommended1PFov(aspect) {
      return calcularFov1PMercedesAMGGT(aspect);
    },

    _disposeMirrorRT() {
      if (mirrorRT) {
        mirrorRT.dispose();
        mirrorRT = null;
      }
    },

    dispose() {
      disposeMercedesAMGGT(coche);
    }
  };

  // Inicializar pose IK una vez para que el conductor agarre el volante desde el frame 0
  actualizarMercedesAMGGT(coche, 0, { isPlayerInside: true, forceVisualUpdate: true });

  return coche;
}

// ============================================================================
// ACTUALIZACIÓN EN BUCLE PRINCIPAL: actualizarMercedesAMGGT()
// ============================================================================

/**
 * Actualiza todas las animaciones del Mercedes-Benz AMG GT desde el bucle principal del juego.
 * Tu motor de físicas mueve `coche.position` y `coche.rotation`.
 *
 * @param {THREE.Group} coche - Grupo devuelto por crearMercedesAMGGT()
 * @param {number} [dt=0.016] - Delta time en segundos
 * @param {object} [inputs]
 * @param {number} [inputs.speed=0] - Velocidad lineal en m/s (+ adelante, - marcha atrás)
 * @param {number} [inputs.steer=0] - Ángulo de dirección en radianes (+ izquierda, - derecha)
 * @param {boolean} [inputs.brake=false] - Si está frenando (enciende luz de freno intensa)
 * @param {number} [inputs.accel] - Aceleración normalizada [-1, 1] para suspensión
 * @param {number} [inputs.turnSignal=0] - Intermitentes: 1 izq, -1 der, 0 apagados
 * @param {boolean} [inputs.lightsOn] - Forzar estado de luces
 * @param {boolean} [inputs.isPlayerInside=false] - Actualiza cuadro HD e IK solo si es true
 * @param {boolean} [inputs.isFirstPerson=false] - Oculta la cabeza del conductor para evitar clipping
 * @param {boolean} [inputs.doorsOpen] - Abrir/cerrar puertas
 * @param {boolean} [inputs.forceVisualUpdate=false] - Fuerza actualización puntual de IK/cuadro
 */
export function actualizarMercedesAMGGT(coche, dt = 0.016, inputs = {}) {
  if (!coche || !coche.userData || coche.userData.type !== 'Mercedes_AMG_GT') return;

  const ud = coche.userData;
  const st = ud.estadoInterno;
  const safeDt = Math.min(Math.max(dt || 0, 0), 0.1);

  const speed = Number.isFinite(inputs.speed) ? inputs.speed : 0;
  const targetSteer = THREE.MathUtils.clamp(
    Number.isFinite(inputs.steer) ? inputs.steer : 0,
    -MERCEDES_AMG_GT_SPECS.maxSteerAngle,
    MERCEDES_AMG_GT_SPECS.maxSteerAngle
  );
  const brake = Boolean(inputs.brake);
  const turnSignal = inputs.turnSignal || 0;
  const isPlayerInside = Boolean(inputs.isPlayerInside);
  const isFirstPerson = Boolean(inputs.isFirstPerson);

  if (typeof inputs.doorsOpen === 'boolean') st.doorsOpen = inputs.doorsOpen;
  if (typeof inputs.lightsOn === 'boolean' && inputs.lightsOn !== st.lightsOn) {
    ud.setLights(inputs.lightsOn);
  }

  // 1. Dirección con Geometría Ackerman real
  const lerpSteer = safeDt > 0 ? 1 - Math.exp(-12 * safeDt) : 1;
  st.steerActual = THREE.MathUtils.lerp(st.steerActual, targetSteer, lerpSteer);

  const L = MERCEDES_AMG_GT_SPECS.wheelbase;
  const T = MERCEDES_AMG_GT_SPECS.trackWidth;
  let steerL = st.steerActual;
  let steerR = st.steerActual;

  if (Math.abs(st.steerActual) > 0.002) {
    const turnRadius = L / Math.tan(Math.abs(st.steerActual));
    const inner = Math.atan(L / Math.max(0.5, turnRadius - T * 0.5));
    const outer = Math.atan(L / (turnRadius + T * 0.5));
    if (st.steerActual > 0) {
      steerL = inner;
      steerR = outer;
    } else {
      steerL = -outer;
      steerR = -inner;
    }
  }
  ud.ruedas.FL.steerPivot.rotation.y = steerL;
  ud.ruedas.FR.steerPivot.rotation.y = steerR;

  // 2. Giro de ruedas sincronizado (omega = v / R)
  st.wheelSpin += (speed / MERCEDES_AMG_GT_SPECS.wheelRadius) * safeDt;
  ud.ruedas.FL.spinPivot.rotation.x = st.wheelSpin;
  ud.ruedas.FR.spinPivot.rotation.x = st.wheelSpin;
  ud.ruedas.RL.spinPivot.rotation.x = st.wheelSpin;
  ud.ruedas.RR.spinPivot.rotation.x = st.wheelSpin;

  // 3. Suspensión dinámica (cabeceo y balanceo en bodyPivot)
  const accelEst =
    typeof inputs.accel === 'number'
      ? THREE.MathUtils.clamp(inputs.accel, -1, 1)
      : safeDt > 1e-4
      ? THREE.MathUtils.clamp((speed - st.lastSpeed) / (safeDt * 12), -1, 1)
      : 0;
  st.lastSpeed = speed;

  const targetPitch = brake ? 0.020 : -accelEst * 0.013;
  const targetRoll = THREE.MathUtils.clamp(-st.steerActual * speed * 0.0042, -0.042, 0.042);
  const lerpSusp = safeDt > 0 ? 1 - Math.exp(-8 * safeDt) : 1;

  ud.bodyPivot.rotation.x = THREE.MathUtils.lerp(ud.bodyPivot.rotation.x, targetPitch, lerpSusp);
  ud.bodyPivot.rotation.z = THREE.MathUtils.lerp(ud.bodyPivot.rotation.z, targetRoll, lerpSusp);

  // 4. Pilotos de freno e intermitentes (emisivos)
  ud.materiales.pilotoRojo.emissiveIntensity = brake ? 3.5 : st.lightsOn ? 1.7 : 1.05;

  st.blinkTimer += safeDt;
  const blinkOn = Math.floor(st.blinkTimer * 2.6) % 2 === 0;
  ud.materiales.intermitenteIzq.emissiveIntensity = turnSignal === 1 && blinkOn ? 3.0 : 0;
  ud.materiales.intermitenteDer.emissiveIntensity = turnSignal === -1 && blinkOn ? 3.0 : 0;

  // 5. Puertas articuladas
  const targetDoor = st.doorsOpen ? 1.02 : 0;
  st.doorAngle = THREE.MathUtils.lerp(st.doorAngle, targetDoor, safeDt > 0 ? 1 - Math.exp(-7 * safeDt) : 1);
  ud.puertas.izq.rotation.y = -st.doorAngle;
  ud.puertas.der.rotation.y = st.doorAngle;

  // 6. Volante, Cabeza 1P, Cuadro Digital HD e IK del Conductor
  if (ud.steeringWheelPivot) {
    ud.steeringWheelPivot.rotation.z = -st.steerActual * MERCEDES_AMG_GT_SPECS.steeringWheelRatio;
  }

  if (ud.driverRig) {
    ud.driverRig.cabezaGrupo.visible = !isFirstPerson;
  }

  const debeActualizarDetalle = isPlayerInside || inputs.forceVisualUpdate || !st.ikInitialized;
  if (debeActualizarDetalle && ud.interiorGrupo.visible) {
    if (ud.cuadroDigital) {
      const kmh = Math.abs(speed * 3.6);
      let gear = 'P';
      let rpm = 900;
      if (speed < -0.15) {
        gear = 'R';
        rpm = 1200 + Math.min(kmh * 55, 3200);
      } else if (kmh > 0.6 || !brake) {
        const thresholds = [0, 48, 86, 128, 172, 222, 275];
        let gIdx = 1;
        for (let i = 1; i < thresholds.length; i++) {
          if (kmh >= thresholds[i]) gIdx = i + 1;
        }
        gear = `D${gIdx}`;
        const low = thresholds[gIdx - 1] || 0;
        const high = thresholds[gIdx] || 320;
        const frac = THREE.MathUtils.clamp((kmh - low) / Math.max(15, high - low), 0, 1);
        rpm = 1400 + frac * 5600 + (accelEst > 0.2 ? 350 : 0);
      }
      ud.cuadroDigital.dibujar(kmh, rpm, gear, turnSignal, st.lightsOn, brake);
    }

    if (ud.driverRig) {
      const dr = ud.driverRig;
      coche.updateMatrixWorld(true);

      dr.wristTargetLeft.getWorldPosition(_vTarget);
      dr.driverGroup.worldToLocal(_vTarget);
      resolverBrazoIK(
        dr.hombroIzq,
        _vTarget,
        dr.poloIzq,
        dr.L1,
        dr.L2,
        dr.brazoIzq,
        dr.antebrazoIzq,
        dr.codoIzq
      );

      dr.wristTargetRight.getWorldPosition(_vTarget);
      dr.driverGroup.worldToLocal(_vTarget);
      resolverBrazoIK(
        dr.hombroDer,
        _vTarget,
        dr.poloDer,
        dr.L1,
        dr.L2,
        dr.brazoDer,
        dr.antebrazoDer,
        dr.codoDer
      );

      st.ikInitialized = true;
    }
  }
}

/**
 * Libera toda la memoria GPU (geometrías, materiales, texturas y RenderTarget de espejos).
 * @param {THREE.Group} coche
 */
export function disposeMercedesAMGGT(coche) {
  if (!coche) return;
  if (coche.userData && typeof coche.userData._disposeMirrorRT === 'function') {
    coche.userData._disposeMirrorRT();
  }

  const visitadosGeo = new Set();
  const visitadosMat = new Set();
  const visitadosTex = new Set();

  coche.traverse((obj) => {
    if (obj.geometry && !visitadosGeo.has(obj.geometry)) {
      visitadosGeo.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!visitadosMat.has(m)) {
          visitadosMat.add(m);
          for (const key of ['map', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'normalMap']) {
            if (m[key] && !visitadosTex.has(m[key])) {
              visitadosTex.add(m[key]);
              m[key].dispose();
            }
          }
          m.dispose();
        }
      }
    }
  });
}
