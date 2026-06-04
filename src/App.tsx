import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Flame, 
  Award, 
  Layers, 
  Terminal as TermIcon, 
  MessageSquare, 
  RefreshCw, 
  CheckCircle, 
  Play, 
  User, 
  TrendingUp, 
  BookOpen, 
  AlertCircle 
} from "lucide-react";
import { LESSONS } from "./data";
import { Lesson, ChatMessage, EvaluationResult } from "./types";
import { LessonCard } from "./components/LessonCard";
import { CodeWorkspace } from "./components/CodeWorkspace";
import { PythonTerminal } from "./components/PythonTerminal";
import { CoachChat } from "./components/CoachChat";

interface VariableState {
  name: string;
  value: any;
  type: string;
}

export default function App() {
  // --- Persistent User Progress States (LocalStorage) ---
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("pyGameDev_completed");
    return saved ? JSON.parse(saved) : [];
  });

  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(() => {
    const saved = localStorage.getItem("pyGameDev_activeIdx");
    return saved ? parseInt(saved, 10) : 0;
  });

  const [streak, setStreak] = useState<number>(() => {
    const saved = localStorage.getItem("pyGameDev_streak");
    return saved ? parseInt(saved, 10) : 1;
  });

  const [totalSubmissions, setTotalSubmissions] = useState<number>(() => {
    const saved = localStorage.getItem("pyGameDev_submissions");
    return saved ? parseInt(saved, 10) : 0;
  });

  // --- Active Code Workspace States ---
  const [code, setCode] = useState<string>("");

  // --- Console / Simulation Engine States ---
  const [logs, setLogs] = useState<string[]>([]);
  const [variables, setVariables] = useState<VariableState[]>([]);
  const [isWaitingForInput, setIsWaitingForInput] = useState(false);
  const [inputPrompt, setInputPrompt] = useState("");
  const [pendingInputTarget, setPendingInputTarget] = useState<string | null>(null);
  
  // Simulation execution context state machine
  const [executionState, setExecutionState] = useState<{
    nextLineIndex: number;
    lines: string[];
    localVariables: { [key: string]: any };
  } | null>(null);

  // --- AI integration States ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);

  const activeLesson = LESSONS[activeLessonIdx] || LESSONS[0];

  // Helper sync to local storage
  useEffect(() => {
    localStorage.setItem("pyGameDev_completed", JSON.stringify(completedLessonIds));
  }, [completedLessonIds]);

  useEffect(() => {
    localStorage.setItem("pyGameDev_activeIdx", activeLessonIdx.toString());
  }, [activeLessonIdx]);

  useEffect(() => {
    localStorage.setItem("pyGameDev_streak", streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem("pyGameDev_submissions", totalSubmissions.toString());
  }, [totalSubmissions]);

  // Load starter code for initial selected lesson
  useEffect(() => {
    setCode(activeLesson.startingCode);
    setEvaluationResult(null);
    setLogs([
      `[SYSTEM] Unlocked environment for ${activeLesson.title}`,
      `[SYSTEM] Sandbox ready. Modify code inside editor and launch run.`
    ]);
    setVariables([]);
    setIsWaitingForInput(false);
    setPendingInputTarget(null);
    setExecutionState(null);
  }, [activeLessonIdx]);

  // --- Python Expression Emulator (JavaScript parsing core) ---
  const handleClearLogs = () => {
    setLogs([]);
    setVariables([]);
    setIsWaitingForInput(false);
    setPendingInputTarget(null);
    setExecutionState(null);
  };

  const handleResetCode = () => {
    setCode(activeLesson.startingCode);
  };

  const startLocalSimulation = () => {
    setIsWaitingForInput(false);
    setPendingInputTarget(null);
    
    const preparedLogs = [
      `>>> Running ${activeLesson.id}.py...`,
      `[SYSTEM] Booting interactive compiler thread...`
    ];
    setLogs(preparedLogs);

    const initialVars: { [key: string]: any } = {};
    const lines = code.split("\n");

    executeSimulatorStep(0, lines, initialVars, preparedLogs);
  };

  // Step-by-step simulator compiler state loop
  const executeSimulatorStep = (
    startIndex: number,
    lines: string[],
    currentVars: { [key: string]: any },
    accumulatedLogs: string[]
  ) => {
    let localVars = { ...currentVars };
    let currentLogs = [...accumulatedLogs];
    let idx = startIndex;

    while (idx < lines.length) {
      const originalLine = lines[idx];
      const line = originalLine.trim();

      // Skip blank lines or full comments
      if (!line || line.startsWith("#")) {
        idx++;
        continue;
      }

      // 1. Check for basic print statement
      // print("Text", variable) or print(variable) or print("simple string")
      if (line.startsWith("print(") && line.endsWith(")")) {
        const rawContent = line.slice(6, -1).trim();
        
        // Parse segments split by comma while respecting quoted strings
        const segments: string[] = [];
        let curSegment = "";
        let inQuote = false;
        let quoteChar = "";

        for (let i = 0; i < rawContent.length; i++) {
          const char = rawContent[i];
          if ((char === '"' || char === "'") && (i === 0 || rawContent[i - 1] !== "\\")) {
            if (!inQuote) {
              inQuote = true;
              quoteChar = char;
            } else if (char === quoteChar) {
              inQuote = false;
            }
          }
          if (char === "," && !inQuote) {
            segments.push(curSegment.trim());
            curSegment = "";
          } else {
            curSegment += char;
          }
        }
        if (curSegment) {
          segments.push(curSegment.trim());
        }

        const evaluatedSegments = segments.map((seg) => {
          // Check if string literal
          if (
            (seg.startsWith('"') && seg.endsWith('"')) ||
            (seg.startsWith("'") && seg.endsWith("'"))
          ) {
            return seg.slice(1, -1);
          }
          
          // Check if numeric expression or resolved variable
          if (localVars[seg] !== undefined) {
            if (typeof localVars[seg] === "object") {
              return JSON.stringify(localVars[seg]);
            }
            return String(localVars[seg]);
          }

          // Evaluate simple arithmetic like timer - 1
          if (/[+\-*/]/.test(seg)) {
            try {
              // Substitute variables
              let sanitizedSeg = seg;
              for (const [k, v] of Object.entries(localVars)) {
                if (typeof v === "number") {
                  sanitizedSeg = sanitizedSeg.replace(new RegExp(`\\b${k}\\b`, "g"), String(v));
                }
              }
              // evaluate simple arithmetic safely
              // eslint-disable-next-line no-eval
              const calculated = Function(`"use strict"; return (${sanitizedSeg})`)();
              return String(calculated);
            } catch (e) {
              return seg;
            }
          }

          return seg;
        });

        currentLogs.push(evaluatedSegments.join(" "));
        idx++;
        continue;
      }

      // 2. Check for while loops countdown sequence simulation (Lesson 4)
      if (line.startsWith("while ") && line.endsWith(":")) {
        const cond = line.slice(6, -1).trim(); // e.g. "timer > 0"
        
        // If it's a simple variable timer check, loop execute it
        if (cond.includes("timer > 0")) {
          let loopSafety = 0;
          let timerVal = localVars["timer"] !== undefined ? Number(localVars["timer"]) : 5;
          
          while (timerVal > 0 && loopSafety < 100) {
            currentLogs.push(`Time remaining: ${timerVal}`);
            timerVal--;
            localVars["timer"] = timerVal;
            loopSafety++;
          }
          idx++; // Skip to evaluation block done
          continue;
        }
      }

      // 3. Simple IF checks based on game conditions (Lesson 3)
      if (line.startsWith("if ") && line.endsWith(":")) {
        const cond = line.slice(3, -1).trim(); // e.g., "enemy_health <= 0"
        
        // Resolve simple conditional
        let conditionTrue = false;
        if (cond.includes("enemy_health <= 0")) {
          const healthVal = localVars["enemy_health"] !== undefined ? Number(localVars["enemy_health"]) : 45;
          conditionTrue = healthVal <= 0;
        }

        // Search for blocks under indentation
        let foundElse = false;
        let ifBlockLines: string[] = [];
        let elseBlockLines: string[] = [];

        // Check subsequent lines
        let lookAhead = idx + 1;
        while (lookAhead < lines.length) {
          const aheadLine = lines[lookAhead];
          const aheadTrim = aheadLine.trim();

          if (!aheadTrim) {
            lookAhead++;
            continue;
          }

          if (aheadLine.startsWith("else:") || aheadLine.startsWith("else :")) {
            foundElse = true;
            lookAhead++;
            continue;
          }

          // If indented (starts with spaces)
          if (aheadLine.startsWith("    ") || aheadLine.startsWith("\t")) {
            if (foundElse) {
              elseBlockLines.push(aheadTrim);
            } else {
              ifBlockLines.push(aheadTrim);
            }
            lookAhead++;
          } else {
            break;
          }
        }

        // Execute correct branch
        const targetBlocks = conditionTrue ? ifBlockLines : elseBlockLines;
        targetBlocks.forEach((blockLine) => {
          if (blockLine.startsWith("print(") && blockLine.endsWith(")")) {
            const raw = blockLine.slice(6, -1).trim();
            if (raw.startsWith('"') && raw.endsWith('"')) {
              currentLogs.push(raw.slice(1, -1));
            } else if (raw.startsWith("'") && raw.endsWith("'")) {
              currentLogs.push(raw.slice(1, -1));
            } else {
              currentLogs.push(String(localVars[raw] ?? raw));
            }
          }
        });

        idx = lookAhead;
        continue;
      }

      // Skip indented lines that are handled within conditions or loops
      if (originalLine.startsWith("    ") || originalLine.startsWith("\t")) {
        idx++;
        continue;
      }

      // 4. Check for variable declarations and mathematical assignments
      // e.g. player_name = "Arthur", subclass = input(...), health = 100, etc.
      const matchAssign = line.match(/^([a-zA-Z_]\w*)\s*=\s*(.*)$/);
      if (matchAssign) {
        const varName = matchAssign[1];
        const rightHand = matchAssign[2].trim();

        // Check if right hand is input statement: input("Choose magic:")
        if (rightHand.startsWith("input(") && rightHand.endsWith(")")) {
          let promptStr = rightHand.slice(6, -1).trim();
          if (
            (promptStr.startsWith('"') && promptStr.endsWith('"')) ||
            (promptStr.startsWith("'") && promptStr.endsWith("'"))
          ) {
            promptStr = promptStr.slice(1, -1);
          }

          // Pause state execution loop
          setIsWaitingForInput(true);
          setInputPrompt(promptStr || "Enter input: ");
          setPendingInputTarget(varName);

          // Save variables to visual scope so players see current values before halt
          syncInspectScope(localVars);
          setLogs(currentLogs);
          
          // Store state machine to resume after player prompts
          setExecutionState({
            nextLineIndex: idx + 1,
            lines,
            localVariables: localVars,
          });
          return;
        }

        // Check if simple string assignment
        if (
          (rightHand.startsWith('"') && rightHand.endsWith('"')) ||
          (rightHand.startsWith("'") && rightHand.endsWith("'"))
        ) {
          localVars[varName] = rightHand.slice(1, -1);
        }
        // Check if list assignment like inventory = ["sword", "shield"]
        else if (rightHand.startsWith("[") && rightHand.endsWith("]")) {
          try {
            const elements = rightHand.slice(1, -1).split(",").map(e => {
              const cleaned = e.trim();
              if (cleaned.startsWith('"') || cleaned.startsWith("'")) {
                return cleaned.slice(1, -1);
              }
              return Number(cleaned) || cleaned;
            });
            localVars[varName] = elements;
          } catch {
            localVars[varName] = rightHand;
          }
        }
        // Check numeric calculation arithmetic
        else {
          try {
            // Check if arithmetic uses existing variables (e.g. timer = timer - 1)
            let parsedExpr = rightHand;
            for (const [k, v] of Object.entries(localVars)) {
              if (typeof v === "number") {
                parsedExpr = parsedExpr.replace(new RegExp(`\\b${k}\\b`, "g"), String(v));
              }
            }
            // Evaluate expression
            // eslint-disable-next-line no-eval
            const evaluated = Function(`"use strict"; return (${parsedExpr})`)();
            localVars[varName] = typeof evaluated === "number" ? evaluated : rightHand;
          } catch {
            localVars[varName] = rightHand;
          }
        }

        idx++;
        continue;
      }

      // 5. Append values to list operation: inventory.append("potion")
      const matchAppend = line.match(/^([a-zA-Z_]\w*)\.append\((.*)\)$/);
      if (matchAppend) {
        const lstName = matchAppend[1];
        let valToAppend = matchAppend[2].trim();
        if (
          (valToAppend.startsWith('"') && valToAppend.endsWith('"')) ||
          (valToAppend.startsWith("'") && valToAppend.endsWith("'"))
        ) {
          valToAppend = valToAppend.slice(1, -1);
        }

        if (Array.isArray(localVars[lstName])) {
          localVars[lstName] = [...localVars[lstName], valToAppend];
        }
        idx++;
        continue;
      }

      // If unrecognized, skip to next line to avoid crashing
      idx++;
    }

    // Finished execution of all lines
    currentLogs.push("[SYSTEM] Script execution finished successfully.");
    setLogs(currentLogs);
    syncInspectScope(localVars);
    setExecutionState(null);
  };

  // Convert key/values into the visual Memory inspect list
  const syncInspectScope = (localVars: { [key: string]: any }) => {
    const debugArray: VariableState[] = Object.entries(localVars).map(([key, val]) => {
      let typeStr: string = typeof val;
      if (Array.isArray(val)) {
        typeStr = "list";
      } else if (Number.isInteger(val)) {
        typeStr = "int";
      } else if (typeof val === "number") {
        typeStr = "float";
      } else if (typeof val === "string") {
        typeStr = "str";
      }
      return {
        name: key,
        value: typeof val === "object" ? val.join(", ") : val,
        type: typeStr,
      };
    });
    setVariables(debugArray);
  };

  // Trigger when player submits user text from terminal input
  const handleTerminalInputSubmit = (text: string) => {
    if (!executionState || !pendingInputTarget) return;

    // Log the user's input print
    const nextLogs = [...logs, `>>> Entered: ${text}`];
    setLogs(nextLogs);

    // Bind entered value to variable
    const nextVars = { ...executionState.localVariables };
    // Auto-detect number conversion if applicable
    const numVal = Number(text);
    nextVars[pendingInputTarget] = isNaN(numVal) || text.trim() === "" ? text : numVal;

    setIsWaitingForInput(false);
    setPendingInputTarget(null);

    // Resume execution state
    executeSimulatorStep(executionState.nextLineIndex, executionState.lines, nextVars, nextLogs);
  };

  // --- AI Integrations: chat and reviews ---
  const handleSendMessageToCoach = async (text: string) => {
    if (!text.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: chatMessages,
          currentLesson: activeLesson,
          codeContext: code,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to contact backend server. Please verify your internet connection!");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: "msg-coach-" + Date.now(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString(),
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (e: any) {
      const errMsg: ChatMessage = {
        id: "msg-err-" + Date.now(),
        role: "assistant",
        content: `Error: ${e.message || "I encountered an error trying to process that."} Please check if your GEMINI_API_KEY is configured in Settings > Secrets.`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setChatMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Ask standard helper question from floating labels
  const handleSelectQuickAction = (questionText: string) => {
    handleSendMessageToCoach(questionText);
  };

  // Submit code to Coach Py (AI Review server)
  const handleAIReviewSubmit = async () => {
    if (!code.trim() || isEvaluating) return;

    setIsEvaluating(true);
    setTotalSubmissions((prev) => prev + 1);

    try {
      const response = await fetch("/api/evaluate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          lessonId: activeLesson.id,
          lessonTitle: activeLesson.title,
          lessonTaskDescription: activeLesson.taskDescription,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to evaluate code on the server.");
      }

      const evalData = await response.json();
      setEvaluationResult(evalData);

      // Print simulated stdout results to terminal automatically
      const newLogs = [
        ...logs,
        `>>> Submitting code for review...`,
        `[SYSTEM] Reviewing constraints for: ${activeLesson.title}`,
        evalData.consoleOutputSimulated 
          ? `[SIMULATED TERMINAL OUTPUT]:\n${evalData.consoleOutputSimulated}`
          : `[SYSTEM] Task evaluated.`
      ];
      setLogs(newLogs);

      // If review is success, record completion status & increment streak/unlocked
      if (evalData.success) {
        if (!completedLessonIds.includes(activeLesson.id)) {
          setCompletedLessonIds((prev) => [...prev, activeLesson.id]);
          setStreak((prev) => prev + 1);
        }

        // Welcome next lesson guide with Coach Py
        const congratulatoryMessage = `Wow! Excellent work. You passed the code validation for "${activeLesson.title}"! 🎉
Here is my evaluation:
"${evalData.feedback}"

Would you like to review the next concept or build games with me? Let me know! `;
        setChatMessages((prev) => [
          ...prev,
          {
            id: "msg-eval-" + Date.now(),
            role: "assistant",
            content: congratulatoryMessage,
            timestamp: new Date().toLocaleTimeString(),
          }
        ]);
      } else {
        // Encourage them in chat
        setChatMessages((prev) => [
          ...prev,
          {
            id: "msg-eval-" + Date.now(),
            role: "assistant",
            content: `I've analyzed your challenge in the debugger! There are a few things we can adjust. Let's look over the feedback below and tweak our logic together! 🐍`,
            timestamp: new Date().toLocaleTimeString(),
          }
        ]);
      }

    } catch (e: any) {
      setLogs((prev) => [
        ...prev,
        `[ERROR] Server evaluation failed. Error details: ${e.message || "An unexpected error occurred."}`
      ]);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Navigations
  const handleSelectLesson = (idx: number) => {
    setActiveLessonIdx(idx);
  };

  // Unlocking Rank badges based on completed numbers
  const getBadgeRank = () => {
    const done = completedLessonIds.length;
    if (done >= 9) return { title: "Elite Game Architect", icon: "🧙‍♂️" };
    if (done >= 6) return { title: "Python Game Developer", icon: "🎮" };
    if (done >= 3) return { title: "Variables Conjurer", icon: "🛡️" };
    return { title: "Apprentice Coder", icon: "🚀" };
  };

  const rank = getBadgeRank();

  return (
    <div id="app-container" className="w-full min-h-screen bg-[#0B0E14] text-[#E2E8F0] font-sans flex flex-col justify-start">
      
      {/* 1. Header with branding & Status Tracker */}
      <header className="bg-[#151921] border-b border-[#2D3748] py-4 px-6 md:px-8 select-none shrink-0 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          
          {/* Brand Name & Developer title */}
          <div className="flex items-center gap-3">
            <span className="text-3xl">🐍</span>
            <div>
              <h1 className="font-display font-bold text-lg md:text-xl text-[#E2E8F0] tracking-tight flex items-center gap-2">
                Python Game Dev Mentor
                <span className="p-1 px-2.5 text-[10px] bg-[#6366F1]/15 border border-[#6366F1]/30 text-[#6366F1] font-bold rounded-full">
                  COACH PY
                </span>
              </h1>
              <p className="text-xs text-[#718096] font-sans mt-0.5">Teach python step-by-step through interactive gameplay</p>
            </div>
          </div>

          {/* Gamified Statistics panel */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6AD55]/5 text-[#F6AD55] rounded-xl border border-[#F6AD55]/15">
              <Flame className="w-4 h-4 text-[#F6AD55] fill-[#F6AD55]" />
              <span>Streak: <b>{streak} Days</b></span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#68D391]/5 text-[#68D391] rounded-xl border border-[#68D391]/15">
              <CheckCircle className="w-4 h-4 text-[#68D391]" />
              <span>Lessons: <b>{completedLessonIds.length}/{LESSONS.length}</b></span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#6366F1]/5 text-[#CBD5E0] rounded-xl border border-[#6366F1]/15">
              <span className="text-sm">{rank.icon}</span>
              <span>Class Rank: <b>{rank.title}</b></span>
            </div>

            <div className="text-[#2D3748] font-semibold px-1 hidden md:inline">
              |
            </div>

            <span className="text-[11px] text-[#718096] font-mono hidden md:inline bg-[#0B0E14] px-2 py-1 rounded border border-[#2D3748]">
              UTC: 2026-06-04
            </span>
          </div>

        </div>
      </header>

      {/* 2. Main Play space split blocks */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8 flex flex-col lg:flex-row gap-6 h-auto min-h-0">
        
        {/* LEFT COLUMN: Curriculum scroll list */}
        <section className="w-full lg:w-72 shrink-0 flex flex-col gap-4 max-h-[400px] lg:max-h-[90vh] overflow-y-auto">
          <div className="flex items-center gap-1.5 pb-1 select-none">
            <BookOpen className="w-4 h-4 text-[#6366F1]" />
            <h2 className="font-display font-bold text-xs uppercase tracking-wider text-[#718096]">
              Python Lessons & Milestones
            </h2>
          </div>

          <div className="flex flex-col gap-3.5 pr-1 overflow-y-auto">
            {LESSONS.map((l, index) => (
              <LessonCard
                key={l.id}
                lesson={l}
                isActive={activeLessonIdx === index}
                isCompleted={completedLessonIds.includes(l.id)}
                onSelect={() => handleSelectLesson(index)}
              />
            ))}
          </div>
        </section>

        {/* MIDDLE COLUMN: Lesson Objectives details, task instruction Prompt & Editor Workspace */}
        <section className="flex-1 flex flex-col gap-6">
          
          {/* Active Lesson objectives prompt */}
          <div className="bg-[#151921] p-5 rounded-xl border border-[#2D3748] flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between gap-4 select-none">
              <span className="text-[10px] font-bold text-[#718096] uppercase tracking-widest font-mono">
                Active Assignment Target
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 bg-[#0B0E14] text-[#CBD5E0] rounded-full border border-[#2D3748]">
                {activeLessonIdx + 1} of {LESSONS.length}
              </span>
            </div>

            <h2 className="font-display font-bold text-xl text-white tracking-tight">
              {activeLesson.title}
            </h2>

            <p className="text-xs text-[#CBD5E0]/90 leading-relaxed font-sans">
              {activeLesson.description}
            </p>

            {/* Task challenge card */}
            <div className="bg-[#0B0E14] border-l-4 border-l-[#F6AD55] border-[#2D3748] rounded-r-lg p-4 mt-1 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[#F6AD55] font-bold text-xs select-none">
                <Award className="w-4 h-4 text-[#F6AD55]" />
                <span>Mentorship Practice Task:</span>
              </div>
              <p className="text-[12px] text-[#E2E8F0] font-medium leading-relaxed font-sans select-text">
                {activeLesson.taskDescription}
              </p>
            </div>

            {/* Coach tips */}
            <div className="flex items-start gap-2 mt-1 select-none text-[11px] text-[#A0AEC0] leading-relaxed italic">
              <AlertCircle className="w-4 h-4 text-[#F6AD55] shrink-0 mt-0.5" />
              <span><b>Coach Tip:</b> {activeLesson.tips}</span>
            </div>
          </div>

          {/* Code Workspace Editor Card */}
          <div className="flex-1 min-h-[420px]" id="editor-module-card">
            <CodeWorkspace
              lesson={activeLesson}
              code={code}
              onChangeCode={setCode}
              onSimulateRun={startLocalSimulation}
              onAIReview={handleAIReviewSubmit}
              isEvaluating={isEvaluating}
              isResetting={false}
              onResetCode={handleResetCode}
            />
          </div>

        </section>

        {/* RIGHT COLUMN: Terminal stream output and Mentor Coach chat portal */}
        <section className="w-full lg:w-96 flex flex-col gap-6 shrink-0 lg:max-h-[105vh]">
          
          {/* Python simulated terminal panel */}
          <div className="flex-1 min-h-[300px]">
            <PythonTerminal
              logs={logs}
              variables={variables}
              isWaitingForInput={isWaitingForInput}
              inputPrompt={inputPrompt}
              onSendInput={handleTerminalInputSubmit}
              onClearLogs={handleClearLogs}
              evaluationResult={evaluationResult}
            />
          </div>

          {/* AI Advisor Chat channel */}
          <div className="h-[430px] shrink-0" id="assistant-chat-panel">
            <CoachChat
              messages={chatMessages}
              onSendMessage={handleSendMessageToCoach}
              isLoading={isChatLoading}
              onSelectQuickAction={handleSelectQuickAction}
              currentLessonTitle={activeLesson.title}
            />
          </div>

        </section>

      </main>

      {/* Footer footer layout boundaries credits */}
      <footer className="bg-[#151921] border-t border-[#2D3748] py-5 px-6 shrink-0 select-none text-center text-[#718096] text-[11px] font-mono mt-8">
        <p>Python Game Dev Mentor IDE &copy; 2026-06-04 • Built for Beginners</p>
      </footer>

    </div>
  );
}
