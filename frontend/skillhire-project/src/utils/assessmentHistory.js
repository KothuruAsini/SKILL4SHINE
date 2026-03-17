export const ASSESSMENT_HISTORY_STORAGE_KEY = "assessment_history";

export const getStoredUsername = () => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return "";

  try {
    const parsed = JSON.parse(storedUser);
    return parsed?.username || parsed?.name || "";
  } catch {
    return "";
  }
};

export const getAssessmentHistory = (username = "") => {
  try {
    const stored = localStorage.getItem(ASSESSMENT_HISTORY_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    const history = Array.isArray(parsed) ? parsed : [];

    return history
      .filter((entry) => !username || !entry?.username || entry.username === username)
      .sort((left, right) => new Date(right.submitted_at).getTime() - new Date(left.submitted_at).getTime());
  } catch {
    return [];
  }
};

export const saveAssessmentAttempt = (payload) => {
  try {
    const history = getAssessmentHistory();
    const next = [payload, ...history]
      .sort((left, right) => new Date(right.submitted_at).getTime() - new Date(left.submitted_at).getTime())
      .slice(0, 20);

    localStorage.setItem(ASSESSMENT_HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {}
};

export const getAssessmentAttemptById = (attemptId, username = "") => {
  const history = getAssessmentHistory(username);
  return history.find((entry) => String(entry.id) === String(attemptId)) || null;
};