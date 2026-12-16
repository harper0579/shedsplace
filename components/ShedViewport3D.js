'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import {
  SIDING_SWATCHES,
  ROOF_SWATCHES,
  TRIM_SWATCHES,
  ROOF_MATERIALS,
  getShedDimensions,
  computePeakHeightFt,
} from '../lib/configurator-data';

function makeCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSidingTexture(hexCss) {
  return makeCanvasTexture(256, 256, (g) => {
    g.fillStyle = hexCss;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 256);
    g.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 2; x < 256; x += 32) g.fillRect(x, 0, 1, 256);
    g.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 180; i++) {
      g.fillRect((i * 37) % 256, (i * 53) % 256, 1.5, 8 + (i % 10));
    }
  });
}

function createPineTexture() {
  return makeCanvasTexture(256, 256, (g) => {
    g.fillStyle = '#c9a06b';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 36) {
      g.fillStyle = 'rgba(255,235,200,0.08)';
      g.fillRect(0, y, 256, 36);
      g.fillStyle = 'rgba(90,58,28,0.52)';
      g.fillRect(0, y, 256, 2);
      g.fillStyle = 'rgba(255,240,210,0.25)';
      g.fillRect(0, y + 2, 256, 1);
    }
  });
}

function createMetalRoofTexture(hexCss) {
  return makeCanvasTexture(256, 256, (g) => {
    g.fillStyle = hexCss;
    g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 64) {
      g.fillStyle = 'rgba(255,255,255,0.14)';
      g.fillRect(x, 0, 5, 256);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x + 5, 0, 4, 256);
    }
    g.fillStyle = 'rgba(0,0,0,0.10)';
    for (let y = 0; y < 256; y += 128) g.fillRect(0, y, 256, 2);
  });
}

function createShingleTexture(hexCss) {
  return makeCanvasTexture(256, 256, (g) => {
    g.fillStyle = hexCss;
    g.fillRect(0, 0, 256, 256);
    for (let y = 0, row = 0; y < 256; y += 32, row++) {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(0, y, 256, 3);
      g.fillStyle = 'rgba(255,255,255,0.06)';
      g.fillRect(0, y + 3, 256, 2);
      for (let x = (row % 2) * 32; x < 256; x += 64) {
        g.fillStyle = 'rgba(0,0,0,0.28)';
        g.fillRect(x, y, 2, 32);
      }
    }
  });
}

function disposeGroup(group) {
  if (!group) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  group.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        materials.add(m);
        if (m.map) textures.add(m.map);
      });
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

function buildShedGroup(cfg, isNight, isWinter, isInside, isSoftwareGl) {
  const group = new THREE.Group();
  const dims = getShedDimensions(cfg.productId, cfg.sizeId);
  const W = dims.width;
  const D = dims.depth;
  const H = dims.wallHeight;

  const sidingC = SIDING_SWATCHES.find((c) => c.id === cfg.sidingColor) || SIDING_SWATCHES[0];
  const roofC = ROOF_SWATCHES.find((c) => c.id === cfg.roofColor) || ROOF_SWATCHES[0];
  const trimC = TRIM_SWATCHES.find((c) => c.id === cfg.trimColor) || TRIM_SWATCHES[0];
  const roofMatSpec = ROOF_MATERIALS.find((m) => m.id === cfg.roofMat) || ROOF_MATERIALS[0];
  const shingleBuild = Boolean(roofMatSpec.isShingle);

  const sideTex = createSidingTexture(sidingC.css);
  sideTex.repeat.set(Math.max(1, W / 4), 1);
  const gableTex = createSidingTexture(sidingC.css);
  gableTex.repeat.set(0.25, 1 / Math.max(1, H));
  const roofTex = shingleBuild
    ? createShingleTexture(roofC.css)
    : createMetalRoofTexture(roofC.css);
  roofTex.repeat.set(3, 2);
  const pineTex = createPineTexture();
  pineTex.repeat.set(2, 1);

  const matSide = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.85, metalness: 0.02 });
  const matSidePlain = new THREE.MeshStandardMaterial({ color: sidingC.hex, roughness: 0.85 });
  const matGable = new THREE.MeshStandardMaterial({ map: gableTex, roughness: 0.85, metalness: 0.02 });
  const matRoof = new THREE.MeshStandardMaterial({
    map: roofTex,
    roughness: shingleBuild ? 0.9 : 0.55,
    metalness: shingleBuild || isSoftwareGl ? 0.05 : 0.25,
  });
  const matTrim = new THREE.MeshStandardMaterial({ color: trimC.hex, roughness: 0.68 });
  const matFloor = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9 });
  const matPine = new THREE.MeshStandardMaterial({ color: 0xc9a06b, roughness: 0.8 });
  const matPineWall = new THREE.MeshStandardMaterial({ map: pineTex, roughness: 0.8 });
  const matSkid = new THREE.MeshStandardMaterial({ color: 0x5d4a33, roughness: 0.95 });
  const matGlass = new THREE.MeshStandardMaterial({
    color: isNight ? 0xffd594 : 0xaecdd8,
    emissive: isNight ? 0x3b260c : 0x000000,
    emissiveIntensity: isNight ? 0.45 : 0,
    roughness: 0.15,
    metalness: isSoftwareGl ? 0.1 : 0.35,
  });
  const matDoor = new THREE.MeshStandardMaterial({ color: sidingC.hex, roughness: 0.8 });
  const matHandle = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4, metalness: 0.25 });

  function addBox(w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    group.add(m);
    return m;
  }

  function beamBetween(ax, ay, az, bx, by, bz, thick, mat) {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const m = new THREE.Mesh(new THREE.BoxGeometry(thick, thick, len), mat);
    m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    m.lookAt(bx, by, bz);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    group.add(m);
    return m;
  }

  // Gravel pad
  const addons = cfg.addons || [];
  if (cfg.foundation === 'gravel' || addons.includes('gravel-pad')) {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(W + 3.5, 0.08, D + 3.5),
      new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: 1 })
    );
    pad.position.y = 0.02;
    pad.receiveShadow = !isSoftwareGl;
    group.add(pad);
  }

  // Foundation base
  const skidH = 4 / 12;
  const skidW = 4 / 12;
  if (cfg.foundation === 'piers') {
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x9b9b94, roughness: 0.95 });
    const pierXs = [-W / 2 + 0.6, W / 2 - 0.6];
    if (W > 9) pierXs.splice(1, 0, 0);
    if (W > 14) {
      pierXs.splice(1, 0, -W / 4);
      pierXs.splice(3, 0, W / 4);
    }
    const pierZs = [-D / 2 + 0.6, D / 2 - 0.6];
    if (D > 9) pierZs.splice(1, 0, 0);
    if (D > 14) {
      pierZs.splice(1, 0, -D / 4);
      pierZs.splice(3, 0, D / 4);
    }
    const pierGeo = new THREE.CylinderGeometry(0.38, 0.42, skidH, 12);
    pierXs.forEach((px) => {
      pierZs.forEach((pz) => {
        const onEdgeX = Math.abs(Math.abs(px) - (W / 2 - 0.6)) < 0.01;
        const onEdgeZ = Math.abs(Math.abs(pz) - (D / 2 - 0.6)) < 0.01;
        if (!onEdgeX && !onEdgeZ) return;
        const pier = new THREE.Mesh(pierGeo, matConcrete);
        pier.position.set(px, skidH / 2, pz);
        group.add(pier);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.95), matConcrete);
        foot.position.set(px, 0.05, pz);
        group.add(foot);
      });
    });
    if (W >= 10 && D >= 10) {
      const cp = new THREE.Mesh(pierGeo, matConcrete);
      cp.position.set(0, skidH / 2, 0);
      group.add(cp);
    }
  } else {
    addBox(skidW, skidH, D, matSkid, -W / 2 + 0.6, skidH / 2, 0);
    addBox(skidW, skidH, D, matSkid, W / 2 - 0.6, skidH / 2, 0);
    addBox(skidW, skidH, D, matSkid, 0, skidH / 2, 0);
  }

  // 5/8" T&G Floor deck
  const floorY = skidH + 0.35;
  addBox(W, 0.3, D, matFloor, 0, skidH + 0.15, 0);
  for (let fx = -W / 2 + 0.5; fx < W / 2; fx += 0.5) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, D), matSkid);
    seam.position.set(fx, floorY + 0.005, 0);
    group.add(seam);
  }

  const wallT = 0.18;
  const wallBase = floorY;

  // Walls
  addBox(wallT, H, D, matSide, -W / 2 + wallT / 2, wallBase + H / 2, 0);
  addBox(wallT, H, D, matSide, W / 2 - wallT / 2, wallBase + H / 2, 0);
  addBox(W, H, wallT, matSide, 0, wallBase + H / 2, -D / 2 + wallT / 2);
  addBox(W, H, wallT, matSide, 0, wallBase + H / 2, D / 2 - wallT / 2);

  // Roof profile calculations
  const style = cfg.roofStyle || 'gable';
  const wallTop = wallBase + H;
  const tanP = (cfg.pitch || 4) / 12;
  const angle = Math.atan(tanP);
  const rise = (W / 2) * tanP;
  let ridgeY = wallTop + rise;

  const sbRidgeZ = -D * 0.18;
  const sbBackRun = D / 2 + sbRidgeZ;
  const sbFrontRun = D / 2 - sbRidgeZ;
  const sbRise = sbBackRun * tanP;
  const sbTanFront = sbRise / sbFrontRun;

  const ltRise = D * tanP;

  const gbLowerRun = Math.min(1.1, W * 0.22);
  const gbLowerRise = gbLowerRun * 1.65;
  const gbBreakX = W / 2 - gbLowerRun;
  const gbRise = gbLowerRise + gbBreakX * tanP;
  const gbTanLow = gbLowerRise / gbLowerRun;

  const hipRise = (Math.min(W, D) / 2) * tanP;

  // End infills
  function addGableInfill(zPos) {
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2, 0);
    shape.lineTo(W / 2, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: wallT, bevelEnabled: false });
    const m = new THREE.Mesh(geo, matGable);
    m.position.set(0, wallTop, zPos);
    group.add(m);
  }

  function addSideInfill(points, xPos) {
    const shape = new THREE.Shape();
    points.forEach((p, i) => {
      if (i === 0) shape.moveTo(-p[0], p[1]);
      else shape.lineTo(-p[0], p[1]);
    });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: wallT, bevelEnabled: false });
    const m = new THREE.Mesh(geo, matGable);
    m.rotation.y = Math.PI / 2;
    m.position.set(xPos, wallTop, 0);
    group.add(m);
  }

  if (style === 'saltbox') {
    const pts = [
      [-D / 2, 0],
      [D / 2, 0],
      [sbRidgeZ, sbRise],
    ];
    addSideInfill(pts, W / 2 - wallT);
    addSideInfill(pts, -W / 2);
  } else if (style === 'leanto') {
    const pts = [
      [-D / 2, 0],
      [D / 2, 0],
      [D / 2, ltRise],
    ];
    addSideInfill(pts, W / 2 - wallT);
    addSideInfill(pts, -W / 2);
    addBox(W, ltRise, wallT, matSide, 0, wallTop + ltRise / 2, D / 2 - wallT / 2);
  } else if (style === 'gambrel') {
    [D / 2 - wallT, -D / 2].forEach((zPos) => {
      const shape = new THREE.Shape();
      shape.moveTo(-W / 2, 0);
      shape.lineTo(W / 2, 0);
      shape.lineTo(gbBreakX, gbLowerRise);
      shape.lineTo(0, gbRise);
      shape.lineTo(-gbBreakX, gbLowerRise);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: wallT, bevelEnabled: false });
      const m = new THREE.Mesh(geo, matGable);
      m.position.set(0, wallTop, zPos);
      group.add(m);
    });
  } else if (style === 'gable') {
    addGableInfill(D / 2 - wallT);
    addGableInfill(-D / 2);
  }

  // Cedar corner & perimeter top trim
  const ct = 0.28;
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach((s) => {
    addBox(ct, H, ct, matTrim, s[0] * (W / 2 - ct / 2 + 0.02), wallBase + H / 2, s[1] * (D / 2 - ct / 2 + 0.02));
  });
  if (style !== 'leanto') addBox(W + 0.1, 0.22, 0.22, matTrim, 0, wallTop - 0.05, D / 2 + 0.02);
  addBox(W + 0.1, 0.22, 0.22, matTrim, 0, wallTop - 0.05, -D / 2 - 0.02);
  addBox(0.22, 0.22, D + 0.1, matTrim, -(W / 2 + 0.02), wallTop - 0.05, 0);
  addBox(0.22, 0.22, D + 0.1, matTrim, W / 2 + 0.02, wallTop - 0.05, 0);

  // Roof parts marker (so View Inside can hide them)
  const roofStart = group.children.length;
  const overX = 0.55;
  const overZ = 0.65;
  const roofT = 0.12;
  const ridgeOverlap = 0.22;

  function addSlopeXY(x1, y1, x2, y2, depthZ, overlap) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len;
    const uy = dy / len;
    const fx = x2 + ux * overlap;
    const fy = y2 + uy * overlap;
    let nx = -uy;
    let ny = ux;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(len + overlap, roofT, depthZ), matRoof);
    m.position.set((x1 + fx) / 2 + nx * (roofT / 2), (y1 + fy) / 2 + ny * (roofT / 2), 0);
    m.rotation.z = Math.atan2(dy, dx);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    group.add(m);
    return m;
  }

  function addSlopeZY(z1, y1, z2, y2, widthX, overlap) {
    const dz = z2 - z1;
    const dy = y2 - y1;
    const len = Math.sqrt(dz * dz + dy * dy);
    const uz = dz / len;
    const uy = dy / len;
    const fz = z2 + uz * overlap;
    const fy = y2 + uy * overlap;
    let nz = -uy;
    let ny = uz;
    if (ny < 0) {
      nz = -nz;
      ny = -ny;
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(widthX, roofT, len + overlap), matRoof);
    m.position.set(0, (y1 + fy) / 2 + ny * (roofT / 2), (z1 + fz) / 2 + nz * (roofT / 2));
    m.rotation.x = Math.atan2(-uy, uz);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    group.add(m);
    return m;
  }

  function addRakeZY(z1, y1, z2, y2, xPos) {
    const dz = z2 - z1;
    const dy = y2 - y1;
    const len = Math.sqrt(dz * dz + dy * dy) + 0.25;
    const uz = dz / len;
    const uy = dy / len;
    let nz = -uy;
    let ny = uz;
    if (ny < 0) {
      nz = -nz;
      ny = -ny;
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, len), matTrim);
    m.position.set(xPos, (y1 + y2) / 2 - ny * 0.13, (z1 + z2) / 2 - nz * 0.13);
    m.rotation.x = Math.atan2(-uy, uz);
    group.add(m);
  }

  function addRakeXY(x1, y1, x2, y2, zPos) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) + 0.25;
    const ux = dx / len;
    const uy = dy / len;
    let nx = -uy;
    let ny = ux;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.34, 0.14), matTrim);
    m.position.set((x1 + x2) / 2 - nx * 0.13, (y1 + y2) / 2 - ny * 0.13, zPos);
    m.rotation.z = Math.atan2(dy, dx);
    group.add(m);
  }

  const sbRidgeY = wallTop + sbRise;
  const gbRidgeY = wallTop + gbRise;
  const hipRidgeY = wallTop + hipRise;
  const alongZ = D >= W;
  const rzH = Math.abs(D - W) / 2;

  if (style === 'gable') {
    const halfSpan = W / 2 + overX;
    const ridgeLineY = wallTop + (W / 2) * tanP;
    const eaveY = ridgeLineY - halfSpan * tanP;
    [-1, 1].forEach((s) => {
      const ex = s * halfSpan;
      const ey = eaveY;
      const dx = 0 - ex;
      const dy = ridgeLineY - ey;
      const segLen = Math.sqrt(dx * dx + dy * dy);
      const ux = dx / segLen;
      const uy = dy / segLen;
      const nx = s * Math.sin(angle);
      const ny = Math.cos(angle);
      const fx = ux * ridgeOverlap;
      const fy = ridgeLineY + uy * ridgeOverlap;
      const m = new THREE.Mesh(new THREE.BoxGeometry(segLen + ridgeOverlap, roofT, D + overZ * 2), matRoof);
      m.position.set((ex + fx) / 2 + nx * (roofT / 2), (ey + fy) / 2 + ny * (roofT / 2), 0);
      m.rotation.z = -s * angle;
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = !isSoftwareGl;
      group.add(m);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, D + overZ * 2), matTrim);
      f.position.set(s * (halfSpan + 0.02), eaveY - 0.05, 0);
      group.add(f);
    });
    ridgeY = ridgeLineY + roofT + 0.06;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, D + overZ * 2 + 0.04), matRoof);
    cap.position.set(0, ridgeY, 0);
    group.add(cap);

    const rakeLen = Math.sqrt(Math.pow(W / 2, 2) + Math.pow(rise, 2)) + 0.25;
    [1, -1].forEach((zs) => {
      [-1, 1].forEach((s) => {
        const rnx = s * Math.sin(angle);
        const rny = Math.cos(angle);
        const rake = new THREE.Mesh(new THREE.BoxGeometry(rakeLen, 0.34, 0.14), matTrim);
        rake.position.set(s * (W / 4) - rnx * 0.13, wallTop + rise / 2 - rny * 0.13, zs * (D / 2 + 0.05));
        rake.rotation.z = -s * angle;
        group.add(rake);
      });
    });
  } else if (style === 'saltbox') {
    const sbEaveZF = D / 2 + overZ;
    const sbEaveYF = sbRidgeY - (sbEaveZF - sbRidgeZ) * sbTanFront;
    const sbEaveZB = -D / 2 - overZ;
    const sbEaveYB = sbRidgeY - (sbRidgeZ - sbEaveZB) * tanP;
    addSlopeZY(sbEaveZF, sbEaveYF, sbRidgeZ, sbRidgeY, W + overX * 2, ridgeOverlap);
    addSlopeZY(sbEaveZB, sbEaveYB, sbRidgeZ, sbRidgeY, W + overX * 2, ridgeOverlap);
    [
      [sbEaveZF, sbEaveYF, 1],
      [sbEaveZB, sbEaveYB, -1],
    ].forEach((e) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(W + overX * 2, 0.34, 0.1), matTrim);
      f.position.set(0, e[1] - 0.05, e[0] + e[2] * 0.02);
      group.add(f);
    });
    ridgeY = sbRidgeY + roofT + 0.06;
    const capS = new THREE.Mesh(new THREE.BoxGeometry(W + overX * 2 + 0.04, 0.12, 0.64), matRoof);
    capS.position.set(0, ridgeY, sbRidgeZ);
    group.add(capS);
    [1, -1].forEach((xs) => {
      const xp = xs * (W / 2 + 0.05);
      addRakeZY(D / 2, wallTop, sbRidgeZ, sbRidgeY, xp);
      addRakeZY(-D / 2, wallTop, sbRidgeZ, sbRidgeY, xp);
    });
  } else if (style === 'leanto') {
    const ltHighZ = D / 2 + overZ;
    const ltHighY = wallTop + ltRise + overZ * tanP;
    const ltLowZ = -D / 2 - overZ;
    const ltLowY = wallTop - overZ * tanP;
    addSlopeZY(ltLowZ, ltLowY, ltHighZ, ltHighY, W + overX * 2, 0);
    [
      [ltHighZ, ltHighY, 1],
      [ltLowZ, ltLowY, -1],
    ].forEach((e) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(W + overX * 2, 0.34, 0.1), matTrim);
      f.position.set(0, e[1] - 0.05, e[0] + e[2] * 0.02);
      group.add(f);
    });
    ridgeY = ltHighY + roofT + 0.02;
    const capL = new THREE.Mesh(new THREE.BoxGeometry(W + overX * 2 + 0.04, 0.12, 0.64), matRoof);
    const ltNx = -Math.sin(angle);
    const ltNy = Math.cos(angle);
    capL.position.set(0, ltHighY + ltNy * (roofT + 0.04), ltHighZ + ltNx * (roofT + 0.04) - 0.18);
    capL.rotation.x = -angle;
    group.add(capL);
    [1, -1].forEach((xs) => {
      addRakeZY(-D / 2, wallTop, D / 2, wallTop + ltRise, xs * (W / 2 + 0.05));
    });
  } else if (style === 'gambrel') {
    const gbHalfSpan = W / 2 + overX;
    const gbEaveY = wallTop - overX * gbTanLow;
    [-1, 1].forEach((s) => {
      addSlopeXY(s * gbHalfSpan, gbEaveY, s * gbBreakX, wallTop + gbLowerRise, D + overZ * 2, 0);
      addSlopeXY(s * gbBreakX, wallTop + gbLowerRise, 0, gbRidgeY, D + overZ * 2, ridgeOverlap);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, D + overZ * 2), matTrim);
      f.position.set(s * (gbHalfSpan + 0.02), gbEaveY - 0.05, 0);
      group.add(f);
    });
    ridgeY = gbRidgeY + roofT + 0.06;
    const capG = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, D + overZ * 2 + 0.04), matRoof);
    capG.position.set(0, ridgeY, 0);
    group.add(capG);
    [1, -1].forEach((zs) => {
      const zp = zs * (D / 2 + 0.05);
      [-1, 1].forEach((s) => {
        addRakeXY(s * (W / 2), wallTop, s * gbBreakX, wallTop + gbLowerRise, zp);
        addRakeXY(s * gbBreakX, wallTop + gbLowerRise, 0, gbRidgeY, zp);
      });
    });
  } else if (style === 'hip') {
    const hipOver = 0.55;
    const hipEaveY = wallTop - hipOver * tanP;
    const exH = W / 2 + hipOver;
    const ezH = D / 2 + hipOver;
    const rA = alongZ ? [0, hipRidgeY, rzH] : [rzH, hipRidgeY, 0];
    const rB = alongZ ? [0, hipRidgeY, -rzH] : [-rzH, hipRidgeY, 0];
    const cFL = [-exH, hipEaveY, ezH];
    const cFR = [exH, hipEaveY, ezH];
    const cBR = [exH, hipEaveY, -ezH];
    const cBL = [-exH, hipEaveY, -ezH];
    const hipFaces = alongZ
      ? [
          [cBL, cFL, rA, rB],
          [cFR, cBR, rB, rA],
          [cFL, cFR, rA],
          [cBR, cBL, rB],
        ]
      : [
          [cFL, cFR, rA, rB],
          [cBR, cBL, rB, rA],
          [cFR, cBR, rA],
          [cBL, cFL, rB],
        ];
    const hipPos = [];
    const hipUv = [];
    const hipIdx = [];
    hipFaces.forEach((face) => {
      const baseIdx = hipPos.length / 3;
      face.forEach((p) => hipPos.push(p[0], p[1], p[2]));
      if (face.length === 4) {
        hipUv.push(0, 0, 1, 0, 1, 1, 0, 1);
        hipIdx.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
      } else {
        hipUv.push(0, 0, 1, 0, 0.5, 1);
        hipIdx.push(baseIdx, baseIdx + 1, baseIdx + 2);
      }
    });
    const hipGeo = new THREE.BufferGeometry();
    hipGeo.setAttribute('position', new THREE.Float32BufferAttribute(hipPos, 3));
    hipGeo.setAttribute('uv', new THREE.Float32BufferAttribute(hipUv, 2));
    hipGeo.setIndex(hipIdx);
    hipGeo.computeVertexNormals();
    const matHip = matRoof.clone();
    matHip.side = THREE.DoubleSide;
    const hipMesh = new THREE.Mesh(hipGeo, matHip);
    group.add(hipMesh);

    addBox(W + hipOver * 2, 0.34, 0.1, matTrim, 0, hipEaveY - 0.05, ezH + 0.02);
    addBox(W + hipOver * 2, 0.34, 0.1, matTrim, 0, hipEaveY - 0.05, -ezH - 0.02);
    addBox(0.1, 0.34, D + hipOver * 2, matTrim, exH + 0.02, hipEaveY - 0.05, 0);
    addBox(0.1, 0.34, D + hipOver * 2, matTrim, -exH - 0.02, hipEaveY - 0.05, 0);

    if (alongZ) {
      beamBetween(-W / 2, wallTop, D / 2, rA[0], rA[1], rA[2], 0.16, matTrim);
      beamBetween(W / 2, wallTop, D / 2, rA[0], rA[1], rA[2], 0.16, matTrim);
      beamBetween(-W / 2, wallTop, -D / 2, rB[0], rB[1], rB[2], 0.16, matTrim);
      beamBetween(W / 2, wallTop, -D / 2, rB[0], rB[1], rB[2], 0.16, matTrim);
    } else {
      beamBetween(W / 2, wallTop, -D / 2, rA[0], rA[1], rA[2], 0.16, matTrim);
      beamBetween(W / 2, wallTop, D / 2, rA[0], rA[1], rA[2], 0.16, matTrim);
      beamBetween(-W / 2, wallTop, -D / 2, rB[0], rB[1], rB[2], 0.16, matTrim);
      beamBetween(-W / 2, wallTop, D / 2, rB[0], rB[1], rB[2], 0.16, matTrim);
    }
    ridgeY = hipRidgeY + 0.14;
    const capH = new THREE.Mesh(
      new THREE.BoxGeometry(
        alongZ ? 0.64 : Math.max(0.64, rzH * 2 + 0.3),
        0.12,
        alongZ ? Math.max(0.64, rzH * 2 + 0.3) : 0.64
      ),
      matRoof
    );
    capH.position.set(0, ridgeY, 0);
    group.add(capH);
  }

  // Solar roof panels (mounted before roofParts slice so View Inside hides them)
  if (addons.includes('solar')) {
    const matPanel = new THREE.MeshStandardMaterial({ color: 0x101623, roughness: 0.28, metalness: 0.25 });
    const matPanelFrame = new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: 0.45, metalness: 0.25 });
    const matCellLine = new THREE.MeshStandardMaterial({ color: 0x2e3d55, roughness: 0.35, metalness: 0.2 });

    function addPanelXY(cx, cy, cz, rotZ, slopeLen, panelW) {
      const pg = new THREE.Group();
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.14, 0.09, panelW + 0.14), matPanelFrame));
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.11, panelW), matPanel));
      [-1, 1].forEach((s) => {
        const line = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.1, 0.12, 0.045), matCellLine);
        line.position.z = (s * panelW) / 6;
        pg.add(line);
      });
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, panelW - 0.1), matCellLine));
      pg.position.set(cx, cy, cz);
      pg.rotation.z = rotZ;
      group.add(pg);
    }

    function addPanelZY(cx, cy, cz, rotX, slopeLen, panelW) {
      const pg = new THREE.Group();
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.14, 0.09, slopeLen + 0.14), matPanelFrame));
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(panelW, 0.11, slopeLen), matPanel));
      [-1, 1].forEach((s) => {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, slopeLen - 0.1), matCellLine);
        line.position.x = (s * panelW) / 6;
        pg.add(line);
      });
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(panelW - 0.1, 0.12, 0.045), matCellLine));
      pg.position.set(cx, cy, cz);
      pg.rotation.x = rotX;
      group.add(pg);
    }

    function addPanelRowZY(z1, y1, z2, y2, maxW) {
      const dz = z2 - z1;
      const dy = y2 - y1;
      const len = Math.sqrt(dz * dz + dy * dy);
      const uz = dz / len;
      const uy = dy / len;
      let nz = -uy;
      let ny = uz;
      if (ny < 0) {
        nz = -nz;
        ny = -ny;
      }
      const my = (y1 + y2) / 2 + ny * 0.16;
      const mz = (z1 + z2) / 2 + nz * 0.16;
      const pLen = Math.min(len * 0.58, 3.4);
      const rotX = Math.atan2(-uy, uz);
      const n = Math.max(1, Math.min(3, Math.floor((Math.min(W, maxW) - 0.6) / 2.15)));
      const pW = 1.95;
      const totW = n * pW + (n - 1) * 0.18;
      for (let i = 0; i < n; i++) {
        addPanelZY(-totW / 2 + pW / 2 + i * (pW + 0.18), my, mz, rotX, pLen, pW);
      }
    }

    if (style === 'gable') {
      const sNx = Math.sin(angle);
      const sNy = Math.cos(angle);
      const sLen = Math.sqrt(Math.pow(W / 2, 2) + Math.pow(rise, 2));
      const pLen = Math.min(sLen * 0.58, 3.4);
      const pn = Math.max(1, Math.min(3, Math.floor((D - 0.6) / 2.15)));
      const pW = 1.95;
      const pTot = pn * pW + (pn - 1) * 0.18;
      for (let i = 0; i < pn; i++) {
        addPanelXY(W / 4 + sNx * 0.16, wallTop + rise / 2 + sNy * 0.16, -pTot / 2 + pW / 2 + i * (pW + 0.18), -angle, pLen, pW);
      }
    } else if (style === 'gambrel') {
      const gNx = Math.sin(angle);
      const gNy = Math.cos(angle);
      const gLen = Math.sqrt(Math.pow(gbBreakX, 2) + Math.pow(gbBreakX * tanP, 2));
      const gpLen = Math.max(0.9, gLen * 0.66);
      const gn = Math.max(1, Math.min(3, Math.floor((D - 0.6) / 2.15)));
      const gW = 1.95;
      const gTot = gn * gW + (gn - 1) * 0.18;
      const gMx = gbBreakX / 2;
      const gMy = (wallTop + gbLowerRise + gbRidgeY) / 2;
      for (let i = 0; i < gn; i++) {
        addPanelXY(gMx + gNx * 0.16, gMy + gNy * 0.16, -gTot / 2 + gW / 2 + i * (gW + 0.18), -angle, gpLen, gW);
      }
    } else if (style === 'saltbox') {
      addPanelRowZY(D / 2, wallTop, sbRidgeZ, sbRidgeY, W);
    } else if (style === 'leanto') {
      addPanelRowZY(-D / 2, wallTop, D / 2, wallTop + ltRise, W);
    } else if (style === 'hip') {
      addPanelRowZY(D / 2, wallTop, alongZ ? rzH : 0, hipRidgeY, W * 0.62);
    }
  }

  // Winter roof snow layer (inside roofParts so View Inside hides it too)
  const snowGroup = new THREE.Group();
  const matSnow = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, roughness: 0.95, metalness: 0 });
  group.children.slice(roofStart).forEach((part) => {
    if (!part.isMesh || !part.material || part.material.map !== roofTex) return;
    const cap = new THREE.Mesh(part.geometry, matSnow);
    cap.position.copy(part.position);
    cap.rotation.copy(part.rotation);
    cap.scale.copy(part.scale);
    cap.position.y += 0.08;
    snowGroup.add(cap);
  });
  snowGroup.visible = Boolean(isWinter) && !isInside;
  group.add(snowGroup);

  const roofParts = group.children.slice(roofStart);
  if (isInside) {
    roofParts.forEach((m) => {
      m.visible = false;
    });
  }

  // Ground snow drifts (visible outdoors in Winter)
  const driftGroup = new THREE.Group();
  [
    [-W / 2 - 0.7, D * 0.22, 1.5 + W * 0.08, 0.75],
    [W / 2 + 0.7, -D * 0.18, 1.4 + W * 0.07, 0.7],
    [W * 0.18, D / 2 + 0.75, 1.6 + D * 0.06, 0.72],
    [-W * 0.22, -D / 2 - 0.7, 1.5 + D * 0.06, 0.7],
  ].forEach(([dx, dz, sx, sz]) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), matSnow);
    d.scale.set(sx, 0.3, sz);
    d.position.set(dx, 0.02, dz);
    driftGroup.add(d);
  });
  driftGroup.visible = Boolean(isWinter);
  group.add(driftGroup);

  // Doors
  const doorVariant =
    cfg.doorChoice === 'garage-door' || addons.includes('garage-door')
      ? 'rollup'
      : cfg.doorChoice === 'double-doors' || addons.includes('double-doors')
        ? 'carriage'
        : null;

  let doorW = 3;
  let doorH = 6.2;
  if (doorVariant === 'carriage') {
    doorW = Math.max(2.4, Math.min(6, W - 1.2));
    doorH = Math.min(6.2, H - 0.5);
  } else if (doorVariant === 'rollup') {
    doorW = Math.max(2.6, Math.min(8, W - 1.0));
    doorH = Math.min(6.4, H - 0.4);
  } else if (cfg.productId === 'full-station') {
    doorW = 6;
    doorH = 6.2;
  } else if (cfg.productId === 'garbage-box') {
    doorW = W - 0.6;
    doorH = Math.min(4, H - 0.5);
  } else if (cfg.productId === 'generator-home') {
    doorW = 2.5;
    doorH = Math.min(4.5, H - 0.5);
  } else if (cfg.productId === 'heat-pump-shield') {
    doorW = W - 0.6;
    doorH = Math.min(2.8, H - 0.4);
  }
  if (doorH < 1.6) doorH = Math.min(H - 0.4, 2.8);

  const doorX = doorVariant ? 0 : cfg.productId === 'luxury-shed' ? -W / 2 + doorW / 2 + 0.75 : 0;
  const doorZ = D / 2 + 0.06;

  // Door cedar trim
  addBox(0.22, doorH + 0.22, 0.16, matTrim, doorX - doorW / 2 - 0.08, wallBase + doorH / 2, doorZ + 0.01);
  addBox(0.22, doorH + 0.22, 0.16, matTrim, doorX + doorW / 2 + 0.08, wallBase + doorH / 2, doorZ + 0.01);
  addBox(doorW + 0.38, 0.22, 0.16, matTrim, doorX, wallBase + doorH + 0.06, doorZ + 0.01);

  if (doorVariant === 'rollup') {
    addBox(doorW, doorH, 0.12, matSidePlain, doorX, wallBase + doorH / 2, doorZ);
    const matSeam = new THREE.MeshStandardMaterial({ color: 0x0a0b0a, roughness: 0.6, metalness: 0.2 });
    for (let rp = 1; rp < 4; rp++) {
      addBox(doorW - 0.1, 0.07, 0.05, matSeam, doorX, wallBase + (doorH * rp) / 4, doorZ + 0.09);
    }
    [-1 / 3, 1 / 3].forEach((fx) => {
      addBox(0.06, doorH - 0.15, 0.04, matSeam, doorX + fx * doorW, wallBase + doorH / 2, doorZ + 0.085);
    });
    addBox(doorW - 0.05, 0.34, 0.2, matDoor, doorX, wallBase + doorH - 0.2, doorZ + 0.03);
    addBox(doorW - 0.2, 0.22, 0.05, matTrim, doorX, wallBase + 0.3, doorZ + 0.09);
    addBox(0.72, 0.12, 0.09, matHandle, doorX, wallBase + 0.68, doorZ + 0.15);
    addBox(0.16, 0.3, 0.09, matHandle, doorX, wallBase + 1.08, doorZ + 0.15);
  } else if (doorVariant === 'carriage' || cfg.productId === 'full-station' || cfg.productId === 'garbage-box') {
    const leafW = doorW / 2;
    [-1, 1].forEach((s) => {
      const lx = doorX + (s * leafW) / 2;
      addBox(leafW - 0.04, doorH, 0.12, matSidePlain, lx, wallBase + doorH / 2, doorZ);
      [wallBase + 0.55, wallBase + doorH / 2, wallBase + doorH - 0.55].forEach((ry) => {
        addBox(leafW - 0.3, 0.24, 0.05, matTrim, lx, ry, doorZ + 0.09);
      });
      const diagLen = Math.sqrt(Math.pow(leafW - 0.4, 2) + Math.pow(doorH - 1.2, 2));
      const cDiag = new THREE.Mesh(new THREE.BoxGeometry(0.24, diagLen, 0.05), matTrim);
      cDiag.position.set(lx, wallBase + doorH / 2, doorZ + 0.09);
      cDiag.rotation.z = s * Math.atan2(leafW - 0.4, doorH - 1.2);
      group.add(cDiag);
      [wallBase + doorH - 0.55, wallBase + 0.55].forEach((hy) => {
        addBox(Math.max(0.5, leafW - 0.55), 0.14, 0.06, matHandle, lx, hy, doorZ + 0.14);
      });
      addBox(0.09, 0.48, 0.09, matHandle, doorX + s * 0.28, wallBase + doorH / 2, doorZ + 0.15);
    });
    addBox(0.14, doorH, 0.15, matTrim, doorX, wallBase + doorH / 2, doorZ + 0.02);
  } else if (cfg.productId === 'heat-pump-shield') {
    for (let hs = 0; hs < 5; hs++) {
      addBox(doorW, 0.28, 0.1, matTrim, doorX, wallBase + 0.35 + hs * ((doorH - 0.6) / 4), doorZ + 0.02);
    }
  } else {
    addBox(doorW, doorH, 0.12, matSidePlain, doorX, wallBase + doorH / 2, doorZ);
    addBox(doorW - 0.3, 0.28, 0.05, matTrim, doorX, wallBase + doorH - 0.55, doorZ + 0.09);
    addBox(doorW - 0.3, 0.28, 0.05, matTrim, doorX, wallBase + 0.55, doorZ + 0.09);
    const diagLen = Math.sqrt(Math.pow(doorW - 0.4, 2) + Math.pow(doorH - 1.4, 2));
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.28, diagLen, 0.05), matTrim);
    diag.position.set(doorX, wallBase + doorH / 2, doorZ + 0.09);
    diag.rotation.z = Math.atan2(doorW - 0.4, doorH - 1.4);
    group.add(diag);
    addBox(0.08, 0.5, 0.08, matHandle, doorX + doorW / 2 - 0.3, wallBase + doorH / 2, doorZ + 0.14);
  }

  if (cfg.productId === 'generator-home') {
    for (let vs = 0; vs < 5; vs++) {
      addBox(0.1, 0.2, D * 0.55, matTrim, W / 2 + 0.06, wallBase + H - 1.55 + vs * 0.32, 0);
    }
  }

  // Windows
  function addSideWindow(sideSign, alongZ) {
    const winW = 2;
    const winH = 2;
    const wy = wallBase + H / 2 + 0.4;
    const wx = sideSign * (W / 2 + 0.05);
    addBox(0.14, winH + 0.24, winW + 0.24, matTrim, wx, wy, alongZ);
    addBox(0.16, winH, winW, matGlass, wx, wy, alongZ);
    addBox(0.18, winH, 0.07, matTrim, wx, wy, alongZ);
    addBox(0.18, 0.07, winW, matTrim, wx, wy, alongZ);
  }

  function addFBWindow(zSign, alongX, frameW = 2.24) {
    const winH = 2;
    const winW = frameW - 0.24;
    const wy = wallBase + H / 2 + 0.4;
    const wz = zSign * (D / 2 + 0.05);
    addBox(frameW, winH + 0.24, 0.14, matTrim, alongX, wy, wz);
    addBox(winW, winH, 0.16, matGlass, alongX, wy, wz);
    addBox(0.07, winH, 0.18, matTrim, alongX, wy, wz);
    addBox(winW, 0.07, 0.18, matTrim, alongX, wy, wz);
  }

  const nWin = Math.min(3, cfg.windows || 0);
  if (nWin > 0 && H >= 6) {
    const wp = cfg.winPlace || 'Side';
    if (wp === 'Front') {
      const doorFrameL = doorX - doorW / 2 - 0.19;
      const doorFrameR = doorX + doorW / 2 + 0.19;
      const segs = [];
      if (doorFrameL - 0.08 - (-W / 2 + 0.3) >= 1.1) segs.push({ a: -W / 2 + 0.3, b: doorFrameL - 0.08 });
      if (W / 2 - 0.3 - (doorFrameR + 0.08) >= 1.1) segs.push({ a: doorFrameR + 0.08, b: W / 2 - 0.3 });
      let totalSegW = 0;
      segs.forEach((s) => {
        s.w = s.b - s.a;
        totalSegW += s.w;
      });
      let assigned = 0;
      segs.forEach((s, idx) => {
        s.k = idx === segs.length - 1 ? nWin - assigned : Math.round((nWin * s.w) / Math.max(0.01, totalSegW));
        if (s.k < 0) s.k = 0;
        assigned += s.k;
      });
      segs.forEach((s) => {
        if (!s.k) return;
        const fw = Math.min(2.24, (s.w - (s.k + 1) * 0.12) / s.k);
        const gap = (s.w - s.k * fw) / (s.k + 1);
        for (let i = 0; i < s.k; i++) {
          addFBWindow(1, s.a + gap + fw / 2 + i * (fw + gap), fw);
        }
      });
    } else if (wp === 'Back') {
      for (let bi = 0; bi < nWin; bi++) addFBWindow(-1, -W / 2 + (W * (bi + 0.5)) / nWin);
    } else if (wp === 'Both sides') {
      const rightK = Math.ceil(nWin / 2);
      const leftK = nWin - rightK;
      for (let ri = 0; ri < rightK; ri++) addSideWindow(1, -D / 2 + (D * (ri + 0.5)) / rightK);
      for (let li = 0; li < leftK; li++) addSideWindow(-1, -D / 2 + (D * (li + 0.5)) / leftK);
    } else {
      for (let wk = 0; wk < nWin; wk++) addSideWindow(1, (nWin - 1) * 1.05 - wk * 2.1 + 0.3);
    }
  }

  // Full Station wings & porch
  const isFullStation = cfg.productId === 'full-station';
  function addLocker(sideSign, isGas) {
    const lw = 2.6;
    const ld = 5.6;
    const lh = 4.9;
    const lBase = 0.33;
    const cx = sideSign * (W / 2 + lw / 2 - 0.08);
    const cz = 0.85;
    const topY = lBase + lh;
    addBox(lw + 0.25, 0.33, ld + 0.25, matSkid, cx, 0.165, cz);
    addBox(lw, lh, ld, matSide, cx, lBase + lh / 2, cz);
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach((s) => {
      addBox(0.24, lh, 0.24, matTrim, cx + s[0] * (lw / 2 - 0.1), lBase + lh / 2, cz + s[1] * (ld / 2 - 0.1));
    });
    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.6, roofT, ld + 0.6), matRoof);
    roofMesh.position.set(cx + sideSign * 0.08, topY + 0.22, cz);
    roofMesh.rotation.z = -sideSign * 0.1;
    group.add(roofMesh);
    const ldW = 1.9;
    const ldH = 3.9;
    const lDoorZ = cz + ld / 2 + 0.06;
    addBox(ldW, ldH, 0.1, matDoor, cx, lBase + ldH / 2, lDoorZ);
    addBox(ldW + 0.2, 0.18, 0.14, matTrim, cx, lBase + ldH + 0.05, lDoorZ + 0.01);
    addBox(0.07, 0.42, 0.07, matHandle, cx + ldW / 2 - 0.28, lBase + ldH / 2, lDoorZ + 0.12);
    if (isGas) {
      for (let gs = 0; gs < 4; gs++) {
        addBox(0.1, 0.18, 1.9, matTrim, cx + sideSign * (lw / 2 + 0.06), lBase + lh - 1.5 + gs * 0.34, cz);
      }
    }
  }
  if (isFullStation && addons.includes('battery-locker')) addLocker(-1, false);
  if (isFullStation && addons.includes('gas-locker')) addLocker(1, true);

  let porchDeckTop = 0.63;
  let porchFrontZ = D / 2;
  const hasPorch = isFullStation && addons.includes('porch');
  if (hasPorch) {
    const pw = 12;
    const pd = 4.2;
    const pcz = D / 2 + pd / 2 - 0.04;
    porchFrontZ = pcz + pd / 2;
    addBox(pw, 0.24, pd, matFloor, 0, porchDeckTop - 0.12, pcz);
    addBox(pw - 0.4, 0.3, 0.3, matSkid, 0, 0.15, porchFrontZ - 0.4);
    addBox(3.2, 0.2, 0.95, matFloor, 0, 0.1, porchFrontZ + 0.48);
    const postTopY = 6.28;
    [-1, 0, 1].forEach((s) => {
      const px = s * (pw / 2 - 0.35);
      addBox(0.3, postTopY - porchDeckTop, 0.3, matTrim, px, porchDeckTop + (postTopY - porchDeckTop) / 2, porchFrontZ - 0.35);
    });
    addBox(pw + 0.1, 0.26, 0.26, matTrim, 0, postTopY - 0.05, porchFrontZ - 0.35);
    addSlopeZY(porchFrontZ + 0.45, postTopY + 0.05, D / 2 - 0.15, wallTop - 0.45, pw + 0.7, 0);
  }

  // Ramp
  if (addons.includes('ramp')) {
    const rampW = Math.min(W - 0.5, doorW + 0.9);
    const rampTopY = hasPorch ? porchDeckTop : floorY;
    const rampZ0 = hasPorch ? porchFrontZ + 0.45 : D / 2;
    const landD = 0.95;
    const landZ1 = rampZ0 + landD;
    addBox(rampW, 0.14, landD + 0.15, matFloor, doorX, rampTopY - 0.07, rampZ0 + landD / 2 - 0.04);
    [-1, 1].forEach((s) => {
      addBox(0.16, 0.3, landD + 0.15, matTrim, doorX + s * (rampW / 2 - 0.08), rampTopY - 0.06, rampZ0 + landD / 2 - 0.04);
    });
    const slopeRun = Math.max(2.3, rampTopY * 3.6);
    const slopeDrop = rampTopY - 0.05;
    const slopeLen = Math.sqrt(slopeRun * slopeRun + slopeDrop * slopeDrop);
    const slopeAng = Math.atan2(slopeDrop, slopeRun);
    const snY = Math.cos(slopeAng);
    const snZ = Math.sin(slopeAng);
    const sMidY = rampTopY - slopeDrop / 2;
    const sMidZ = landZ1 + slopeRun / 2;
    const slopeMesh = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.14, slopeLen + 0.1), matFloor);
    slopeMesh.position.set(doorX, sMidY - snY * 0.07, sMidZ - snZ * 0.07);
    slopeMesh.rotation.x = slopeAng;
    group.add(slopeMesh);
    [-1, 1].forEach((s) => {
      const eb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, slopeLen + 0.1), matTrim);
      eb.position.set(doorX + s * (rampW / 2 - 0.08), sMidY - snY * 0.02, sMidZ - snZ * 0.02);
      eb.rotation.x = slopeAng;
      group.add(eb);
    });
  }

  // Interior Loft
  let loftTopY = null;
  if (addons.includes('loft')) {
    const loftGap = Math.min(2.3, W * 0.32);
    const loftDepth = D / 2;
    const loftDeckW = Math.max(1.6, W - wallT * 2 - loftGap);
    const loftLift = Math.min(H - 1.6, Math.max(1.4, H * 0.66));
    const loftY = wallBase + loftLift;
    const loftDeckTop = loftY + 0.44;
    const loftCx = -W / 2 + wallT + loftDeckW / 2;
    const loftCz = -D / 2 + loftDepth / 2;
    const loftFrontZ = -D / 2 + loftDepth;
    addBox(loftDeckW, 0.14, loftDepth, matPine, loftCx, loftDeckTop - 0.07, loftCz);
    addBox(loftDeckW, 0.34, 0.14, matTrim, loftCx, loftDeckTop - 0.12, loftFrontZ - 0.02);
    addBox(loftDeckW - 0.2, 0.12, 0.12, matTrim, loftCx, loftDeckTop + 1.05, loftFrontZ - 0.08);
    const ladX = W / 2 - wallT - loftGap / 2;
    const ladW = Math.min(1.5, loftGap * 0.68);
    beamBetween(ladX - ladW / 2, floorY, loftFrontZ + 0.95, ladX - ladW / 2, loftDeckTop, loftFrontZ + 0.12, 0.13, matTrim);
    beamBetween(ladX + ladW / 2, floorY, loftFrontZ + 0.95, ladX + ladW / 2, loftDeckTop, loftFrontZ + 0.12, 0.13, matTrim);
    for (let r = 1; r <= 4; r++) {
      const t = r / 4.6;
      addBox(ladW, 0.1, 0.16, matPine, ladX, floorY + (loftDeckTop - floorY) * t, loftFrontZ + 0.95 - 0.83 * t);
    }
    loftTopY = loftDeckTop;
  }

  // Interior Workbench
  if (addons.includes('workbench')) {
    const benchDepth = Math.min(1.9, Math.max(0.9, W * 0.3));
    const benchLen = Math.min(Math.max(1.2, D / 2 - 0.3), D - 0.6);
    const benchTopY = floorY + Math.min(2.85, Math.max(1.15, H * 0.4));
    const benchCx = -W / 2 + wallT + benchDepth / 2;
    const benchCz = D / 2 - wallT - benchLen / 2 - 0.12;
    addBox(benchDepth, 0.16, benchLen, matPine, benchCx, benchTopY - 0.08, benchCz);
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach((s) => {
      addBox(
        0.2,
        benchTopY - 0.16 - floorY,
        0.2,
        matTrim,
        benchCx + s[0] * (benchDepth / 2 - 0.22),
        floorY + (benchTopY - 0.16 - floorY) / 2,
        benchCz + s[1] * (benchLen / 2 - 0.22)
      );
    });
    addBox(benchDepth - 0.3, 0.1, benchLen - 0.3, matFloor, benchCx, floorY + 0.55, benchCz);
  }

  // Interior Pine Lining
  if (addons.includes('insulation')) {
    const linT = 0.06;
    const linY = wallBase + H / 2;
    addBox(linT, H - 0.02, D - wallT * 2, matPineWall, -W / 2 + wallT + linT / 2, linY, 0);
    addBox(linT, H - 0.02, D - wallT * 2, matPineWall, W / 2 - wallT - linT / 2, linY, 0);
    addBox(W - wallT * 2, H - 0.02, linT, matPineWall, 0, linY, -D / 2 + wallT + linT / 2);
    addBox(W - wallT * 2, H - 0.02, linT, matPineWall, 0, linY, D / 2 - wallT - linT / 2);
  }

  // Interior Electrical Package + Night Lights
  if (addons.includes('electrical')) {
    const eOff = addons.includes('insulation') ? 0.06 : 0;
    const matPanelBox = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, roughness: 0.45, metalness: 0.25 });
    const matOutlet = new THREE.MeshStandardMaterial({ color: 0xe9e6da, roughness: 0.5 });
    const matBatten = new THREE.MeshStandardMaterial({ color: 0x3a3e42, roughness: 0.5 });
    const matLamp = new THREE.MeshStandardMaterial({
      color: 0xfff3d0,
      roughness: 0.35,
      emissive: 0xffe9a8,
      emissiveIntensity: isNight ? 2.2 : 0.85,
    });
    const batLen = Math.min(3.4, Math.max(0.9, D * 0.5));
    const batY = wallTop - 0.38;
    [-1, 1].forEach((s) => {
      const bx = s * (W / 2 - wallT - eOff - 0.09);
      addBox(0.18, 0.12, batLen, matBatten, bx, batY, 0);
      addBox(0.06, 0.07, batLen - 0.15, matLamp, bx - s * 0.09, batY - 0.01, 0);
    });
    if (isNight) {
      const pl = new THREE.PointLight(0xffd9a3, 3.2, Math.max(W, D) * 3.2, 1.4);
      pl.position.set(0, Math.max(floorY + 1.2, batY - 0.35), 0);
      group.add(pl);
    }
    const outY = floorY + Math.min(1.15, Math.max(0.55, H * 0.3));
    addBox(0.32, 0.56, 0.06, matOutlet, -W * 0.18, outY, -D / 2 + wallT + eOff + 0.03);
    addBox(0.85, 1.3, 0.2, matPanelBox, Math.min(W / 2 - 0.9, doorX + doorW / 2 + 0.7), wallBase + H * 0.5, D / 2 - wallT - eOff - 0.1);
  }

  // Interior Solar Battery + Inverter
  if (addons.includes('solar')) {
    const matBatt = new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.5 });
    const matInv = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.5 });
    const battW = Math.min(1.9, Math.max(0.8, W * 0.32));
    const battH = Math.min(2.9, Math.max(1.1, H * 0.42));
    const battX = W / 2 - wallT - battW / 2 - 0.25;
    const battZ = -D / 2 + wallT + 0.55;
    addBox(battW, battH, 0.9, matBatt, battX, floorY + battH / 2 + 0.12, battZ);
    addBox(1.2, 1.5, 0.32, matInv, battX - battW / 2 - 0.9, wallBase + H * 0.48, -D / 2 + wallT + 0.2);
  }

  group.userData = {
    peakY: ridgeY + 0.2,
    loftY: loftTopY,
    dims,
  };
  return group;
}

export default function ShedViewport3D({
  config,
  isNight,
  isWinter,
  showDims,
  isInside,
  onToggleNight,
  onToggleWinter,
  onToggleDims,
  onToggleInside,
}) {
  const stageRef = useRef(null);
  const mountRef = useRef(null);
  const dimWidthRef = useRef(null);
  const dimDepthRef = useRef(null);
  const dimWallRef = useRef(null);
  const dimPeakRef = useRef(null);

  const threeRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    shedGroup: null,
    hemi: null,
    sun: null,
    fill: null,
    interiorLight: null,
    lawn: null,
    snowGround: null,
    isSoftwareGl: false,
    needsRender: true,
    rafId: 0,
    lastSizeKey: '',
    projVec: new THREE.Vector3(),
  });

  const latestPropsRef = useRef({ config, isNight, isWinter, showDims, isInside });
  latestPropsRef.current = { config, isNight, isWinter, showDims, isInside };

  const [webglError, setWebglError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dims = getShedDimensions(config.productId, config.sizeId);
  const peakFt = computePeakHeightFt(dims, config.roofStyle, config.pitch);

  const requestRender = useCallback(() => {
    threeRef.current.needsRender = true;
  }, []);

  // Mount Three.js once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const state = threeRef.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        alpha: true,
      });
    } catch {
      setWebglError(true);
      return;
    }

    // Detect software WebGL (SwiftShader/llvmpipe) to ensure snappy rendering
    let isSoftwareGl = false;
    try {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(rStr);
    } catch {
      isSoftwareGl = false;
    }
    state.isSoftwareGl = isSoftwareGl;

    const w = Math.max(container.clientWidth, 300);
    const h = Math.max(container.clientHeight, 300);
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const onContextLost = (e) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
      state.needsRender = true;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    container.appendChild(renderer.domElement);
    state.renderer = renderer;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xdfe3d8, 55, 110);
    state.scene = scene;

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 300);
    camera.position.set(16, 12, 18);
    state.camera = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 5;
    controls.maxDistance = 42;
    controls.target.set(0, 3.2, 0);
    controls.update();
    controls.addEventListener('change', () => {
      state.needsRender = true;
    });
    state.controls = controls;

    // Three-point + hemisphere studio outdoor lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x5c6b52, 0.95);
    scene.add(hemi);
    state.hemi = hemi;

    const sun = new THREE.DirectionalLight(0xfff3dd, 1.55);
    sun.position.set(14, 20, 10);
    if (!isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.left = -16;
      sun.shadow.camera.right = 16;
      sun.shadow.camera.top = 16;
      sun.shadow.camera.bottom = -16;
      sun.shadow.bias = -0.0005;
    }
    scene.add(sun);
    state.sun = sun;

    const fill = new THREE.DirectionalLight(0xdce8ff, 0.5);
    fill.position.set(-13, 11, -7);
    scene.add(fill);
    state.fill = fill;

    const interiorLight = new THREE.AmbientLight(0xfff5e4, 0);
    scene.add(interiorLight);
    state.interiorLight = interiorLight;

    // Ground lawn + snow ground disc
    const lawn = new THREE.Mesh(
      new THREE.CircleGeometry(60, 48),
      new THREE.MeshStandardMaterial({ color: 0x7d9b6a, roughness: 1 })
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = -0.02;
    lawn.receiveShadow = !isSoftwareGl;
    scene.add(lawn);
    state.lawn = lawn;

    const snowGround = new THREE.Mesh(
      new THREE.CircleGeometry(60, 48),
      new THREE.MeshStandardMaterial({ color: 0xe9eff4, roughness: 1 })
    );
    snowGround.rotation.x = -Math.PI / 2;
    snowGround.position.y = -0.005;
    snowGround.visible = false;
    scene.add(snowGround);
    state.snowGround = snowGround;

    function updateProjectedLabels() {
      const { config: curCfg, showDims: curDims, isInside: curInside } = latestPropsRef.current;
      const els = [dimWidthRef.current, dimDepthRef.current, dimWallRef.current, dimPeakRef.current];
      if (!curDims || curInside || !container) {
        els.forEach((el) => {
          if (el) el.style.display = 'none';
        });
        return;
      }
      const curD = getShedDimensions(curCfg.productId, curCfg.sizeId);
      const curPeak =
        (state.shedGroup && state.shedGroup.userData && state.shedGroup.userData.peakY) ||
        computePeakHeightFt(curD, curCfg.roofStyle, curCfg.pitch);

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (!cw || !ch) return;

      const pts = [
        [dimWidthRef.current, 0, 0.5, curD.depth / 2 + 1.2],
        [dimDepthRef.current, curD.width / 2 + 1.2, 0.5, 0],
        [dimWallRef.current, curD.width / 2 + 0.6, 0.68 + curD.wallHeight / 2, curD.depth / 2 + 0.6],
        [dimPeakRef.current, 0, curPeak + 0.25, 0],
      ];

      pts.forEach(([el, px, py, pz]) => {
        if (!el) return;
        state.projVec.set(px, py, pz).project(camera);
        if (state.projVec.z > 1 || state.projVec.z < -1) {
          el.style.display = 'none';
          return;
        }
        const rawX = (state.projVec.x * 0.5 + 0.5) * cw;
        const rawY = (-state.projVec.y * 0.5 + 0.5) * ch;
        const clampedX = Math.max(64, Math.min(cw - 64, rawX));
        const clampedY = Math.max(76, Math.min(ch - 82, rawY));
        el.style.display = '';
        el.style.left = `${clampedX}px`;
        el.style.top = `${clampedY}px`;
      });
    }

    const animate = () => {
      state.rafId = requestAnimationFrame(animate);
      const moved = controls.update();
      if (state.needsRender || moved) {
        renderer.render(scene, camera);
        updateProjectedLabels();
        state.needsRender = false;
      }
    };
    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      state.needsRender = true;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(state.rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (state.shedGroup) {
        scene.remove(state.shedGroup);
        disposeGroup(state.shedGroup);
      }
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild shed geometry + apply lighting/season on state changes
  useEffect(() => {
    const state = threeRef.current;
    if (!state.scene || !state.camera || !state.controls) return;

    if (state.shedGroup) {
      state.scene.remove(state.shedGroup);
      disposeGroup(state.shedGroup);
    }

    const nextGroup = buildShedGroup(config, isNight, isWinter, isInside, state.isSoftwareGl);
    state.scene.add(nextGroup);
    state.shedGroup = nextGroup;

    // Update lighting & atmosphere
    if (state.scene.fog) {
      state.scene.fog.color.setHex(isNight ? 0x182435 : isWinter ? 0xe4ebf1 : 0xdfe3d8);
      state.scene.fog.near = isNight ? 45 : 55;
      state.scene.fog.far = isNight ? 95 : 110;
    }
    if (state.hemi) {
      state.hemi.color.setHex(isNight ? 0x9bb4e2 : 0xffffff);
      state.hemi.groundColor.setHex(isNight ? 0x263226 : 0x5c6b52);
      state.hemi.intensity = isNight ? (isInside ? 0.62 : 0.45) : 0.95;
    }
    if (state.sun) {
      state.sun.color.setHex(isNight ? 0xb4ccf0 : 0xfff3dd);
      state.sun.intensity = isNight ? (isInside ? 0.65 : 0.42) : 1.55;
    }
    if (state.fill) {
      state.fill.color.setHex(isNight ? 0x6b85ab : 0xdce8ff);
      state.fill.intensity = isNight ? 0.28 : 0.5;
    }
    if (state.interiorLight) {
      state.interiorLight.intensity = isInside ? (isNight ? 0.72 : 0.4) : 0;
    }
    if (state.lawn) {
      state.lawn.material.color.setHex(isNight ? 0x2f4a2e : 0x7d9b6a);
    }
    if (state.snowGround) {
      state.snowGround.visible = isWinter;
      state.snowGround.material.color.setHex(isNight ? 0xaebfd2 : 0xe9eff4);
    }

    // Camera framing on footprint or interior change
    const sizeKey = `${config.productId}:${config.sizeId}:${isInside}`;
    if (state.lastSizeKey !== sizeKey) {
      state.lastSizeKey = sizeKey;
      const curD = nextGroup.userData.dims;
      const span = Math.max(curD.width, curD.depth);
      if (isInside) {
        const wallTopY = 0.68 + curD.wallHeight;
        state.camera.fov = 50;
        state.camera.updateProjectionMatrix();
        state.camera.position.set(
          curD.width * 0.56,
          wallTopY + Math.max(4.4, span * 0.42),
          curD.depth * 0.66
        );
        state.controls.target.set(0, 0.68 + curD.wallHeight * 0.34, 0);
      } else {
        state.camera.fov = 42;
        state.camera.updateProjectionMatrix();
        const radius = Math.min(38, Math.max(16, span * 1.85 + 5.5));
        state.camera.position.set(radius * 0.68, radius * 0.52, radius * 0.75);
        state.controls.target.set(0, (nextGroup.userData.peakY || 9) * 0.48, 0);
      }
      state.controls.update();
    }

    state.needsRender = true;
  }, [config, isNight, isWinter, isInside]);

  useEffect(() => {
    requestRender();
  }, [showDims, requestRender]);

  // Listen for fullscreen change
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      requestRender();
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [requestRender]);

  const rotateBy = (deltaRad) => {
    const { camera, controls } = threeRef.current;
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const radius = Math.sqrt(offset.x * offset.x + offset.z * offset.z);
    const currentTheta = Math.atan2(offset.x, offset.z) + deltaRad;
    offset.x = Math.sin(currentTheta) * radius;
    offset.z = Math.cos(currentTheta) * radius;
    camera.position.copy(controls.target).add(offset);
    controls.update();
    requestRender();
  };

  const zoomBy = (factor) => {
    const { camera, controls } = threeRef.current;
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target).multiplyScalar(factor);
    const len = offset.length();
    if (len < 5 || len > 42) return;
    camera.position.copy(controls.target).add(offset);
    controls.update();
    requestRender();
  };

  const resetView = () => {
    const { camera, controls, shedGroup } = threeRef.current;
    if (!camera || !controls) return;
    if (isInside && onToggleInside) onToggleInside(false);
    const curD = getShedDimensions(config.productId, config.sizeId);
    const span = Math.max(curD.width, curD.depth);
    const radius = Math.min(36, Math.max(15, span * 1.7 + 5));
    camera.fov = 42;
    camera.updateProjectionMatrix();
    camera.position.set(radius * 0.68, radius * 0.52, radius * 0.75);
    controls.target.set(0, ((shedGroup?.userData?.peakY) || 9) / 2.4, 0);
    controls.update();
    requestRender();
  };

  const savePng = () => {
    const { renderer, scene, camera } = threeRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `placed-${config.productId}-${config.sizeId}.png`;
    a.click();
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const stageThemeClass = `cfg-stage${isNight ? ' night' : ''}${isWinter ? ' winter' : ''}${
    isFullscreen ? ' fs-active' : ''
  }`;

  return (
    <div
      ref={stageRef}
      className={stageThemeClass}
      data-testid="shed-3d-stage"
      data-inside={isInside ? 'true' : 'false'}
      data-night={isNight ? 'true' : 'false'}
      data-winter={isWinter ? 'true' : 'false'}
    >
      <div
        ref={mountRef}
        className="cfg-canvas-mount"
        aria-label="Interactive 3D shed preview. Drag to rotate, scroll or pinch to zoom."
      />

      {webglError && (
        <div className="cfg-webgl-fallback">
          <p>
            Interactive 3D view is unavailable in this browser session. Pricing, spec sheet, and build request tools remain active.
          </p>
        </div>
      )}

      {/* Top-Left Interior View Button */}
      <div className="cfg-stage-left-tools">
        <button
          type="button"
          onClick={() => onToggleInside(!isInside)}
          aria-pressed={isInside}
          className={`cfg-tool-btn cfg-tool-pill ${isInside ? 'active' : ''}`}
        >
          {isInside ? 'View Outside' : 'View Inside'}
        </button>
      </div>

      {/* Top-Right Scene Controls */}
      <div className="cfg-stage-actions">
        <button type="button" onClick={() => rotateBy(Math.PI / 6)} className="cfg-tool-btn">
          Rotate Left
        </button>
        <button type="button" onClick={() => rotateBy(-Math.PI / 6)} className="cfg-tool-btn">
          Rotate Right
        </button>
        <button
          type="button"
          onClick={() => onToggleNight(!isNight)}
          aria-pressed={isNight}
          className={`cfg-tool-btn ${isNight ? 'active-night' : ''}`}
        >
          {isNight ? 'Day Light' : 'Night Light'}
        </button>
        <button
          type="button"
          onClick={() => onToggleWinter(!isWinter)}
          aria-pressed={isWinter}
          className={`cfg-tool-btn ${isWinter ? 'active-winter' : ''}`}
        >
          {isWinter ? 'Summer' : 'Winter'}
        </button>
        <button
          type="button"
          onClick={() => onToggleDims(!showDims)}
          aria-pressed={showDims}
          className={`cfg-tool-btn ${showDims ? 'active' : ''}`}
        >
          Dimensions
        </button>
        <button type="button" onClick={savePng} className="cfg-tool-btn">
          Save PNG
        </button>
        <button type="button" onClick={resetView} className="cfg-tool-btn">
          Reset View
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-pressed={isFullscreen}
          className="cfg-tool-btn"
        >
          {isFullscreen ? 'Exit Full' : 'Full Screen'}
        </button>
      </div>

      {/* Right Zoom Buttons */}
      <div className="cfg-zoom-tools">
        <button type="button" onClick={() => zoomBy(0.84)} aria-label="Zoom in" className="cfg-zoom-btn">
          +
        </button>
        <button type="button" onClick={() => zoomBy(1.18)} aria-label="Zoom out" className="cfg-zoom-btn">
          −
        </button>
      </div>

      {/* Projected 3D Dimension Labels */}
      <div className="cfg-dim-labels" aria-hidden={!showDims || isInside}>
        <span ref={dimWidthRef} className="cfg-dim-chip">
          Width {dims.width} ft
        </span>
        <span ref={dimDepthRef} className="cfg-dim-chip">
          Depth {dims.depth} ft
        </span>
        <span ref={dimWallRef} className="cfg-dim-chip">
          Wall {dims.wallHeight} ft
        </span>
        <span ref={dimPeakRef} className="cfg-dim-chip cfg-dim-peak">
          Peak ≈ {peakFt} ft
        </span>
      </div>

      {/* Bottom-Left Spec Readout */}
      <div className="cfg-stage-overlay">
        <div className="cfg-dims-card">
          <strong>
            {dims.width}×{dims.depth} ft · {dims.wallHeight} ft Walls · Peak ≈ {peakFt} ft
          </strong>
          <span>
            Drag to orbit · Scroll to zoom · {config.roofStyle.toUpperCase()} {config.pitch}:12
          </span>
        </div>
      </div>
    </div>
  );
}
