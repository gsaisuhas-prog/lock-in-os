import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';

let webCtx: AudioContext | null = null;
let webSource: AudioBufferSourceNode | null = null;
let nativePlayer: AudioPlayer | null = null;
let isCurrentlyPlaying = false;

function generateBrownNoiseSamples(sampleCount: number): Float32Array {
  const out = new Float32Array(sampleCount);
  let lastOut = 0.0;
  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.02 * white) / 1.02;
    out[i] = Math.max(-0.95, Math.min(0.95, lastOut * 3.2));
  }
  return out;
}

function buildWavBytes(samples: Float32Array, sampleRate: number): Uint8Array {
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

export async function startBrownNoise(): Promise<void> {
  if (isCurrentlyPlaying) return;

  if (Platform.OS === 'web') {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      webCtx = new Ctx();
      const sampleRate = webCtx.sampleRate;
      const samples = generateBrownNoiseSamples(sampleRate * 4);
      const audioBuf = webCtx.createBuffer(1, samples.length, sampleRate);
      audioBuf.copyToChannel(new Float32Array(samples), 0);

      const gain = webCtx.createGain();
      gain.gain.value = 0.35;
      gain.connect(webCtx.destination);

      const src = webCtx.createBufferSource();
      src.buffer = audioBuf;
      src.loop = true;
      src.connect(gain);
      src.start();
      webSource = src;
      isCurrentlyPlaying = true;
    } catch {
      isCurrentlyPlaying = false;
    }
    return;
  }

  try {
    await setAudioModeAsync({ playsInSilentMode: true });
    const wavFile = new File(Paths.cache, 'lockin_brown_noise.wav');
    if (!wavFile.exists) {
      const sampleRate = 22050;
      const samples = generateBrownNoiseSamples(sampleRate * 3);
      wavFile.write(buildWavBytes(samples, sampleRate));
    }
    const player = createAudioPlayer(wavFile.uri);
    player.loop = true;
    player.volume = 0.45;
    player.play();
    nativePlayer = player;
    isCurrentlyPlaying = true;
  } catch {
    isCurrentlyPlaying = false;
  }
}

export async function stopBrownNoise(): Promise<void> {
  isCurrentlyPlaying = false;

  if (Platform.OS === 'web') {
    try {
      webSource?.stop();
      webSource?.disconnect();
      await webCtx?.close();
    } catch {
      // Ignore cleanup errors
    }
    webSource = null;
    webCtx = null;
    return;
  }

  try {
    nativePlayer?.pause();
    nativePlayer?.remove();
  } catch {
    // Ignore cleanup errors
  }
  nativePlayer = null;
}

export function isBrownNoisePlaying(): boolean {
  return isCurrentlyPlaying;
}
