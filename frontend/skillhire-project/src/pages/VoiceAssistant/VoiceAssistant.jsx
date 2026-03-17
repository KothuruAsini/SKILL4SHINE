import React, { useState, useEffect, useRef, useCallback } from "react";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import VoiceWave from "./VoiceWave";
import PerformanceReport from "./PerformanceReport";
import { useSpeech } from "./useSpeech";
import "./VoiceAssistant.css";

const PERSONAL_QUESTIONS = [
  "Hello! Welcome to your mock interview. Let's begin. Can you tell me a little about yourself?",
  "Great start. What would you say are your key strengths?",
];

const ROLE_SELECTION_QUESTION =
  "Which role would you like to practice for today? You can choose Software Engineer, Frontend Developer, Backend Developer, Data Analyst, Data Scientist, DevOps Engineer, Product Manager, QA Engineer, or UI/UX Designer.";

const ROLE_QUESTION_BANK = {
  "software engineer": [
    "Can you explain a recent project where you designed or built a scalable feature?",
    "How do you approach debugging a production issue with limited logs?",
    "Tell me about a time you improved code quality in your team.",
    "How do you decide between performance optimization and code readability?",
  ],
  "frontend developer": [
    "How do you optimize a React application for better performance?",
    "Can you explain how you manage state in a medium-to-large frontend app?",
    "Describe a UI/UX challenge you solved and your approach.",
    "How do you ensure accessibility in your frontend implementations?",
  ],
  "backend developer": [
    "How do you design robust APIs for high-traffic systems?",
    "Explain how you handle database optimization in backend services.",
    "Describe a failure in a backend system and how you resolved it.",
    "How do you approach authentication and authorization design?",
  ],
  "data analyst": [
    "How do you approach a new dataset before building insights?",
    "Describe a dashboard you built and how it influenced decisions.",
    "How do you validate data quality and handle missing values?",
    "Tell me about a time your analysis changed a business decision.",
  ],
  "data scientist": [
    "How do you choose between different machine learning models for a problem?",
    "Explain how you evaluate model performance beyond just accuracy.",
    "Describe an end-to-end ML project you delivered.",
    "How do you handle data drift and model monitoring in production?",
  ],
  "devops engineer": [
    "How do you design a reliable CI/CD pipeline for a fast-moving team?",
    "Describe how you handle incident response during a deployment failure.",
    "How do you optimize cloud infrastructure cost without hurting reliability?",
    "What is your approach to infrastructure as code and environment consistency?",
  ],
  "product manager": [
    "How do you prioritize features when stakeholders disagree?",
    "Describe a product decision you made using data and user feedback.",
    "How do you define success metrics for a new feature launch?",
    "Tell me about a time you handled a failed product experiment.",
  ],
  "qa engineer": [
    "How do you create a test strategy for a feature with tight deadlines?",
    "Describe your approach to balancing manual and automated testing.",
    "Tell me about a critical bug you caught before release.",
    "How do you ensure regression coverage in fast release cycles?",
  ],
  "ui/ux designer": [
    "How do you translate user research into practical design decisions?",
    "Describe a design iteration that significantly improved usability.",
    "How do you collaborate with engineers to ensure design quality in implementation?",
    "How do you balance business goals with user needs in your designs?",
  ],
};

const DEFAULT_ROLE = "software engineer";

const analyzePerformance = (messages, totalQuestions, selectedRole) => {
  const userMessages = messages.filter((m) => m.role === "user" && m.questionType !== "role-selection");
  const questionsAnswered = userMessages.length;

  if (questionsAnswered === 0 || userMessages.every((m) => m.text === "(no response)")) {
    const emptyMetrics = [
      { label: "Articulation", score: 0, feedback: "No responses were recorded to evaluate articulation." },
      { label: "Tone", score: 0, feedback: "No responses were recorded to evaluate tone." },
      { label: "Depth", score: 0, feedback: "No responses were recorded to evaluate depth." },
      { label: "Grammar", score: 0, feedback: "No responses were recorded to evaluate grammar." },
      { label: "Flow", score: 0, feedback: "No responses were recorded to evaluate flow." },
      { label: "Tone Balance", score: 0, feedback: "No responses were recorded to evaluate tone balance." },
    ];
    return {
      metrics: emptyMetrics,
      overallScore: 0,
      summary: "No responses were detected. Please ensure your microphone is working and try again.",
    };
  }

  const validMessages = userMessages.filter((m) => m.text !== "(no response)");
  const allText = validMessages.map((m) => m.text).join(" ");
  const words = allText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const avgWordsPerAnswer = wordCount / Math.max(validMessages.length, 1);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase())).size;
  const vocabularyRichness = uniqueWords / Math.max(wordCount, 1);
  const fillers =
    (allText.match(/\b(um|uh|like|you know|basically|actually|so|well|right|okay)\b/gi) || []).length;
  const fillerRate = fillers / Math.max(wordCount, 1);
  const sentences = allText.split(/[.!?]+/).filter(Boolean).length;
  const avgSentenceLength = wordCount / Math.max(sentences, 1);
  const noResponseCount = userMessages.filter((m) => m.text === "(no response)").length;
  const responseRate = (questionsAnswered - noResponseCount) / Math.max(questionsAnswered, 1);

  const articulation = Math.min(
    95,
    Math.max(
      10,
      vocabularyRichness * 100 + (1 - fillerRate) * 30 + (avgSentenceLength > 5 && avgSentenceLength < 25 ? 20 : 0) - fillers * 2
    )
  );

  const depthBase =
    avgWordsPerAnswer >= 40 ? 85 : avgWordsPerAnswer >= 25 ? 72 : avgWordsPerAnswer >= 15 ? 58 : avgWordsPerAnswer >= 8 ? 42 : 25;
  const depth = Math.min(95, Math.max(10, depthBase + (vocabularyRichness > 0.6 ? 8 : 0)));

  const grammarBase =
    50 +
    (avgSentenceLength > 4 && avgSentenceLength < 30 ? 20 : -10) +
    (fillerRate < 0.03 ? 15 : fillerRate < 0.08 ? 5 : -10) +
    (sentences >= validMessages.length ? 10 : -5);
  const grammar = Math.min(95, Math.max(10, grammarBase));

  const answerLengths = validMessages.map((m) => m.text.split(/\s+/).length);
  const avgLen = answerLengths.reduce((a, b) => a + b, 0) / Math.max(answerLengths.length, 1);
  const variance =
    answerLengths.reduce((sum, l) => sum + Math.pow(l - avgLen, 2), 0) / Math.max(answerLengths.length, 1);
  const consistency = Math.max(0, 1 - Math.sqrt(variance) / Math.max(avgLen, 1));
  const flowBase = 30 + consistency * 35 + (1 - fillerRate) * 20 + responseRate * 10;
  const flow = Math.min(95, Math.max(10, flowBase));

  const confidenceWords =
    (allText.match(/\b(I believe|I think|my experience|I achieved|I led|successfully|effectively|confident|passionate|dedicated)\b/gi) || [])
      .length;
  const hesitationWords =
    (allText.match(/\b(maybe|perhaps|I guess|not sure|I don't know|kind of|sort of)\b/gi) || []).length;
  const toneBase =
    50 + confidenceWords * 5 - hesitationWords * 6 + (avgWordsPerAnswer > 15 ? 15 : 0) + (responseRate > 0.8 ? 10 : 0);
  const tone = Math.min(95, Math.max(10, toneBase));

  const professionalWords =
    (allText.match(
      /\b(experience|skills|team|project|responsibilities|achieved|managed|developed|implemented|collaborated|strategy|objective)\b/gi
    ) || []).length;
  const conversationalWords =
    (allText.match(/\b(I love|enjoy|excited|fun|great|awesome|happy|interesting|cool|really)\b/gi) || []).length;
  const totalStyleWords = professionalWords + conversationalWords;
  const balance =
    totalStyleWords > 0
      ? Math.min(professionalWords, conversationalWords) / Math.max(professionalWords, conversationalWords, 1)
      : 0.3;
  const toneBalanceBase = 40 + balance * 30 + (totalStyleWords > 3 ? 15 : 0) + responseRate * 10;
  const toneBalance = Math.min(95, Math.max(10, toneBalanceBase));

  const metrics = [
    {
      label: "Articulation",
      score: Math.round(articulation),
      feedback:
        articulation >= 70
          ? "Clear and well-articulated responses with good vocabulary."
          : articulation >= 50
          ? "Decent articulation. Try using more varied vocabulary and fewer filler words."
          : "Work on expressing ideas more clearly. Reduce filler words and aim for structured sentences.",
    },
    {
      label: "Tone",
      score: Math.round(tone),
      feedback:
        tone >= 70
          ? "Confident and assertive tone throughout."
          : tone >= 50
          ? "Moderate confidence detected. Use more assertive language and avoid hesitation words."
          : "Your responses lacked confidence. Practice speaking with conviction and avoid phrases like 'I guess' or 'maybe'.",
    },
    {
      label: "Depth",
      score: Math.round(depth),
      feedback:
        depth >= 70
          ? "Detailed answers with strong supporting points."
          : depth >= 50
          ? "Answers could use more detail. Add specific examples and elaborate on your points."
          : "Answers were too brief. Aim for at least 2-3 sentences per response with concrete examples.",
    },
    {
      label: "Grammar",
      score: Math.round(grammar),
      feedback:
        grammar >= 70
          ? "Well-structured sentences with proper grammar."
          : grammar >= 50
          ? "Sentence structure could improve. Focus on complete sentences and reducing fillers."
          : "Significant grammar issues detected. Practice forming complete, well-structured sentences.",
    },
    {
      label: "Flow",
      score: Math.round(flow),
      feedback:
        flow >= 70
          ? "Smooth and consistent delivery across answers."
          : flow >= 50
          ? "Some inconsistency in answer quality. Try to maintain a steady pace and similar detail level."
          : "Responses were inconsistent. Practice delivering answers at a steady, even pace.",
    },
    {
      label: "Tone Balance",
      score: Math.round(toneBalance),
      feedback:
        toneBalance >= 70
          ? "Great balance of professionalism and approachability."
          : toneBalance >= 50
          ? "Try mixing professional terminology with conversational warmth."
          : "Responses leaned too heavily in one direction. Balance formal language with a personable touch.",
    },
  ];

  const overall = Math.round(metrics.reduce((sum, m) => sum + m.score, 0) / metrics.length);
  const answeredInfo = `You answered ${questionsAnswered} out of ${totalQuestions} questions${
    noResponseCount > 0 ? ` (${noResponseCount} with no response)` : ""
  }.`;

  return {
    metrics,
    overallScore: overall,
    summary:
      overall >= 75
        ? `${answeredInfo} Excellent performance for the ${selectedRole || DEFAULT_ROLE} track! You demonstrated strong communication skills, confidence, and depth.`
        : overall >= 55
        ? `${answeredInfo} Good effort in the ${selectedRole || DEFAULT_ROLE} interview. Focus on providing more detailed role-specific examples and reducing filler words.`
        : `${answeredInfo} Keep practicing for the ${selectedRole || DEFAULT_ROLE} role. Work on giving longer, more structured answers with specific examples.`,
  };
};

const VoiceAssistant = ({ user, onLogout }) => {
  const [messages, setMessages] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState("idle");
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [waitingForUser, setWaitingForUser] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [expanded, setExpanded] = useState(true);
  const [isValidating, setIsValidating] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const scrollRef = useRef(null);
  const selectedRoleRef = useRef(null);

  const { isListening, isSpeaking, transcript, startListening, stopListening, speak, cancelSpeech, supported } = useSpeech();

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      if (!scrollRef.current) return;
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 100);
  }, []);

  const getRoleFromAnswer = (answer) => {
    const input = answer.toLowerCase().replace(/[^a-z0-9/\s-]/g, " ").replace(/\s+/g, " ").trim();
    const roleMap = [
      { role: "frontend developer", keywords: ["frontend developer", "front end developer", "frontend", "front end", "react developer", "ui developer"] },
      { role: "backend developer", keywords: ["backend developer", "back end developer", "backend", "back end", "api developer", "server side"] },
      { role: "data scientist", keywords: ["data scientist", "data science", "machine learning", "ml engineer"] },
      { role: "data analyst", keywords: ["data analyst", "analytics", "business analyst", "data analysis"] },
      { role: "devops engineer", keywords: ["devops engineer", "devops", "sre", "platform engineer", "cloud engineer"] },
      { role: "product manager", keywords: ["product manager", "pm role", "pm"] },
      { role: "qa engineer", keywords: ["qa engineer", "quality assurance", "test engineer", "software tester", "qa"] },
      { role: "ui/ux designer", keywords: ["ui ux", "ui/ux", "ux designer", "ui designer", "product designer", "designer"] },
      { role: "software engineer", keywords: ["software engineer", "software developer", "full stack", "fullstack", "sde"] },
    ];

    let bestRole = null;
    let bestScore = -1;
    let bestLastIndex = -1;

    for (const item of roleMap) {
      for (const keyword of item.keywords) {
        if (input.includes(keyword)) {
          const score = keyword.length;
          const lastIndex = input.lastIndexOf(keyword);

          if (score > bestScore || (score === bestScore && lastIndex > bestLastIndex)) {
            bestScore = score;
            bestLastIndex = lastIndex;
            bestRole = item.role;
          }
        }
      }
    }

    if (bestRole) {
      return bestRole;
    }

    if (/\bbackend\b|\bback end\b/.test(input)) return "backend developer";
    if (/\bfrontend\b|\bfront end\b/.test(input)) return "frontend developer";
    if (/\bdata scientist\b|\bmachine learning\b|\bml\b/.test(input)) return "data scientist";
    if (/\bdata analyst\b|\banalyst\b/.test(input)) return "data analyst";
    if (/\bdevops\b|\bsre\b/.test(input)) return "devops engineer";
    if (/\bproduct manager\b|\bpm\b/.test(input)) return "product manager";
    if (/\bqa\b|\btester\b|\bquality assurance\b/.test(input)) return "qa engineer";
    if (/\bui\b|\bux\b|\bdesigner\b/.test(input)) return "ui/ux designer";
    if (/\bsoftware engineer\b|\bsde\b|\bfull stack\b|\bfullstack\b/.test(input)) return "software engineer";

    return null;
  };

  const getRoleQuestions = (role) => ROLE_QUESTION_BANK[role] || ROLE_QUESTION_BANK[DEFAULT_ROLE];

  const getQuestionMetaByIndex = (index, role) => {
    if (index < PERSONAL_QUESTIONS.length) {
      return { type: "personal", text: PERSONAL_QUESTIONS[index] };
    }

    if (index === PERSONAL_QUESTIONS.length) {
      return { type: "role-selection", text: ROLE_SELECTION_QUESTION };
    }

    const activeRole = role || DEFAULT_ROLE;
    const roleQuestions = getRoleQuestions(activeRole);
    const roleQuestionIndex = index - PERSONAL_QUESTIONS.length - 1;

    if (roleQuestionIndex >= 0 && roleQuestionIndex < roleQuestions.length) {
      return { type: "role", text: roleQuestions[roleQuestionIndex] };
    }

    return {
      type: "closing",
      text: "Thank you for your answers. That concludes our interview. I'll now prepare your performance report.",
    };
  };

  const heuristicEvaluation = (question, answer) => {
    const answerHighlight = answer.split(/[.!?]/)[0]?.trim().split(/\s+/).slice(0, 12).join(" ");
    const answerDetail = answerHighlight ? `You mentioned "${answerHighlight}".` : "Your answer lacked concrete details.";

    const stopWords = new Set([
      "the", "is", "a", "an", "and", "or", "to", "of", "in", "for", "on", "with", "i", "my", "we", "our", "it", "this", "that",
    ]);

    const questionTokens = question
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word && word.length > 3 && !stopWords.has(word));

    const answerTokens = new Set(
      answer
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word && word.length > 2)
    );

    const overlap = questionTokens.filter((token) => answerTokens.has(token)).length;
    const wordCount = answer.split(/\s+/).filter(Boolean).length;
    const isRelevant = wordCount >= 10 || overlap >= 1;

    if (!isRelevant) {
      return {
        isRelevant: false,
        response: "I couldn't map your answer to the question yet.",
        feedback: "Your answer does not clearly address the question.",
        improvement: "Mention a relevant example and explain your action and result in 2-3 sentences.",
      };
    }

    return {
      isRelevant: true,
      response: `${answerDetail} That's a useful start and is related to the question.`,
      feedback:
        wordCount >= 20
          ? "Relevant answer with decent detail."
          : "Relevant start, but add more depth for a stronger interview answer.",
      improvement: "Use STAR format and include measurable impact.",
    };
  };

  const evaluateAnswer = async (question, answer, role) => {
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        return heuristicEvaluation(question, answer);
      }

      const evaluationPrompt = `You are an expert interview coach.

Question: "${question}"
Answer: "${answer}"
Role: "${role || DEFAULT_ROLE}"

Evaluate if the answer is relevant and useful for this interview question.

Return ONLY valid JSON in this exact shape:
{
  "isRelevant": true or false,
  "response": "1-2 concise sentences reacting to the user's exact answer",
  "feedback": "one concise sentence of constructive feedback for the user",
  "improvement": "one short actionable suggestion"
}

Rules:
- If answer is off-topic, generic nonsense, or does not address the question -> isRelevant=false.
- response should directly acknowledge something specific the user said (or state that specifics are missing).
- feedback should be polite and specific.
- feedback must mention one concrete detail from the user's answer (or explicitly say it's missing).
- Do not use generic phrases like "Good response" or "good attempt".
- improvement should guide the user to answer better in the next attempt.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: evaluationPrompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        }
      );

      if (!response.ok) {
        return heuristicEvaluation(question, answer);
      }

      const data = await response.json();
      const result = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
      const cleaned = result.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();

      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          return heuristicEvaluation(question, answer);
        }
      }

      const heuristic = heuristicEvaluation(question, answer);

      return {
        isRelevant: typeof parsed.isRelevant === "boolean" ? parsed.isRelevant : heuristic.isRelevant,
        response: parsed.response || heuristic.response,
        feedback: parsed.feedback || heuristic.feedback,
        improvement: parsed.improvement || heuristic.improvement,
      };
    } catch (error) {
      return heuristicEvaluation(question, answer);
    }
  };

  const askQuestion = useCallback(
    async (index, roleOverride = selectedRoleRef.current) => {
      const questionMeta = getQuestionMetaByIndex(index, roleOverride);

      if (questionMeta.type === "closing") {
        const totalQuestions = PERSONAL_QUESTIONS.length + getRoleQuestions(roleOverride || DEFAULT_ROLE).length;
        const data = analyzePerformance(messages, totalQuestions, roleOverride || DEFAULT_ROLE);
        setReportData(data);
        setMessages((prev) => [...prev, { role: "ai", text: questionMeta.text, questionType: "closing" }]);
        scrollToBottom();
        await speak(questionMeta.text);
        setTimeout(() => setPhase("report"), 800);
        return;
      }

      setMessages((prev) => [...prev, { role: "ai", text: questionMeta.text, questionType: questionMeta.type }]);
      scrollToBottom();
      await speak(questionMeta.text);
      setWaitingForUser(true);
      startListening();
    },
    [messages, scrollToBottom, speak, startListening]
  );

  useEffect(() => {
    if (phase === "idle") {
      stopListening();
      cancelSpeech();
    }
  }, [cancelSpeech, phase, stopListening]);

  useEffect(() => {
    selectedRoleRef.current = selectedRole;
  }, [selectedRole]);

  const handleStartInterview = () => {
    setMessages([]);
    setQuestionIndex(0);
    setWaitingForUser(false);
    setReportData(null);
    setShowEndDialog(false);
    setSelectedRole(null);
    selectedRoleRef.current = null;
    setIsValidating(false);
    setPhase("interview");
    setTimeout(() => askQuestion(0), 150);
  };

  const handleDoneAnswering = useCallback(async () => {
    stopListening();
    setWaitingForUser(false);
    setIsValidating(true);

    const answer = transcript.trim() || "(no response)";
    const activeRole = selectedRoleRef.current;
    const currentQuestionMeta = getQuestionMetaByIndex(questionIndex, activeRole);

    setMessages((prev) => [...prev, { role: "user", text: answer, questionType: currentQuestionMeta.type }]);
    scrollToBottom();

    if (answer === "(no response)") {
      const retryMsg = `I couldn't capture a complete response. Please answer this question again: ${currentQuestionMeta.text}`;
      setIsValidating(false);
      setMessages((prev) => [...prev, { role: "ai", text: retryMsg, questionType: "feedback" }]);
      scrollToBottom();
      await speak(retryMsg);
      setWaitingForUser(true);
      startListening();
      return;
    }

    if (currentQuestionMeta.type === "role-selection") {
      const role = getRoleFromAnswer(answer);
      setIsValidating(false);

      if (!role) {
        const roleRetryMsg =
          "I could not identify the role clearly. Please say only one role name, for example: Backend Developer.";
        setMessages((prev) => [...prev, { role: "ai", text: roleRetryMsg, questionType: "feedback" }]);
        scrollToBottom();
        await speak(roleRetryMsg);
        setWaitingForUser(true);
        startListening();
        return;
      }

      setSelectedRole(role);
      selectedRoleRef.current = role;
      const roleConfirmMsg = `Great choice. We will continue with a ${role} interview. Here's your first role-specific question.`;
      setMessages((prev) => [...prev, { role: "ai", text: roleConfirmMsg, questionType: "feedback" }]);
      scrollToBottom();
      await speak(roleConfirmMsg);

      const nextIndex = questionIndex + 1;
      setQuestionIndex(nextIndex);
      setTimeout(() => askQuestion(nextIndex, role), 500);
      return;
    }

    const evaluation = await evaluateAnswer(currentQuestionMeta.text, answer, activeRole || DEFAULT_ROLE);
    setIsValidating(false);

    if (!evaluation.isRelevant) {
      const correctionMsg = `${evaluation.response} Feedback: ${evaluation.feedback} Improvement: ${
        evaluation.improvement || "Please answer this question more directly."
      } Let's try again: ${currentQuestionMeta.text}`;
      setMessages((prev) => [...prev, { role: "ai", text: correctionMsg, questionType: "feedback" }]);
      scrollToBottom();
      await speak(correctionMsg);
      setWaitingForUser(true);
      startListening();
    } else {
      const coachingMsg = `${evaluation.response} Feedback: ${evaluation.feedback} Improvement: ${evaluation.improvement}`;
      setMessages((prev) => [...prev, { role: "ai", text: coachingMsg, questionType: "feedback" }]);
      scrollToBottom();
      await speak(coachingMsg);

      const nextIndex = questionIndex + 1;
      setQuestionIndex(nextIndex);
      setTimeout(() => askQuestion(nextIndex), 500);
    }
  }, [askQuestion, questionIndex, scrollToBottom, speak, startListening, stopListening, transcript]);

  const handleEndInterview = () => {
    setShowEndDialog(true);
  };

  const confirmEnd = () => {
    setShowEndDialog(false);
    stopListening();
    cancelSpeech();

    let finalMessages = [...messages];
    if (transcript.trim()) {
      finalMessages = [...finalMessages, { role: "user", text: transcript.trim() }];
      setMessages(finalMessages);
    }

    setTimeout(() => {
      const totalQuestions = PERSONAL_QUESTIONS.length + getRoleQuestions(selectedRole || DEFAULT_ROLE).length;
      const data = analyzePerformance(finalMessages, totalQuestions, selectedRole || DEFAULT_ROLE);
      setReportData(data);
      setPhase("report");
    }, 300);
  };

  const restartInterview = () => {
    setMessages([]);
    setQuestionIndex(0);
    setPhase("idle");
    setShowEndDialog(false);
    setWaitingForUser(false);
    setReportData(null);
    setSelectedRole(null);
    selectedRoleRef.current = null;
    setIsValidating(false);
  };

  const liveTranscript = isListening && transcript ? transcript : "";

  return (
    <div className="va-page">
      <Sidebar user={user} onLogout={onLogout} expanded={expanded} setExpanded={setExpanded} />
      <main className="va-main">
        <Topbar user={user} />

        <div className={`va-content ${phase === "idle" ? "va-content-idle" : ""}`}>
          {phase === "report" && reportData ? (
            <PerformanceReport
              metrics={reportData.metrics}
              overallScore={reportData.overallScore}
              summary={reportData.summary}
              onRestart={restartInterview}
            />
          ) : phase === "idle" ? (
            <div className="va-start-screen">
              <div className="va-start-icon-wrap">
                <Mic size={30} color="#ffffff" />
              </div>
              <h1>Mock Interview</h1>
              <p>
                Practice your interview skills with an AI voice assistant. Get real-time
                feedback on articulation, tone, grammar, and more.
              </p>
              <VoiceWave isActive={true} size="landing" />
              <button type="button" className="va-btn va-btn-primary va-start-btn" onClick={handleStartInterview}>
                <Mic size={15} />
                <span>Start Interview</span>
              </button>
              <small>Microphone access is required. Audio only — no video.</small>
            </div>
          ) : (
            <>
              <div className="va-header">
                <div className="va-ai-section">
                  <div className="va-ai-avatar">AI</div>
                  <div className="va-ai-info">
                    <span className="va-ai-title">Interview Assistant</span>
                    <div className="va-ai-status">
                      <span>
                        {isSpeaking ? "Speaking..." : isListening ? "Listening..." : "Ready"}
                      </span>
                      <VoiceWave isActive={isSpeaking || isListening} />
                    </div>
                  </div>
                </div>

                <button type="button" className="va-btn va-btn-danger" onClick={handleEndInterview}>
                  <PhoneOff size={14} style={{ marginRight: 6, verticalAlign: "middle" }} />
                  End Interview
                </button>
              </div>

              <div className="va-chat" ref={scrollRef}>
                <div className="va-chat-wrap">
                  {messages.map((msg, i) => (
                    <div
                      key={`${msg.role}-${i}`}
                      className={`va-message-row ${msg.role === "user" ? "user" : "ai"}`}
                    >
                      <div className={`va-message ${msg.role}`}>{msg.text}</div>
                    </div>
                  ))}

                  {liveTranscript && (
                    <div className="va-live">
                      <div className="va-message">{liveTranscript}</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="va-controls">
                {isValidating ? (
                  <div className="va-status-center">
                    <VoiceWave isActive={true} />
                    <span>Validating your answer...</span>
                  </div>
                ) : waitingForUser ? (
                  <>
                    <div className="va-status">
                      {isListening ? (
                        <>
                          <Mic size={16} color="#2563eb" />
                          <span>Listening... click Done when finished</span>
                        </>
                      ) : (
                        <>
                          <MicOff size={16} />
                          <span>Microphone off</span>
                        </>
                      )}
                    </div>
                    <button type="button" className="va-btn va-btn-primary" onClick={handleDoneAnswering}>
                      Done
                    </button>
                  </>
                ) : (
                  <div className="va-status-center">
                    <VoiceWave isActive={isSpeaking} />
                    <span>{isSpeaking ? "AI is speaking..." : "Preparing next question..."}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {showEndDialog && (
        <div className="va-overlay">
          <div className="va-dialog">
            <h3>End Interview?</h3>
            <p>Are you sure you want to end the interview now? Your report will be generated immediately.</p>
            <div className="va-dialog-actions">
              <button type="button" className="va-btn va-btn-muted" onClick={() => setShowEndDialog(false)}>
                Continue
              </button>
              <button type="button" className="va-btn va-btn-danger" onClick={confirmEnd}>
                End & View Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceAssistant;
