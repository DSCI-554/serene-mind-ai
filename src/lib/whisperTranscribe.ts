/**
 * Agent 1: Voice Transcription using OpenAI Whisper via Transformers.js
 * Runs entirely in the browser — no API keys, no server, free forever.
 * 
 * Uses fp32 (non-quantized) model to avoid ONNX MatMulNBits compatibility issues.
 */

import { pipeline, AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";

let whisperPipeline: AutomaticSpeechRecognitionPipeline | null = null;

export async function getWhisperPipeline(
  onProgress?: (progress: { status: string; progress?: number }) => void
): Promise<AutomaticSpeechRecognitionPipeline> {
  if (whisperPipeline) return whisperPipeline;

  // Use fp32 dtype to avoid quantized model ONNX errors
  // Try onnx-community first (actively maintained), fall back to Xenova
  const models = [
    { name: "onnx-community/whisper-tiny.en", dtype: "fp32" as const },
    { name: "Xenova/whisper-tiny.en", dtype: "fp32" as const },
  ];

  let lastError: unknown = null;

  for (const model of models) {
    try {
      whisperPipeline = (await pipeline(
        "automatic-speech-recognition",
        model.name,
        {
          dtype: model.dtype,
          progress_callback: onProgress,
        }
      )) as AutomaticSpeechRecognitionPipeline;
      console.log(`Loaded Whisper model: ${model.name} (${model.dtype})`);
      return whisperPipeline;
    } catch (err) {
      console.warn(`Failed to load ${model.name} (${model.dtype}):`, err);
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to load Whisper model");
}

/**
 * Transcribe audio from a Float32Array (mono, 16kHz)
 */
export async function transcribeAudio(
  audioData: Float32Array,
  onProgress?: (progress: { status: string; progress?: number }) => void
): Promise<{ text: string }> {
  const pipe = await getWhisperPipeline(onProgress);
  const result = await pipe(audioData, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: false,
  });

  if (Array.isArray(result)) {
    return { text: result.map((r) => r.text).join(" ").trim() };
  }
  return { text: (result as { text: string }).text.trim() };
}

/**
 * Convert an AudioBuffer to mono Float32Array at 16kHz (Whisper's required format)
 */
export function audioBufferToFloat32(audioBuffer: AudioBuffer): Float32Array {
  const targetSampleRate = 16000;
  const numChannels = audioBuffer.numberOfChannels;
  const sourceSampleRate = audioBuffer.sampleRate;
  const sourceLength = audioBuffer.length;

  // Mix down to mono
  const mono = new Float32Array(sourceLength);
  for (let ch = 0; ch < numChannels; ch++) {
    const channelData = audioBuffer.getChannelData(ch);
    for (let i = 0; i < sourceLength; i++) {
      mono[i] += channelData[i] / numChannels;
    }
  }

  // Resample to 16kHz if needed
  if (sourceSampleRate === targetSampleRate) {
    return mono;
  }

  const ratio = sourceSampleRate / targetSampleRate;
  const targetLength = Math.round(sourceLength / ratio);
  const resampled = new Float32Array(targetLength);

  for (let i = 0; i < targetLength; i++) {
    const sourceIndex = i * ratio;
    const low = Math.floor(sourceIndex);
    const high = Math.min(low + 1, sourceLength - 1);
    const frac = sourceIndex - low;
    resampled[i] = mono[low] * (1 - frac) + mono[high] * frac;
  }

  return resampled;
}
