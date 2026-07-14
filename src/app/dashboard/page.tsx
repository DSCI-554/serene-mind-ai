"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { useAssessment } from "@/context/AssessmentContext";
import { generatePsychProfile } from "@/lib/deepAnalysis";
import { generateRecommendations } from "@/lib/generateRecommendations";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartLine,
  faCheck,
  faBrain,
  faHeart,
  faLightbulb,
  faShieldAlt,
  faDownload,
  faExclamationTriangle,
  faRedo,
  faClock,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";

export default function DashboardPage() {
  const { analysisResult, questionnaireAnswers, userInput } = useAssessment();
  const router = useRouter();

  const data = useMemo(() => {
    if (!analysisResult || !userInput.trim()) return null;
    const profile = generatePsychProfile(analysisResult, questionnaireAnswers);
    const report = generateRecommendations(profile, analysisResult);
    return { profile, report };
  }, [analysisResult, questionnaireAnswers, userInput]);

  if (!userInput.trim() || !analysisResult || !data) {
    return (
      <AppLayout>
        <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-[#fef3c7] border border-[#f59e0b] rounded-xl p-6 max-w-md text-center">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-[#d97706] w-8 h-8 mb-3" />
            <h3 className="text-lg font-bold text-[#92400e] mb-2">Assessment Not Complete</h3>
            <p className="text-sm text-[#92400e] mb-4">Please complete all steps of the assessment first.</p>
            <button onClick={() => router.push("/input-capture")} className="px-6 py-2 bg-[#6366f1] text-white rounded-lg font-bold hover:bg-[#4f46e5] transition">
              Start Assessment
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const { profile, report } = data;

  const summaryCards = [
    { icon: faBrain, label: "Emotional Tone", value: analysisResult.emotionalTone, color: "text-[#f59e0b]", bgColor: "bg-[#fef3c7]" },
    { icon: faHeart, label: "Primary Emotion", value: analysisResult.primaryEmotion.charAt(0).toUpperCase() + analysisResult.primaryEmotion.slice(1), color: "text-[#6366f1]", bgColor: "bg-[#ede9fe]" },
    { icon: faLightbulb, label: "Recommendations", value: `${report.recommendations.length} Actions`, color: "text-[#10b981]", bgColor: "bg-[#d1fae5]" },
    { icon: faShieldAlt, label: "Confidence", value: `${analysisResult.confidence}%`, color: "text-[#6366f1]", bgColor: "bg-[#eef2ff]" },
  ];

  const completedSteps = [
    { label: "Input Captured", detail: `${analysisResult.wordCount} words via ${userInput ? "text" : "voice"}` },
    { label: "Sentiment Analysis", detail: `${analysisResult.sentiment} (${Math.round(analysisResult.sentimentScore * 100)}%)` },
    { label: "Questionnaire", detail: `${questionnaireAnswers.length} questions answered` },
    { label: "Deep Analysis", detail: `${profile.patterns.length} patterns identified` },
    { label: "Recommendations", detail: `${report.recommendations.length} personalized actions` },
    { label: "Report Generated", detail: "Compiled by Agent 6" },
  ];

  return (
    <AppLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[28px] font-bold text-[#1e293b]">Results Dashboard</h2>
            <p className="text-sm text-[#64748b]">Agent 6 compiled your comprehensive assessment report</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 border border-[#e0e4ec] rounded-lg text-[#64748b] text-sm hover:bg-gray-50 flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faDownload} className="w-3 h-3" />
              Print Report
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {summaryCards.map((card) => (
            <div key={card.label} className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className={`w-10 h-10 rounded-full ${card.bgColor} flex items-center justify-center mb-3`}>
                <FontAwesomeIcon icon={card.icon} className={`${card.color} w-5 h-5`} />
              </div>
              <p className="text-xs text-[#64748b] mb-1">{card.label}</p>
              <p className={`text-lg font-bold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Main */}
          <div className="col-span-8 space-y-4">
            {/* Profile Summary */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <FontAwesomeIcon icon={faChartLine} className="text-[#6366f1] w-5 h-5" />
                <h3 className="text-lg font-bold text-[#1e293b]">Assessment Summary</h3>
              </div>
              <p className="text-sm text-[#475569] leading-relaxed mb-4">{profile.summary}</p>

              {/* Emotion breakdown */}
              <h4 className="text-sm font-bold text-[#1e293b] mb-3">Emotional Profile</h4>
              <div className="space-y-2">
                {profile.patterns.map((pattern) => (
                  <div key={pattern.name} className="flex items-center gap-3">
                    <span className="text-sm text-[#475569] w-32">{pattern.name}</span>
                    <div className="flex-1 bg-[#e0e4ec] rounded-full h-3">
                      <div className="bg-[#6366f1] h-3 rounded-full transition-all" style={{ width: `${pattern.percentage}%` }} />
                    </div>
                    <span className="text-sm font-bold text-[#1e293b] w-12">{pattern.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Recommendations */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-6">
              <h3 className="text-lg font-bold text-[#1e293b] mb-4">Top Priority Recommendations</h3>
              <div className="space-y-3">
                {report.recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 border border-[#e0e4ec] rounded-lg p-4">
                    <div className="w-7 h-7 rounded-full bg-[#eef2ff] flex items-center justify-center text-xs font-bold text-[#6366f1] shrink-0">
                      {i + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#1e293b]">{rec.title}</h4>
                      <p className="text-xs text-[#64748b] mt-1">{rec.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <FontAwesomeIcon icon={faClock} className="text-[#94a3b8] w-3 h-3" />
                        <span className="text-xs text-[#94a3b8]">{rec.timeframe}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/recommendations" className="text-xs text-[#6366f1] font-bold mt-3 inline-block hover:underline">
                View all {report.recommendations.length} recommendations →
              </Link>
            </div>

            {/* Strengths & Concerns */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#f0fdf4] border border-[#10b981] rounded-xl p-5">
                <h4 className="text-sm font-bold text-[#10b981] mb-3">✓ Your Strengths</h4>
                <div className="space-y-2">
                  {profile.strengths.map((s, i) => (
                    <p key={i} className="text-xs text-[#475569]">• {s}</p>
                  ))}
                </div>
              </div>
              <div className="bg-[#fffbeb] border border-[#f59e0b] rounded-xl p-5">
                <h4 className="text-sm font-bold text-[#f59e0b] mb-3">⚠ Areas to Address</h4>
                <div className="space-y-2">
                  {profile.concerns.map((c, i) => (
                    <p key={i} className="text-xs text-[#475569]">• {c}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-4">
            {/* Journey */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <h4 className="text-sm font-bold text-[#1e293b] mb-4">Assessment Journey</h4>
              <div className="space-y-3">
                {completedSteps.map((step) => (
                  <div key={step.label} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#10b981] flex items-center justify-center shrink-0">
                      <FontAwesomeIcon icon={faCheck} className="text-white w-3 h-3" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1e293b]">{step.label}</p>
                      <p className="text-[10px] text-[#64748b]">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Start */}
            <div className="bg-white border-2 border-[#6366f1] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faCheckCircle} className="text-[#6366f1] w-4 h-4" />
                <span className="text-sm font-bold text-[#6366f1]">Start Today</span>
              </div>
              <p className="text-xs text-[#475569]">{report.immediateAction}</p>
            </div>

            {/* Next Steps */}
            <div className="bg-[#f5f3ff] border border-[#c4b5fd] rounded-xl p-5">
              <h4 className="text-sm font-bold text-[#6366f1] mb-3">Suggested Next Steps</h4>
              <ul className="space-y-2 text-xs text-[#475569]">
                <li className="flex items-start gap-2"><span className="text-[#6366f1]">1.</span>Share this report with your therapist</li>
                <li className="flex items-start gap-2"><span className="text-[#6366f1]">2.</span>Begin with the #1 recommendation today</li>
                <li className="flex items-start gap-2"><span className="text-[#6366f1]">3.</span>Re-take assessment in 2 weeks to track progress</li>
                <li className="flex items-start gap-2"><span className="text-[#6366f1]">4.</span>Practice daily emotional check-ins</li>
              </ul>
            </div>

            {/* New Assessment */}
            <button
              onClick={() => { router.push("/"); }}
              className="flex items-center gap-2 px-4 py-3 bg-white border border-[#e0e4ec] rounded-xl text-[#6366f1] font-bold hover:bg-[#f5f3ff] transition w-full justify-center text-sm"
            >
              <FontAwesomeIcon icon={faRedo} className="w-3 h-3" />
              Start New Assessment
            </button>

            {/* Disclaimer */}
            <div className="bg-[#fef3c7] border border-[#fbbf24] rounded-xl p-4">
              <p className="text-[10px] text-[#92400e]">
                <strong>Disclaimer:</strong> This assessment is for personal reflection only and does not constitute medical advice. If you are experiencing a mental health crisis, please contact emergency services or a crisis helpline (988 in the US).
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
