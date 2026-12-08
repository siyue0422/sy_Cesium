import {
  Cartesian3,
  Cartographic,
  EllipsoidGeodesic,
  Matrix4,
  Transforms,
  type Scene,
} from 'cesium';

function triangleArea(a: Cartesian3, b: Cartesian3, c: Cartesian3): number {
  const ab = Cartesian3.distance(a, b);
  const bc = Cartesian3.distance(b, c);
  const ca = Cartesian3.distance(c, a);
  const halfPerimeter = (ab + bc + ca) / 2;
  return Math.sqrt(
    Math.max(
      0,
      halfPerimeter *
        (halfPerimeter - ab) *
        (halfPerimeter - bc) *
        (halfPerimeter - ca),
    ),
  );
}

export function spatialArea(positions: Cartesian3[]): number {
  if (positions.length < 3) return 0;
  return positions
    .slice(1, -1)
    .reduce(
      (sum, position, index) =>
        sum + triangleArea(positions[0], position, positions[index + 2]),
      0,
    );
}

function terrainMidpoint(
  scene: Scene,
  a: Cartesian3,
  b: Cartesian3,
): Cartesian3 {
  const start = Cartographic.fromCartesian(a);
  const end = Cartographic.fromCartesian(b);
  const midpoint = new EllipsoidGeodesic(start, end).interpolateUsingFraction(
    0.5,
  );
  const height = scene.globe.getHeight(midpoint) ?? 0;
  return Cartesian3.fromRadians(midpoint.longitude, midpoint.latitude, height);
}

function surfaceTriangle(
  scene: Scene,
  a: Cartesian3,
  b: Cartesian3,
  c: Cartesian3,
  depth: number,
): number {
  if (depth === 0) return triangleArea(a, b, c);
  const ab = terrainMidpoint(scene, a, b);
  const bc = terrainMidpoint(scene, b, c);
  const ca = terrainMidpoint(scene, c, a);
  return (
    surfaceTriangle(scene, a, ab, ca, depth - 1) +
    surfaceTriangle(scene, ab, b, bc, depth - 1) +
    surfaceTriangle(scene, ca, bc, c, depth - 1) +
    surfaceTriangle(scene, ab, bc, ca, depth - 1)
  );
}

export function surfaceArea(scene: Scene, positions: Cartesian3[]): number {
  if (positions.length < 3) return 0;
  return positions
    .slice(1, -1)
    .reduce(
      (sum, position, index) =>
        sum +
        surfaceTriangle(scene, positions[0], position, positions[index + 2], 3),
      0,
    );
}

export function projectedArea(positions: Cartesian3[]): number {
  if (positions.length < 3) return 0;
  const center = positions.reduce(
    (sum, position) => Cartesian3.add(sum, position, sum),
    new Cartesian3(),
  );
  Cartesian3.multiplyByScalar(center, 1 / positions.length, center);
  const inverse = Matrix4.inverse(
    Transforms.eastNorthUpToFixedFrame(center),
    new Matrix4(),
  );
  const points = positions.map((position) =>
    Matrix4.multiplyByPoint(inverse, position, new Cartesian3()),
  );
  return (
    Math.abs(
      points.reduce((sum, point, index) => {
        const next = points[(index + 1) % points.length];
        return sum + point.x * next.y - next.x * point.y;
      }, 0),
    ) / 2
  );
}

export function formatArea(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(3)} km²`;
  return `${value >= 1 ? value.toFixed(1) : value.toFixed(2)} m²`;
}

export function centroid(positions: Cartesian3[]): Cartesian3 {
  const cartographics = positions.map((position) =>
    Cartographic.fromCartesian(position),
  );
  const mean = cartographics.reduce(
    (result, point) => ({
      longitude: result.longitude + point.longitude,
      latitude: result.latitude + point.latitude,
      height: result.height + point.height,
    }),
    { longitude: 0, latitude: 0, height: 0 },
  );
  const count = positions.length;
  return Cartesian3.fromRadians(
    mean.longitude / count,
    mean.latitude / count,
    mean.height / count + 15,
  );
}
