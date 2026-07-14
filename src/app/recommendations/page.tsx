"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { useAssessment } from "@/context/AssessmentContext";
import { generatePsychProfile } from "@/lib/deepAnalysis";
import { generateRecommendations, RecommendationReport } from "@/lib/generateRecommendations";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLightbulb,
  faArrowRight,
  faExclamationTriangle,
  faBolt,
  faFlag,
  faCheckCircle,
  faClock,
} from "@fortawesome/free-solid-svg-icons";

export default function RecommendationsPage() {
  const { analysisResult, questionnaireAnswers, userInput } = useAssessment();
  const router = useRouter();

  const report: RecommendationReport | null = useMemo(() => {
    if (!analysisResult || !userInput.trim()) return null;
    const profile = generatePsychProfile(analysisResult, questionnaireAnswers);
    return generateRecommendations(profile, analysisResult);
  }, [analysisResult, questionnaireAnswers, userInput]);

  if (!userInput.trim() || !analysisResult || !report) {
    return (
      <AppLayout>
        <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-[#fef3c7] border border-[#f59e0b] rounded-xl p-6 max-w-md text-center">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-[#d97706] w-8 h-8 mb-3" />
            <h3 className="text-lg font-bold text-[#92400e] mb-2">Analysis Required</h3>
            <p className="text-sm text-[#92400e] mb-4">Complete the previous steps first.</p>
            <button onClick={() => router.push("/input-capture")} className="px-6 py-2 bg-[#6366f1] text-white rounded-lg font-bold hover:bg-[#4f46e5] transition">
              Start Assessment
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const priorityColors = { high: "text-[#ef4444] bg-[#fee2e2]", medium: "text-[#f59e0b] bg-[#fef3c7]", low: "text-[#10b981] bg-[#d1fae5]" };

  return (
    <AppLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[28px] font-bold text-[#1e293b]">Personalized Recommendations</h2>
            <p className="text-sm text-[#64748b]">Agent 5 generated {report.recommendations.length} actionable recommendations based on your psychological profile</p>
          </div>
          <Link href="/deep-analysis" className="text-sm text-[#6366f1] font-bold hover:underline">← Back to Analysis</Link>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Main */}
          <div className="col-span-8 space-y-4">
            {/* Key Insight */}
            <div className="bg-[#f5f3ff] border border-[#c4b5fd] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faLightbulb} className="text-[#6366f1] w-5 h-5" />
                <h3 className="text-lg font-bold text-[#6366f1]">Key Insight</h3>
              </div>
              <p className="text-sm text-[#475569]">{report.keyInsight}</p>
            </div>

            {/* Recommendations */}
            <div className="space-y-4">
              {report.recommendations.map((rec, i) => (
                <div key={i} className="bg-white border border-[#e0e4ec] rounded-xl p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#eef2ff] flex items-center justify-center text-sm font-bold text-[#6366f1]">
                        {i + 1}
                      </div>
                      <div>
                        <h4 className="text-[16px] font-bold text-[#1e293b]">{rec.title}</h4>
                        <span className="text-xs text-[#64748b]">{rec.category}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${priorityColors[rec.priority]}`}>
                        {rec.priority}
                      </span>
                      <span className="text-xs text-[#64748b] flex items-center gap-1">
                        <FontAwesomeIcon icon={faClock} className="w-3 h-3" />
                        {rec.timeframe}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569] mb-3">{rec.description}</p>

                  <div className="bg-[#f7f8fc] rounded-lg p-3">
                    <p className="text-xs font-bold text-[#475569] mb-2">Action Steps:</p>
                    <div className="space-y-1">
                      {rec.actionSteps.map((step, j) => (
                        <div key={j} className="flex items-start gap-2">
                          <span className="text-[#6366f1] text-xs mt-0.5">{j + 1}.</span>
                          <span className="text-xs text-[#475569]">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-4">
            {/* Immediate Action */}
            <div className="bg-white border-2 border-[#6366f1] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faBolt} className="text-[#6366f1] w-4 h-4" />
                <span className="text-sm font-bold text-[#6366f1]">Start Here</span>
              </div>
              <p className="text-xs text-[#475569]">{report.immediateAction}</p>
            </div>

            {/* Long-term Goal */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <FontAwesomeIcon icon={faFlag} className="text-[#f59e0b] w-4 h-4" />
                <span className="text-sm font-bold text-[#1e293b]">Long-Term Goal</span>
              </div>
              <p className="text-xs text-[#475569]">{report.longTermGoal}</p>
            </div>

            {/* Priority Legend */}
            <div className="bg-white border border-[#e0e4ec] rounded-xl p-5">
              <span className="text-sm font-bold text-[#1e293b] mb-3 block">Priority Guide</span>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full font-bold text-[#ef4444] bg-[#fee2e2]">high</span>
                  <span className="text-[#64748b]">Address this week</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full font-bold text-[#f59e0b] bg-[#fef3c7]">medium</span>
                  <span className="text-[#64748b]">Start within 2 weeks</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full font-bold text-[#10b981] bg-[#d1fae5]">low</span>
                  <span className="text-[#64748b]">Build into routine over time</span>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-[#fef3c7] border border-[#fbbf24] rounded-xl p-4">
              <p className="text-xs text-[#92400e]">
                <strong>Important:</strong> These recommendations support personal reflection and are not a substitute for professional mental health care. If you're in crisis, please contact a licensed therapist or emergency services.
              </p>
            </div>

            {/* Next */}
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-4 py-3 bg-[#6366f1] text-white text-sm font-bold rounded-xl hover:bg-[#4f46e5] transition w-full justify-center"
            >
              <FontAwesomeIcon icon={faCheckCircle} className="w-4 h-4" />
              View Final Report
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
