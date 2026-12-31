import * as THREE from 'three';

/** Rounded rectangular plate / housing extruded with smooth industrial bevels */
export function createBeveledBoxGeo(
  width: number,
  height: number,
  depth: number,
  radius = 0.05,
  bevel = 0.018
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Iconic sculpted white A-frame arch pedestal matching Photo 2's lower chassis
 * supporting the whitener drum & husker housing cleanly on the workshop floor.
 */
export function createArchPedestalGeo(
  width: number,
  height: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw + 0.16, 0);
  // Inner arched cutout opening
  shape.quadraticCurveTo(-hw + 0.24, height * 0.62, 0, height * 0.62);
  shape.quadraticCurveTo(hw - 0.24, height * 0.62, hw - 0.16, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height * 0.85);
  shape.quadraticCurveTo(hw, height, hw - 0.14, height);
  shape.lineTo(-hw + 0.14, height);
  shape.quadraticCurveTo(-hw, height, -hw, height * 0.85);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -(depth - 0.04) / 2);
  return geo;
}

/** Sculpted rounded cast-iron husker housing silhouette (matches Photo 2 white husker body) */
export function createHuskerHousingGeo(depth = 0.64): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.46, -0.34);
  shape.lineTo(0.46, -0.34);
  shape.lineTo(0.46, 0.06);
  shape.absarc(0.06, 0.06, 0.4, 0, Math.PI * 0.88, false);
  shape.lineTo(-0.46, 0.28);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.translate(0, 0, -(depth - 0.04) / 2);
  return geo;
}

/** Teal curved belt-guard shroud bridging husker pulley toward center console */
export function createBeltGuardGeo(depth = 0.18): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0.24, 0.19, 0, Math.PI, false);
  shape.lineTo(-0.24, -0.22);
  shape.absarc(0, -0.22, 0.24, Math.PI, 0, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 0.03,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -(depth - 0.03) / 2);
  return geo;
}

/** True coiled helical steel compression spring (blue husker tension spring!) */
export function createHelixSpringGeo(
  radius = 0.044,
  length = 0.22,
  turns = 7,
  tubeRadius = 0.011
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const samples = turns * 16;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    pts.push(
      new THREE.Vector3(
        (t - 0.5) * length,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, samples, tubeRadius, 8, false);
}

/** Flexible corrugated ribbed hose (matches the green hose behind the husker in Photo 2) */
export function createCorrugatedHoseGeo(
  points: THREE.Vector3[],
  radius = 0.055
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 56, radius, 12, false);
  // Modulate radial distance along curve u to create corrugated ribs
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const ringVerts = 13;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / ringVerts);
    const u = ringIdx / 56;
    curve.getPointAt(Math.min(1, u), center);
    v.fromBufferAttribute(pos, i).sub(center);
    const rib = 1 + Math.sin(ringIdx * 2.1) * 0.14;
    v.multiplyScalar(rib).add(center);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Smooth bent stainless chute pipe between two points via control points */
export function createPipeGeo(
  points: THREE.Vector3[],
  radius = 0.058,
  segments = 28
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, segments, radius, 16, false);
}
