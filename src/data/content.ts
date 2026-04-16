import type { CyclePhase, FeelingKey, FeelingResponse, SymptomKey } from "../types";

export const PHASE_COLORS: Record<CyclePhase, string> = {
  Menstruation: "#C5531A",
  Follicular: "#3ECFB2",
  Ovulation: "#F2A65A",
  Luteal: "#7D5F8C"
};

export const symptomCatalog: Array<{
  key: SymptomKey;
  label: string;
  short: string;
  detail: string;
}> = [
  { key: "cramps", label: "Cramps", short: "CR", detail: "Pelvic or abdominal pain" },
  { key: "fatigue", label: "Fatigue", short: "FT", detail: "Low stamina or sleepiness" },
  { key: "headache", label: "Headache", short: "HD", detail: "Head pressure or migraine" },
  { key: "bloating", label: "Bloating", short: "BL", detail: "Digestive fullness or puffiness" },
  { key: "nausea", label: "Nausea", short: "NZ", detail: "Queasy or unsettled stomach" },
  {
    key: "mood-swings",
    label: "Mood Swings",
    short: "MS",
    detail: "Emotional variability or sensitivity"
  },
  { key: "low-back", label: "Low Back", short: "LB", detail: "Lower back soreness" },
  {
    key: "breast-tenderness",
    label: "Breast Tenderness",
    short: "BT",
    detail: "Chest soreness or sensitivity"
  },
  { key: "insomnia", label: "Insomnia", short: "IN", detail: "Difficulty sleeping" },
  { key: "acne", label: "Skin Shift", short: "SK", detail: "Breakouts or skin changes" },
  { key: "anxiety", label: "Anxiety", short: "AX", detail: "Restlessness or worry" },
  { key: "cravings", label: "Cravings", short: "CV", detail: "Food urges or appetite shifts" }
];

export const phaseGuides: Record<
  CyclePhase,
  {
    tone: string;
    lifestyle: string[];
    nutrition: string[];
    movement: string;
    support: string;
  }
> = {
  Menstruation: {
    tone: "Deep restoration. The body is shedding, resetting, and asking for warmth.",
    lifestyle: [
      "Aim for slower mornings, lower-impact work blocks, and heat where the body feels tight.",
      "Protect sleep and hydration. Blood loss can make fatigue hit harder than expected.",
      "If cramps spike, alternate gentle walking with stillness instead of forcing productivity."
    ],
    nutrition: [
      "Iron-rich meals: beans, greens, lentils, eggs, red meat if desired.",
      "Warm fluids, ginger, and magnesium-friendly foods can soften cramps.",
      "Pair iron with vitamin C to support absorption."
    ],
    movement: "Stretching, walking, yoga, or full rest if pain is high.",
    support:
      "A good support move is practical care: heat packs, water, food, and fewer demands."
  },
  Follicular: {
    tone: "Rebuilding. Estrogen rises and mental clarity often returns with it.",
    lifestyle: [
      "Use this phase for planning, learning, creative problem solving, and fresh starts.",
      "Try strength work, social plans, or ambitious tasks when energy feels stable.",
      "Track discharge and body cues if fertility awareness matters."
    ],
    nutrition: [
      "Lean protein, color-rich produce, fermented foods, and steady carbs.",
      "This is a great phase for recovery meals and rebuilding mineral stores.",
      "Keep hydration high if you increase workouts."
    ],
    movement: "Strength, dance, steady cardio, or skill-building training.",
    support:
      "Encourage momentum without overbooking. Energy is rising, but it is not infinite."
  },
  Ovulation: {
    tone: "Peak signal. Energy, libido, and confidence may crest around this window.",
    lifestyle: [
      "Expect sharper social energy and a more outward-facing mood.",
      "If trying to conceive, fertile signs matter now: discharge, libido, and timing.",
      "If avoiding pregnancy, barrier or contraception planning matters most in this window."
    ],
    nutrition: [
      "Hydrate well and lean into protein, fiber, and anti-inflammatory foods.",
      "Electrolytes can help if the body feels depleted or overheated.",
      "Keep meals balanced to avoid energy swings."
    ],
    movement: "Performance sessions are often well-tolerated if the body feels strong.",
    support:
      "Respect consent, pacing, and communication. Fertility planning decisions should feel shared."
  },
  Luteal: {
    tone: "Consolidation. Progesterone rises and the nervous system may ask for steadier rhythms.",
    lifestyle: [
      "Lower stimulation, simplify plans, and front-load recovery before symptoms build.",
      "Cravings, irritability, breast tenderness, and lower resilience can intensify now.",
      "Structure helps: regular meals, wind-down rituals, and less decision fatigue."
    ],
    nutrition: [
      "Fiber, protein, magnesium, omega-3 fats, and slower-burning carbohydrates.",
      "Reduce long gaps between meals if mood or headaches worsen with hunger.",
      "Caffeine may feel harsher in late luteal days."
    ],
    movement: "Pilates, walking, moderate lifting, or softer conditioning.",
    support:
      "Offer predictability, not correction. The most helpful question is often 'what feels lighter today?'"
  }
};

export const feelingResponses: Record<FeelingKey, FeelingResponse> = {
  cramps: {
    label: "Cramps",
    description: "Pain, heaviness, or gripping in the pelvis and lower back.",
    forYou: [
      "Use heat for 15 to 20 minutes and change positions often.",
      "Try gentle pelvic tilts, slow walking, or child's pose if movement feels tolerable.",
      "If pain is severe, one-sided, or not relieved by usual care, seek medical advice."
    ],
    forPartner: [
      "Offer heat, water, and food before offering opinions.",
      "Reduce the need for her to coordinate tasks or explain her pain repeatedly.",
      "If she says the pain feels unusual, treat that as useful information."
    ]
  },
  fatigued: {
    label: "Fatigued",
    description: "A drained, heavy, or foggy body that needs less friction.",
    forYou: [
      "Eat something substantial, especially protein and iron if bleeding.",
      "Shift the goal from high output to low-friction progress.",
      "If fatigue is persistent, extreme, or paired with dizziness, consider medical review."
    ],
    forPartner: [
      "Take over a concrete task without making it performative.",
      "Offer a quieter environment and fewer last-minute asks.",
      "Check whether she needs rest, food, or help with logistics."
    ]
  },
  anxious: {
    label: "Anxious",
    description: "A racing mind, shallow breathing, or a sense that everything is too loud.",
    forYou: [
      "Reduce input for 10 minutes: fewer tabs, less noise, slower light.",
      "Use a simple reset: inhale 4, exhale 6, repeat for five rounds.",
      "If anxiety is escalating often, track patterns and discuss with a clinician."
    ],
    forPartner: [
      "Keep your voice slow and your language concrete.",
      "Do not argue with the feeling. Help reduce inputs and offer steadiness.",
      "Ask whether presence or problem-solving would help more."
    ]
  },
  bloated: {
    label: "Bloated",
    description: "Pressure, swelling, or digestive discomfort.",
    forYou: [
      "Sip water regularly, go for a short walk, and choose easier-to-digest meals.",
      "Peppermint or ginger can help if they work well for you.",
      "If bloating is severe, persistent, or painful beyond normal patterns, get assessed."
    ],
    forPartner: [
      "Avoid body comments entirely.",
      "Support softer food choices and a gentler schedule if she wants that.",
      "Offer a walk or warm tea, not a fix-it lecture."
    ]
  },
  nauseous: {
    label: "Nauseous",
    description: "Queasy stomach, smell sensitivity, or reduced appetite.",
    forYou: [
      "Try small frequent snacks, plain carbohydrates, and cool fluids.",
      "Ginger, lemon, or bland foods may settle the stomach.",
      "If vomiting is frequent or you cannot keep fluids down, seek care."
    ],
    forPartner: [
      "Keep strong smells low and make food simple.",
      "Ask what sounds tolerable before preparing anything.",
      "Hydration matters more than perfect meals in the moment."
    ]
  },
  irritable: {
    label: "Irritable",
    description: "Lower patience, sharper reactions, and thinner emotional margins.",
    forYou: [
      "Lower optional decisions for the day and protect mealtimes.",
      "Name the state without shame: 'I have less buffer today.'",
      "If conflict feels imminent, delay the hard conversation."
    ],
    forPartner: [
      "Be less reactive than usual.",
      "Do not confuse irritability with lack of validity. There may still be a real issue underneath.",
      "Offer practical calm and revisit tense topics later."
    ]
  },
  "low-energy": {
    label: "Low Energy",
    description: "A body that can move, but not at its usual speed or capacity.",
    forYou: [
      "Use smaller task blocks and sit down whenever standing is optional.",
      "Aim for protein, hydration, and sunlight if available.",
      "Log whether low energy links to sleep, bleeding, pain, or mood."
    ],
    forPartner: [
      "Shorten the to-do list, not her credibility.",
      "Offer transport, snacks, or help carrying things.",
      "Let rest count as responsible behavior."
    ]
  },
  headache: {
    label: "Headache",
    description: "Head pressure, throbbing, or sensitivity to light and sound.",
    forYou: [
      "Hydrate, dim the environment, and eat if you have skipped meals.",
      "Track whether headaches cluster around estrogen drops or sleep disruption.",
      "Sudden severe headaches or headaches with concerning symptoms need urgent care."
    ],
    forPartner: [
      "Reduce light, noise, and unnecessary questions.",
      "Offer water and a calmer room.",
      "Help her exit stimulation faster."
    ]
  }
};

export const pregnancyBands = [
  {
    minWeek: 1,
    maxWeek: 12,
    phaseLabel: "First Trimester",
    bodyFocus: "Hormones can feel loud here: fatigue, nausea, smell sensitivity, and emotional intensity.",
    babyFocus: "Major organ systems are beginning to form, even if the body still looks unchanged."
  },
  {
    minWeek: 13,
    maxWeek: 27,
    phaseLabel: "Second Trimester",
    bodyFocus: "Energy often steadies, appetite may improve, and movement can feel more comfortable.",
    babyFocus: "Growth accelerates, movement becomes noticeable, and anatomy scans become meaningful milestones."
  },
  {
    minWeek: 28,
    maxWeek: 42,
    phaseLabel: "Third Trimester",
    bodyFocus: "Sleep, swelling, reflux, and physical heaviness usually become more pronounced.",
    babyFocus: "The baby is putting on weight, refining lung maturity, and settling toward birth."
  }
];

export const partnerCareIdeas = [
  "Bring practical relief first: water, food, heat, medicine, rest, and fewer logistics.",
  "Ask 'Do you want comfort, help, or quiet?' instead of guessing.",
  "Track patterns together without turning the cycle into a stereotype.",
  "Treat pregnancy fatigue and period pain as physical realities, not mood stories.",
  "Share contraception, fertility planning, and appointment preparation as a joint responsibility."
];

export const pregnancyChecklist = [
  "Prenatal vitamins and medication review",
  "Booking prenatal checkups and scans",
  "Hydration and iron-rich meal planning",
  "Movement plan that fits current energy",
  "Hospital bag and birth preference notes",
  "Postpartum support mapping before birth"
];
