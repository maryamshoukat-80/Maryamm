export interface Lesson {
  id: string;
  title: string;
  category: "Basics" | "Logic" | "Structures" | "Game milestones";
  objective: string;
  description: string;
  taskDescription: string;
  startingCode: string;
  expectedKeywords: string[];
  tips: string;
}

export interface UserProgress {
  currentLessonId: string;
  completedLessons: string[];
  streak: number;
  totalSubmissions: number;
  unlockedMilestones: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface EvaluationResult {
  success: boolean;
  feedback: string;
  consoleOutputSimulated: string;
  suggestions: string[];
}
