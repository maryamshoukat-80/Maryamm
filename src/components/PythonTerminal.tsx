import React, { useState, useEffect, useRef } from "react";
import { Terminal, Bug, Play, Sparkles, RefreshCw, AlertTriangle } from "lucide-react";

interface VariableState {
  name: string;
  value: any;
  type: string;
}

interface PythonTerminalProps {
  logs: string[];
  variables: VariableState[];
  isWaitingForInput: boolean;
  inputPrompt: string;
  onSendInput: (val: string) => void;
  onClearLogs: () => void;
  evaluationResult: {
    success: boolean | null;
    feedback: string;
    suggestions: string[];
  } | null;
}

export const PythonTerminal: React.FC<PythonTerminalProps> = ({
  logs,
  variables,
  isWaitingForInput,
  inputPrompt,
  onSendInput,
  onClearLogs,
  evaluationResult,
}) => {
  const [inputValue, setInputValue] = useState("");
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs, isWaitingForInput]);

  useEffect(() => {
    if (isWaitingForInput) {
      inputRef.current?.focus();
    }
  }, [isWaitingForInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() && isWaitingForInput) {
      // Allow blank inputs if requested, but prevent empty enter
      onSendInput("");
      setInputValue("");
      return;
    }
    onSendInput(inputValue);
    setInputValue("");
  };

  return (
    <div className="w-full flex flex-col h-full bg-[#0B0E14] rounded-xl border border-[#2D3748] text-slate-100 overflow-hidden font-mono shadow-2xl relative min-h-[350px]">
      {/* Terminal Title Header bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#151921] border-b border-[#2D3748] shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#6366F1]" />
          <span className="text-xs font-semibold text-[#CBD5E0]">Terminal Emulator & State Inspector</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClearLogs}
            className="text-[10px] bg-[#2D3748] hover:bg-[#3B4A60] text-[#CBD5E0] px-2.5 py-1 rounded border border-[#4A5568] transition cursor-pointer"
          >
            Clear Console
          </button>
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FC8181]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#F6E05E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#68D391]" />
          </div>
        </div>
      </div>

      {/* Main Terminal and Inspector Splitscreen Panel */}
      <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[#2D3748] overflow-hidden">
        
        {/* Left Side: Live Console Stream */}
        <div className="flex-1 p-4 flex flex-col justify-between overflow-y-auto min-h-[180px] text-xs leading-relaxed max-w-full">
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-[#718096] text-xs italic py-4 flex flex-col items-center justify-center gap-2">
                <Play className="w-8 h-8 text-[#2D3748] stroke-1 animate-pulse" />
                <span>Write code in the editor and click "Simulate Run"!</span>
              </div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="whitespace-pre-wrap select-text break-words">
                  {log.startsWith(">>>") ? (
                    <span className="text-[#68D391] font-semibold">{log}</span>
                  ) : log.startsWith("[SYSTEM]") ? (
                    <span className="text-[#6366F1] font-medium">{log}</span>
                  ) : log.startsWith("[ERROR]") ? (
                    <span className="text-[#FC8181] font-medium">{log}</span>
                  ) : (
                    <span className="text-[#CBD5E0]">{log}</span>
                  )}
                </div>
              ))
            )}

            {/* Simulated interactive input prompt */}
            {isWaitingForInput && (
              <form onSubmit={handleSubmit} className="flex items-center gap-1.5 mt-2 bg-[#151921]/80 p-2 rounded border border-[#2D3748]">
                <span className="text-[#F6AD55] font-bold animate-pulse">?</span>
                <span className="text-[#CBD5E0] text-xs font-semibold">{inputPrompt || "Input requested:"}</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 bg-transparent border-none text-white focus:outline-none placeholder-[#4A5568] focus:ring-0 text-xs"
                  placeholder="Type option and press Enter..."
                  autoComplete="off"
                />
              </form>
            )}
            <div ref={terminalEndRef} />
          </div>
        </div>

        {/* Right Side: Variables Inspector */}
        <div className="w-full md:w-64 bg-[#151921]/45 p-4 shrink-0 flex flex-col overflow-y-auto max-h-[300px] md:max-h-full">
          <div className="flex items-center gap-1.5 pb-2 mb-2 border-b border-[#2D3748]">
            <Bug className="w-3.5 h-3.5 text-[#F6AD55]" />
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#718096]">Live Memory Scope</span>
          </div>

          <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
            {variables.length === 0 ? (
              <span className="text-[#4A5568] text-[11px] italic">No active Python variables detected in memory search scope.</span>
            ) : (
              variables.map((v, idx) => (
                <div key={idx} className="p-2 bg-[#0B0E14]/90 rounded border border-[#2D3748] flex flex-col gap-0.5 text-[11px]">
                  <div className="flex justify-between items-center">
                    <span className="text-[#6366F1] font-semibold truncate hover:text-[#8183F4]" title={v.name}>{v.name}</span>
                    <span className="text-[9px] px-1 bg-[#6366F1]/10 text-[#6366F1] rounded border border-[#6366F1]/20">{v.type}</span>
                  </div>
                  <span className="text-[#F6AD55] font-semibold mt-0.5 truncate select-all" title={String(v.value)}>
                    {v.type === "list" ? `[${v.value}]` : String(v.value)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* AI Mentor Review Feedback Accordion overlay if available */}
      {evaluationResult && evaluationResult.success !== null && (
        <div className={`p-4 border-t shrink-0 ${
          evaluationResult.success 
            ? "bg-[#151921]/95 border-[#2D3748] text-[#E2E8F0]" 
            : "bg-[#151921]/95 border-[#2D3748] text-[#E2E8F0]"
        }`}>
          <div className="flex items-start gap-2.5">
            <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
              evaluationResult.success ? "bg-[#68D391]/10 text-[#68D391]" : "bg-[#F6AD55]/10 text-[#F6AD55]"
            }`}>
              {evaluationResult.success ? (
                <Sparkles className="w-4 h-4 animate-bounce" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#F6AD55]" />
              )}
            </div>
            
            <div className="flex-1 text-xs">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`font-bold text-sm ${
                  evaluationResult.success ? "text-[#68D391]" : "text-[#F6AD55]"
                }`}>
                  {evaluationResult.success ? "🔥 Challenge Handled!" : "🤖 Coach Py's Review Details"}
                </span>
                <span className="text-[10px] text-[#718096]">
                  {evaluationResult.success ? "You unlocked the next step!" : "Review tips below & modify code"}
                </span>
              </div>
              <p className="text-[#CBD5E0] leading-relaxed font-sans mb-2 prose prose-invert max-w-none text-xs">
                {evaluationResult.feedback}
              </p>

              {evaluationResult.suggestions.length > 0 && (
                <div className="mt-2.5">
                  <span className="text-[9px] uppercase font-bold text-[#718096] tracking-wider">Coach Py's Suggestions:</span>
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-[#A0AEC0] font-sans text-xs">
                    {evaluationResult.suggestions.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
