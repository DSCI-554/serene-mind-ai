"use client";

import { AssessmentProvider } from "@/context/AssessmentContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <AssessmentProvider>{children}</AssessmentProvider>;
}
