import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import FaceRecognition from "../../components/FaceRecognition";
import "./MockInterview.css";

const MockInterview = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState("mode-selection");
  const [subscriptionMode, setSubscriptionMode] = useState(""); // "free" or "premium"
  const [interviewType, setInterviewType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [timeLimit, setTimeLimit] = useState(30); // minutes
  const [interviewDomain, setInterviewDomain] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [codeAnswers, setCodeAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [results, setResults] = useState(null);
  const [notes, setNotes] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoStream, setVideoStream] = useState(null);
  const [isVideoRecording, setIsVideoRecording] = useState(false);
  const [screenStream, setScreenStream] = useState(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [realTimeFeedback, setRealTimeFeedback] = useState("");
  const [analytics, setAnalytics] = useState({
    totalInterviews: 0,
    averageScore: 0,
    bestScore: 0,
    improvement: 0
  });
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [showInterviewDetails, setShowInterviewDetails] = useState(false);
  const [interviewRecordings, setInterviewRecordings] = useState({});
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [connectionStatus, setConnectionStatus] = useState({
    internet: "unknown",
    camera: "unknown",
    mic: "unknown",
    speakers: "unknown",
    screen: "off",
    streaming: "idle"
  });
  const [lastTestedAt, setLastTestedAt] = useState(null);
  const [systemChecksPassed, setSystemChecksPassed] = useState(false);
  const [proctoringAlerts, setProctoringAlerts] = useState([]);
  const [violationsCount, setViolationsCount] = useState(0);
  const [interviewId, setInterviewId] = useState(null);
  const [isFaceRecognitionActive, setIsFaceRecognitionActive] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isLoadingInterview, setIsLoadingInterview] = useState(false);
  const recognitionRef = useRef(null);
  const currentQuestionRef = useRef(0);
  const adaptiveAddedRef = useRef(new Set());
  const interviewRef = useRef(null);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  // API Helper Functions
  const apiBaseUrl = "http://localhost:8000";
  
  const startInterviewSession = async () => {
    try {
      setIsLoadingInterview(true);
      setApiError("");
      const response = await fetch(`${apiBaseUrl}/auth/api/interview/start/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: user?.username || user?.email,
          interview_type: interviewType,
          difficulty: difficulty,
          duration_minutes: timeLimit,
          mode: subscriptionMode || "free",
          domain: interviewDomain,
          job_role: jobRole
        })
      });

      if (!response.ok) {
        throw new Error("Failed to start interview session");
      }

      const data = await response.json();
      const interviewSessionId = data.interview_id || data.id;
      setInterviewId(interviewSessionId);
      setIsFaceRecognitionActive(true);

      // Navigate to InterviewSession with state and query params for reload safety
      setTimeout(() => {
        const query = new URLSearchParams({
          interviewId: String(interviewSessionId),
          interviewType: interviewType || "",
          difficulty: difficulty || "",
          jobRole: jobRole || "",
          duration: String(timeLimit || 0),
          username: user?.username || user?.email || "",
          userId: user?.id ? String(user?.id) : "",
          subscriptionMode: subscriptionMode || "free",
          domain: interviewDomain || ""
        });

        navigate(`/interview-session?${query.toString()}`, {
          state: {
            interviewId: interviewSessionId,
            interviewType: interviewType,
            difficulty: difficulty,
            jobRole: jobRole,
            duration: timeLimit,
            username: user?.username || user?.email,
            userId: user?.id,
            subscriptionMode: subscriptionMode || "free",
            domain: interviewDomain
          }
        });
      }, 500);

      return data;
    } catch (error) {
      console.error("Error starting interview:", error);
      setApiError(error.message);
      return null;
    } finally {
      setIsLoadingInterview(false);
    }
  };

  const saveQuestionAnswer = async (questionId, answer, code = "") => {
    if (!interviewId) return;
    try {
      const response = await fetch(`${apiBaseUrl}/auth/api/interview/save-answer/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          interview_id: interviewId,
          question_id: questionId,
          answer_text: answer,
          code_solution: code
        })
      });

      if (!response.ok) {
        console.error("Failed to save answer");
      }
      return response.ok;
    } catch (error) {
      console.error("Error saving answer:", error);
      return false;
    }
  };

  const endInterviewSession = async () => {
    if (!interviewId) return null;
    try {
      const response = await fetch(`${apiBaseUrl}/auth/api/interview/end/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          interview_id: interviewId,
          violations_count: violationsCount
        })
      });

      if (!response.ok) {
        throw new Error("Failed to end interview");
      }

      const data = await response.json();
      setIsFaceRecognitionActive(false);
      return data;
    } catch (error) {
      console.error("Error ending interview:", error);
      return null;
    }
  };

  const reportProctoringAlert = async (alertType, severity = "medium", metadata = {}) => {
    if (!interviewId) return;
    try {
      await fetch(`${apiBaseUrl}/auth/api/interview/proctoring/alert/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          interview_id: interviewId,
          alert_type: alertType,
          severity: severity,
          metadata: metadata
        })
      });
    } catch (error) {
      console.error("Error reporting proctoring alert:", error);
    }
  };

  // Handle proctoring alerts from FaceRecognition component
  const handleProctoringAlert = (alert) => {
    const newAlert = {
      ...alert,
      id: `${alert.type}-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString()
    };

    setProctoringAlerts(prev => [...prev, newAlert]);
    setViolationsCount(prev => prev + 1);

    // Report to backend
    reportProctoringAlert(alert.type, alert.severity, {
      confidence: alert.confidence,
      description: alert.description
    });

    // Auto-remove alert after 5 seconds
    setTimeout(() => {
      setProctoringAlerts(prev => prev.filter(a => a.id !== newAlert.id));
    }, 5000);
  };

  const QUESTION_BANK = {
    technical: {
      beginner: [
        { id: "t-b-1", text: "Walk me through your technical background and a project you enjoyed.", kind: "question" },
        { id: "t-b-2", text: "Explain the difference between REST and GraphQL in simple terms.", kind: "question" },
        { id: "t-b-3", text: "Describe your debugging process on a recent issue.", kind: "question" },
        { id: "t-b-4", text: "What are your strengths and weaknesses in software development?", kind: "question" },
        { id: "t-b-5", text: "How do you handle errors and exceptions in your code?", kind: "question" }
      ],
      intermediate: [
        { id: "t-i-1", text: "Explain how you would optimize a slow API endpoint.", kind: "question" },
        { id: "t-i-2", text: "Describe a challenging technical problem you solved and your approach.", kind: "question" },
        { id: "t-i-3", text: "How do you design a database schema for a new feature?", kind: "question" },
        { id: "t-i-4", text: "Explain trade-offs between SQL and NoSQL for a real system.", kind: "question" },
        { id: "t-i-5", text: "How do you implement caching in a web application?", kind: "question" }
      ],
      hard: [
        { id: "t-a-1", text: "How would you design a scalable notification system?", kind: "question" },
        { id: "t-a-2", text: "Explain the difference between eventual and strong consistency with examples.", kind: "question" },
        { id: "t-a-3", text: "Walk through how you would troubleshoot a production incident.", kind: "question" },
        { id: "t-a-4", text: "Discuss strategies to reduce latency in a distributed system.", kind: "question" },
        { id: "t-a-5", text: "How do you secure APIs in a microservices architecture?", kind: "question" }
      ],
      expert: [
        { id: "t-e-1", text: "Design a high-throughput ingestion pipeline for real-time analytics.", kind: "question" },
        { id: "t-e-2", text: "Explain sharding strategies and how you would rebalance data.", kind: "question" },
        { id: "t-e-3", text: "How do you approach trade-offs between reliability and cost at scale?", kind: "question" },
        { id: "t-e-4", text: "Describe how you would implement distributed tracing across services.", kind: "question" },
        { id: "t-e-5", text: "How would you design a multi-region failover strategy?", kind: "question" }
      ]
    },
    behavioral: {
      beginner: [
        { id: "b-b-1", text: "Tell me about a time you worked in a team and your role.", kind: "question" },
        { id: "b-b-2", text: "Describe a situation where you learned something quickly.", kind: "question" },
        { id: "b-b-3", text: "How do you handle constructive criticism?", kind: "question" },
        { id: "b-b-4", text: "Tell me about a time you went above and beyond.", kind: "question" },
        { id: "b-b-5", text: "Describe a time you faced a challenge and how you handled it.", kind: "question" }
      ],
      intermediate: [
        { id: "b-i-1", text: "Tell me about a conflict you had with a colleague and how you resolved it.", kind: "question" },
        { id: "b-i-2", text: "Describe a time you led a project or initiative.", kind: "question" },
        { id: "b-i-3", text: "How do you prioritize tasks when everything is urgent?", kind: "question" },
        { id: "b-i-4", text: "Tell me about a time you failed and what you learned.", kind: "question" },
        { id: "b-i-5", text: "How do you communicate complex ideas to non-technical stakeholders?", kind: "question" }
      ],
      hard: [
        { id: "b-a-1", text: "Describe a time you influenced a decision without authority.", kind: "question" },
        { id: "b-a-2", text: "Tell me about a high-pressure situation and how you managed it.", kind: "question" },
        { id: "b-a-3", text: "How do you mentor or coach others in a team?", kind: "question" },
        { id: "b-a-4", text: "Share a time you had to make a tough trade-off decision.", kind: "question" },
        { id: "b-a-5", text: "Describe a time you handled competing stakeholder priorities.", kind: "question" }
      ],
      expert: [
        { id: "b-e-1", text: "Describe a time you led organizational change.", kind: "question" },
        { id: "b-e-2", text: "Tell me about a strategic decision you made with incomplete data.", kind: "question" },
        { id: "b-e-3", text: "How do you build alignment across teams with conflicting goals?", kind: "question" },
        { id: "b-e-4", text: "Describe a time you handled a critical escalation.", kind: "question" },
        { id: "b-e-5", text: "How do you create a culture of accountability?", kind: "question" }
      ]
    },
    system_design: {
      beginner: [
        { id: "s-b-1", text: "Design a URL shortening service like bit.ly at a high level.", kind: "question" },
        { id: "s-b-2", text: "How would you design a notification system for a small app?", kind: "question" },
        { id: "s-b-3", text: "Design a basic chat application with authentication.", kind: "question" },
        { id: "s-b-4", text: "How would you store and retrieve user profiles?", kind: "question" },
        { id: "s-b-5", text: "Explain how you would handle file uploads safely.", kind: "question" }
      ],
      intermediate: [
        { id: "s-i-1", text: "Design a scalable file storage system like Google Drive.", kind: "question" },
        { id: "s-i-2", text: "How would you design a recommendation system for e-commerce?", kind: "question" },
        { id: "s-i-3", text: "Design a search service for a large dataset.", kind: "question" },
        { id: "s-i-4", text: "How would you implement rate limiting in a distributed system?", kind: "question" },
        { id: "s-i-5", text: "Design a payment processing pipeline with reliability in mind.", kind: "question" }
      ],
      hard: [
        { id: "s-a-1", text: "Design a social media platform like Twitter with feeds.", kind: "question" },
        { id: "s-a-2", text: "How would you design a video streaming service like Netflix?", kind: "question" },
        { id: "s-a-3", text: "Design a ride-sharing platform like Uber with real-time updates.", kind: "question" },
        { id: "s-a-4", text: "How do you ensure high availability in multi-region systems?", kind: "question" },
        { id: "s-a-5", text: "Design data consistency for an eventually consistent system.", kind: "question" }
      ],
      expert: [
        { id: "s-e-1", text: "Design a global eventing platform with strict ordering guarantees.", kind: "question" },
        { id: "s-e-2", text: "How would you redesign a monolith into microservices safely?", kind: "question" },
        { id: "s-e-3", text: "Design a multi-tenant SaaS platform with isolation guarantees.", kind: "question" },
        { id: "s-e-4", text: "How would you build a planet-scale observability system?", kind: "question" },
        { id: "s-e-5", text: "Design a real-time bidding system for ads.", kind: "question" }
      ]
    }
  };

  const CODING_CHALLENGES = {
    beginner: {
      id: "code-b-1",
      kind: "coding",
      text: "Live Coding Challenge: Given an array of integers, return the indices of two numbers that add up to a target.",
      starterCode: "function twoSum(nums, target) {\n  // TODO\n}\n",
      constraints: "Assume exactly one solution and you may not use the same element twice.",
      examples: "Example: nums = [2,7,11,15], target = 9 => [0,1]"
    },
    intermediate: {
      id: "code-i-1",
      kind: "coding",
      text: "Live Coding Challenge: Implement a function that checks if a string has valid parentheses.",
      starterCode: "function isValid(s) {\n  // TODO\n}\n",
      constraints: "Use a stack. Input may contain (), {}, [].",
      examples: "Example: \"()[]{}\" => true, \"(]\" => false"
    },
    hard: {
      id: "code-a-1",
      kind: "coding",
      text: "Live Coding Challenge: Find the length of the longest substring without repeating characters.",
      starterCode: "function lengthOfLongestSubstring(s) {\n  // TODO\n}\n",
      constraints: "Aim for O(n) using sliding window.",
      examples: "Example: \"abcabcbb\" => 3"
    },
    expert: {
      id: "code-e-1",
      kind: "coding",
      text: "Live Coding Challenge: Design an LRU cache with get/put in O(1).",
      starterCode: "class LRUCache {\n  constructor(capacity) {\n    // TODO\n  }\n  get(key) {\n    // TODO\n  }\n  put(key, value) {\n    // TODO\n  }\n}\n",
      constraints: "Use a hashmap + doubly-linked list.",
      examples: "Example: capacity=2, put(1,1), put(2,2), get(1)->1, put(3,3) evicts key 2"
    }
  };

  const FOLLOW_UPS = {
    technical: {
      short: "Could you add a concrete example and walk me through your reasoning?",
      deep: "Great depth. What trade-offs did you consider and why?"
    },
    behavioral: {
      short: "Can you share a specific scenario and your exact actions?",
      deep: "What was the impact and what would you do differently next time?"
    },
    system_design: {
      short: "Can you outline your high-level architecture and key components?",
      deep: "How would you handle scaling bottlenecks and data consistency trade-offs?"
    }
  };

  const DOMAIN_OPTIONS = {
    technical: ["Full Stack", "Frontend", "Backend", "Data Structures", "Algorithms"],
    behavioral: ["Leadership", "Teamwork", "Conflict Resolution", "Ownership"],
    system_design: ["Scalability", "Databases", "APIs", "Distributed Systems"]
  };

  // Handle payment callback - when user comes back from payment page
  useEffect(() => {
    if (location.state?.paymentSuccess && location.state?.subscriptionMode === "premium") {
      setSubscriptionMode("premium");
      setCurrentStep("interview-selection");
      // Clean up location state
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location]);

  useEffect(() => {
    if (location.state?.results) {
      setResults(location.state.results);
      setCurrentStep("results");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location]);

  useEffect(() => {
    if (currentStep === "interview" && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmitInterview();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [currentStep, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const startInterview = () => {
    if (!interviewType || !difficulty) {
      alert("Please select interview type and difficulty level.");
      return;
    }

    const initializeInterview = async () => {
      const sessionData = await startInterviewSession();
      if (sessionData) {
        const selectedQuestions = buildInterviewQuestions(interviewType, difficulty, timeLimit);
        setQuestions(selectedQuestions);
        setTimeLeft(timeLimit * 60);
        setViolationsCount(0);
        setProctoringAlerts([]);
        setCurrentStep("interview");
      } else {
        alert("Failed to start interview. Please try again.");
      }
    };

    initializeInterview();
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleCodeChange = (questionId, code) => {
    setCodeAnswers(prev => ({
      ...prev,
      [questionId]: code
    }));
  };

  const handleNext = () => {
    maybeInsertFollowUp();
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitInterview = () => {
    const transcript = buildTranscript();
    const answeredQuestions = transcript.filter(t => t.answer.trim() || t.code.trim()).length;
    const completionRate = Math.round((answeredQuestions / questions.length) * 100);
    const analysis = analyzeInterview(transcript, completionRate, difficulty, interviewType);

    const result = {
      score: analysis.score,
      completionRate,
      answeredQuestions,
      totalQuestions: questions.length,
      timeTaken: timeLimit * 60 - timeLeft,
      feedback: analysis.summary,
      interviewType,
      difficulty,
      domain: interviewDomain || "General",
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      recommendation: analysis.recommendation,
      transcript,
      violations: violationsCount,
      proctoringAlerts: proctoringAlerts,
      subscriptionMode: subscriptionMode || "free",  // ← ADD MODE TO RESULTS
      scoreBreakdown: analysis.scoreBreakdown,  // ← ADD SCORE DETAILS
      detailedFeedback: analysis.detailedFeedback  // ← ADD DETAILED FEEDBACK
    };

    setResults(result);
    saveInterviewResult(result);
    
    // End interview session on backend
    const finalizeInterview = async () => {
      const endData = await endInterviewSession();
      if (endData) {
        console.log("Interview session ended:", endData);
      }
    };
    
    finalizeInterview();
    setCurrentStep("results");
  };

  const analyzeInterview = (transcript, completionRate, level, type) => {
    const answerLengths = transcript.map(t => t.answer.length).filter(len => len > 0);
    const avgAnswerLength = answerLengths.length
      ? Math.round(answerLengths.reduce((a, b) => a + b, 0) / answerLengths.length)
      : 0;
    const codingEntries = transcript.filter(t => t.kind === "coding");
    const codeText = codingEntries.map(t => t.code).join("\n").trim();
    let codeScore = 0;
    if (codeText) {
      if (codeText.length > 120) codeScore += 40;
      if (/(function|class|=>|def)/.test(codeText)) codeScore += 20;
      if (/(for|while)/.test(codeText)) codeScore += 20;
      if (/(if|switch|case)/.test(codeText)) codeScore += 20;
    }
    codeScore = Math.min(100, codeScore);

    const depthScore = Math.min(100, Math.round((avgAnswerLength / 200) * 100));
    let score = Math.round(0.5 * completionRate + 0.3 * depthScore + 0.2 * codeScore);
    if (level === "hard") score = Math.max(0, score - 5);
    if (level === "expert") score = Math.max(0, score - 10);
    
    // Apply proctoring violation penalties (5 points per violation)
    score = Math.max(0, score - (violationsCount * 5));

    const strengths = [];
    const weaknesses = [];

    if (completionRate >= 85) strengths.push("Strong coverage across questions");
    else weaknesses.push("Inconsistent coverage across questions");

    if (avgAnswerLength >= 160) strengths.push("Clear and detailed explanations");
    else if (avgAnswerLength < 80) weaknesses.push("Answers lacked detail and examples");

    if (type === "technical") {
      if (codeScore >= 70) strengths.push("Solid coding fundamentals and structure");
      else weaknesses.push("Coding solution needed more structure or completeness");
    }

    if (type === "system_design" && avgAnswerLength >= 140) {
      strengths.push("Good system design depth and trade-off discussion");
    }

    if (type === "behavioral" && avgAnswerLength >= 120) {
      strengths.push("Strong behavioral storytelling with impact focus");
    }

    const scoreBreakdown = {
      completionScore: Math.round(0.5 * completionRate),
      depthScore: Math.round(0.3 * depthScore),
      codingScore: Math.round(0.2 * codeScore),
      violationPenalty: violationsCount * 5
    };

    const detailedFeedback = {
      communicationQuality: avgAnswerLength >= 160 ? "Excellent" : avgAnswerLength >= 100 ? "Good" : "Needs Improvement",
      technicalDepth: type === "technical" ? (codeScore >= 70 ? "Strong" : "Moderate") : "N/A",
      paceAndTiming: completionRate >= 85 ? "Well-managed" : "Could improve pacing",
      proctoringSummary: violationsCount === 0 ? "No violation detected" : `${violationsCount} violation(s) detected`,
      improvementAreas: weaknesses.slice(0, 3),
      nextSteps: [
        ...weaknesses.slice(0, 2).map(w => `Focus on: ${w}`),
        score >= 80 ? "Prepare for system design questions" : "Practice more technical problems"
      ]
    };

    const recommendation = score >= 85
      ? "Strong Hire"
      : score >= 70
        ? "Hire"
        : score >= 55
          ? "Lean Hire"
          : "No Hire";

    const summary = score >= 80
      ? `Excellent performance! You demonstrated strong understanding of ${type} concepts. ${subscriptionMode === "premium" ? "Focus on the detailed analytics below to identify refinement areas." : "Upgrade to Premium for detailed analytics and AI-powered feedback."}`
      : score >= 60
        ? `Good effort with room for improvement. ${subscriptionMode === "premium" ? "Review the detailed feedback to strengthen weak areas." : "Upgrade to Premium to get personalized improvement recommendations."}`
        : `This interview highlighted learning opportunities. ${subscriptionMode === "premium" ? "Review detailed feedback for targeted practice areas." : "Upgrade to Premium for AI-powered coaching."}`;

    return {
      score,
      summary,
      strengths,
      weaknesses,
      recommendation,
      scoreBreakdown,
      detailedFeedback
    };
  };

  const handleSubmitClick = () => {
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = () => {
    setShowSubmitConfirm(false);
    handleSubmitInterview();
  };

  const cancelSubmit = () => {
    setShowSubmitConfirm(false);
  };

  const toggleRecording = () => {
    const next = !isRecording;
    setIsRecording(next);
    setConnectionStatus(prev => ({
      ...prev,
      mic: next ? "ok" : prev.mic
    }));
    // In a real app, this would start/stop audio/video recording
  };

  const startVideoRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setVideoStream(stream);
      setIsVideoRecording(true);
      setConnectionStatus(prev => ({
        ...prev,
        camera: "ok",
        mic: "ok"
      }));
      // In a real app, this would start recording the stream
    } catch (error) {
      console.error("Error accessing camera:", error);
      alert("Unable to access camera. Please check permissions.");
    }
  };

  const stopVideoRecording = () => {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);
    }
    setIsVideoRecording(false);
    setConnectionStatus(prev => ({
      ...prev,
      camera: prev.camera === "ok" ? "unknown" : prev.camera
    }));
  };

  const toggleVideoRecording = () => {
    if (isVideoRecording) {
      stopVideoRecording();
    } else {
      startVideoRecording();
    }
  };

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });
      setScreenStream(stream);
      setIsScreenSharing(true);
      setConnectionStatus(prev => ({ ...prev, screen: "on" }));
      stream.getTracks()[0].addEventListener("ended", () => {
        stopScreenShare();
      });
    } catch (error) {
      console.error("Error sharing screen:", error);
      setIsScreenSharing(false);
      setConnectionStatus(prev => ({ ...prev, screen: "off" }));
    }
  };

  const stopScreenShare = () => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
    setIsScreenSharing(false);
    setConnectionStatus(prev => ({ ...prev, screen: "off" }));
  };

  const toggleScreenShare = () => {
    if (isScreenSharing) {
      stopScreenShare();
    } else {
      startScreenShare();
    }
  };

  const toggleFullscreen = () => {
    if (!interviewRef.current) return;
    if (!document.fullscreenElement) {
      interviewRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const testConnection = async () => {
    const online = navigator.onLine;
    let cameraStatus = "failed";
    let micStatus = "failed";

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      cameraStatus = "ok";
      micStatus = "ok";
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error("Connection test failed:", error);
    }

    setConnectionStatus(prev => ({
      ...prev,
      internet: online ? "ok" : "down",
      camera: cameraStatus,
      mic: micStatus
    }));
    setLastTestedAt(new Date().toISOString());
  };

  useEffect(() => {
    const updateOnline = () => {
      setConnectionStatus(prev => ({
        ...prev,
        internet: navigator.onLine ? "ok" : "down"
      }));
    };
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    setConnectionStatus(prev => ({
      ...prev,
      streaming: isRecording || isVideoRecording ? "live" : "idle"
    }));
  }, [isRecording, isVideoRecording]);

  // Real-time feedback based on answer length and time spent
  useEffect(() => {
    const question = questions[currentQuestion];
    if (currentStep === "interview" && question) {
      const answerText = answers[question.id] || "";
      const answerLength = answerText.length;

      if (answerLength < 50) {
        setRealTimeFeedback("💡 Try to provide more detailed answers with specific examples.");
      } else if (answerLength < 200) {
        setRealTimeFeedback("👍 Good start! Consider adding more technical details.");
      } else {
        setRealTimeFeedback("🎯 Excellent! Your answer shows good depth and clarity.");
      }
    }
  }, [answers, currentQuestion, timeLeft, timeLimit, questions, currentStep]);

  // Load interview history and analytics on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('interviewHistory');
    if (savedHistory) {
      const history = JSON.parse(savedHistory);
      setInterviewHistory(history);

      // Calculate analytics
      const totalInterviews = history.length;
      const scores = history.map(h => h.score);
      const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
      const improvement = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0;

      setAnalytics({
        totalInterviews,
        averageScore,
        bestScore,
        improvement
      });
    }
  }, []);

  // Save interview result to history
  const saveInterviewResult = (result) => {
    const interviewData = {
      ...result,
      date: new Date().toISOString(),
      answers: answers,
      codeAnswers: codeAnswers,
      domain: interviewDomain || "General"
    };

    const updatedHistory = [...interviewHistory, interviewData];
    setInterviewHistory(updatedHistory);
    localStorage.setItem('interviewHistory', JSON.stringify(updatedHistory));

    // Update analytics
    const scores = updatedHistory.map(h => h.score);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const bestScore = Math.max(...scores);
    const improvement = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0;

    setAnalytics({
      totalInterviews: updatedHistory.length,
      averageScore,
      bestScore,
      improvement
    });
  };

  const buildInterviewQuestions = (type, level, minutes) => {
    const count = getQuestionCount(minutes);
    const bank = QUESTION_BANK[type]?.[level] || QUESTION_BANK.technical.beginner;
    const shuffled = shuffleArray(bank);
    let selected = shuffled.slice(0, count);

    if (type === "technical") {
      const coding = CODING_CHALLENGES[level] || CODING_CHALLENGES.beginner;
      const insertAt = Math.min(2, selected.length);
      selected = [...selected.slice(0, insertAt), coding, ...selected.slice(insertAt)];
    }

    return selected;
  };

  const getDomainOptions = () => {
    if (!interviewType) return [];
    return DOMAIN_OPTIONS[interviewType] || [];
  };

  const getQuestionCount = (minutes) => {
    if (minutes <= 30) return 8;
    if (minutes <= 35) return 9;
    if (minutes <= 40) return 10;
    return 12;
  };

  const shuffleArray = (arr) => {
    return [...arr].sort(() => Math.random() - 0.5);
  };

  const maybeInsertFollowUp = () => {
    const question = questions[currentQuestion];
    if (!question) return;

    const key = `${question.id}-followup`;
    if (adaptiveAddedRef.current.has(key)) return;

    const answerText = (answers[question.id] || "").trim();
    let followUpText = null;

    if (answerText.length < 80) {
      followUpText = FOLLOW_UPS[interviewType]?.short || "Can you add a concrete example?";
    } else if (answerText.length > 180) {
      followUpText = FOLLOW_UPS[interviewType]?.deep || "What trade-offs did you consider?";
    }

    if (followUpText) {
      const followUp = {
        id: `followup-${Date.now()}-${question.id}`,
        text: followUpText,
        kind: "followup"
      };
      setQuestions(prev => {
        const updated = [...prev];
        updated.splice(currentQuestion + 1, 0, followUp);
        return updated;
      });
      adaptiveAddedRef.current.add(key);
    }
  };

  const buildTranscript = () => {
    return questions.map(q => ({
      questionId: q.id,
      question: q.text,
      kind: q.kind || "question",
      answer: (answers[q.id] || "").trim(),
      code: (codeAnswers[q.id] || "").trim()
    }));
  };

  const speakQuestion = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setLiveTranscript("");
      return;
    }
    setLiveTranscript("");
    recognitionRef.current.start();
    setIsListening(true);
  };

  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interim = "";
      let finalText = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += transcript + " ";
        } else {
          interim += transcript;
        }
      }

      setLiveTranscript(interim);

      if (finalText.trim()) {
        const questionId = questions[currentQuestionRef.current]?.id;
        if (!questionId) return;
        setAnswers(prev => ({
          ...prev,
          [questionId]: `${(prev[questionId] || "").trim()} ${finalText.trim()}`.trim()
        }));
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setLiveTranscript("");
    };

    recognitionRef.current = recognition;
    setVoiceSupported(true);

    return () => {
      recognition.stop();
    };
  }, [questions]);

  // Mode Selection Step
  if (currentStep === "mode-selection") {
    return (
      <div className="dashboard mock-interview-page">
        <Sidebar onLogout={onLogout} user={user} />

        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />

          <div className="mode-selection">
            <div className="mode-header">
              <h1>Choose Your Interview Experience</h1>
              <p>Select the mode that best fits your preparation needs</p>
            </div>

            <div className="mode-options">
              <div className={`mode-card free ${subscriptionMode === "free" ? "selected" : ""}`}
                   onClick={() => setSubscriptionMode("free")}>
                <div className="mode-header">
                  <div className="mode-icon">🆓</div>
                  <h3>Free Mode</h3>
                </div>
                <div className="mode-features">
                  <div className="feature-item">✓ Technical Interview</div>
                  <div className="feature-item">✓ Behavioral Interview</div>
                  <div className="feature-item">✓ Communication Interview</div>
                  <div className="feature-item">✓ Basic Scoring</div>
                  <div className="feature-item">✓ Text-based Responses</div>
                </div>
                <div className="mode-price">
                  <span className="price">FREE</span>
                </div>
              </div>

              <div className={`mode-card premium ${subscriptionMode === "premium" ? "selected" : ""}`}
                   onClick={() => setSubscriptionMode("premium")}>
                <div className="mode-header">
                  <div className="mode-icon">⭐</div>
                  <h3>Premium Mode</h3>
                </div>
                <div className="mode-features">
                  <div className="feature-item">✓ All Free Features</div>
                  <div className="feature-item">✓ Voice Assistant</div>
                  <div className="feature-item">✓ Video Recording</div>
                  <div className="feature-item">✓ AI Proctoring</div>
                  <div className="feature-item">✓ Advanced Analytics</div>
                  <div className="feature-item">✓ Full Transcript</div>
                  <div className="feature-item">✓ Detailed Feedback</div>
                </div>
                <div className="mode-price">
                  <span className="price">$9.99/month</span>
                </div>
                {subscriptionMode === "premium" && (
                  <div className="premium-note">
                    <small>✨ Premium features enabled</small>
                  </div>
                )}
              </div>
            </div>

            <div className="mode-actions">
              <button onClick={() => navigate("/student/scheduler")} className="cancel-btn">
                Back to Dashboard
              </button>
              <button onClick={() => {
                if (subscriptionMode === "premium") {
                  // Navigate to payment page for premium users
                  navigate("/student/payment", { 
                    state: { 
                      fromInterview: true,
                      subscriptionMode: "premium"
                    } 
                  });
                } else {
                  // Free users proceed directly to interview selection
                  setCurrentStep("interview-selection");
                }
              }} className="continue-btn" disabled={!subscriptionMode}>
                Continue
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Interview Type Selection Step
  if (currentStep === "interview-selection") {
    const interviewTypes = subscriptionMode === "free"
      ? [
          { id: "technical", name: "Technical Interview", icon: "💻", desc: "Coding, algorithms, system design" },
          { id: "behavioral", name: "Behavioral Interview", icon: "👥", desc: "Work experience, leadership" },
          { id: "communication", name: "Communication Interview", icon: "🎤", desc: "Presentation, articulation" }
        ]
      : [
          { id: "technical", name: "Technical Interview", icon: "💻", desc: "Coding, algorithms, system design" },
          { id: "behavioral", name: "Behavioral Interview", icon: "👥", desc: "Work experience, leadership" },
          { id: "system_design", name: "System Design", icon: "🏗️", desc: "Architecture, scalability" }
        ];

    return (
      <div className="dashboard mock-interview-page">
        <Sidebar onLogout={onLogout} user={user} />

        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />

          <div className="interview-selection">
            <div className="selection-header">
              <h1>Select Interview Type</h1>
              <p>Choose the type of interview you want to practice</p>
              <div className="mode-badge">{subscriptionMode === "free" ? "Free Mode" : "Premium Mode"}</div>
            </div>

            <div className="interview-types-grid">
              {interviewTypes.map(type => (
                <div
                  key={type.id}
                  className={`interview-type-option ${interviewType === type.id ? "selected" : ""}`}
                  onClick={() => setInterviewType(type.id)}
                >
                  <div className="type-icon">{type.icon}</div>
                  <h3>{type.name}</h3>
                  <p>{type.desc}</p>
                </div>
              ))}
            </div>

            {interviewType && (
              <div className="selection-details">
                <div className="form-group">
                  <label>Job Role/Position</label>
                  <select
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    className="role-select"
                  >
                    <option value="">Select job role</option>
                    <option value="Software Engineer">Software Engineer</option>
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="Product Manager">Product Manager</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                    <option value="QA Engineer">QA Engineer</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Difficulty Level</label>
                  <div className="difficulty-options">
                    {["beginner", "intermediate", "hard", "expert"].map(level => (
                      <button
                        key={level}
                        className={`difficulty-btn ${difficulty === level ? "selected" : ""}`}
                        onClick={() => setDifficulty(level)}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="selection-actions">
              <button onClick={() => setCurrentStep("mode-selection")} className="back-btn">
                Back
              </button>
              
              <button 
                onClick={() => {
                  setSystemChecksPassed(true);
                  setCurrentStep("rules-consent");
                }} 
                className="continue-btn"  disabled={!interviewType || !difficulty || !jobRole}
              >
                Continue to Rules
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Rules and Consent Step
  if (currentStep === "rules-consent") {
    return (
      <div className="dashboard mock-interview-page">
        <Sidebar onLogout={onLogout} user={user} />

        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />

          <div className="rules-consent">
            <div className="rules-header">
              <h1>Interview Rules & Consent</h1>
              <p>Please read and accept the rules before starting your interview</p>
            </div>

            <div className="rules-content">
              <div className="rules-section">
                <h3>📋 Mandatory Rules</h3>
                <div className="rules-list">
                  <div className="rule-item">
                    <span className="rule-icon">⏰</span>
                    <span>Interview duration: 30-45 minutes (no extensions)</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-icon">📹</span>
                    <span>Screen sharing must remain active throughout</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-icon">🎥</span>
                    <span>Camera must stay on and face visible at all times</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-icon">🚫</span>
                    <span>No external devices, phones, or additional monitors</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-icon">🤖</span>
                    <span>AI proctoring will monitor for cheating violations</span>
                  </div>
                </div>
              </div>

              <div className="consent-section">
                <h3>📝 Recording Consent</h3>
                <div className="consent-items">
                  <label className="consent-item">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                    />
                    <span>I consent to video and audio recording for interview analysis</span>
                  </label>
                  <label className="consent-item">
                    <input
                      type="checkbox"
                      checked={rulesAccepted}
                      onChange={(e) => setRulesAccepted(e.target.checked)}
                    />
                    <span>I have read and accept all interview rules and guidelines</span>
                  </label>
                </div>
              </div>

              <div className="proctoring-notice">
                <h3>👁️ AI Proctoring</h3>
                <p>Our AI proctoring system uses computer vision to detect:</p>
                <ul>
                  <li>Face not visible or turned away from camera</li>
                  <li>Multiple faces detected (additional person in room)</li>
                  <li>Phone or suspicious object usage</li>
                  <li>Looking away from screen for extended periods</li>
                </ul>
                <p className="warning">⚠️ Violations may result in automatic interview termination</p>
              </div>
            </div>

            <div className="consent-actions">
              <button onClick={() => setCurrentStep("system-checks")} className="back-btn">
                Back
              </button>
              <button onClick={startInterview} className="start-btn" disabled={!consentGiven || !rulesAccepted}>
                Accept & Start Interview
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }


  if (currentStep === "interview") {
    // Interview happens in separate InterviewSession component
    return (
      <div className="dashboard mock-interview-page">
        <Sidebar onLogout={onLogout} user={user} />
        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />
          <div className="interview-setup">
            <div className="setup-header">
              <h1>✨ Interview in Progress</h1>
              <p>A new interview window has been opened. Please complete the interview in the new tab.</p>
              <p>This page will automatically update when you submit your interview.</p>
              <button 
                onClick={() => setCurrentStep("setup")} 
                className="start-btn"
                style={{ marginTop: "20px" }}
              >
                ← Back to Setup
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === "results") {
    const isPremium = results?.subscriptionMode === "premium";
    
    return (
      <div className="dashboard mock-interview-page">
        <Sidebar onLogout={onLogout} user={user} />

        <main className="content">
          <Topbar username={user?.name || "Student"} onLogout={onLogout} />

          <div className="interview-results">
            <div className="results-header">
              <div className="header-top">
                <h1>Interview Results</h1>
                {results?.subscriptionMode && (
                  <div className={`mode-badge-results ${results.subscriptionMode}`}>
                    {results.subscriptionMode === "premium" ? "⭐ Premium Analysis" : "🆓 Free Analysis"}
                  </div>
                )}
              </div>
              <div className="score-display">
                <div className="score-circle">
                  <span className="score-number">{results.score}%</span>
                  <span className="score-label">Overall Score</span>
                </div>
              </div>
            </div>

            <div className="results-stats">
              <div className="stat-card">
                <h3>{results.answeredQuestions}/{results.totalQuestions}</h3>
                <p>Questions Answered</p>
              </div>
              <div className="stat-card">
                <h3>{results.completionRate}%</h3>
                <p>Completion Rate</p>
              </div>
              <div className="stat-card">
                <h3>{formatTime(results.timeTaken)}</h3>
                <p>Time Taken</p>
              </div>
              {isPremium && (
                <div className="stat-card premium-stat">
                  <h3>{results.violations || 0}</h3>
                  <p>Proctoring Violations</p>
                </div>
              )}
            </div>

            <div className="interview-details">
              <h3>Interview Summary</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="label">Type:</span>
                  <span className="value">{results.interviewType.replace("_", " ")}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Difficulty:</span>
                  <span className="value">{results.difficulty}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Domain:</span>
                  <span className="value">{results.domain || "General"}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Duration:</span>
                  <span className="value">{results.timeTaken ? formatTime(results.timeTaken) : "N/A"}</span>
                </div>
              </div>
            </div>

            <div className="feedback-section">
              <h3>AI-Powered Feedback</h3>
              <div className="feedback-card">
                <p>{results.feedback}</p>
              </div>
            </div>

            {/* PREMIUM ONLY: Score Breakdown */}
            {isPremium && results.scoreBreakdown && (
              <div className="premium-section score-breakdown-section">
                <div className="premium-badge">✨ Premium Insight</div>
                <h3>Score Breakdown Analysis</h3>
                <div className="score-breakdown-grid">
                  <div className="breakdown-card">
                    <div className="breakdown-label">Completion Score</div>
                    <div className="breakdown-value">{results.scoreBreakdown.completionScore}%</div>
                    <div className="breakdown-desc">Questions answered</div>
                  </div>
                  <div className="breakdown-card">
                    <div className="breakdown-label">Depth Score</div>
                    <div className="breakdown-value">{results.scoreBreakdown.depthScore}%</div>
                    <div className="breakdown-desc">Answer quality</div>
                  </div>
                  <div className="breakdown-card">
                    <div className="breakdown-label">Coding Score</div>
                    <div className="breakdown-value">{results.scoreBreakdown.codingScore}%</div>
                    <div className="breakdown-desc">Implementation</div>
                  </div>
                  {results.scoreBreakdown.violationPenalty > 0 && (
                    <div className="breakdown-card penalty">
                      <div className="breakdown-label">Violation Penalty</div>
                      <div className="breakdown-value">-{results.scoreBreakdown.violationPenalty}%</div>
                      <div className="breakdown-desc">Proctoring alerts</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="analysis-section">
              <h3>Detailed Score Analysis</h3>
              <div className="analysis-grid">
                <div className="analysis-card">
                  <h4>✅ Strengths</h4>
                  <ul>
                    {results.strengths?.map((item, index) => (
                      <li key={index}>✓ {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="analysis-card">
                  <h4>📈 Areas for Improvement</h4>
                  <ul>
                    {results.weaknesses?.map((item, index) => (
                      <li key={index}>→ {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="analysis-card recommendation-card">
                  <h4>🎯 Hiring Recommendation</h4>
                  <div className={`recommendation-badge ${results.recommendation}`}>
                    {results.recommendation === 'strong_hire' && '🟢 Strong Hire'}
                    {results.recommendation === 'hire' && '🔵 Hire'}
                    {results.recommendation === 'lean_hire' && '🟡 Lean Hire'}
                    {results.recommendation === 'no_hire' && '🔴 No Hire'}
                  </div>
                  <p className="recommendation-description">
                    {results.recommendation === 'strong_hire' && 'Excellent performance! Strongly recommended for the role.'}
                    {results.recommendation === 'hire' && 'Good performance. Recommended for the position.'}
                    {results.recommendation === 'lean_hire' && 'Average performance. May need further evaluation.'}
                    {results.recommendation === 'no_hire' && 'Below expectations. Needs significant improvement.'}
                  </p>
                </div>
              </div>
            </div>

            {/* PREMIUM ONLY: Detailed Feedback */}
            {isPremium && results.detailedFeedback && (
              <div className="premium-section detailed-feedback-section">
                <div className="premium-badge">✨ Premium Insight</div>
                <h3>Personalized Coaching</h3>
                <div className="detailed-feedback-grid">
                  <div className="feedback-item">
                    <h5>Communication Quality</h5>
                    <p className="feedback-value">{results.detailedFeedback.communicationQuality}</p>
                    <p className="feedback-tip">How clear and articulate your explanations were</p>
                  </div>
                  {results.detailedFeedback.technicalDepth !== "N/A" && (
                    <div className="feedback-item">
                      <h5>Technical Depth</h5>
                      <p className="feedback-value">{results.detailedFeedback.technicalDepth}</p>
                      <p className="feedback-tip">Your implementation and problem-solving approach</p>
                    </div>
                  )}
                  <div className="feedback-item">
                    <h5>Pace & Timing</h5>
                    <p className="feedback-value">{results.detailedFeedback.paceAndTiming}</p>
                    <p className="feedback-tip">How efficiently you managed your time</p>
                  </div>
                  <div className="feedback-item">
                    <h5>Proctoring Status</h5>
                    <p className={`feedback-value ${results.violations === 0 ? "success" : "warning"}`}>
                      {results.detailedFeedback.proctoringSummary}
                    </p>
                    <p className="feedback-tip">AI proctoring analysis</p>
                  </div>
                </div>

                <div className="next-steps-section">
                  <h5>📚 Personalized Recommendations</h5>
                  <p className="next-steps-intro">Based on your performance, here's what we recommend:</p>
                  <ul className="next-steps-list">
                    {results.detailedFeedback.nextSteps?.map((step, idx) => (
                      <li key={idx}>
                        <span className="step-number">{idx + 1}.</span>
                        <span className="step-text">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Free users upgrade CTA */}
            {!isPremium && (
              <div className="upgrade-cta-section">
                <div className="upgrade-card">
                  <div className="upgrade-icon">⭐</div>
                  <h3>Unlock Premium Insights</h3>
                  <p>Get detailed score breakdowns, AI coaching, and personalized improvement recommendations</p>
                  <div className="premium-features-list">
                    <div className="feature">✓ Score breakdown by category</div>
                    <div className="feature">✓ AI-powered coaching insights</div>
                    <div className="feature">✓ Proctoring analytics</div>
                    <div className="feature">✓ Interview transcript analysis</div>
                  </div>
                  <button onClick={() => navigate("/student/payment")} className="upgrade-btn">
                    Upgrade to Premium
                  </button>
                </div>
              </div>
            )}

            {/* Proctoring Summary */}
            {results.violations > 0 && (
              <div className="proctoring-summary">
                <h3>⚠️ Proctoring Report</h3>
                <div className="proctoring-details">
                  <div className="detail-item">
                    <span className="label">Total Violations:</span>
                    <span className="value warning">{results.violations}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Penalty Applied:</span>
                    <span className="value penalty">-{results.scoreBreakdown?.violationPenalty || results.violations * 5} points</span>
                  </div>
                  {results.criticalViolations > 0 && (
                    <div className="detail-item">
                      <span className="label">Critical Violations:</span>
                      <span className="value critical">{results.criticalViolations}</span>
                    </div>
                  )}
                  {results.proctoringAlerts && results.proctoringAlerts.length > 0 && (
                    <div className="detail-item full-width">
                      <span className="label">Alert Details:</span>
                      <div className="alert-types">
                        {results.proctoringAlerts.map((alert, idx) => (
                          <div key={idx} className={`alert-badge ${alert.severity}`}>
                            <span className="alert-type">{alert.alert_type || alert.type}</span>
                            {alert.message && <span className="alert-message">: {alert.message}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {results.autoSubmitted && (
                  <div className="auto-submitted-warning">
                    🚨 This interview was automatically submitted due to multiple critical violations.
                  </div>
                )}
              </div>
            )}

            <div className="results-actions">
              <button onClick={() => navigate("/student/scheduler")} className="home-btn">
                Back to Dashboard
              </button>
              <button onClick={() => setCurrentStep("setup")} className="retry-btn">
                Take Another Interview
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
};

export default MockInterview;
