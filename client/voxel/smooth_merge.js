// Reusable Static Geometry Merger for Smooth Pixar 3D Props, Trees, Rocks & Path Accents.
// Collapses hierarchies of smooth THREE.Mesh/Group prototypes into 1 GPU draw call with vertex colors & emissives.

import * as THREE from "three";

const smoothMatCache = new Map();
const _tmpColor = new THREE.Color();
const _tmpMatrix = new THREE.Matrix4();
const _tmpChildMatrix = new THREE.Matrix4();
const _tmpInstanceMatrix = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();
const _tmpVec = new THREE.Vector3();
const _tmpNorm = new THREE.Vector3();
const _normalMat = new THREE.Matrix3();

export function getSharedSmoothPixarMaterial(polyOffset = 0) {
  const key = Number(polyOffset) || 0;
  let mat = smoothMatCache.get(key);
  if (!mat) {
    mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.46,
      metalness: 0.06,
      clearcoat: 0.28,
      clearcoatRoughness: 0.42,
      sheen: 0.12,
      sheenColor: new THREE.Color("#fff5e6"),
      polygonOffset: key !== 0,
      polygonOffsetFactor: key,
      polygonOffsetUnits: key * 1.5,
    });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          attribute float aEmit;
          varying float vSmoothEmit;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vSmoothEmit = aEmit;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying float vSmoothEmit;`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          if (vSmoothEmit > 0.01) {
            totalEmissiveRadiance += diffuseColor.rgb * min(vSmoothEmit, 1.8);
          }`,
        );
    };
    mat.customProgramCacheKey = () => `pixar-smooth-batch-v1:${key}`;
    smoothMatCache.set(key, mat);
  }
  return mat;
}

function collectMeshParts(root) {
  const parts = [];
  if (!root) return parts;
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || !obj.geometry.attributes?.position) return;
    const relMat = new THREE.Matrix4().multiplyMatrices(rootInv, obj.matrixWorld);
    const mat = obj.material;
    let hex = "#ffffff";
    let emitStrength = 0;
    let colorObj = null;
    if (mat && !Array.isArray(mat)) {
      if (mat.color) colorObj = mat.color;
      if (mat.emissive && mat.emissiveIntensity > 0.05) {
        const emLum = mat.emissive.r * 0.3 + mat.emissive.g * 0.59 + mat.emissive.b * 0.11;
        if (emLum > 0.05) {
          emitStrength = Number(mat.emissiveIntensity) || 0.8;
          // Blend base color toward bright emissive tint when glowing (e.g. lanterns)
          if (!colorObj || (colorObj.r + colorObj.g + colorObj.b) < 0.1) {
            colorObj = mat.emissive;
          }
        }
      }
    }
    if (!colorObj) {
      _tmpColor.set(hex);
      colorObj = _tmpColor;
    }
    parts.push({
      geometry: obj.geometry,
      relMatrix: relMat,
      r: colorObj.r,
      g: colorObj.g,
      b: colorObj.b,
      emit: obj.userData?.emitStrength ?? emitStrength,
    });
  });
  return parts;
}

/**
 * Merges an array of static smooth prop instances `{ mesh, x, y, z, rotY, scale, scaleX, scaleY, scaleZ }`
 * into a single static `THREE.Mesh` draw call with baked vertex colors & emissive warmth.
 */
export function mergeSmoothMeshInstances(entries, options = {}) {
  const { castShadow = true, receiveShadow = true, polyOffset = 0 } = options;
  if (!entries || entries.length === 0) return null;

  const protoPartsCache = new Map();
  let totalVerts = 0;
  let totalIndices = 0;

  for (let i = 0; i < entries.length; i++) {
    const proto = entries[i]?.mesh;
    if (!proto) continue;
    let parts = protoPartsCache.get(proto);
    if (!parts) {
      parts = collectMeshParts(proto);
      protoPartsCache.set(proto, parts);
    }
    for (let p = 0; p < parts.length; p++) {
      const geo = parts[p].geometry;
      const posAttr = geo.attributes.position;
      totalVerts += posAttr.count;
      totalIndices += geo.index ? geo.index.count : posAttr.count;
    }
  }

  if (totalVerts === 0 || totalIndices === 0) return null;

  const posOut = new Float32Array(totalVerts * 3);
  const normOut = new Float32Array(totalVerts * 3);
  const colOut = new Float32Array(totalVerts * 3);
  const emitOut = new Float32Array(totalVerts);
  const idxOut =
    totalVerts <= 65535 ? new Uint16Array(totalIndices) : new Uint32Array(totalIndices);

  let vCursor = 0;
  let iCursor = 0;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry?.mesh) continue;
    const parts = protoPartsCache.get(entry.mesh);
    if (!parts || parts.length === 0) continue;

    _tmpPos.set(entry.x || 0, entry.y || 0, entry.z || 0);
    _tmpEuler.set(0, entry.rotY || 0, 0);
    _tmpQuat.setFromEuler(_tmpEuler);
    _tmpScale.set(
      entry.scaleX ?? entry.scale ?? 1,
      entry.scaleY ?? entry.scale ?? 1,
      entry.scaleZ ?? entry.scale ?? 1,
    );
    _tmpInstanceMatrix.compose(_tmpPos, _tmpQuat, _tmpScale);

    for (let p = 0; p < parts.length; p++) {
      const part = parts[p];
      const geo = part.geometry;
      const posAttr = geo.attributes.position;
      const normAttr = geo.attributes.normal;
      const colAttr = geo.attributes.color;
      const vCount = posAttr.count;

      _tmpMatrix.multiplyMatrices(_tmpInstanceMatrix, part.relMatrix);
      _normalMat.getNormalMatrix(_tmpMatrix);

      const pArr = posAttr.array;
      const nArr = normAttr ? normAttr.array : null;
      const cArr = colAttr ? colAttr.array : null;

      for (let v = 0; v < vCount; v++) {
        const i3 = v * 3;
        const o3 = (vCursor + v) * 3;

        _tmpVec.set(pArr[i3], pArr[i3 + 1], pArr[i3 + 2]).applyMatrix4(_tmpMatrix);
        posOut[o3] = _tmpVec.x;
        posOut[o3 + 1] = _tmpVec.y;
        posOut[o3 + 2] = _tmpVec.z;

        if (nArr) {
          _tmpNorm.set(nArr[i3], nArr[i3 + 1], nArr[i3 + 2]).applyMatrix3(_normalMat).normalize();
        } else {
          _tmpNorm.set(0, 1, 0);
        }
        normOut[o3] = _tmpNorm.x;
        normOut[o3 + 1] = _tmpNorm.y;
        normOut[o3 + 2] = _tmpNorm.z;

        if (cArr) {
          colOut[o3] = cArr[i3] * part.r;
          colOut[o3 + 1] = cArr[i3 + 1] * part.g;
          colOut[o3 + 2] = cArr[i3 + 2] * part.b;
        } else {
          colOut[o3] = part.r;
          colOut[o3 + 1] = part.g;
          colOut[o3 + 2] = part.b;
        }

        emitOut[vCursor + v] = part.emit;
      }

      if (geo.index) {
        const idxArr = geo.index.array;
        for (let k = 0; k < idxArr.length; k++) {
          idxOut[iCursor + k] = idxArr[k] + vCursor;
        }
        iCursor += idxArr.length;
      } else {
        for (let k = 0; k < vCount; k++) {
          idxOut[iCursor + k] = k + vCursor;
        }
        iCursor += vCount;
      }

      vCursor += vCount;
    }
  }

  const mergedGeo = new THREE.BufferGeometry();
  mergedGeo.setAttribute("position", new THREE.BufferAttribute(posOut, 3));
  mergedGeo.setAttribute("normal", new THREE.BufferAttribute(normOut, 3));
  mergedGeo.setAttribute("color", new THREE.BufferAttribute(colOut, 3));
  mergedGeo.setAttribute("aEmit", new THREE.BufferAttribute(emitOut, 1));
  mergedGeo.setIndex(new THREE.BufferAttribute(idxOut, 1));
  mergedGeo.computeBoundingSphere();

  const mergedMesh = new THREE.Mesh(mergedGeo, getSharedSmoothPixarMaterial(polyOffset));
  mergedMesh.castShadow = castShadow;
  mergedMesh.receiveShadow = receiveShadow;
  mergedMesh.matrixAutoUpdate = false;
  mergedMesh.updateMatrix();
  mergedMesh.userData.sharedMaterial = true;
  return mergedMesh;
}
