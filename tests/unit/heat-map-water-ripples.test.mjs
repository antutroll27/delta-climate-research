import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as T from 'three';
import { createWaterLayer } from '../../src/scripts/climate-engine/water-layer.ts';

const dir = new URL('../../public/heat-map/data/', import.meta.url);
const read = file => JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
const look = {
  eye: { value: new T.Vector4(0, 1000, 0, 1) },
  studio: { value: 0 }, sun: { value: new T.Vector3(0, 1, 0) },
  sky: { value: new T.Color() }, haze: { value: 0 }, hazeCol: { value: new T.Color() },
};

test('all published water meshes retain their geography and share filtered slope bytes', () => {
  const files = readdirSync(dir).filter(f => !f.startsWith('.') && f.endsWith('-water.json'));
  assert.ok(files.length);
  let bytes;
  for (const file of files) {
    const data = read(file);
    const classic = createWaterLayer(data, { value: 1 });
    const water = createWaterLayer(data, { value: 1 }, null, look);
    assert.ok(classic && water, file);
    assert.deepEqual(water.mesh.geometry.attributes.position.array, classic.mesh.geometry.attributes.position.array);
    assert.deepEqual(water.mesh.geometry.index.array, classic.mesh.geometry.index.array);
    assert.equal(classic.mesh.material.uniforms.tRipple, undefined);
    const material = water.mesh.material;
    assert.equal(material.forceSinglePass, true);
    const texture = material.uniforms.tRipple.value;
    assert.equal(texture.image.data.byteLength, 32768);
    assert.equal(texture.image.data, bytes ??= texture.image.data);
    assert.equal(texture.generateMipmaps, true);
    assert.equal(texture.minFilter, T.LinearMipmapLinearFilter);
    assert.equal(texture.wrapS, T.RepeatWrapping);
    assert.equal(texture.wrapT, T.RepeatWrapping);
    let disposed = 0;
    texture.addEventListener('dispose', () => disposed++);
    water.dispose();
    classic.dispose();
    assert.equal(disposed, 1);
  }
});

test('wind drives the surface without reuploading the texture', () => {
  const water = createWaterLayer(read('hussain-sagar-water.json'), { value: 1 }, null, look);
  const {uEye, uWind, uTime, tRipple} = water.mesh.material.uniforms;
  assert.equal(uEye, look.eye);
  assert.equal(uTime.value, 0);
  const version = tRipple.value.version;
  water.setTime(12, 0, 90);
  assert.ok(uWind.value.distanceTo(new T.Vector3(1, 0, 0.55)) < 1e-6);
  water.setTime(15, 100, 180);
  assert.ok(uWind.value.distanceTo(new T.Vector3(0, -1, 1.45)) < 1e-6);
  assert.equal(uTime.value, 15);
  assert.equal(tRipple.value.version, version);
  water.dispose();
});
