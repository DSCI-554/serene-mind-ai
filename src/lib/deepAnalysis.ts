/**
 * Agent 4: Deep Psychological Analysis
 * Generates a psychological profile from sentiment analysis + questionnaire answers.
 */

import { AIAnalysisResult } from "./aiAnalyze";
import { QuestionnaireAnswer } from "@/context/AssessmentContext";

export interface PsychProfile {
  summary: string;
  patterns: { name: string; description: string; severity: "high" | "moderate" | "low"; percentage: number }[];
  copingStyle: { style: string; description: string; isHealthy: boolean }[];
  strengths: string[];
  concerns: string[];
  attachmentIndicators: string;
  emotionalRegulation: string;
  selfAwareness: "high" | "moderate" | "low";
}

// Analyze coping patterns from questionnaire answers
function analyzeCopingPatterns(answers: QuestionnaireAnswer[]): { style: string; description: string; isHealthy: boolean }[] {
  const patterns: { style: string; description: string; isHealthy: boolean }[] = [];

  for (const answer of answers) {
    const text = answer.optionText.toLowerCase();

    // Avoidance patterns
    if (text.includes("withdraw") || text.includes("avoid") || text.includes("ignore") || text.includes("push through")) {
      patterns.push({ style: "Avoidance", description: "Tendency to suppress or avoid difficult emotions", isHealthy: false });
    }
    // Reaching out
    if (text.includes("reach out") || text.includes("someone i trust") || text.includes("talk")) {
      patterns.push({ style: "Social Support", description: "Seeking connection and support from others", isHealthy: true });
    }
    // Physical coping
    if (text.includes("physical") || text.includes("walk") || text.includes("exercise") || text.includes("activity")) {
      patterns.push({ style: "Physical Activity", description: "Using movement and activity to process emotions", isHealthy: true });
    }
    // Distraction
    if (text.includes("distract") || text.includes("busy") || text.includes("comfort eating")) {
      patterns.push({ style: "Distraction", description: "Keeping busy to avoid confronting feelings", isHealthy: false });
    }
    // Self-blame
    if (text.includes("blame myself") || text.includes("my fault") || text.includes("too hard on myself")) {
      patterns.push({ style: "Self-Criticism", description: "Directing negative emotions inward", isHealthy: false });
    }
    // Mindfulness
    if (text.includes("breathe") || text.includes("pause") || text.includes("mindful")) {
      patterns.push({ style: "Mindfulness", description: "Using present-moment awareness to regulate emotions", isHealthy: true });
    }
  }

  // Deduplicate
  const unique = patterns.filter((p, i, arr) => arr.findIndex((x) => x.style === p.style) === i);
  return unique.length > 0 ? unique : [{ style: "Unidentified", description: "Coping patterns require further exploration", isHealthy: false }];
}

// Identify strengths from all data
function identifyStrengths(analysis: AIAnalysisResult, answers: QuestionnaireAnswer[]): string[] {
  const strengths: string[] = [];

  // Self-awareness (they're doing this assessment)
  strengths.push("Self-awareness — you've chosen to reflect on your mental health");

  // Check for hope in emotions
  if (analysis.emotions.some((e) => e.label === "hope" && e.score > 0.1)) {
    strengths.push("Maintained hopefulness despite challenges");
  }

  // Check for social support
  const hasSupport = answers.some((a) => a.optionText.toLowerCase().includes("friends") || a.optionText.toLowerCase().includes("rely on"));
  if (hasSupport) strengths.push("Existing social support system");

  // Check for healthy coping
  const healthyCoping = answers.some((a) => 
    a.optionText.toLowerCase().includes("breathe") || 
    a.optionText.toLowerCase().includes("walk") ||
    a.optionText.toLowerCase().includes("break")
  );
  if (healthyCoping) strengths.push("Some healthy coping mechanisms already in practice");

  // Word count indicates willingness to express
  if (analysis.wordCount > 100) strengths.push("Willingness to articulate and express feelings");

  if (strengths.length < 3) {
    strengths.push("Courage to seek understanding of your emotional state");
  }

  return strengths;
}

// Identify concerns
function identifyConcerns(analysis: AIAnalysisResult, answers: QuestionnaireAnswer[]): string[] {
  const concerns: string[] = [];

  // High sadness
  if (analysis.emotions.some((e) => e.label === "sadness" && e.score > 0.3)) {
    concerns.push("Persistent sadness that may indicate depressive patterns");
  }

  // Anxiety
  if (analysis.emotions.some((e) => e.label === "anxiety" && e.score > 0.3)) {
    concerns.push("Elevated anxiety impacting daily functioning");
  }

  // Loneliness
  if (analysis.emotions.some((e) => e.label === "loneliness" && e.score > 0.2)) {
    concerns.push("Social isolation and difficulty maintaining connections");
  }

  // Exhaustion
  if (analysis.emotions.some((e) => e.label === "exhaustion" && e.score > 0.2)) {
    concerns.push("Emotional exhaustion suggesting possible burnout");
  }

  // Check answers for severity indicators
  const severityTexts = answers.map((a) => a.optionText.toLowerCase());
  if (severityTexts.some((t) => t.includes("every day") || t.includes("constant") || t.includes("barely functioning"))) {
    concerns.push("High frequency of distress impacting daily life");
  }

  if (severityTexts.some((t) => t.includes("no one") || t.includes("no friends") || t.includes("feel invisible"))) {
    concerns.push("Severe perceived social isolation");
  }

  if (concerns.length === 0) {
    concerns.push("General emotional distress requiring attention and support");
  }

  return concerns;
}

export function generatePsychProfile(analysis: AIAnalysisResult, answers: QuestionnaireAnswer[]): PsychProfile {
  // Build patterns from emotions
  const patterns = analysis.emotions
    .filter((e) => e.score > 0.05)
    .slice(0, 5)
    .map((e) => {
      const severity: "high" | "moderate" | "low" = e.score > 0.4 ? "high" : e.score > 0.2 ? "moderate" : "low";
      const descriptions: Record<string, string> = {
        sadness: "Persistent low mood affecting motivation, energy, and ability to find enjoyment in daily activities",
        anxiety: "Heightened worry and physical tension that interferes with relaxation and decision-making",
        anger: "Accumulated frustration seeking an outlet, potentially masking deeper vulnerability",
        loneliness: "Sense of disconnection from others despite possible proximity to people",
        guilt: "Self-directed negativity and excessive responsibility for outcomes beyond your control",
        exhaustion: "Depletion of emotional and physical resources beyond normal tiredness",
        fear: "Anticipatory distress about potential negative outcomes limiting engagement with life",
        hope: "Maintained belief in positive change despite current difficulties — a significant strength",
        confusion: "Difficulty making sense of experiences or finding clear direction forward",
        joy: "Capacity for positive emotion remains present, even if reduced",
      };
      return {
        name: e.label.charAt(0).toUpperCase() + e.label.slice(1),
        description: descriptions[e.label] || "Emotional pattern detected in your expression",
        severity,
        percentage: Math.round(e.score * 100),
      };
    });

  // Coping style
  const copingStyle = analyzeCopingPatterns(answers);

  // Strengths & concerns
  const strengths = identifyStrengths(analysis, answers);
  const concerns = identifyConcerns(analysis, answers);

  // Self-awareness level
  const selfAwareness: "high" | "moderate" | "low" = 
    analysis.wordCount > 100 && answers.length > 5 ? "high" :
    analysis.wordCount > 50 ? "moderate" : "low";

  // Attachment indicators from answers
  const attachmentTexts = answers.map((a) => a.optionText.toLowerCase());
  let attachmentIndicators = "Secure with some anxious tendencies";
  if (attachmentTexts.some((t) => t.includes("afraid of being vulnerable") || t.includes("protecting myself"))) {
    attachmentIndicators = "Avoidant tendencies — difficulty with emotional closeness";
  } else if (attachmentTexts.some((t) => t.includes("afraid") || t.includes("abandoned"))) {
    attachmentIndicators = "Anxious attachment patterns — fear of loss or rejection";
  }

  // Emotional regulation
  let emotionalRegulation = "Developing awareness of emotional patterns";
  if (copingStyle.some((c) => c.style === "Mindfulness")) {
    emotionalRegulation = "Growing capacity for self-regulation through mindful awareness";
  } else if (copingStyle.filter((c) => !c.isHealthy).length > copingStyle.filter((c) => c.isHealthy).length) {
    emotionalRegulation = "Currently relying more on avoidant strategies; regulation skills can be developed";
  }

  // Generate summary
  const topEmotions = patterns.slice(0, 3).map((p) => p.name.toLowerCase()).join(", ");
  const healthyCopingCount = copingStyle.filter((c) => c.isHealthy).length;
  const summary = `Your profile reveals a primary emotional pattern of ${topEmotions}${
    analysis.sentiment === "negative" ? " with an overall negative emotional valence" : ""
  }. ${
    selfAwareness === "high" 
      ? "Your high level of self-awareness is a significant asset for growth." 
      : "Building greater self-awareness will support your healing journey."
  } ${
    healthyCopingCount > 0 
      ? `You demonstrate ${healthyCopingCount} healthy coping mechanism${healthyCopingCount > 1 ? "s" : ""}, which provides a foundation for building resilience.` 
      : "Developing healthier coping strategies will be a key focus area."
  } ${concerns[0]}, which suggests that professional support alongside self-directed work would be beneficial.`;

  return {
    summary,
    patterns,
    copingStyle,
    strengths,
    concerns,
    attachmentIndicators,
    emotionalRegulation,
    selfAwareness,
  };
}
