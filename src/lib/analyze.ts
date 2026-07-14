// Simple client-side text analysis utilities (no API keys needed)

const NEGATIVE_WORDS = [
  "sad", "angry", "frustrated", "overwhelmed", "anxious", "worried", "stressed",
  "depressed", "lonely", "hopeless", "exhausted", "stuck", "afraid", "nervous",
  "confused", "hurt", "disappointed", "lost", "disconnected", "numb", "tired",
  "struggling", "difficult", "hard", "pain", "suffering", "fear", "guilt",
  "shame", "empty", "broken", "helpless", "worthless", "drained", "irritated",
  "scared", "tense", "upset", "miserable", "terrible", "horrible", "awful",
];

const POSITIVE_WORDS = [
  "happy", "grateful", "hopeful", "better", "good", "great", "love", "joy",
  "calm", "peaceful", "strong", "motivated", "confident", "positive", "relaxed",
  "energetic", "excited", "proud", "thankful", "blessed", "comfortable",
  "improving", "growth", "progress", "optimistic", "content", "safe", "support",
];

const THEME_KEYWORDS: Record<string, string[]> = {
  "Anxiety & Stress": ["anxious", "worried", "stress", "tense", "nervous", "panic", "overwhelm", "pressure"],
  "Loss & Grief": ["loss", "grief", "passed", "died", "death", "gone", "miss", "mourn"],
  "Isolation": ["alone", "lonely", "isolated", "disconnected", "withdrawn", "nobody", "no one"],
  "Self-worth": ["worthless", "useless", "failure", "not good enough", "hate myself", "shame", "guilt"],
  "Sleep Issues": ["sleep", "insomnia", "tired", "exhausted", "can't sleep", "awake", "restless"],
  "Work Stress": ["work", "job", "boss", "deadline", "burnout", "career", "overwork", "office"],
  "Relationships": ["relationship", "partner", "friend", "family", "fight", "argument", "trust"],
  "Hope & Growth": ["hope", "better", "improve", "goal", "future", "change", "try", "progress"],
};

export interface AnalysisResult {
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

const THEME_COLORS: Record<string, string> = {
  "Anxiety & Stress": "bg-[#fef3c7] text-[#d97706]",
  "Loss & Grief": "bg-[#ede9fe] text-[#6366f1]",
  "Isolation": "bg-[#fef3c7] text-[#d97706]",
  "Self-worth": "bg-[#dbeafe] text-[#2563eb]",
  "Sleep Issues": "bg-[#ede9fe] text-[#8b5cf6]",
  "Work Stress": "bg-[#fee2e2] text-[#ef4444]",
  "Relationships": "bg-[#fce4ec] text-[#c2185b]",
  "Hope & Growth": "bg-[#d1fae5] text-[#059669]",
};

export function analyzeText(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const wordCount = words.length;
  const sentenceCount = sentences.length;

  // Count negative and positive words
  let negCount = 0;
  let posCount = 0;
  for (const word of words) {
    if (NEGATIVE_WORDS.some((nw) => word.includes(nw))) negCount++;
    if (POSITIVE_WORDS.some((pw) => word.includes(pw))) posCount++;
  }

  const negRatio = wordCount > 0 ? negCount / wordCount : 0;
  const posRatio = wordCount > 0 ? posCount / wordCount : 0;

  // Determine emotional tone
  let emotionalTone = "Neutral";
  let tonePercentage = 50;
  if (negRatio > 0.08) {
    emotionalTone = "Melancholic";
    tonePercentage = Math.min(90, Math.round(negRatio * 500));
  } else if (negRatio > 0.04) {
    emotionalTone = "Reflective";
    tonePercentage = Math.round(40 + negRatio * 300);
  } else if (posRatio > 0.06) {
    emotionalTone = "Optimistic";
    tonePercentage = Math.min(85, Math.round(posRatio * 500));
  } else if (posRatio > 0.03) {
    emotionalTone = "Hopeful";
    tonePercentage = Math.round(30 + posRatio * 400);
  }

  // Intensity
  const totalEmotional = negCount + posCount;
  const intensityRatio = wordCount > 0 ? totalEmotional / wordCount : 0;
  let intensityLevel = "Low";
  let intensityPercentage = 25;
  if (intensityRatio > 0.1) {
    intensityLevel = "High";
    intensityPercentage = Math.min(90, Math.round(intensityRatio * 500));
  } else if (intensityRatio > 0.05) {
    intensityLevel = "Moderate-High";
    intensityPercentage = Math.round(50 + intensityRatio * 300);
  } else if (intensityRatio > 0.02) {
    intensityLevel = "Moderate";
    intensityPercentage = Math.round(35 + intensityRatio * 400);
  }

  // Themes
  const detectedThemes: { name: string; color: string }[] = [];
  for (const [theme, keywords] of Object.entries(THEME_KEYWORDS)) {
    const found = keywords.some((kw) => lower.includes(kw));
    if (found) {
      detectedThemes.push({ name: theme, color: THEME_COLORS[theme] || "bg-[#f1f5f9] text-[#64748b]" });
    }
  }
  if (detectedThemes.length === 0) {
    detectedThemes.push({ name: "General Reflection", color: "bg-[#f1f5f9] text-[#64748b]" });
  }

  // Key phrases - extract sentences with emotional words
  const keyPhrases: string[] = [];
  for (const sentence of sentences) {
    const sentLower = sentence.toLowerCase().trim();
    const hasEmotion = [...NEGATIVE_WORDS, ...POSITIVE_WORDS].some((w) => sentLower.includes(w));
    if (hasEmotion && sentence.trim().length > 10 && sentence.trim().length < 80) {
      keyPhrases.push(sentence.trim());
    }
    if (keyPhrases.length >= 5) break;
  }
  // If fewer than 3 phrases, add short sentences
  if (keyPhrases.length < 3) {
    for (const sentence of sentences) {
      if (sentence.trim().length > 15 && sentence.trim().length < 60 && !keyPhrases.includes(sentence.trim())) {
        keyPhrases.push(sentence.trim());
      }
      if (keyPhrases.length >= 4) break;
    }
  }

  // Confidence based on word count
  let confidence = 60;
  if (wordCount > 150) confidence = 90;
  else if (wordCount > 100) confidence = 85;
  else if (wordCount > 50) confidence = 78;
  else if (wordCount > 20) confidence = 70;

  // Linguistic cues
  const firstPersonCount = words.filter((w) => ["i", "me", "my", "myself", "i'm", "i've", "i'll"].includes(w)).length;
  const firstPersonRatio = wordCount > 0 ? firstPersonCount / wordCount : 0;

  const pastWords = words.filter((w) => w.endsWith("ed") || ["was", "were", "had", "did", "went", "felt", "used"].includes(w)).length;
  const pastRatio = wordCount > 0 ? pastWords / wordCount : 0;

  const futureWords = words.filter((w) => ["will", "going", "plan", "hope", "want", "would", "could", "maybe"].includes(w)).length;
  const futureRatio = wordCount > 0 ? futureWords / wordCount : 0;

  const linguisticCues = [
    {
      label: "First-person references",
      width: `${Math.min(95, Math.round(firstPersonRatio * 600))}%`,
      color: "bg-[#6366f1]",
      level: firstPersonRatio > 0.1 ? "High" : firstPersonRatio > 0.05 ? "Moderate" : "Low",
      levelColor: firstPersonRatio > 0.1 ? "text-[#6366f1]" : "text-[#64748b]",
    },
    {
      label: "Negative polarity words",
      width: `${Math.min(95, Math.round(negRatio * 800))}%`,
      color: "bg-[#ef4444]",
      level: negRatio > 0.06 ? "Elevated" : negRatio > 0.03 ? "Moderate" : "Low",
      levelColor: negRatio > 0.06 ? "text-[#ef4444]" : "text-[#f59e0b]",
    },
    {
      label: "Temporal past-focus",
      width: `${Math.min(95, Math.round(pastRatio * 600))}%`,
      color: "bg-[#f59e0b]",
      level: pastRatio > 0.08 ? "Strong" : pastRatio > 0.04 ? "Moderate" : "Low",
      levelColor: pastRatio > 0.08 ? "text-[#f59e0b]" : "text-[#64748b]",
    },
    {
      label: "Future-oriented language",
      width: `${Math.min(95, Math.round(futureRatio * 800))}%`,
      color: "bg-[#10b981]",
      level: futureRatio > 0.05 ? "High" : futureRatio > 0.02 ? "Moderate" : "Low",
      levelColor: futureRatio > 0.05 ? "text-[#10b981]" : "text-[#64748b]",
    },
  ];

  return {
    emotionalTone,
    tonePercentage,
    intensityLevel,
    intensityPercentage,
    themes: detectedThemes,
    confidence,
    keyPhrases,
    wordCount,
    sentenceCount,
    linguisticCues,
  };
}
