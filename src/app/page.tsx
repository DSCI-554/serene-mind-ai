import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBrain,
  faMicrophone,
  faChartPie,
  faClipboardList,
  faSearch,
  faLightbulb,
  faFile,
  faLock,
  faHeart,
  faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";

const steps = [
  {
    icon: faMicrophone,
    title: "Transcription",
    description: "Your voice or text input is captured and accurately transcribed for analysis.",
    step: "Step 1",
    bgColor: "bg-[#eef0ff]",
    iconColor: "text-[#6c63ff]",
    badgeColor: "bg-[#e8f5e9] text-[#2e7d32]",
  },
  {
    icon: faChartPie,
    title: "Sentiment & Themes",
    description: "Emotional tone and recurring themes are identified from your words.",
    step: "Step 2",
    bgColor: "bg-[#fff3e0]",
    iconColor: "text-[#f57c00]",
    badgeColor: "bg-[#fff3e0] text-[#e65100]",
  },
  {
    icon: faClipboardList,
    title: "Adaptive Questionnaire",
    description: "Personalized follow-up questions adapt based on your unique responses.",
    step: "Step 3",
    bgColor: "bg-[#e3f2fd]",
    iconColor: "text-[#1976d2]",
    badgeColor: "bg-[#e3f2fd] text-[#0d47a1]",
  },
  {
    icon: faSearch,
    title: "Deep Analysis",
    description: "Advanced psychological interpretation uncovers deeper emotional patterns.",
    step: "Step 4",
    bgColor: "bg-[#f3e5f5]",
    iconColor: "text-[#7b1fa2]",
    badgeColor: "bg-[#f3e5f5] text-[#4a148c]",
  },
  {
    icon: faLightbulb,
    title: "Recommendations",
    description: "Tailored guidance including mental health tips and nutritional suggestions.",
    step: "Step 5",
    bgColor: "bg-[#e8f5e9]",
    iconColor: "text-[#388e3c]",
    badgeColor: "bg-[#e8f5e9] text-[#1b5e20]",
  },
  {
    icon: faFile,
    title: "Final Report",
    description: "A polished, comprehensive wellness report presented on your dashboard.",
    step: "Step 6",
    bgColor: "bg-[#fce4ec]",
    iconColor: "text-[#c2185b]",
    badgeColor: "bg-[#fce4ec] text-[#880e4f]",
  },
];

const trustItems = [
  {
    icon: faLock,
    title: "Your Privacy, Protected",
    description: "All data is encrypted end-to-end and never shared with third parties. You control your information at every step.",
  },
  {
    icon: faHeart,
    title: "Reflective Self-Insight",
    description: "This tool is designed for personal reflection and emotional awareness — helping you understand yourself more deeply over time.",
  },
  {
    icon: faInfoCircle,
    title: "Not for Emergencies",
    description: "SereneMind AI supports personal insight and wellness exploration. If you are in crisis, please contact a licensed professional or emergency services.",
  },
];

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#f7f8fc] flex flex-col items-center px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <FontAwesomeIcon icon={faBrain} className="text-[#6c63ff] w-8 h-8" />
        <h2 className="text-2xl font-bold text-[#2d2d3a]">SereneMind AI</h2>
      </div>

      {/* Hero */}
      <h1 className="text-5xl font-bold text-[#2d2d3a] text-center max-w-3xl leading-tight mb-6">
        Your Guided Mental Health Assessment Experience
      </h1>
      <p className="text-lg text-[#6b7280] text-center max-w-2xl mb-10">
        Our intelligent multi-agent system transforms your thoughts and feelings into deep emotional insights, personalized guidance, and a comprehensive wellness report — all in one seamless session.
      </p>

      {/* CTA Buttons */}
      <div className="flex gap-4 mb-16">
        <Link
          href="/input-capture"
          className="px-8 py-4 bg-[#6c63ff] text-white font-bold text-lg rounded-xl hover:bg-[#5a52e0] transition"
        >
          Begin Your Assessment
        </Link>
      </div>

      {/* Process Steps */}
      <div id="process" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 max-w-7xl w-full mb-12">
        {steps.map((step) => (
          <div
            key={step.step}
            className="bg-white border border-[#e8e8f0] rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-md transition"
          >
            <div className={`w-14 h-14 rounded-full ${step.bgColor} flex items-center justify-center mb-4`}>
              <FontAwesomeIcon icon={step.icon} className={`${step.iconColor} w-5 h-5`} />
            </div>
            <h3 className="text-sm font-bold text-[#2d2d3a] mb-2">{step.title}</h3>
            <p className="text-xs text-[#6b7280] mb-4 leading-relaxed">{step.description}</p>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${step.badgeColor}`}>
              {step.step}
            </span>
          </div>
        ))}
      </div>

      {/* Trust Section */}
      <div className="bg-white border border-[#e8e8f0] rounded-2xl p-8 max-w-5xl w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trustItems.map((item) => (
            <div key={item.title} className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-[#eef0ff] flex items-center justify-center shrink-0">
                <FontAwesomeIcon icon={item.icon} className="text-[#6c63ff] w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#2d2d3a] mb-1">{item.title}</h4>
                <p className="text-xs text-[#6b7280] leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
