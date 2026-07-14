"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { useAssessment } from "@/context/AssessmentContext";
import { transcribeAudio, audioBufferToFloat32 } from "@/lib/whisperTranscribe";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faKeyboard,
  faMicrophone,
  faProjectDiagram,
  faArrowRight,
  faClipboardCheck,
  faShieldAlt,
  faLock,
  faTrashAlt,
  faUserShield,
  faPen,
  faInfoCircle,
  faStop,
  faSpinner,
  faCheckCircle,
  faRedo,
} from "@fortawesome/free-solid-svg-icons";

const topicTags = [
  { label: "Current Mood", color: "text-[#15803d]" },
  { label: "Recent Stressors", color: "text-[#92400e]" },
  { label: "Relationships", color: "text-[#9d174d]" },
  { label: "Sleep & Energy", color: "text-[#3730a3]" },
  { label: "Session Goals", color: "text-[#6b21a8]" },
];

const agentSteps = [
  { num: "1", label: "Transcribe", active: true },
  { num: "2", label: "Sentiment", active: true },
  { num: "3", label: "Questions", active: false },
  { num: "4", label: "Analysis", active: false },
  { num: "5", label: "Recommend", active: false },
  { num: "6", label: "Present", active: false },
];

type VoiceState = "idle" | "recording" | "processing" | "done";

export default function InputCapturePage() {
  const [text, setText] = useState("");
  const { setUserInput, setInputMethod } = useAssessment();
  const router = useRouter();

  // Voice state
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceProgress, setVoiceProgress] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const voiceWordCount = voiceTranscript.trim() ? voiceTranscript.trim().split(/\s+/).length : 0;

  // Voice timer
  useEffect(() => {
    if (voiceState !== "recording") return;
    const interval = setInterval(() => setVoiceSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [voiceState]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60).toString().padStart(2, "0");
    const secs = (s % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  // --- Text handlers ---
  const handleTextAnalysis = () => {
    setUserInput(text);
    setInputMethod("text");
    router.push("/sentiment-analysis");
  };

  // --- Voice handlers ---
  const handleVoiceStart = async () => {
    setVoiceError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceError("Your browser doesn't support audio recording.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;

      let mimeType = "";
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) mimeType = "audio/webm;codecs=opus";
      else if (MediaRecorder.isTypeSupported("audio/webm")) mimeType = "audio/webm";
      else if (MediaRecorder.isTypeSupported("audio/mp4")) mimeType = "audio/mp4";

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.start(1000);
      setVoiceState("recording");
      setVoiceSeconds(0);
      setVoiceTranscript("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("NotAllowed") || msg.includes("Permission")) {
        setVoiceError("Microphone blocked. Click the lock icon in the address bar to allow access.");
      } else {
        setVoiceError(`Mic error: ${msg}`);
      }
    }
  };

  const handleVoiceStop = async () => {
    if (!mediaRecorderRef.current) return;

    setVoiceState("processing");
    setVoiceProgress("Stopping recording...");

    const recorder = mediaRecorderRef.current;
    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
    });

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    setVoiceProgress("Preparing audio...");
    const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });

    try {
      const arrayBuffer = await blob.arrayBuffer();
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      const float32 = audioBufferToFloat32(audioBuffer);

      if (float32.length < 1600) {
        setVoiceError("Too short. Please speak for at least a few seconds.");
        setVoiceState("idle");
        await audioCtx.close();
        return;
      }

      setVoiceProgress("Loading Whisper AI (first time ~30s, then instant)...");

      const result = await transcribeAudio(float32, (p) => {
        if (p.status === "progress" && p.progress !== undefined) {
          setVoiceProgress(`Downloading model: ${Math.round(p.progress)}%`);
        } else if (p.status === "done") {
          setVoiceProgress("Transcribing...");
        }
      });

      const resultText = result.text.trim();
      if (!resultText || resultText === "[BLANK_AUDIO]" || resultText.length < 2) {
        setVoiceError("No speech detected. Speak clearly and try again.");
        setVoiceState("idle");
      } else {
        setVoiceTranscript(resultText);
        setVoiceState("done");
      }
      setVoiceProgress("");
      await audioCtx.close();
    } catch (err) {
      console.error("Transcription error:", err);
      setVoiceError(`Transcription failed: ${err instanceof Error ? err.message : String(err)}`);
      setVoiceState("idle");
    }
  };

  const handleVoiceReset = () => {
    if (mediaRecorderRef.current && voiceState === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    setVoiceState("idle");
    setVoiceSeconds(0);
    setVoiceTranscript("");
    setVoiceProgress("");
    setVoiceError("");
  };

  const handleVoiceAnalysis = () => {
    setUserInput(voiceTranscript);
    setInputMethod("voice");
    router.push("/sentiment-analysis");
  };

  return (
    <AppLayout>
      <div className="p-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[28px] font-bold text-[#1e293b]">Begin Your Assessment</h2>
            <p className="text-[16px] text-[#64748b]">Choose how you&apos;d like to share your reflections — type or speak.</p>
          </div>
          <Link href="/" className="text-[14px] text-[#6366f1] font-bold hover:underline">
            ← Back to Welcome
          </Link>
        </div>

        <div className="flex gap-6">
          {/* Main content */}
          <div className="flex-1 flex gap-6">
            {/* ===== TYPED REFLECTION ===== */}
            <div className="flex-1 bg-white border border-[#e0e4ec] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#eef2ff] flex items-center justify-center">
                  <FontAwesomeIcon icon={faKeyboard} className="text-[#6366f1] w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1e293b]">Typed Reflection</h3>
                  <p className="text-sm text-[#64748b]">Write freely about what&apos;s on your mind</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {topicTags.map((tag) => (
                  <span key={tag.label} className={`text-xs font-bold ${tag.color} bg-gray-50 px-2 py-1 rounded`}>
                    {tag.label}
                  </span>
                ))}
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start by describing how you're feeling right now. Consider sharing about your mood, any stressors you've experienced recently, how your relationships are going, your sleep and energy levels, and what you hope to gain from this session..."
                className="w-full h-[280px] border border-[#e0e4ec] rounded-lg p-4 text-[15px] text-[#1e293b] placeholder-[#94a3b8] resize-none focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1]"
              />

              <div className="flex justify-between items-center mt-2 mb-4">
                <p className="text-[13px] text-[#94a3b8] flex items-center gap-1">
                  <FontAwesomeIcon icon={faInfoCircle} className="w-3 h-3" />
                  Suggested: 150–500 words
                </p>
                <p className="text-[13px] text-[#94a3b8]">{wordCount} words</p>
              </div>

              <button
                onClick={handleTextAnalysis}
                disabled={wordCount < 5}
                className="block w-full text-center py-3 bg-[#6366f1] text-white font-bold rounded-lg hover:bg-[#4f46e5] transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Begin Analysis
              </button>
            </div>

            {/* ===== VOICE REFLECTION ===== */}
            <div className="flex-1 bg-white border border-[#e0e4ec] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#fef3c7] flex items-center justify-center">
                  <FontAwesomeIcon icon={faMicrophone} className="text-[#d97706] w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1e293b]">Voice Reflection</h3>
                  <p className="text-sm text-[#64748b]">Record and Whisper AI transcribes it</p>
                </div>
              </div>

              {/* Error */}
              {voiceError && (
                <div className="mb-4 bg-[#fee2e2] border border-[#ef4444] rounded-lg p-3">
                  <p className="text-xs text-[#991b1b]">{voiceError}</p>
                </div>
              )}

              {/* IDLE STATE */}
              {voiceState === "idle" && (
                <div className="flex flex-col items-center py-6">
                  <button
                    onClick={handleVoiceStart}
                    className="w-24 h-24 rounded-full bg-[#fef3c7] border-4 border-[#fbbf24] flex items-center justify-center mb-4 hover:scale-105 transition cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faMicrophone} className="text-[#d97706] w-8 h-8" />
                  </button>
                  <p className="text-[16px] font-bold text-[#1e293b] mb-2">Tap to record</p>
                  <p className="text-sm text-[#64748b] text-center max-w-xs">
                    Speak for 1–5 minutes. Whisper AI will transcribe your audio locally in your browser.
                  </p>
                  <div className="mt-4 bg-[#f0f9ff] border border-[#bae6fd] rounded-lg p-3 w-full">
                    <p className="text-xs text-[#0c4a6e]">
                      <strong>🔒 Private:</strong> Audio is processed on your device. Nothing is uploaded anywhere.
                    </p>
                  </div>
                </div>
              )}

              {/* RECORDING STATE */}
              {voiceState === "recording" && (
                <div className="flex flex-col items-center py-4">
                  {/* Waveform */}
                  <div className="bg-[#1e293b] rounded-lg h-[80px] w-full flex items-center justify-center gap-[2px] px-4 mb-4">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <div
                        key={i}
                        className="w-1 rounded-full bg-[#ef4444] transition-all duration-200"
                        style={{
                          height: `${15 + Math.sin(i * 0.5 + voiceSeconds * 0.4) * 20 + Math.random() * 10}px`,
                          opacity: 0.6 + Math.random() * 0.4,
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-[#ef4444] animate-pulse" />
                    <span className="text-sm font-bold text-[#ef4444]">Recording</span>
                  </div>
                  <p className="text-3xl font-bold font-mono text-[#1e293b] mb-4">{formatTime(voiceSeconds)}</p>

                  <div className="flex gap-3">
                    <button
                      onClick={handleVoiceReset}
                      className="px-4 py-2 border border-[#e0e4ec] rounded-lg text-sm text-[#64748b] hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleVoiceStop}
                      disabled={voiceSeconds < 3}
                      className="px-6 py-2 bg-[#ef4444] text-white font-bold rounded-lg hover:bg-[#dc2626] transition flex items-center gap-2 disabled:opacity-50"
                    >
                      <FontAwesomeIcon icon={faStop} className="w-3 h-3" />
                      Stop & Transcribe
                    </button>
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-2">Speak for at least 3 seconds</p>
                </div>
              )}

              {/* PROCESSING STATE */}
              {voiceState === "processing" && (
                <div className="flex flex-col items-center py-8">
                  <FontAwesomeIcon icon={faSpinner} className="text-[#6366f1] w-10 h-10 animate-spin mb-4" />
                  <p className="text-sm font-bold text-[#6366f1] mb-1">Agent 1 is transcribing...</p>
                  <p className="text-xs text-[#64748b] text-center">{voiceProgress}</p>
                </div>
              )}

              {/* DONE STATE */}
              {voiceState === "done" && (
                <div className="flex flex-col">
                  <div className="flex items-center gap-2 mb-3">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-[#10b981] w-4 h-4" />
                    <span className="text-sm font-bold text-[#10b981]">Transcription Complete</span>
                    <span className="text-xs text-[#64748b] ml-auto">{voiceWordCount} words</span>
                  </div>

                  <div className="bg-[#f7f8fc] border border-[#e0e4ec] rounded-lg p-3 mb-4 max-h-[200px] overflow-y-auto">
                    <p className="text-sm text-[#1e293b] leading-relaxed">{voiceTranscript}</p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleVoiceReset}
                      className="flex-1 px-4 py-3 border border-[#e0e4ec] rounded-lg text-sm text-[#64748b] hover:bg-gray-50 flex items-center justify-center gap-2"
                    >
                      <FontAwesomeIcon icon={faRedo} className="w-3 h-3" />
                      Re-record
                    </button>
                    <button
                      onClick={handleVoiceAnalysis}
                      className="flex-1 px-4 py-3 bg-[#6366f1] text-white font-bold rounded-lg hover:bg-[#4f46e5] transition"
                    >
                      Begin Analysis
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="w-[280px] space-y-4">
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <FontAwesomeIcon icon={faClipboardCheck} className="text-[#10b981] w-3 h-3" />
                <h4 className="text-[16px] font-bold text-[#1e293b]">Readiness Checklist</h4>
              </div>
              <div className="space-y-3">
                {[
                  "I'm in a quiet, private space",
                  "I have 5–10 minutes available",
                  "I feel ready to reflect honestly",
                  "I understand my data is private",
                ].map((item) => (
                  <label key={item} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 rounded border-[#cbd5e1] text-[#6366f1]" />
                    <span className="text-[13px] text-[#475569]">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <FontAwesomeIcon icon={faShieldAlt} className="text-[#6366f1] w-4 h-4" />
                <h4 className="text-[16px] font-bold text-[#1e293b]">Privacy & Guidelines</h4>
              </div>
              <div className="space-y-3">
                {[
                  { icon: faLock, text: "End-to-end encrypted. Your reflections are never shared." },
                  { icon: faTrashAlt, text: "Audio is processed locally and never stored." },
                  { icon: faUserShield, text: "Only you and your therapist can access results." },
                  { icon: faPen, text: "Be honest and open — there are no wrong answers." },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-2">
                    <FontAwesomeIcon icon={item.icon} className="text-[#10b981] w-3 h-3 mt-1 shrink-0" />
                    <p className="text-xs text-[#475569]">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Six-Agent Workflow */}
        <div className="mt-6 bg-white border border-[#e0e4ec] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FontAwesomeIcon icon={faProjectDiagram} className="text-[#6366f1] w-5 h-5" />
            <h4 className="text-[16px] font-bold text-[#1e293b]">Six-Agent Workflow</h4>
          </div>
          <div className="flex items-center gap-4 mb-3">
            {agentSteps.map((step) => (
              <div key={step.num} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${
                    step.active
                      ? "bg-[#6366f1] border-2 border-[#4f46e5] text-white"
                      : "bg-[#f1f5f9] border-2 border-[#cbd5e1] text-[#64748b]"
                  }`}
                >
                  {step.num}
                </div>
                <span className={`text-[10px] mt-1 ${step.active ? "text-[#6366f1] font-bold" : "text-[#64748b]"}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#64748b] flex items-center gap-1">
            <FontAwesomeIcon icon={faArrowRight} className="text-[#6366f1] w-3 h-3" />
            Agents 1 & 2 are the next steps after your input is captured.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
