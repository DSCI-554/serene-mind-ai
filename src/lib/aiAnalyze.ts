/**
 * AI-powered text analysis using Transformers.js (sentiment model)
 * combined with enhanced keyword-based emotion detection.
 * 
 * The sentiment model (Xenova/distilbert-base-uncased-finetuned-sst-2-english)
 * is fully public and runs in the browser with no API keys.
 * 
 * Emotion detection uses a comprehensive keyword + pattern approach since
 * the go_emotions models require Hugging Face authentication.
 */

import { pipeline, TextClassificationPipeline } from "@huggingface/transformers";

export interface AIAnalysisResult {
  sentiment: "positive" | "negative" | "neutral";
  sentimentScore: number;
  emotions: { label: string; score: number }[];
  primaryEmotion: string;
  emotionalTone: string;
  tonePercentage: number;
  intensityLevel: string;
  intensityPercentage: number;
  themes: { name: string; color: string }[];
  confidence: number;
  keyPhrases: string[];
  wordCount: number;
  sentenceCount: number;
  linguisticCues: {
    label: string;
    width: string;
    color: string;
    level: string;
    levelColor: string;
  }[];
}

// Cache the pipeline
let sentimentPipeline: TextClassificationPipeline | null = null;

async function getSentimentPipeline() {
  if (!sentimentPipeline) {
    sentimentPipeline = (await pipeline(
      "sentiment-analysis",
      "Xenova/distilbert-base-uncased-finetuned-sst-2-english",
    )) as TextClassificationPipeline;
  }
  return sentimentPipeline;
}

// Emotion keyword dictionaries with weighted scoring
const EMOTION_PATTERNS: Record<string, { words: string[]; phrases: string[] }> = {
  sadness: {
    words: ["sad", "unhappy", "miserable", "depressed", "hopeless", "empty", "numb", "crying", "tears", "grief", "mourn", "sorrow"],
    phrases: ["feel down", "can't stop crying", "nothing matters", "feel empty", "feel lost", "miss them", "feel alone"],
  },
  anxiety: {
    words: ["anxious", "worried", "nervous", "panic", "stress", "tense", "restless", "uneasy", "dread", "overthinking", "overwhelmed"],
    phrases: ["can't relax", "racing thoughts", "what if", "hard to breathe", "on edge", "can't sleep", "feel trapped"],
  },
  anger: {
    words: ["angry", "furious", "frustrated", "irritated", "annoyed", "resentful", "bitter", "rage", "hate", "fed up"],
    phrases: ["makes me angry", "so frustrated", "can't stand", "sick of", "drives me crazy", "had enough"],
  },
  fear: {
    words: ["afraid", "scared", "terrified", "frightened", "fearful", "threatened", "vulnerable", "helpless", "insecure"],
    phrases: ["feel unsafe", "afraid of", "scared that", "worry about", "fear of losing", "what will happen"],
  },
  joy: {
    words: ["happy", "joyful", "excited", "grateful", "blessed", "cheerful", "delighted", "content", "elated", "thrilled"],
    phrases: ["feel great", "so happy", "love life", "grateful for", "looking forward", "best day"],
  },
  hope: {
    words: ["hopeful", "optimistic", "positive", "better", "improving", "progress", "forward", "growth", "future", "goal"],
    phrases: ["things will improve", "getting better", "looking forward", "believe in", "work towards", "step by step"],
  },
  loneliness: {
    words: ["lonely", "isolated", "alone", "disconnected", "withdrawn", "excluded", "abandoned", "neglected"],
    phrases: ["no one understands", "all alone", "no friends", "feel invisible", "no one cares", "push people away"],
  },
  guilt: {
    words: ["guilty", "shame", "regret", "blame", "fault", "sorry", "wrong", "mistake", "failure", "worthless"],
    phrases: ["my fault", "should have", "feel guilty", "let everyone down", "not good enough", "hate myself"],
  },
  exhaustion: {
    words: ["tired", "exhausted", "drained", "burnout", "fatigued", "overwhelmed", "depleted", "weary"],
    phrases: ["so tired", "no energy", "can't keep going", "burned out", "running on empty", "need a break"],
  },
  confusion: {
    words: ["confused", "lost", "uncertain", "unsure", "indecisive", "conflicted", "torn", "stuck"],
    phrases: ["don't know what", "feel stuck", "can't decide", "mixed feelings", "not sure", "don't understand"],
  },
};

const EMOTION_DISPLAY: Record<string, { name: string; color: string }> = {
  sadness: { name: "Sadness", color: "bg-[#ede9fe] text-[#6366f1]" },
  anxiety: { name: "Anxiety", color: "bg-[#fef3c7] text-[#d97706]" },
  anger: { name: "Anger", color: "bg-[#fee2e2] text-[#ef4444]" },
  fear: { name: "Fear", color: "bg-[#fce4ec] text-[#c2185b]" },
  joy: { name: "Joy", color: "bg-[#d1fae5] text-[#059669]" },
  hope: { name: "Hope", color: "bg-[#d1fae5] text-[#059669]" },
  loneliness: { name: "Loneliness", color: "bg-[#dbeafe] text-[#2563eb]" },
  guilt: { name: "Guilt & Shame", color: "bg-[#ede9fe] text-[#8b5cf6]" },
  exhaustion: { name: "Exhaustion", color: "bg-[#fef3c7] text-[#92400e]" },
  confusion: { name: "Confusion", color: "bg-[#f1f5f9] text-[#64748b]" },
};

const TONE_MAP: Record<string, string> = {
  sadness: "Melancholic",
  anxiety: "Anxious",
  anger: "Frustrated",
  fear: "Fearful",
  joy: "Joyful",
  hope: "Optimistic",
  loneliness: "Withdrawn",
  guilt: "Self-Critical",
  exhaustion: "Drained",
  confusion: "Uncertain",
};

function detectEmotions(text: string): { label: string; score: number }[] {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  const totalWords = words.length;

  const scores: Record<string, number> = {};

  for (const [emotion, patterns] of Object.entries(EMOTION_PATTERNS)) {
    let score = 0;

    // Word matching
    for (const word of patterns.words) {
      const regex = new RegExp(`\\b${word}\\b`, "gi");
      const matches = lower.match(regex);
      if (matches) {
        score += matches.length * 2;
      }
    }

    // Phrase matching (higher weight)
    for (const phrase of patterns.phrases) {
      if (lower.includes(phrase)) {
        score += 5;
      }
    }

    // Normalize by text length
    if (totalWords > 0) {
      scores[emotion] = Math.min(1, score / (totalWords * 0.15));
    }
  }

  // Sort and return
  return Object.entries(scores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([label, score]) => ({ label, score }));
}

function extractKeyPhrases(text: string): string[] {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10 && s.trim().length < 100);

  // Score sentences by emotional content
  const scored = sentences.map((s) => {
    const lower = s.toLowerCase();
    let emotionScore = 0;
    for (const patterns of Object.values(EMOTION_PATTERNS)) {
      for (const word of patterns.words) {
        if (lower.includes(word)) emotionScore += 1;
      }
      for (const phrase of patterns.phrases) {
        if (lower.includes(phrase)) emotionScore += 3;
      }
    }
    return { sentence: s.trim(), score: emotionScore };
  });

  // Return top 5 most emotional sentences
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((s) => s.sentence);
}

function computeLinguisticCues(text: string) {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const firstPerson = words.filter((w) =>
    ["i", "me", "my", "myself", "i'm", "i've", "i'll", "i'd", "mine", "we", "us", "our"].includes(w)
  ).length;
  const fpRatio = wordCount > 0 ? firstPerson / wordCount : 0;

  const negWords = ["not", "no", "never", "don't", "can't", "won't", "nothing", "nowhere", "neither", "hardly", "barely", "isn't", "aren't", "wasn't", "weren't", "couldn't", "shouldn't", "wouldn't"];
  const negCount = words.filter((w) => negWords.includes(w)).length;
  const negRatio = wordCount > 0 ? negCount / wordCount : 0;

  const pastIndicators = words.filter((w) => w.endsWith("ed") || ["was", "were", "had", "did", "went", "felt", "said", "thought", "used", "lost", "knew"].includes(w)).length;
  const pastRatio = wordCount > 0 ? pastIndicators / wordCount : 0;

  const futureWords = words.filter((w) => ["will", "going", "plan", "hope", "want", "future", "tomorrow", "someday", "maybe", "could", "would", "wish"].includes(w)).length;
  const futureRatio = wordCount > 0 ? futureWords / wordCount : 0;

  return [
    {
      label: "First-person references",
      width: `${Math.min(95, Math.round(fpRatio * 500))}%`,
      color: "bg-[#6366f1]",
      level: fpRatio > 0.1 ? "High" : fpRatio > 0.05 ? "Moderate" : "Low",
      levelColor: fpRatio > 0.1 ? "text-[#6366f1]" : "text-[#64748b]",
    },
    {
      label: "Negation markers",
      width: `${Math.min(95, Math.round(negRatio * 800))}%`,
      color: "bg-[#ef4444]",
      level: negRatio > 0.04 ? "Elevated" : negRatio > 0.02 ? "Moderate" : "Low",
      levelColor: negRatio > 0.04 ? "text-[#ef4444]" : "text-[#64748b]",
    },
    {
      label: "Past-tense focus",
      width: `${Math.min(95, Math.round(pastRatio * 500))}%`,
      color: "bg-[#f59e0b]",
      level: pastRatio > 0.08 ? "Strong" : pastRatio > 0.04 ? "Moderate" : "Low",
      levelColor: pastRatio > 0.08 ? "text-[#f59e0b]" : "text-[#64748b]",
    },
    {
      label: "Future-oriented language",
      width: `${Math.min(95, Math.round(futureRatio * 800))}%`,
      color: "bg-[#10b981]",
      level: futureRatio > 0.04 ? "Present" : futureRatio > 0.02 ? "Slight" : "Absent",
      levelColor: futureRatio > 0.04 ? "text-[#10b981]" : "text-[#64748b]",
    },
  ];
}

export async function analyzeWithAI(
  text: string,
  onProgress?: (stage: string) => void
): Promise<AIAnalysisResult> {
  const words = text.split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const wordCount = words.length;
  const sentenceCount = sentences.length;

  // --- AI Sentiment Analysis ---
  onProgress?.("Loading AI sentiment model...");
  const sentimentClassifier = await getSentimentPipeline();

  onProgress?.("Running sentiment analysis...");
  const truncated = text.slice(0, 1500);
  const sentimentResult = await sentimentClassifier(truncated);
  const sentimentOutput = Array.isArray(sentimentResult) ? sentimentResult[0] : sentimentResult;
  const sentiment = (sentimentOutput as { label: string; score: number }).label.toLowerCase() as "positive" | "negative" | "neutral";
  const sentimentScore = (sentimentOutput as { label: string; score: number }).score;

  // --- Emotion Detection (keyword-based, enhanced) ---
  onProgress?.("Detecting emotions...");
  const emotions = detectEmotions(text);
  const primaryEmotion = emotions[0]?.label || "neutral";

  // --- Derive UI metrics ---
  const emotionalTone = TONE_MAP[primaryEmotion] || (sentiment === "negative" ? "Reflective" : "Balanced");
  const tonePercentage = emotions[0]
    ? Math.round(emotions[0].score * 100)
    : sentiment === "negative"
    ? Math.round(sentimentScore * 70)
    : Math.round(sentimentScore * 40);

  // Intensity
  const topEmotionSum = emotions.slice(0, 3).reduce((acc, e) => acc + e.score, 0);
  let intensityLevel = "Low";
  let intensityPercentage = 25;
  if (topEmotionSum > 1.2) {
    intensityLevel = "High";
    intensityPercentage = Math.min(90, Math.round(topEmotionSum * 40));
  } else if (topEmotionSum > 0.6) {
    intensityLevel = "Moderate-High";
    intensityPercentage = Math.min(75, Math.round(topEmotionSum * 50));
  } else if (topEmotionSum > 0.3) {
    intensityLevel = "Moderate";
    intensityPercentage = Math.round(35 + topEmotionSum * 50);
  }

  // Themes
  const themes = emotions
    .filter((e) => e.score > 0.05)
    .slice(0, 5)
    .map((e) => {
      const display = EMOTION_DISPLAY[e.label] || { name: e.label, color: "bg-[#f1f5f9] text-[#64748b]" };
      return display;
    });

  if (themes.length === 0) {
    themes.push(
      sentiment === "negative"
        ? { name: "Distress", color: "bg-[#fef3c7] text-[#d97706]" }
        : { name: "Balanced", color: "bg-[#d1fae5] text-[#059669]" }
    );
  }

  // Confidence
  let confidence = 65;
  if (wordCount > 150) confidence = 92;
  else if (wordCount > 100) confidence = 87;
  else if (wordCount > 50) confidence = 80;
  else if (wordCount > 20) confidence = 72;

  // Key phrases
  const keyPhrases = extractKeyPhrases(text);

  // If no emotional phrases found, take first few sentences
  if (keyPhrases.length === 0 && sentences.length > 0) {
    keyPhrases.push(...sentences.slice(0, 3).map((s) => s.trim()));
  }

  // Linguistic cues
  const linguisticCues = computeLinguisticCues(text);

  onProgress?.("Analysis complete!");

  return {
    sentiment,
    sentimentScore,
    emotions,
    primaryEmotion,
    emotionalTone,
    tonePercentage,
    intensityLevel,
    intensityPercentage,
    themes,
    confidence,
    keyPhrases,
    wordCount,
    sentenceCount,
    linguisticCues,
  };
}
