/**
 * Agent 5: Recommendation Engine
 * Generates personalized, actionable recommendations based on the psychological profile.
 */

import { PsychProfile } from "./deepAnalysis";
import { AIAnalysisResult } from "./aiAnalyze";

export interface Recommendation {
  title: string;
  description: string;
  actionSteps: string[];
  priority: "high" | "medium" | "low";
  category: string;
  icon: string; // FontAwesome icon name
  timeframe: string;
}

export interface RecommendationReport {
  recommendations: Recommendation[];
  keyInsight: string;
  immediateAction: string;
  longTermGoal: string;
}

const RECOMMENDATION_LIBRARY: Record<string, Recommendation[]> = {
  sadness: [
    {
      title: "Behavioral Activation",
      description: "Schedule one small pleasurable activity daily, even when motivation is low. Start with 5-minute activities and build up.",
      actionSteps: ["Pick one activity you used to enjoy", "Schedule it at the same time daily", "Do it for just 5 minutes — no pressure for more", "Notice how you feel after (not before)"],
      priority: "high", category: "Daily Practice", icon: "faHeart", timeframe: "Start today",
    },
    {
      title: "Grief or Loss Processing",
      description: "Allow yourself dedicated time to feel and process sadness rather than pushing it away. Set a 'feeling window' of 15-20 minutes daily.",
      actionSteps: ["Set aside 15-20 minutes daily for emotional processing", "Journal or speak aloud about what you're feeling", "After the window, gently transition to a neutral activity", "Consider a grief support group for shared experience"],
      priority: "high", category: "Emotional Processing", icon: "faHeart", timeframe: "This week",
    },
  ],
  anxiety: [
    {
      title: "Grounding Techniques (5-4-3-2-1)",
      description: "When anxiety spikes, engage your senses: notice 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.",
      actionSteps: ["Practice this technique 2-3 times daily even when calm", "Use it immediately when you notice anxiety rising", "Keep a small object in your pocket as a tactile anchor", "Pair with slow breathing: 4 counts in, 6 counts out"],
      priority: "high", category: "Immediate Relief", icon: "faShieldAlt", timeframe: "Start today",
    },
    {
      title: "Worry Time Containment",
      description: "Designate a specific 15-minute 'worry period' each day. When anxious thoughts arise outside this time, note them for later.",
      actionSteps: ["Choose a specific time (not before bed)", "Write worries on paper during this time only", "Outside worry time, tell yourself 'I'll think about this at 4pm'", "After 2 weeks, evaluate: are the worries less consuming?"],
      priority: "medium", category: "Thought Management", icon: "faBrain", timeframe: "This week",
    },
  ],
  loneliness: [
    {
      title: "Micro-Connection Practice",
      description: "Start with the smallest social interactions possible. Even brief exchanges build the social muscle without overwhelm.",
      actionSteps: ["Day 1-3: Make eye contact and smile at one person daily", "Day 4-7: Say hello or make small talk with a neighbor/barista", "Week 2: Send one text to an old friend (no pressure for a full conversation)", "Week 3: Accept one social invitation, even briefly"],
      priority: "high", category: "Social Rebuilding", icon: "faUsers", timeframe: "Gradual over 3 weeks",
    },
    {
      title: "Community Involvement",
      description: "Join a structured activity where social interaction happens naturally around a shared interest, reducing pressure to 'perform' socially.",
      actionSteps: ["Identify one interest (walking, reading, crafting, gaming)", "Find a local or online group for that activity", "Attend once with no obligation to return", "Focus on the activity, not on making friends — connections will form naturally"],
      priority: "medium", category: "Community", icon: "faUsers", timeframe: "Within 2 weeks",
    },
  ],
  guilt: [
    {
      title: "Self-Compassion Practice",
      description: "Replace self-criticism with the same kindness you'd offer a good friend in your situation.",
      actionSteps: ["When self-critical thoughts arise, pause and notice them", "Ask: 'What would I say to a friend feeling this way?'", "Place a hand on your heart and speak gently to yourself", "Write a brief self-compassion letter weekly"],
      priority: "high", category: "Self-Relationship", icon: "faHeart", timeframe: "Daily practice",
    },
  ],
  exhaustion: [
    {
      title: "Energy Audit & Boundaries",
      description: "Identify what's draining you most and create one new boundary to protect your energy.",
      actionSteps: ["List your top 5 energy drains this week", "Identify which one you have most control over", "Create one boundary (e.g., no emails after 7pm)", "Practice saying 'I need to rest' without guilt"],
      priority: "high", category: "Energy Management", icon: "faBolt", timeframe: "This week",
    },
    {
      title: "Rest Without Guilt",
      description: "Schedule intentional rest as a non-negotiable part of your routine, not as a reward for productivity.",
      actionSteps: ["Block 30 minutes daily for pure rest (no screens)", "Try: gentle stretching, nature, music, or simply lying down", "Remind yourself: rest is productive — it restores capacity", "Track your energy levels to see the impact over 1 week"],
      priority: "medium", category: "Recovery", icon: "faBed", timeframe: "Start today",
    },
  ],
  anger: [
    {
      title: "Healthy Expression Channels",
      description: "Find safe ways to release anger that don't harm you or others. Physical activity and creative expression are powerful outlets.",
      actionSteps: ["Try: vigorous walking, hitting a pillow, loud music", "Journal the anger without filtering — get it out on paper", "Name what's underneath: hurt? helplessness? injustice?", "When calm, identify one boundary that could prevent the trigger"],
      priority: "high", category: "Expression", icon: "faFire", timeframe: "As needed",
    },
  ],
  fear: [
    {
      title: "Gradual Exposure",
      description: "Approach feared situations in tiny, manageable steps. Each small success builds confidence.",
      actionSteps: ["Write down your fear clearly and specifically", "Rate it 1-10 in terms of avoidance", "Identify the smallest possible step toward it (rated 2-3)", "Take that step, then rest and acknowledge your courage"],
      priority: "medium", category: "Growth", icon: "faArrowUp", timeframe: "Gradual",
    },
  ],
  confusion: [
    {
      title: "Values Clarification",
      description: "When life feels unclear, reconnecting with your core values provides direction without needing all the answers.",
      actionSteps: ["List 5 moments in your life when you felt most 'yourself'", "What values were you living in those moments?", "Choose your top 3 values right now", "Make one decision this week aligned with those values"],
      priority: "medium", category: "Direction", icon: "faCompass", timeframe: "This week",
    },
  ],
};

// General recommendations for everyone
const GENERAL_RECS: Recommendation[] = [
  {
    title: "Daily Emotional Check-in",
    description: "Spend 2 minutes each morning naming your current emotion without judgment. This builds emotional literacy over time.",
    actionSteps: ["Each morning, pause and ask: 'What am I feeling right now?'", "Name it specifically (not just 'fine' or 'bad')", "Accept the feeling without trying to fix it", "Note it in your phone or journal for tracking"],
    priority: "medium", category: "Self-Awareness", icon: "faBrain", timeframe: "Daily",
  },
  {
    title: "Sleep Hygiene Foundation",
    description: "Quality sleep is the foundation of emotional resilience. Small improvements here amplify all other efforts.",
    actionSteps: ["Set a consistent wake time (even weekends)", "No screens 30 min before bed", "Create a 10-minute wind-down routine", "Keep bedroom cool, dark, and for sleep only"],
    priority: "medium", category: "Physical Foundation", icon: "faBed", timeframe: "Start tonight",
  },
];

export function generateRecommendations(profile: PsychProfile, analysis: AIAnalysisResult): RecommendationReport {
  const recommendations: Recommendation[] = [];
  const usedTitles = new Set<string>();

  // Pull recommendations for detected emotions
  for (const emotion of analysis.emotions.slice(0, 4)) {
    const recs = RECOMMENDATION_LIBRARY[emotion.label];
    if (recs) {
      for (const rec of recs) {
        if (!usedTitles.has(rec.title)) {
          recommendations.push(rec);
          usedTitles.add(rec.title);
        }
        if (recommendations.length >= 5) break;
      }
    }
    if (recommendations.length >= 5) break;
  }

  // Add general recommendations
  for (const rec of GENERAL_RECS) {
    if (recommendations.length >= 7) break;
    if (!usedTitles.has(rec.title)) {
      recommendations.push(rec);
      usedTitles.add(rec.title);
    }
  }

  // If unhealthy coping, add self-compassion
  if (profile.copingStyle.some((c) => !c.isHealthy) && !usedTitles.has("Self-Compassion Practice")) {
    const selfComp = RECOMMENDATION_LIBRARY.guilt?.[0];
    if (selfComp) recommendations.push(selfComp);
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  // Generate key insight
  const topConcern = profile.concerns[0] || "emotional distress";
  const topStrength = profile.strengths[0] || "self-awareness";
  const keyInsight = `Your primary challenge — ${topConcern.toLowerCase()} — can be addressed by building on your key strength: ${topStrength.toLowerCase()}. The recommendations are ordered by impact, with the first two likely to show results within 1-2 weeks of consistent practice.`;

  // Immediate action
  const immediateAction = recommendations[0]
    ? `Start with "${recommendations[0].title}" — ${recommendations[0].actionSteps[0].toLowerCase()}`
    : "Begin with a 2-minute daily emotional check-in";

  // Long-term goal
  const longTermGoal = profile.patterns.length > 0
    ? `Reduce the impact of ${profile.patterns[0].name.toLowerCase()} on your daily functioning while developing more ${profile.copingStyle.some((c) => c.isHealthy) ? "of your existing healthy" : "adaptive"} coping strategies.`
    : "Build sustainable emotional resilience and self-understanding over time.";

  return { recommendations, keyInsight, immediateAction, longTermGoal };
}
