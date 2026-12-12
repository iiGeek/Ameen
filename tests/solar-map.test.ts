import assert from "node:assert/strict";
import { test } from "node:test";
import { getTimes } from "suncalc";
import { latitude, project, subsolarPoint, sunsetArc, sunsetLongitude, wrap } from "../lib/solar-map.ts";

test("Mercator round trips and wraps across the date line", () => {
  for (const lat of [-85, -60, 0, 21.4, 70, 85]) {
    assert.ok(Math.abs(latitude(project(lat, 180).y) - lat) < 1e-8);
  }
  assert.equal(project(0, 181).x, project(0, -179).x);
});

test("Evening line agrees with SunCalc sunsets in both hemispheres and across the date line", () => {
  for (const month of [2, 5, 8, 11]) {
    for (const [lat, lng] of [
      [21.39, 39.86],
      [51.51, -0.12],
      [-33.87, 151.21],
      [40.7, -74],
      [0, 179.95],
      [-18, -179.95],
      [60, 24],
    ] as const) {
      const sunset = getTimes(new Date(Date.UTC(2026, month, 21, 12)), lat, lng).sunset!;
      const wave = sunsetLongitude(lat, subsolarPoint(sunset))!;
      const error = Math.abs(wrap((wave - lng) / 360 + 0.5) - 0.5) * 360;
      assert.ok(error < 0.25, `${lat}, ${lng}: ${error * 4} minutes`);
    }
  }
});

test("Polar day and polar night have no fictitious sunset", () => {
  const sun = subsolarPoint(new Date("2026-06-21T12:00:00Z"));
  assert.ok(Math.abs(sun.lat - 23.44) < 0.1);
  assert.equal(sunsetLongitude(78, sun), null);
  assert.equal(sunsetLongitude(-78, sun), null);
});

test("Evening arc reaches the polar turning points without jumps or date-line seams", () => {
  for (const lat of [-23.44, -0.833, 0, 0.833, 23.44]) {
    const arc = sunsetArc(lat);
    if (Math.abs(lat) > 1) {
      assert.ok(Math.abs(arc[0]!.x - (lat > 0 ? 0.5 : 0)) < 1e-10);
      assert.ok(Math.abs(arc.at(-1)!.x - (lat > 0 ? 0 : 0.5)) < 1e-10);
    }
    for (const [i, p] of arc.entries()) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
      if (p.y < 0 || p.y > 1) continue;
      const lng = sunsetLongitude(latitude(p.y), { lat, lng: 179 });
      if (i > 0 && i < arc.length - 1) {
        assert.ok(lng !== null && Math.abs(lng - (179 + p.x * 360)) < 1e-7);
        assert.ok(Math.abs(p.x - arc[i - 1]!.x) < 0.01);
      }
    }
  }
});
