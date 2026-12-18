// 3D In-World Volumetric Hologram Projection for selected SMT accounts.
// Displays ground emitter rings, scanline beam cone, API_MASTER metrics slate,
// and extruded 3D Week 1-6 weekly sales columns above the selected character.

import * as THREE from "three";

const NUM_FORMAT_ID = new Intl.NumberFormat("id-ID");

function formatRp(val) {
  if (val === null || val === undefined || !Number.isFinite(val)) return "-";
  const sign = val < 0 ? "-" : "";
  return `${sign}Rp ${NUM_FORMAT_ID.format(Math.abs(Math.round(val)))}`;
}

function formatCompactRp(val) {
  if (!Number.isFinite(val) || val === 0) return "0";
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}Jt`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}Rb`;
  return `${sign}${Math.round(abs)}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawHologramSlate(canvas, acct, deptTargets = [], targetConfig = {}) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const furniproTarget = Number(targetConfig?.furniproTarget || 40);
  const commserTarget = Number(targetConfig?.commserTarget || 1_000_000);

  // Translucent dark-glass holographic backing
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "rgba(7, 24, 36, 0.92)");
  bg.addColorStop(0.55, "rgba(8, 32, 46, 0.88)");
  bg.addColorStop(1, "rgba(6, 20, 32, 0.94)");
  drawRoundedRect(ctx, 10, 10, W - 20, H - 20, 24);
  ctx.fillStyle = bg;
  ctx.fill();

  // Subtle holographic scanlines
  ctx.fillStyle = "rgba(72, 232, 255, 0.04)";
  for (let y = 20; y < H - 20; y += 8) {
    ctx.fillRect(14, y, W - 28, 2);
  }

  // Cyan luminous frame
  drawRoundedRect(ctx, 10, 10, W - 20, H - 20, 24);
  ctx.strokeStyle = "rgba(56, 236, 255, 0.86)";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Corner brackets
  ctx.strokeStyle = "#9cf9ff";
  ctx.lineWidth = 5;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(22, 52);
  ctx.lineTo(22, 22);
  ctx.lineTo(52, 22);
  // Top-right
  ctx.moveTo(W - 52, 22);
  ctx.lineTo(W - 22, 22);
  ctx.lineTo(W - 22, 52);
  // Bottom-left
  ctx.moveTo(22, H - 52);
  ctx.lineTo(22, H - 22);
  ctx.lineTo(52, H - 22);
  // Bottom-right
  ctx.moveTo(W - 52, H - 22);
  ctx.lineTo(W - 22, H - 22);
  ctx.lineTo(W - 22, H - 52);
  ctx.stroke();

  // Header eyebrow
  const clusterName = String(acct.cluster || "").trim().toUpperCase();
  ctx.fillStyle = "#5eeeff";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(
    clusterName ? `API_MASTER  ·  NIK ${acct.nik || "-"}  ·  ${clusterName}` : `API_MASTER  ·  NIK ${acct.nik || "-"}`,
    42,
    48,
  );

  // Island tag top right
  ctx.textAlign = "right";
  ctx.fillStyle = "#7ffad1";
  ctx.fillText("ISLAND OF J370 · 3D HOLOGRAM", W - 42, 48);

  // SMT Name
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  let titleFontSize = 42;
  const rawName = String(acct.name || "SMT");
  ctx.font = `800 ${titleFontSize}px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif`;
  while (ctx.measureText(rawName).width > W - 88 && titleFontSize > 26) {
    titleFontSize -= 2;
    ctx.font = `800 ${titleFontSize}px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif`;
  }
  ctx.fillText(rawName, 42, 96);

  // Divider line
  ctx.strokeStyle = "rgba(82, 238, 255, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 128);
  ctx.lineTo(W - 42, 128);
  ctx.stroke();

  // 4 API_MASTER KPI tiles
  const furniproVal = acct.furnipro ?? 0;
  const furniproPct = furniproTarget > 0 ? Math.round((furniproVal / furniproTarget) * 100) : 0;
  const commserVal = acct.commser ?? 0;
  const commserPct = commserTarget > 0 ? Math.round((commserVal / commserTarget) * 100) : 0;

  const cards = [
    {
      label: `FURNIPRO · TGT ${furniproTarget} (${furniproPct}%)`,
      val: acct.furnipro !== null ? NUM_FORMAT_ID.format(acct.furnipro) : "-",
      isPos: furniproVal >= furniproTarget,
    },
    {
      label: `COMMSER · TGT ${formatCompactRp(commserTarget)} (${commserPct}%)`,
      val: formatRp(acct.commser),
      isPos: commserVal >= commserTarget,
    },
    {
      label: "FURNITURE",
      val: formatRp(acct.furniture),
      isPos: (acct.furniture ?? 0) >= 0,
    },
    {
      label: "ACCESSORIS",
      val: formatRp(acct.accessoris),
      isPos: (acct.accessoris ?? 0) >= 0,
    },
  ];

  const gridTop = 144;
  const gap = 14;
  const cardW = (W - 84 - gap) / 2;
  const cardH = 96;

  cards.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 42 + col * (cardW + gap);
    const cy = gridTop + row * (cardH + 12);

    drawRoundedRect(ctx, cx, cy, cardW, cardH, 14);
    ctx.fillStyle = "rgba(18, 56, 78, 0.62)";
    ctx.fill();
    ctx.strokeStyle = c.isPos ? "rgba(62, 242, 176, 0.45)" : "rgba(255, 118, 118, 0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#8ae7ff";
    ctx.font = "700 18px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(c.label, cx + 18, cy + 28);

    ctx.fillStyle = c.isPos ? "#7effcf" : "#ff9b9b";
    let vSize = 30;
    ctx.font = `800 ${vSize}px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif`;
    while (ctx.measureText(c.val).width > cardW - 36 && vSize > 20) {
      vSize -= 2;
      ctx.font = `800 ${vSize}px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif`;
    }
    ctx.fillText(c.val, cx + 18, cy + 68);
  });

  // Footer Summary Bar
  const footY = 368;
  drawRoundedRect(ctx, 42, footY, W - 84, 88, 14);
  ctx.fillStyle = "rgba(14, 48, 68, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(82, 238, 255, 0.4)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#9cefff";
  ctx.font = "700 19px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText("TOTAL PENCAPAIAN WEEK 1 – 6", 62, footY + 28);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 32px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(formatRp(acct.totalWeeklySales || 0), 62, footY + 62);

  ctx.textAlign = "right";
  ctx.fillStyle = "#7effcf";
  ctx.font = "700 20px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(
    acct.bestWeekLabel ? `Puncak: ${acct.bestWeekLabel}` : `${acct.activeWeeksCount || 0} Minggu Aktif`,
    W - 62,
    footY + 28,
  );
  ctx.fillStyle = "#d9fbff";
  ctx.font = "700 24px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(
    acct.bestWeekSales ? formatCompactRp(acct.bestWeekSales) : "-",
    W - 62,
    footY + 62,
  );

  // Target Dept & Cluster Targets + 80/20 Mix status strip
  const smtMainTargets = Array.isArray(targetConfig?.smtMainTargets) ? targetConfig.smtMainTargets : [];
  const clusterTargets =
    targetConfig?.clusterTargets && typeof targetConfig.clusterTargets === "object"
      ? targetConfig.clusterTargets
      : {};
  const deptTargetsArr = Array.isArray(deptTargets) ? deptTargets : [];
  const totalTargetPerSmt = deptTargetsArr.reduce((sum, d) => sum + (d?.targetPerSmt || 0), 0);
  const deptSalesMap = acct.deptSales && typeof acct.deptSales === "object" ? acct.deptSales : {};
  const deptSalesEntries = Object.values(deptSalesMap);
  const totalDeptAchieved = deptSalesEntries.reduce((sum, v) => sum + (Number(v) || 0), 0);
  const smtActualTotal = Math.max(Number(acct.totalWeeklySales || 0), totalDeptAchieved) || Number(acct.clusterSales || 0);
  const resolvedClusterTarget =
    Number(acct.clusterTarget || 0) ||
    (clusterName && Number(clusterTargets[clusterName] || 0)) ||
    0;
  const clusterPct =
    resolvedClusterTarget > 0 ? Math.round((smtActualTotal / resolvedClusterTarget) * 100) : 0;

  let line1Text = "";
  if (resolvedClusterTarget > 0) {
    line1Text = `TARGET ${clusterName || "CLUSTER"}: ${formatRp(resolvedClusterTarget)} · CAPAIAN ${formatCompactRp(smtActualTotal)} (${clusterPct}%)`;
  } else if (deptTargetsArr.length > 0) {
    const totalPct = totalTargetPerSmt > 0 ? Math.round((totalDeptAchieved / totalTargetPerSmt) * 100) : 0;
    line1Text =
      deptSalesEntries.length > 0
        ? `CAPAIAN DEPT ${formatCompactRp(totalDeptAchieved)}/${formatCompactRp(totalTargetPerSmt)} (${totalPct}%)`
        : `TARGET ${deptTargetsArr.length} DEPT (${formatCompactRp(totalTargetPerSmt)}/SMT)`;
  } else if (smtMainTargets.length > 0) {
    line1Text = smtMainTargets
      .slice(0, 4)
      .map((t) => `${t.label}: ${formatCompactRp(t.value)}`)
      .join(" · ");
  }

  if (line1Text) {
    ctx.textAlign = "left";
    ctx.fillStyle = resolvedClusterTarget > 0 && clusterPct >= 100 ? "#7effcf" : "#76e9ff";
    ctx.font = "700 17px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.fillText(line1Text, 42, 484);
  }

  // Line 2: 80% Furniture / 20% Accessoris + Cluster Target Breakdown
  const furnVal = Number(acct.furniture || 0);
  const accVal = Number(acct.accessoris || 0);
  const posSum = Math.max(0, furnVal) + Math.max(0, accVal);
  const furnShare = posSum > 0 ? Math.round((Math.max(0, furnVal) / posSum) * 100) : 0;
  const accShare = posSum > 0 ? Math.round((Math.max(0, accVal) / posSum) * 100) : 0;
  const refMonthlyTarget = resolvedClusterTarget > 0 ? resolvedClusterTarget : totalTargetPerSmt;
  const furnTarget80 = refMonthlyTarget > 0 ? Math.round(refMonthlyTarget * 0.8) : 0;
  const accTarget20 = refMonthlyTarget > 0 ? Math.round(refMonthlyTarget * 0.2) : 0;
  const mixMet =
    furnTarget80 > 0 && accTarget20 > 0
      ? furnVal >= furnTarget80 && accVal >= accTarget20
      : furnVal > 0 && accVal > 0 && (furnVal / (furnVal + accVal) >= 0.8 || accVal / (furnVal + accVal) >= 0.2);

  ctx.textAlign = "left";
  ctx.fillStyle = mixMet ? "#7dffb3" : "#ffb8b8";
  ctx.font = "700 17px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(
    `80% FURN / 20% ACC: ${mixMet ? "TERCAPAI" : "BELUM TERCAPAI"} (${furnShare}% / ${accShare}%)`,
    42,
    518,
  );
  if (smtMainTargets.length > 0) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#9cefff";
    const clusterChips = smtMainTargets
      .slice(0, 4)
      .map((t) => `${t.label.replace(/^TARGET[\s_:-]+/i, "").slice(0, 7)} ${formatCompactRp(t.value)}`)
      .join(" | ");
    ctx.fillText(clusterChips, W - 42, 518);
  }
}

function drawWeekLabelTexture(canvas, label, valueText, targetPctText = "") {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#95f6ff";
  ctx.font = "800 32px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(targetPctText ? `${label} (${targetPctText})` : label, canvas.width * 0.5, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 28px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(valueText, canvas.width * 0.5, 68);
}

export function createSmtHologram(maxAniso = 4) {
  const root = new THREE.Group();
  root.visible = false;

  // 1. Ground Emitter Rings
  const emitterGroup = new THREE.Group();
  const outerRingGeo = new THREE.RingGeometry(1.18, 1.34, 48);
  outerRingGeo.rotateX(-Math.PI / 2);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: "#33eaff",
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.position.y = 0.08;
  outerRing.raycast = () => {};

  const innerRingGeo = new THREE.RingGeometry(0.84, 0.94, 6);
  innerRingGeo.rotateX(-Math.PI / 2);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: "#4bf5b7",
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.position.y = 0.095;
  innerRing.raycast = () => {};
  emitterGroup.add(outerRing, innerRing);
  root.add(emitterGroup);

  // 2. Volumetric Projection Beam Cone with animated cyan scanlines
  const beamGeo = new THREE.CylinderGeometry(2.75, 0.92, 2.35, 32, 1, true);
  beamGeo.translate(0, 1.25, 0);
  const beamUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.36 },
  };
  const beamMat = new THREE.ShaderMaterial({
    uniforms: beamUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float fade = (1.0 - vUv.y) * smoothstep(0.0, 0.14, vUv.y);
        float scan = 0.65 + 0.35 * sin((vUv.y * 28.0 - uTime * 4.5));
        float streaks = 0.72 + 0.28 * sin(vUv.x * 37.699 + uTime * 1.4);
        vec3 col = mix(vec3(0.18, 0.92, 1.0), vec3(0.28, 0.96, 0.74), vUv.y);
        gl_FragColor = vec4(col, fade * scan * streaks * uOpacity);
      }
    `,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.raycast = () => {};
  root.add(beamMesh);

  // 3. Billboarded Holographic Deck (Slate + 3D Weekly Bars)
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 2.55, 0);
  root.add(deckGroup);

  const slateCanvas = document.createElement("canvas");
  slateCanvas.width = 1024;
  slateCanvas.height = 556;
  const slateTex = new THREE.CanvasTexture(slateCanvas);
  slateTex.colorSpace = THREE.SRGBColorSpace;
  slateTex.anisotropy = Math.min(8, maxAniso);

  const slateGeo = new THREE.PlaneGeometry(5.9, 3.2);
  const slateMat = new THREE.MeshBasicMaterial({
    map: slateTex,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const slateMesh = new THREE.Mesh(slateGeo, slateMat);
  slateMesh.position.set(0, 2.86, 0);
  slateMesh.raycast = () => {};
  deckGroup.add(slateMesh);

  // 3D Stage shelf beneath slate holding 6 volumetric bars (Week 1..Week 6)
  const shelfGeo = new THREE.BoxGeometry(5.6, 0.08, 1.18);
  const shelfMat = new THREE.MeshBasicMaterial({
    color: "#1fd8f5",
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shelfMesh = new THREE.Mesh(shelfGeo, shelfMat);
  shelfMesh.position.set(0, 0.04, 0.14);
  shelfMesh.raycast = () => {};
  deckGroup.add(shelfMesh);

  const barCount = 6;
  const barGeo = new THREE.BoxGeometry(0.56, 1.0, 0.56);
  // Translate box geometry so y=0 is at the base for smooth scale.y growth
  barGeo.translate(0, 0.5, 0);
  const barSlotX = [-2.05, -1.23, -0.41, 0.41, 1.23, 2.05];
  const weekBars = [];

  for (let i = 0; i < barCount; i++) {
    const barMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? "#2deaff" : "#44f7b8",
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const barMesh = new THREE.Mesh(barGeo, barMat);
    barMesh.position.set(barSlotX[i], 0.08, 0.14);
    barMesh.scale.y = 0.08;
    barMesh.raycast = () => {};
    deckGroup.add(barMesh);

    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 160;
    labelCanvas.height = 96;
    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    const labelGeo = new THREE.PlaneGeometry(0.76, 0.46);
    const labelMat = new THREE.MeshBasicMaterial({
      map: labelTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.set(barSlotX[i], -0.24, 0.42);
    labelMesh.raycast = () => {};
    deckGroup.add(labelMesh);

    weekBars.push({
      barMesh,
      barMat,
      labelCanvas,
      labelTex,
      labelMat,
      labelGeo,
      targetHeight: 0.12,
    });
  }

  let selectedVillagerId = null;
  let revealProgress = 0;
  let activeState = false;
  const tmpCamWorldPos = new THREE.Vector3();

  function show(agent, smtAccount, deptTargets = [], targetConfig = {}) {
    if (!agent || !smtAccount) return;
    selectedVillagerId = agent.id;
    activeState = true;
    revealProgress = 0.05;
    root.visible = true;
    root.position.set(agent.x || 0, 0, agent.z || 0);

    drawHologramSlate(slateCanvas, smtAccount, deptTargets, targetConfig);
    slateTex.needsUpdate = true;

    const weekly = Array.isArray(smtAccount.weeks)
      ? smtAccount.weeks
      : Array.isArray(smtAccount.weeklySales)
        ? smtAccount.weeklySales
        : [];
    const weeklyTargets = Array.isArray(targetConfig?.weeklyTargets) ? targetConfig.weeklyTargets : [];
    let maxSale = 1;
    for (let i = 0; i < weekly.length; i++) {
      const s = weekly[i]?.sales || 0;
      const wt = Number(weeklyTargets[i] || 0);
      if (s > maxSale) maxSale = s;
      if (wt > maxSale) maxSale = wt;
    }

    for (let i = 0; i < weekBars.length; i++) {
      const wb = weekBars[i];
      const w = weekly[i];
      const sales = w?.sales || 0;
      const wTarget = Number(weeklyTargets[i] || 0);
      const ratio = maxSale > 0 ? sales / maxSale : 0;
      wb.targetHeight = sales > 0 ? 0.22 + ratio * 0.88 : 0.08;
      const achievedTarget = wTarget > 0 ? sales >= wTarget : w?.label === smtAccount.bestWeekLabel && sales > 0;
      wb.barMat.color.set(
        achievedTarget
          ? "#7dffb3"
          : sales > 0
            ? "#2ce9ff"
            : "#25586b",
      );
      wb.barMat.opacity = sales > 0 ? 0.88 : 0.35;
      const pctText = wTarget > 0 ? `${Math.round((sales / wTarget) * 100)}%` : "";
      drawWeekLabelTexture(wb.labelCanvas, `W${i + 1}`, formatCompactRp(sales), pctText);
      wb.labelTex.needsUpdate = true;
    }
  }

  function hide() {
    selectedVillagerId = null;
    activeState = false;
    revealProgress = 0;
    root.visible = false;
  }

  function step(dt, t, activeCamera, targetAgent) {
    if (!activeState || !targetAgent) {
      if (root.visible) root.visible = false;
      return;
    }
    root.visible = true;
    revealProgress = Math.min(1, revealProgress + dt * 5.2);
    const ease = 1 - Math.pow(1 - revealProgress, 3);

    // Track character smoothly
    root.position.set(targetAgent.x, 0, targetAgent.z);
    emitterGroup.rotation.y = t * 0.85;
    innerRing.rotation.y = -t * 1.4;
    emitterGroup.scale.setScalar(0.55 + 0.45 * ease);

    beamUniforms.uTime.value = t;
    beamUniforms.uOpacity.value = 0.36 * ease;
    beamMesh.scale.set(0.75 + 0.25 * ease, ease, 0.75 + 0.25 * ease);

    // Float deck gently and orient toward camera on XZ plane
    deckGroup.position.y = 2.45 + Math.sin(t * 2.1) * 0.08;
    deckGroup.scale.setScalar(0.72 + 0.28 * ease);

    if (activeCamera) {
      activeCamera.getWorldPosition(tmpCamWorldPos);
      const dx = tmpCamWorldPos.x - root.position.x;
      const dz = tmpCamWorldPos.z - root.position.z;
      if (dx * dx + dz * dz > 0.01) {
        deckGroup.rotation.y = Math.atan2(dx, dz);
      }
    }

    for (let i = 0; i < weekBars.length; i++) {
      const wb = weekBars[i];
      const h = wb.targetHeight * ease;
      wb.barMesh.scale.y = Math.max(0.05, h);
    }
  }

  function dispose() {
    outerRingGeo.dispose();
    outerRingMat.dispose();
    innerRingGeo.dispose();
    innerRingMat.dispose();
    beamGeo.dispose();
    beamMat.dispose();
    slateGeo.dispose();
    slateMat.dispose();
    slateTex.dispose();
    shelfGeo.dispose();
    shelfMat.dispose();
    barGeo.dispose();
    for (const wb of weekBars) {
      wb.barMat.dispose();
      wb.labelGeo.dispose();
      wb.labelMat.dispose();
      wb.labelTex.dispose();
    }
  }

  return {
    group: root,
    show,
    hide,
    step,
    dispose,
    getSelectedVillagerId: () => selectedVillagerId,
    isActive: () => activeState,
  };
}
