"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { useAssessment } from "@/context/AssessmentContext";
import { generatePsychProfile, PsychProfile } from "@/lib/deepAnalysis";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBrain,
  faArrowRight,
  faShieldAlt,
  faExclamationTriangle,
  faCheckCircle,
  faExclamationCircle,
  faUserShield,
  faHeart,
} from "@fortawesome/free-solid-svg-icons";

export default function DeepAnalysisPage() {
  const { analysisResult, questionnaireAnswers, userInput } = useAssessment();
  const router = useRouter();

  const profile: PsychProfile | null = useMemo(() => {
    if (!analysisResult || !userInput.trim()) return null;
    return generatePsychProfile(analysisResult, questionnaireAnswers);
  }, [analysisResult, questionnaireAnswers, userInput]);

  if (!userInput.trim() || !analysisResult || !profile) {
    return (
      <AppLayout>
        <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-[#fef3c7] border border-[#f59e0b] rounded-xl p-6 max-w-md text-center">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-[#d97706] w-8 h-8 mb-3" />
            <h3 className="text-lg font-bold text-[#92400e] mb-2">Previous Steps Required</h3>
            <p className="text-sm text-[#92400e] mb-4">
              Complete the input capture and sentiment analysis first.
            </p>
            <button onClick={() => router.push("/input-capture")} className="px-6 py-2 bg-[#6366f1] text-white rounded-lg font-bold hover:bg-[#4f46e5] transition">
              Go to Input Capture
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const severityColors = { high: "text-[#ef4444] bg-[#fee2e2]", moderate: "text-[#f59e0b] bg-[#fef3c7]", low: "text-[#10b981] bg-[#d1fae5]" };

  return (
    <AppLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[28px] font-bold text-[#1e293b]">Deep Psychological Analysis</h2>
            <p className="text-sm text-[#64748b]">Agent 4 has processed your {questionnaireAnswers.length} questionnaire responses alongside your sentiment profile</p>
          </div>
          <Link href="/questionnaire" className="text-sm text-[#6366f1] font-bold hover:underline">← Back to Questionnaire</Link>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Main */}
          <div className="col-span-8 space-y-4">
            {/* Summary */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <FontAwesomeIcon icon={faBrain} className="text-[#6366f1] w-5 h-5" />
                <h3 className="text-lg font-bold text-[#1e293b]">Profile Summary</h3>
              </div>
              <p className="text-sm text-[#475569] leading-relaxed">{profile.summary}</p>
            </div>

            {/* Emotional Patterns */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-6">
              <h3 className="text-lg font-bold text-[#1e293b] mb-4">Emotional Patterns Identified</h3>
              <div className="space-y-4">
                {profile.patterns.map((pattern) => (
                  <div key={pattern.name} className="border border-[#e0e4ec] rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[16px] font-bold text-[#1e293b]">{pattern.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${severityColors[pattern.severity]}`}>
                        {pattern.severity}
                      </span>
                    </div>
                    <p className="text-sm text-[#64748b] mb-2">{pattern.description}</p>
                    <div className="w-full bg-[#e0e4ec] rounded-full h-2">
                      <div className="bg-[#6366f1] h-2 rounded-full transition-all" style={{ width: `${pattern.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Coping Style */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-6">
              <h3 className="text-lg font-bold text-[#1e293b] mb-4">Coping Style Analysis</h3>
              <div className="grid grid-cols-2 gap-3">
                {profile.copingStyle.map((style) => (
                  <div key={style.style} className={`border rounded-lg p-4 ${style.isHealthy ? "border-[#10b981] bg-[#f0fdf4]" : "border-[#f59e0b] bg-[#fffbeb]"}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full ${style.isHealthy ? "bg-[#10b981]" : "bg-[#f59e0b]"}`} />
                      <span className="text-sm font-bold text-[#1e293b]">{style.style}</span>
                    </div>
                    <p className="text-xs text-[#64748b]">{style.description}</p>
                    <span className={`text-[10px] font-bold mt-1 inline-block ${style.isHealthy ? "text-[#10b981]" : "text-[#f59e0b]"}`}>
                      {style.isHealthy ? "✓ Healthy" : "⚠ Needs development"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-4">
            {/* Strengths */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faCheckCircle} className="text-[#10b981] w-4 h-4" />
                <span className="text-sm font-bold text-[#1e293b]">Your Strengths</span>
              </div>
              <div className="space-y-2">
                {profile.strengths.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-[#10b981] mt-0.5">•</span>
                    <span className="text-xs text-[#475569]">{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Concerns */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faExclamationCircle} className="text-[#f59e0b] w-4 h-4" />
                <span className="text-sm font-bold text-[#1e293b]">Areas of Concern</span>
              </div>
              <div className="space-y-2">
                {profile.concerns.map((c, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-[#f59e0b] mt-0.5">•</span>
                    <span className="text-xs text-[#475569]">{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Indicators */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faUserShield} className="text-[#6366f1] w-4 h-4" />
                <span className="text-sm font-bold text-[#1e293b]">Additional Indicators</span>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#64748b]">Attachment Style:</span>
                  <p className="font-bold text-[#1e293b]">{profile.attachmentIndicators}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">Emotional Regulation:</span>
                  <p className="font-bold text-[#1e293b]">{profile.emotionalRegulation}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">Self-Awareness Level:</span>
                  <p className={`font-bold ${profile.selfAwareness === "high" ? "text-[#10b981]" : profile.selfAwareness === "moderate" ? "text-[#f59e0b]" : "text-[#ef4444]"}`}>
                    {profile.selfAwareness.charAt(0).toUpperCase() + profile.selfAwareness.slice(1)}
                  </p>
                </div>
              </div>
            </div>

            {/* Next */}
            <div className="bg-[#f5f3ff] border border-[#c4b5fd] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faHeart} className="text-[#6366f1] w-4 h-4" />
                <span className="text-sm font-bold text-[#6366f1]">Next: Recommendations</span>
              </div>
              <p className="text-xs text-[#475569] mb-3">
                Agent 5 will now generate personalized, actionable recommendations based on your profile.
              </p>
              <Link
                href="/recommendations"
                className="flex items-center gap-2 px-4 py-2 bg-[#6366f1] text-white text-sm font-bold rounded-lg hover:bg-[#4f46e5] transition w-full justify-center"
              >
                View Recommendations
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
