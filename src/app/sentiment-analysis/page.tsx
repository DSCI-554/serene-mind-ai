"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { useAssessment } from "@/context/AssessmentContext";
import { analyzeWithAI, AIAnalysisResult } from "@/lib/aiAnalyze";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faSpinner,
  faHeart,
  faFire,
  faLayerGroup,
  faShieldAlt,
  faQuoteRight,
  faMicrophone,
  faKeyboard,
  faClock,
  faSearch,
  faArrowRight,
  faExclamationTriangle,
  faBrain,
} from "@fortawesome/free-solid-svg-icons";

export default function SentimentAnalysisPage() {
  const { userInput, inputMethod, setAnalysisResult } = useAssessment();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("Initializing AI models...");

  useEffect(() => {
    if (!userInput.trim()) {
      setLoading(false);
      return;
    }

    setLoading(true);
    let cancelled = false;

    async function runAnalysis() {
      try {
        const result = await analyzeWithAI(userInput, (stage) => {
          if (!cancelled) setProgress(stage);
        });
        if (!cancelled) {
          setAnalysis(result);
          setAnalysisResult(result);
          setLoading(false);
        }
      } catch (err) {
        console.error("AI analysis failed:", err);
        if (!cancelled) {
          setProgress("Analysis failed — showing basic results");
          setLoading(false);
        }
      }
    }

    runAnalysis();
    return () => { cancelled = true; };
  }, [userInput, setAnalysisResult]);

  // No input guard
  if (!userInput.trim()) {
    return (
      <AppLayout>
        <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-[#fef3c7] border border-[#f59e0b] rounded-xl p-6 max-w-md text-center">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-[#d97706] w-8 h-8 mb-3" />
            <h3 className="text-lg font-bold text-[#92400e] mb-2">No Input Detected</h3>
            <p className="text-sm text-[#92400e] mb-4">
              Please go back and enter your reflection text or record your voice first.
            </p>
            <button
              onClick={() => router.push("/input-capture")}
              className="px-6 py-2 bg-[#6366f1] text-white rounded-lg font-bold hover:bg-[#4f46e5] transition"
            >
              Go to Input Capture
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Loading state
  if (loading) {
    return (
      <AppLayout>
        <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-white border border-[#e0e4ec] rounded-xl p-10 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-[#eef2ff] flex items-center justify-center mx-auto mb-4">
              <FontAwesomeIcon icon={faBrain} className="text-[#6366f1] w-8 h-8 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-[#1e293b] mb-2">Agent 2 is Analyzing</h3>
            <p className="text-sm text-[#64748b] mb-4">
              Running AI-powered sentiment and emotion detection on your text...
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-[#6366f1] mb-3">
              <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
              <span>{progress}</span>
            </div>
            <p className="text-xs text-[#94a3b8]">
              First run downloads models (~30s). Subsequent analyses are instant.
            </p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!analysis) return null;

  const agentPipeline = [
    { label: "Agent 1", sub: inputMethod === "voice" ? "Voice Transcription" : "Input Received", status: "done" },
    { label: "Input Captured", sub: "", status: "done" },
    { label: "Agent 2", sub: "Sentiment Analysis", status: "done" },
    { label: "3", sub: "Questionnaire", status: "pending" },
    { label: "4", sub: "Deep Analysis", status: "pending" },
    { label: "5", sub: "Recommendations", status: "pending" },
    { label: "6", sub: "Results", status: "pending" },
  ];

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[28px] font-bold text-[#1e293b]">Sentiment & Theme Analysis</h2>
            <p className="text-sm text-[#64748b]">
              Agent 2 analyzed your text — detected <strong className="text-[#6366f1]">{analysis.primaryEmotion}</strong> as primary emotion ({analysis.sentiment} sentiment, {Math.round(analysis.sentimentScore * 100)}% confidence)
            </p>
          </div>
          <Link href="/input-capture" className="px-4 py-2 border border-[#e0e4ec] rounded-lg text-[#64748b] text-sm hover:bg-gray-50">
            Back to Input
          </Link>
        </div>

        {/* Pipeline */}
        <div className="bg-white border border-[#e0e4ec] rounded-xl p-4 mb-6 flex items-center gap-4 overflow-x-auto">
          {agentPipeline.map((step, i) => (
            <div key={i} className="flex items-center gap-2 shrink-0">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  step.status === "done"
                    ? "bg-[#10b981] text-white"
                    : "bg-[#e0e4ec] text-[#64748b]"
                }`}
              >
                {step.status === "done" ? (
                  <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                ) : (
                  step.label
                )}
              </div>
              <div>
                <p className={`text-[13px] font-bold ${step.status === "done" ? "text-[#10b981]" : "text-[#94a3b8]"}`}>
                  {step.label}
                </p>
                {step.sub && <p className="text-xs text-[#64748b]">{step.sub}</p>}
              </div>
              {i < agentPipeline.length - 1 && <div className="w-6 h-0.5 bg-[#e0e4ec]" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="col-span-5 space-y-4">
            {/* Emotional Tone */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-bold text-[#64748b]">Emotional Tone</span>
                <div className="w-7 h-7 rounded-full bg-[#fef3c7] flex items-center justify-center">
                  <FontAwesomeIcon icon={faHeart} className="text-[#f59e0b] w-4 h-4" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#1e293b] mb-2">{analysis.emotionalTone}</h3>
              <div className="w-full bg-[#e0e4ec] rounded-full h-2 mb-1">
                <div className="bg-[#f59e0b] h-2 rounded-full transition-all" style={{ width: `${analysis.tonePercentage}%` }} />
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-[#64748b]">Primary: {analysis.primaryEmotion}</span>
                <span className="text-xs font-bold text-[#f59e0b]">{analysis.tonePercentage}%</span>
              </div>
            </div>

            {/* Intensity Level */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-bold text-[#64748b]">Intensity Level</span>
                <div className="w-7 h-7 rounded-full bg-[#fee2e2] flex items-center justify-center">
                  <FontAwesomeIcon icon={faFire} className="text-[#ef4444] w-3 h-3" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#1e293b] mb-2">{analysis.intensityLevel}</h3>
              <div className="w-full bg-[#e0e4ec] rounded-full h-2 mb-1">
                <div className="bg-[#ef4444] h-2 rounded-full transition-all" style={{ width: `${analysis.intensityPercentage}%` }} />
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-[#64748b]">Combined emotional charge</span>
                <span className="text-xs font-bold text-[#ef4444]">{analysis.intensityPercentage}%</span>
              </div>
            </div>

            {/* Detected Emotions */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-bold text-[#64748b]">Detected Emotions</span>
                <div className="w-7 h-7 rounded-full bg-[#ede9fe] flex items-center justify-center">
                  <FontAwesomeIcon icon={faLayerGroup} className="text-[#6366f1] w-4 h-4" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.themes.map((theme, i) => (
                  <span key={i} className={`px-3 py-1.5 rounded-full text-xs font-bold ${theme.color}`}>
                    {theme.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Confidence */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-bold text-[#64748b]">Analysis Confidence</span>
                <div className="w-7 h-7 rounded-full bg-[#d1fae5] flex items-center justify-center">
                  <FontAwesomeIcon icon={faShieldAlt} className="text-[#10b981] w-4 h-4" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#1e293b] mb-2">{analysis.confidence >= 80 ? "High" : analysis.confidence >= 65 ? "Moderate" : "Low"}</h3>
              <div className="w-full bg-[#e0e4ec] rounded-full h-2 mb-1">
                <div className="bg-[#10b981] h-2 rounded-full transition-all" style={{ width: `${analysis.confidence}%` }} />
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-[#64748b]">Model confidence + input quality</span>
                <span className="text-xs font-bold text-[#10b981]">{analysis.confidence}%</span>
              </div>
            </div>

            {/* Key Phrases */}
            {analysis.keyPhrases.length > 0 && (
              <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-[#1e293b]">Key Phrases from Your Input</span>
                  <FontAwesomeIcon icon={faQuoteRight} className="text-[#6366f1] w-4 h-4" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.keyPhrases.map((phrase, i) => (
                    <span key={i} className="px-3 py-2 bg-[#f7f8fc] border border-[#e0e4ec] rounded-lg text-[13px] text-[#1e293b]">
                      &ldquo;{phrase}&rdquo;
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="col-span-7 space-y-4">
            {/* Your Transcript */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-[#1e293b]">Your Submitted Text</span>
                <div className="flex items-center gap-1">
                  <FontAwesomeIcon
                    icon={inputMethod === "voice" ? faMicrophone : faKeyboard}
                    className="text-[#6366f1] w-3 h-3"
                  />
                  <span className="text-xs font-bold text-[#6366f1]">
                    {inputMethod === "voice" ? "Voice Input" : "Text Input"}
                  </span>
                </div>
              </div>
              <div className="bg-[#f7f8fc] rounded-lg p-4 mb-3 max-h-[250px] overflow-y-auto">
                <p className="text-[13px] text-[#475569] leading-relaxed whitespace-pre-wrap">
                  {userInput}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <FontAwesomeIcon icon={faClock} className="text-[#94a3b8] w-3 h-3" />
                <span className="text-xs text-[#94a3b8]">
                  Words: {analysis.wordCount} | Sentences: {analysis.sentenceCount}
                </span>
              </div>
            </div>

            {/* Raw Emotion Scores */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-full bg-[#ede9fe] flex items-center justify-center">
                  <FontAwesomeIcon icon={faBrain} className="text-[#6366f1] w-4 h-4" />
                </div>
                <div>
                  <span className="text-sm font-bold text-[#1e293b]">AI Emotion Scores</span>
                  <p className="text-xs text-[#64748b]">detected from your text patterns</p>
                </div>
              </div>
              <div className="space-y-2">
                {analysis.emotions.slice(0, 6).map((emotion) => (
                  <div key={emotion.label} className="flex items-center gap-3">
                    <span className="text-[13px] text-[#475569] w-32 shrink-0 capitalize">{emotion.label}</span>
                    <div className="flex-1 bg-[#e0e4ec] rounded-full h-2">
                      <div className="bg-[#6366f1] h-2 rounded-full transition-all" style={{ width: `${Math.round(emotion.score * 100)}%` }} />
                    </div>
                    <span className="text-xs font-bold text-[#6366f1] w-10 text-right">{Math.round(emotion.score * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Linguistic Cues */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-full bg-[#ede9fe] flex items-center justify-center">
                  <FontAwesomeIcon icon={faSearch} className="text-[#6366f1] w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-[#1e293b]">Linguistic Cues Analysis</span>
              </div>
              <div className="space-y-3">
                {analysis.linguisticCues.map((cue) => (
                  <div key={cue.label} className="flex items-center gap-3">
                    <span className="text-[13px] text-[#475569] w-48 shrink-0">{cue.label}</span>
                    <div className="flex-1 bg-[#e0e4ec] rounded-full h-2">
                      <div className={`${cue.color} h-2 rounded-full transition-all`} style={{ width: cue.width }} />
                    </div>
                    <span className={`text-xs font-bold ${cue.levelColor} w-16 text-right`}>{cue.level}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Step */}
            <div className="bg-[#ede9fe] border border-[#c4b5fd] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faArrowRight} className="text-[#6366f1] w-4 h-4" />
                <span className="text-sm font-bold text-[#6366f1]">Next Step</span>
              </div>
              <p className="text-[13px] text-[#475569] mb-4">
                Based on the detected emotions ({analysis.themes.map(t => t.name).join(", ")}), Agent 3 will generate an adaptive questionnaire exploring these emotional patterns further.
              </p>
              <Link
                href="/questionnaire"
                className="inline-block px-6 py-2 bg-[#6366f1] text-white text-sm font-bold rounded-lg hover:bg-[#4f46e5] transition"
              >
                View Questionnaire
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
