import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeDevice, suggestModel } from '../src/index';
import type { DeviceInfo } from '../src/index';

const flagship: DeviceInfo = { ramGb: 8, cores: 8, webgpu: true, gpu: 'qualcomm adreno-8xx', maxBufferBytes: 2 ** 31 };

describe('suggestModel', () => {
  it('suggests Full on a phone with 8 GB or more and 8 cores', () => {
    expect(suggestModel(flagship).model).toBe('full');
  });

  it('suggests Lite on a mid-range phone', () => {
    expect(suggestModel({ ...flagship, ramGb: 6 }).model).toBe('lite');
    expect(suggestModel({ ...flagship, cores: 6 }).model).toBe('lite');
    expect(suggestModel({ ...flagship, ramGb: null }).model).toBe('lite');
  });

  it('suggests Lite when the GPU cannot hold the big model', () => {
    expect(suggestModel({ ...flagship, maxBufferBytes: 256 * 1024 ** 2 }).model).toBe('lite');
  });

  it('suggests Mini (270M) on phones that report 2 to 5 GB', () => {
    expect(suggestModel({ ...flagship, ramGb: 4 }).model).toBe('mini');
    expect(suggestModel({ ...flagship, ramGb: 2 }).model).toBe('mini');
    expect(suggestModel({ ...flagship, ramGb: 4 }).reason).toContain('4 GB');
  });

  it('suggests no model without WebGPU or under 2 GB', () => {
    expect(suggestModel({ ...flagship, webgpu: false }).model).toBe('none');
    expect(suggestModel({ ...flagship, ramGb: 1 }).model).toBe('none');
  });

  it('gives a reason with the figures', () => {
    expect(suggestModel({ ...flagship, ramGb: 6 }).reason).toContain('6 GB');
  });
});

describe('describeDevice', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reads RAM, cores and the GPU', async () => {
    vi.stubGlobal('navigator', {
      deviceMemory: 8,
      hardwareConcurrency: 8,
      gpu: { requestAdapter: async () => ({ info: { vendor: 'qualcomm', architecture: 'adreno-8xx' }, limits: { maxBufferSize: 2 ** 31 } }) },
    });
    await expect(describeDevice()).resolves.toEqual(flagship);
  });

  it('works on a browser that hides everything', async () => {
    vi.stubGlobal('navigator', {});
    await expect(describeDevice()).resolves.toEqual({ ramGb: null, cores: null, webgpu: false, gpu: null, maxBufferBytes: null });
  });
});
