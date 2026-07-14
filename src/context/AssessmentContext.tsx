"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { AIAnalysisResult } from "@/lib/aiAnalyze";
import { Question } from "@/lib/generateQuestions";

export interface QuestionnaireAnswer {
  question: Question;
  selectedOption: number;
  optionText: string;
  context: string;
}

interface AssessmentState {
  userInput: string;
  inputMethod: "text" | "voice" | "";
  analysisResult: AIAnalysisResult | null;
  questionnaireAnswers: QuestionnaireAnswer[];
  setUserInput: (text: string) => void;
  setInputMethod: (method: "text" | "voice" | "") => void;
  setAnalysisResult: (result: AIAnalysisResult) => void;
  setQuestionnaireAnswers: (answers: QuestionnaireAnswer[]) => void;
}

const AssessmentContext = createContext<AssessmentState>({
  userInput: "",
  inputMethod: "",
  analysisResult: null,
  questionnaireAnswers: [],
  setUserInput: () => {},
  setInputMethod: () => {},
  setAnalysisResult: () => {},
  setQuestionnaireAnswers: () => {},
});

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [userInput, setUserInput] = useState("");
  const [inputMethod, setInputMethod] = useState<"text" | "voice" | "">("");
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [questionnaireAnswers, setQuestionnaireAnswers] = useState<QuestionnaireAnswer[]>([]);

  return (
    <AssessmentContext.Provider value={{
      userInput, inputMethod, analysisResult, questionnaireAnswers,
      setUserInput, setInputMethod, setAnalysisResult, setQuestionnaireAnswers,
    }}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  return useContext(AssessmentContext);
}
