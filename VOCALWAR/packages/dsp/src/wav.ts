/** Codificación/decodificación WAV PCM (16/24 bit y float32). */
export function encodeWav(channels: Float32Array[], sampleRate: number, bits: 16 | 24 = 16): Uint8Array {
  const nCh = channels.length, n = channels[0].length, bytes = bits / 8;
  const dataLen = n * nCh * bytes;
  const buf = new ArrayBuffer(44 + dataLen);
  const v = new DataView(buf);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nCh, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * nCh * bytes, true);
  v.setUint16(32, nCh * bytes, true); v.setUint16(34, bits, true); str(36, 'data'); v.setUint32(40, dataLen, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < nCh; c++) {
    const s = Math.max(-1, Math.min(1, channels[c][i]));
    if (bits === 16) { v.setInt16(o, Math.round(s < 0 ? s * 0x8000 : s * 0x7fff), true); o += 2; }
    else {
      const q = Math.round(s < 0 ? s * 0x800000 : s * 0x7fffff);
      v.setUint8(o, q & 255); v.setUint8(o + 1, (q >> 8) & 255); v.setUint8(o + 2, (q >> 16) & 255); o += 3;
    }
  }
  return new Uint8Array(buf);
}

export function decodeWav(data: Uint8Array): { channels: Float32Array[]; sampleRate: number } {
  const v = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const tag = (o: number) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('No es un WAV válido');
  let o = 12, fmt = { format: 1, nCh: 1, sr: 44100, bits: 16 }, dataOff = -1, dataLen = 0;
  while (o + 8 <= data.byteLength) {
    const id = tag(o), size = v.getUint32(o + 4, true);
    if (id === 'fmt ') fmt = { format: v.getUint16(o + 8, true), nCh: v.getUint16(o + 10, true), sr: v.getUint32(o + 12, true), bits: v.getUint16(o + 22, true) };
    else if (id === 'data') { dataOff = o + 8; dataLen = Math.min(size, data.byteLength - dataOff); break; }
    o += 8 + size + (size & 1);
  }
  if (dataOff < 0) throw new Error('WAV sin datos');
  const bytes = fmt.bits / 8, n = Math.floor(dataLen / (bytes * fmt.nCh));
  const channels = Array.from({ length: fmt.nCh }, () => new Float32Array(n));
  let p = dataOff;
  for (let i = 0; i < n; i++) for (let c = 0; c < fmt.nCh; c++) {
    let s: number;
    if (fmt.format === 3) { s = v.getFloat32(p, true); }
    else if (fmt.bits === 16) s = v.getInt16(p, true) / 0x8000;
    else if (fmt.bits === 24) { let q = v.getUint8(p) | (v.getUint8(p + 1) << 8) | (v.getUint8(p + 2) << 16); if (q & 0x800000) q -= 0x1000000; s = q / 0x800000; }
    else s = (v.getUint8(p) - 128) / 128;
    channels[c][i] = s; p += bytes;
  }
  return { channels, sampleRate: fmt.sr };
}
