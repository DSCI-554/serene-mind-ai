/**
 * Agent 3: Adaptive Questionnaire Generator
 * Generates personalized questions based on detected emotions and themes from Agent 2.
 */

export interface Question {
  id: number;
  text: string;
  subtext: string;
  options: string[];
  tags: string[];
  category: string;
}

// Question banks organized by emotion/theme
const QUESTION_BANKS: Record<string, Question[]> = {
  sadness: [
    {
      id: 0, text: "How often do you feel a deep sense of sadness or emptiness during a typical week?",
      subtext: "This helps us understand the frequency and persistence of your low mood.",
      options: ["Rarely — maybe once or twice", "A few times a week", "Most days", "Nearly every day, it's constant", "It comes in waves, unpredictably"],
      tags: ["Sadness", "Frequency"], category: "Emotional State",
    },
    {
      id: 0, text: "When the sadness comes, what do you usually do?",
      subtext: "Understanding your current coping patterns helps us identify what's working and what isn't.",
      options: ["I withdraw and want to be alone", "I try to distract myself with activities", "I reach out to someone I trust", "I push through and ignore it", "I don't really know — I just feel stuck"],
      tags: ["Sadness", "Coping"], category: "Coping Mechanisms",
    },
    {
      id: 0, text: "Is there a specific loss or event connected to your sadness?",
      subtext: "Sometimes sadness has a clear source. Other times it's more diffuse.",
      options: ["Yes — a recent loss of someone close", "Yes — a major life change", "Not really — it just feels constant", "I think it's accumulated over time", "I'm not sure what's causing it"],
      tags: ["Sadness", "Root Cause"], category: "Origins",
    },
  ],
  anxiety: [
    {
      id: 0, text: "When you notice anxiety rising, where do you feel it most in your body?",
      subtext: "Physical awareness of anxiety helps us understand your stress response patterns.",
      options: ["Chest tightness or racing heart", "Tension in shoulders and neck", "Stomach discomfort or nausea", "Difficulty breathing or shortness of breath", "Restlessness — I can't sit still"],
      tags: ["Anxiety", "Body Awareness"], category: "Physical Response",
    },
    {
      id: 0, text: "What tends to trigger your anxious thoughts most frequently?",
      subtext: "Identifying triggers is the first step toward managing anxiety effectively.",
      options: ["Work deadlines or responsibilities", "Social situations or relationships", "Health concerns", "Financial worries", "Uncertainty about the future"],
      tags: ["Anxiety", "Triggers"], category: "Triggers",
    },
    {
      id: 0, text: "How does anxiety affect your sleep?",
      subtext: "Sleep and anxiety are closely connected — understanding this pattern matters.",
      options: ["I have trouble falling asleep due to racing thoughts", "I wake up in the middle of the night worried", "I sleep too much to avoid my thoughts", "My sleep is mostly fine", "I have nightmares or disturbing dreams"],
      tags: ["Anxiety", "Sleep"], category: "Sleep Impact",
    },
  ],
  anger: [
    {
      id: 0, text: "When frustration builds up, how do you typically express it?",
      subtext: "Understanding your anger expression style helps us find healthier outlets.",
      options: ["I bottle it up and stay quiet", "I snap at people around me", "I remove myself from the situation", "I express it through physical activity", "It turns inward — I blame myself"],
      tags: ["Anger", "Expression"], category: "Expression Style",
    },
    {
      id: 0, text: "What's usually underneath your anger when you look deeper?",
      subtext: "Anger often masks other emotions. Let's explore what might be beneath the surface.",
      options: ["Feeling unheard or disrespected", "Feeling helpless or out of control", "Feeling hurt or betrayed", "Feeling overwhelmed by demands", "I'm not sure — it just flares up"],
      tags: ["Anger", "Root Emotion"], category: "Underlying Feelings",
    },
  ],
  loneliness: [
    {
      id: 0, text: "When did you last feel genuinely connected to another person?",
      subtext: "This helps us understand the depth and duration of your sense of isolation.",
      options: ["Within the past few days", "A few weeks ago", "I can't remember — it's been months", "I have people around but still feel alone", "I actively avoid connection right now"],
      tags: ["Loneliness", "Connection"], category: "Social Connection",
    },
    {
      id: 0, text: "What makes it hardest for you to connect with others?",
      subtext: "Identifying barriers helps us suggest realistic steps toward reconnection.",
      options: ["I don't have the energy to socialize", "I feel like no one truly understands me", "I'm afraid of being vulnerable", "I've been hurt before and I'm protecting myself", "I don't know how to start conversations"],
      tags: ["Loneliness", "Barriers"], category: "Barriers",
    },
  ],
  guilt: [
    {
      id: 0, text: "How often do you find yourself replaying past actions and feeling guilty?",
      subtext: "Rumination patterns can reveal how guilt affects your daily functioning.",
      options: ["Occasionally, but I can move on", "Several times a day", "It's almost constant background noise", "Only when something reminds me", "I feel guilty even about small things"],
      tags: ["Guilt", "Rumination"], category: "Thought Patterns",
    },
    {
      id: 0, text: "Do you feel your self-criticism is proportionate to what actually happened?",
      subtext: "Sometimes we're much harder on ourselves than the situation warrants.",
      options: ["Yes — I genuinely did something wrong", "Probably not — I'm too hard on myself", "I'm not sure — I can't see it clearly", "Others have told me I'm being too harsh on myself", "I feel guilty even when I know it's not rational"],
      tags: ["Guilt", "Self-Perception"], category: "Self-Assessment",
    },
  ],
  exhaustion: [
    {
      id: 0, text: "What does your energy level look like throughout a typical day?",
      subtext: "Energy patterns can reveal important information about your physical and emotional state.",
      options: ["Low from the moment I wake up", "I start okay but crash by afternoon", "It fluctuates unpredictably", "I only have energy for essential tasks", "I feel physically fine but emotionally drained"],
      tags: ["Exhaustion", "Energy"], category: "Energy Patterns",
    },
    {
      id: 0, text: "What do you think is draining your energy the most?",
      subtext: "Identifying the main sources of depletion helps us prioritize recovery strategies.",
      options: ["Work demands and responsibilities", "Emotional processing or grief", "Poor sleep quality", "Caring for others without caring for myself", "Everything feels equally draining"],
      tags: ["Exhaustion", "Source"], category: "Energy Drains",
    },
  ],
  fear: [
    {
      id: 0, text: "What are you most afraid of right now?",
      subtext: "Naming our fears can reduce their power. Take your time with this one.",
      options: ["Losing someone I love", "Failure or not being good enough", "Being alone or abandoned", "Losing control of my life", "The unknown — not knowing what comes next"],
      tags: ["Fear", "Core Fear"], category: "Core Fears",
    },
    {
      id: 0, text: "How does fear affect your daily decisions?",
      subtext: "Fear can silently shape our choices without us realizing it.",
      options: ["I avoid situations that might be uncomfortable", "I overthink every decision", "I stay in my comfort zone even when I want more", "It doesn't really affect my decisions", "I freeze and can't make decisions at all"],
      tags: ["Fear", "Behavior"], category: "Behavioral Impact",
    },
  ],
  hope: [
    {
      id: 0, text: "What gives you the most hope right now?",
      subtext: "Identifying sources of hope helps us build on your existing strengths.",
      options: ["Specific people in my life", "Small improvements I've noticed", "A goal or dream I'm working toward", "My faith or spiritual practice", "The belief that things can change"],
      tags: ["Hope", "Resilience"], category: "Strengths",
    },
    {
      id: 0, text: "What would 'feeling better' look like for you?",
      subtext: "Defining your vision of wellness helps us create meaningful goals.",
      options: ["Having energy and motivation again", "Feeling connected to people I love", "Being at peace with my past", "Enjoying activities I used to love", "Just feeling less overwhelmed day-to-day"],
      tags: ["Hope", "Goals"], category: "Vision",
    },
  ],
  confusion: [
    {
      id: 0, text: "What area of your life feels most unclear or uncertain right now?",
      subtext: "Pinpointing the source of confusion helps us bring clarity step by step.",
      options: ["My career or purpose", "A relationship situation", "My own identity or values", "A major life decision", "Everything feels unclear"],
      tags: ["Confusion", "Life Area"], category: "Clarity",
    },
  ],
};

// General questions asked regardless of emotions
const GENERAL_QUESTIONS: Question[] = [
  {
    id: 0, text: "On a scale of how you're functioning, how would you describe your daily life right now?",
    subtext: "This gives us a baseline understanding of how things are affecting your day-to-day.",
    options: ["I'm managing well with occasional difficulty", "I'm getting by but it takes extra effort", "I'm struggling with basic tasks", "I'm barely functioning", "It varies dramatically day to day"],
    tags: ["Functioning", "Baseline"], category: "Daily Functioning",
  },
  {
    id: 0, text: "What does your support system look like?",
    subtext: "Understanding your existing support helps us tailor recommendations.",
    options: ["I have close friends/family I can rely on", "I have people but don't feel comfortable opening up", "My support system is limited", "I'm currently seeing a therapist or counselor", "I feel like I have no one"],
    tags: ["Support", "Social"], category: "Support System",
  },
  {
    id: 0, text: "Have you noticed any changes in your appetite or eating habits recently?",
    subtext: "Changes in eating patterns can be an important indicator of emotional wellbeing.",
    options: ["Eating more than usual (comfort eating)", "Eating less — I've lost my appetite", "No significant changes", "My eating is irregular and inconsistent", "I use food to manage my emotions"],
    tags: ["Physical", "Appetite"], category: "Physical Health",
  },
];

export function generateQuestions(detectedEmotions: { label: string; score: number }[]): Question[] {
  const questions: Question[] = [];
  const usedCategories = new Set<string>();

  // Add questions based on top detected emotions
  for (const emotion of detectedEmotions.slice(0, 4)) {
    const bank = QUESTION_BANKS[emotion.label];
    if (bank) {
      for (const q of bank) {
        if (!usedCategories.has(q.category)) {
          questions.push({ ...q, id: questions.length + 1 });
          usedCategories.add(q.category);
        }
        if (questions.length >= 9) break;
      }
    }
    if (questions.length >= 9) break;
  }

  // Fill remaining slots with general questions
  for (const q of GENERAL_QUESTIONS) {
    if (questions.length >= 12) break;
    if (!usedCategories.has(q.category)) {
      questions.push({ ...q, id: questions.length + 1 });
      usedCategories.add(q.category);
    }
  }

  // Re-number
  return questions.map((q, i) => ({ ...q, id: i + 1 }));
}
