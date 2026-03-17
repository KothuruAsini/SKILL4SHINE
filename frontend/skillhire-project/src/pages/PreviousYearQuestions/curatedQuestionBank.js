const SOURCE_PLATFORMS = [
  "LeetCode",
  "HackerRank",
  "GeeksforGeeks",
  "InterviewBit",
  "CodeChef",
  "Codeforces",
  "SPOJ",
];

const COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Meta",
  "Apple",
  "Netflix",
  "Adobe",
  "Oracle",
  "Salesforce",
  "Uber",
  "Airbnb",
  "NVIDIA",
  "Intel",
  "Cisco",
  "Accenture",
  "TCS",
  "Infosys",
  "Wipro",
  "HCLTech",
  "Capgemini",
  "Deloitte",
  "PayPal",
  "JPMorgan Chase",
  "Goldman Sachs",
  "Morgan Stanley",
  "Samsung",
  "Siemens",
  "Qualcomm",
  "Atlassian",
  "Zoho",
];

const ROLES = [
  "Software Engineer",
  "SDE-1",
  "Backend Developer",
  "Frontend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "QA Engineer",
  "System Engineer",
];

const CODING_TEMPLATES = [
  {
    topic: "Data Structures",
    text: "Given an array of integers, find the longest subarray with sum exactly K. Explain your approach and complexity.",
    tags: ["arrays", "prefix-sum", "hashmap"],
    difficulty: "intermediate",
    minutes: 35,
  },
  {
    topic: "Algorithms",
    text: "Design an algorithm to detect cycles in a directed graph and print one valid cycle path.",
    tags: ["graphs", "dfs", "topological-sort"],
    difficulty: "hard",
    minutes: 40,
  },
  {
    topic: "Problem Solving",
    text: "Implement LRU Cache with O(1) get and put operations.",
    tags: ["design", "linked-list", "hashmap"],
    difficulty: "hard",
    minutes: 45,
  },
  {
    topic: "Dynamic Programming",
    text: "Find the minimum number of jumps to reach the end of an array where each element denotes maximum jump length.",
    tags: ["dp", "greedy", "arrays"],
    difficulty: "intermediate",
    minutes: 35,
  },
];

const APTITUDE_TEMPLATES = [
  {
    topic: "Aptitude",
    text: "A train crosses a platform in 36 seconds and a pole in 24 seconds at the same speed. If speed is 54 km/h, find the platform length.",
    tags: ["time-speed-distance", "quant"],
    difficulty: "beginner",
    minutes: 15,
  },
  {
    topic: "Aptitude",
    text: "In a mixture ratio problem, milk and water are in ratio 7:5. How much water should be added to make it 7:8 for 39 liters of mixture?",
    tags: ["ratio", "mixtures"],
    difficulty: "intermediate",
    minutes: 18,
  },
  {
    topic: "Aptitude",
    text: "A can complete work in 12 days and B in 18 days. They work together for 4 days, then A leaves. Find total days to finish work.",
    tags: ["time-work", "quant"],
    difficulty: "beginner",
    minutes: 15,
  },
  {
    topic: "Aptitude",
    text: "Find simple and compound interest difference for principal 20,000 at 10% per annum for 2 years.",
    tags: ["interest", "financial-math"],
    difficulty: "beginner",
    minutes: 12,
  },
];

const REASONING_TEMPLATES = [
  {
    topic: "Reasoning",
    text: "In a coding-decoding pattern, if COMPUTER is coded as RFUVQNPC, decode NETWORK using the same rule.",
    tags: ["coding-decoding", "pattern"],
    difficulty: "intermediate",
    minutes: 14,
  },
  {
    topic: "Reasoning",
    text: "Five people sit in a row with clues on position preferences. Determine the order from left to right.",
    tags: ["arrangement", "logic"],
    difficulty: "intermediate",
    minutes: 16,
  },
  {
    topic: "Reasoning",
    text: "Find the missing number in the series: 3, 7, 15, 31, ?, 127 and justify the pattern.",
    tags: ["series", "pattern-recognition"],
    difficulty: "beginner",
    minutes: 10,
  },
  {
    topic: "Reasoning",
    text: "Solve a blood relation puzzle where A is brother of B, C is mother of B, D is father of C. How is D related to A?",
    tags: ["blood-relations", "logic"],
    difficulty: "beginner",
    minutes: 10,
  },
];

const CORE_CONCEPT_TEMPLATES = [
  {
    topic: "Core Concepts",
    text: "Explain process vs thread with a practical backend example and when you should choose each.",
    tags: ["os", "concurrency"],
    difficulty: "intermediate",
    minutes: 20,
  },
  {
    topic: "Core Concepts",
    text: "What are normalization forms in DBMS? Explain 1NF, 2NF, 3NF with one real schema example.",
    tags: ["dbms", "normalization"],
    difficulty: "beginner",
    minutes: 18,
  },
  {
    topic: "Core Concepts",
    text: "Differentiate TCP and UDP. Which one is suitable for video calls and why?",
    tags: ["computer-networks", "transport-layer"],
    difficulty: "beginner",
    minutes: 15,
  },
  {
    topic: "Core Concepts",
    text: "What is ACID in databases? Provide one production incident where violation of one property causes issues.",
    tags: ["dbms", "transactions", "acid"],
    difficulty: "intermediate",
    minutes: 20,
  },
];

const normalizeQuestionType = (rawType) => {
  if (rawType === "core_concepts") return "core_concepts";
  return rawType;
};

const createQuestion = ({ company, role, template, questionType, year, index }) => ({
  id: `curated-${company.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${questionType}-${index}`,
  company,
  role,
  topic: template.topic,
  difficulty: template.difficulty,
  year,
  question_type: normalizeQuestionType(questionType),
  question_text: `${template.text} (${company} interview pattern)` ,
  tags: [...template.tags, company.toLowerCase().replace(/\s+/g, "-"), "previous-year"],
  time_limit_minutes: template.minutes,
  source_platforms: SOURCE_PLATFORMS,
  source: "curated",
});

const TYPE_TO_TEMPLATES = {
  coding: CODING_TEMPLATES,
  aptitude: APTITUDE_TEMPLATES,
  reasoning: REASONING_TEMPLATES,
  core_concepts: CORE_CONCEPT_TEMPLATES,
};

const TYPES = ["coding", "aptitude", "reasoning", "core_concepts"];

export const CURATED_PREVIOUS_YEAR_QUESTIONS = COMPANIES.flatMap((company, companyIndex) => {
  const role = ROLES[companyIndex % ROLES.length];

  return TYPES.map((questionType, typeIndex) => {
    const templatePool = TYPE_TO_TEMPLATES[questionType];
    const template = templatePool[(companyIndex + typeIndex) % templatePool.length];
    const year = 2018 + ((companyIndex + typeIndex) % 8);

    return createQuestion({
      company,
      role,
      template,
      questionType,
      year,
      index: companyIndex * TYPES.length + typeIndex + 1,
    });
  });
});

const unique = (arr) => Array.from(new Set(arr)).filter(Boolean).sort((a, b) => String(a).localeCompare(String(b)));

export const getCuratedFilterOptions = () => ({
  companies: unique(CURATED_PREVIOUS_YEAR_QUESTIONS.map((q) => q.company)),
  roles: unique(CURATED_PREVIOUS_YEAR_QUESTIONS.map((q) => q.role)),
  topics: unique(CURATED_PREVIOUS_YEAR_QUESTIONS.map((q) => q.topic)),
  years: unique(CURATED_PREVIOUS_YEAR_QUESTIONS.map((q) => q.year)),
  difficulties: unique(CURATED_PREVIOUS_YEAR_QUESTIONS.map((q) => q.difficulty)),
  types: unique(CURATED_PREVIOUS_YEAR_QUESTIONS.map((q) => q.question_type)),
});
