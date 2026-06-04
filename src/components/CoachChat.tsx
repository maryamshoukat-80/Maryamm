import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, User, RefreshCw, HelpCircle } from "lucide-react";
import { ChatMessage } from "../types";

interface CoachChatProps {
  messages: ChatMessage[];
  onSendMessage: (msg: string) => void;
  isLoading: boolean;
  onSelectQuickAction: (actionText: string) => void;
  currentLessonTitle: string;
}

export const CoachChat: React.FC<CoachChatProps> = ({
  messages,
  onSendMessage,
  isLoading,
  onSelectQuickAction,
  currentLessonTitle,
}) => {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText("");
  };

  const handleQuickAction = (text: string) => {
    if (isLoading) return;
    onSelectQuickAction(text);
  };

  const currentMentorMessage = messages[messages.length - 1];

  return (
    <div className="flex flex-col h-full bg-[#151921] text-[#E2E8F0] rounded-xl border border-[#2D3748] overflow-hidden shadow-2xl min-h-[420px]">
      
      {/* Mentor Header */}
      <div className="bg-[#1A202C] border-b border-[#2D3748] p-4 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full bg-[#0B0E14] border-2 border-[#2D3748] flex items-center justify-center text-xl overflow-hidden shrink-0">
            🐍
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#68D391] rounded-full border-2 border-[#0B0E14]" />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-tight text-white flex items-center gap-1.5">
              Coach Py
              <Sparkles className="w-3.5 h-3.5 text-[#F6AD55] fill-[#F6AD55] animate-pulse" />
            </h3>
            <p className="text-[10px] text-[#718096]">Expert Game & AI Instructor</p>
          </div>
        </div>
        <span className="text-[10px] px-2.5 py-1 bg-[#0B0E14] text-[#CBD5E0] rounded-full font-medium border border-[#2D3748]">
          In-Class Mentor
        </span>
      </div>

      {/* Messages Sandbox container */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[380px] lg:max-h-none bg-[#151921]">
        
        {/* Welcome Coach Greeting */}
        <div className="flex gap-2.5 max-w-[85%] text-xs">
          <div className="w-7 h-7 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-sm shrink-0">
            🐍
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-[#718096]">Coach Py</span>
            <div className="bg-[#1A202C] text-[#CBD5E0] p-3 rounded-2xl rounded-tl-none border border-[#2D3748] shadow-sm leading-relaxed font-sans">
              Welcome to the team! I'm your game development coach. Programming isn't about memorizing dry equations, it's about making worlds come alive! 🎮
              <br /><br />
              We'll write actual clean code step-by-step. What do you say, ready to tackle <b>{currentLessonTitle}</b>?
            </div>
          </div>
        </div>

        {/* Historic message streams */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 max-w-[85%] text-xs ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 border ${
                msg.role === "user"
                  ? "bg-[#2D3748] text-white border-[#4A5568]"
                  : "bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/20"
              }`}
            >
              {msg.role === "user" ? (
                <User className="w-3.5 h-3.5" />
              ) : (
                "🐍"
              )}
            </div>
            
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold text-[#718096] px-1">
                {msg.role === "user" ? "You" : "Coach Py"}
              </span>
              <div
                className={`p-3 rounded-2xl leading-relaxed font-sans shadow-sm whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-[#6366F1]/15 text-white rounded-tr-none border border-[#6366F1]/30"
                    : "bg-[#1A202C] text-[#CBD5E0] rounded-tl-none border border-[#2D3748]"
                }`}
              >
                {msg.content}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2.5 max-w-[85%] text-xs">
            <div className="w-7 h-7 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-sm shrink-0">
              🐍
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold text-[#718096]">Coach Py</span>
              <div className="bg-[#1A202C] text-[#718096] p-3 rounded-2xl rounded-tl-none border border-[#2D3748] flex items-center gap-1.5 font-sans leading-none">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#6366F1]" />
                <span>Coach is thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action prompts scaffold */}
      <div className="px-4 py-2 bg-[#1A202C] border-t border-[#2D3748] shrink-0 flex flex-wrap gap-1.5">
        <button
          onClick={() => handleQuickAction("Can you explain this concept in another way with an example?")}
          disabled={isLoading}
          className="text-[10px] bg-[#0B0E14] hover:bg-[#1A202C] border border-[#2D3748] text-[#CBD5E0] font-medium px-2 py-1.5 rounded-lg transition shrink-0 cursor-pointer disabled:opacity-55"
        >
          💡 Explain Lesson
        </button>
        <button
          onClick={() => handleQuickAction("Can you give me a progressive hint to solve this lesson's task?")}
          disabled={isLoading}
          className="text-[10px] bg-[#0B0E14] hover:bg-[#1A202C] border border-[#2D3748] text-[#CBD5E0] font-medium px-2 py-1.5 rounded-lg transition shrink-0 cursor-pointer disabled:opacity-55"
        >
          🔍 Reveal Hint
        </button>
        <button
          onClick={() => handleQuickAction("How is this lesson used when building high-level games and AI engines?")}
          disabled={isLoading}
          className="text-[10px] bg-[#0B0E14] hover:bg-[#1A202C] border border-[#2D3748] text-[#CBD5E0] font-medium px-2 py-1.5 rounded-lg transition shrink-0 cursor-pointer disabled:opacity-55"
        >
          🎮 Game Use-Case
        </button>
      </div>

      {/* Input textbox bar */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-[#2D3748] shrink-0 bg-[#1A202C] flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder="Ask Coach Py a question..."
          className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-[#2D3748] bg-[#0B0E14] text-[#E2E8F0] placeholder-[#718096] focus:outline-none focus:border-[#6366F1] transition"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="px-3.5 rounded-xl bg-[#6366F1] hover:bg-[#4F46E5] text-white flex items-center justify-center transition cursor-pointer disabled:bg-[#151921] disabled:text-[#4A5568] disabled:border disabled:border-[#2D3748] shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
