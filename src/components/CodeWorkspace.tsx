import React, { useState, useEffect } from "react";
import { Play, Sparkles, RefreshCw, Undo2, Code, HelpCircle } from "lucide-react";
import { Lesson } from "../types";

interface CodeWorkspaceProps {
  lesson: Lesson;
  code: string;
  onChangeCode: (newCode: string) => void;
  onSimulateRun: () => void;
  onAIReview: () => void;
  isEvaluating: boolean;
  isResetting: boolean;
  onResetCode: () => void;
}

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({
  lesson,
  code,
  onChangeCode,
  onSimulateRun,
  onAIReview,
  isEvaluating,
  isResetting,
  onResetCode,
}) => {
  const lineCount = code.split("\n").length;
  const lineNumbers = Array.from({ length: Math.max(12, lineCount) }, (_, i) => i + 1);

  return (
    <div className="w-full flex flex-col h-full bg-[#151921] rounded-xl border border-[#2D3748] overflow-hidden font-mono shadow-2xl relative min-h-[420px]">
      
      {/* Editor top headers */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1A202C] border-b border-[#2D3748] shrink-0 select-none">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-[#6366F1]" />
          <span className="text-xs font-semibold text-[#CBD5E0]">workspace_compiler.py</span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onResetCode}
            className="flex items-center gap-1.5 text-[10px] bg-[#0B0E14] text-[#A0AEC0] hover:text-white px-2.5 py-1 rounded border border-[#2D3748] hover:border-[#4A5568] transition cursor-pointer"
            title="Reset to default task starting code"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Reset
          </button>
          <span className="text-[10px] text-[#4A5568] font-bold uppercase tracking-wider">Python 3</span>
        </div>
      </div>

      {/* Editor Body Textarea panel with custom layout numbers */}
      <div className="flex-1 flex overflow-hidden min-h-[220px]">
        {/* Line indices numbers rail */}
        <div className="w-10 bg-[#1A202C] border-r border-[#2D3748] py-3 text-right pr-2 text-[10.5px] text-[#4A5568] font-medium select-none flex flex-col">
          {lineNumbers.map((num) => (
            <div key={num} className="h-5 flex items-center justify-end">
              {num}
            </div>
          ))}
        </div>

        {/* Standard Editor pane */}
        <textarea
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          className="flex-1 p-3 bg-[#0B0E14] text-[#E2E8F0] font-mono text-xs leading-5 focus:outline-none focus:ring-0 resize-none overflow-y-auto whitespace-pre h-auto min-h-full font-medium"
          placeholder="# Write your Python code here..."
          spellCheck={false}
        />
      </div>

      {/* Execution controls and triggers */}
      <div className="p-3 bg-[#1A202C] border-t border-[#2D3748] shrink-0 flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
        
        {/* Info label */}
        <div className="text-[10.5px] text-[#718096] font-sans flex items-center gap-1.5 leading-none">
          <HelpCircle className="w-3.5 h-3.5 text-[#4A5568]" />
          <span>Simulate locally or submit to Coach Py for verification review.</span>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 font-sans self-end sm:self-auto">
          {/* Simulate Run button */}
          <button
            id="btn-simulate-run"
            onClick={onSimulateRun}
            className="flex items-center gap-2 bg-[#2D3748] hover:bg-[#3B4A60] text-white px-3.5 py-2 rounded text-xs font-semibold border border-[#4A5568] transition cursor-pointer active:scale-98"
          >
            <Play className="w-3.5 h-3.5 text-[#68D391] fill-[#68D391]" />
            Simulate Run
          </button>

          {/* AI Check evaluation button */}
          <button
            id="btn-verify-task"
            onClick={onAIReview}
            disabled={isEvaluating}
            className="flex items-center gap-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white px-4 py-2 rounded text-xs font-bold shadow-sm transition cursor-pointer active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isEvaluating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Evaluating...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-white/90 animate-pulse" />
                Submit to Coach Py
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
};
