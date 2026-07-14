"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faEdit,
  faBrain,
  faClipboardList,
  faCogs,
  faLightbulb,
  faChartLine,
  faCog,
  faQuestionCircle,
} from "@fortawesome/free-solid-svg-icons";

const navItems = [
  { label: "Welcome", icon: faHome, href: "/" },
  { label: "Input Capture", icon: faEdit, href: "/input-capture" },
  { label: "Sentiment Analysis", icon: faBrain, href: "/sentiment-analysis" },
  { label: "Questionnaire", icon: faClipboardList, href: "/questionnaire" },
  { label: "Deep Analysis", icon: faCogs, href: "/deep-analysis" },
  { label: "Recommendations", icon: faLightbulb, href: "/recommendations" },
  { label: "Results Dashboard", icon: faChartLine, href: "/dashboard" },
];

const bottomItems = [
  { label: "Settings", icon: faCog, href: "#" },
  { label: "Help & Support", icon: faQuestionCircle, href: "#" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[245px] min-h-screen bg-[#2c3e50] flex flex-col shrink-0">
      <nav className="flex-1 pt-8 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-[16px] transition-colors ${
                isActive
                  ? "bg-[#34495e] text-[#ecf0f1]"
                  : "text-[#bdc3c7] hover:bg-[#34495e]/50 hover:text-[#ecf0f1]"
              }`}
            >
              <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#34495e] mx-4 my-2" />

      <div className="px-4 pb-6 space-y-1">
        {bottomItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-[16px] text-[#bdc3c7] hover:bg-[#34495e]/50 hover:text-[#ecf0f1] transition-colors"
          >
            <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
