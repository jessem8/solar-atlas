import { mkdir, writeFile } from "node:fs/promises";
const rate = 44100;
const duration = 40;
const sampleCount = rate * duration;
const rawBytes = sampleCount * 4;
const wav = Buffer.alloc(44 + rawBytes);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + rawBytes, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(rawBytes, 40);
const TAU = 2 * Math.PI;
const tones = [
  [0.0, 55, .12], [1.1, 82.41, .05], [2.3, 130.81, .04], [5.1, 164.81, .045],
  [8, 65.4, .10], [9.25, 196, .05], [12.8, 220, .035], [14.8, 164.81, .038],
  [17, 49, .11], [18.1, 73.42, .06], [20, 146.83, .04], [24.2, 110, .06],
  [29, 55, .14], [30.1, 82.41, .06], [31.9, 110, .047], [33, 164.81, .04],
  [35.7, 261.63, .041],
];
for (let i = 0; i < sampleCount; i++) {
  const t = i / rate;
  let left = 0, right = 0;
  for (let j = 0; j < tones.length; j++) {
    const [start, hz, volume] = tones[j];
    const elapsed = t - start;
    if (elapsed < 0 || elapsed > 15) continue;
    const attack = Math.min(1, elapsed / (hz < 100 ? 2.2 : .8));
    const envelope = attack * Math.exp(-elapsed / (hz < 100 ? 6.2 : 3.4));
    const phase = elapsed * hz * TAU;
    const phaseShift = Math.sin(elapsed * .81 + j) * .36;
    const tone = (Math.sin(phase + phaseShift) + .22 * Math.sin(phase * 2.001) + .08 * Math.sin(phase * 3.002)) * envelope * volume;
    const pan = Math.sin(j * 2.4) * .27;
    left += tone * (1 - pan);
    right += tone * (1 + pan);
  }
  const fade = Math.min(1, (duration - t) / 3.7) * .89;
  wav.writeInt16LE(Math.round(Math.tanh(left * fade) * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(Math.tanh(right * fade) * 32767), 46 + i * 4);
}
await mkdir(new URL("./assets/", import.meta.url), { recursive: true });
await writeFile(new URL("./assets/score.wav", import.meta.url), wav);
