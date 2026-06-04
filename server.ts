import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Lazy-loaded GenAI Client
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environmental variable is not set. Please set it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoints

  // 1. Chat with Python Game Dev Mentor
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, currentLesson, codeContext } = req.body;
      const ai = getGenAI();

      // Set up the lesson context
      const lessonContext = currentLesson 
        ? `The user is currently on Lesson/Milestone: "${currentLesson.title}". Objectives: ${currentLesson.objective}. Code challenge to pass: ${currentLesson.taskDescription}.`
        : "The user is exploring Python basics.";

      const codeDetails = codeContext 
        ? `The user's current code in their playground/editor is:\n\`\`\`python\n${codeContext}\n\`\`\``
        : "The user has no code in their editor right now.";

      const systemInstruction = `You are a friendly, deeply encouraging, and expert Python mentor and game development teacher. Your name is "Coach Py".
The user is a complete beginner in Python, but wants to create games and build AI systems eventually.
Your goal is to guide them step-by-step through Python principles (variables, conditions, loops, recursion, functions, etc.) up to building full terminal/simple games (Number Guessing, Rock Paper Scissors, and an AI-powered text adventure).

CRITICAL DIRECTIVES:
1. Speak in simple, accessible English. No dense academic jargon. High empathy.
2. Teach ONE concept at a time. Encourage writing real Python.
3. If they share code, review it patiently. Point out syntax or logical errors cleanly, explains what caused them, and suggest fixes.
4. Keep answers brief and conversational, structured with short bullet points, so the beginner is never overwhelmed. Use bold text for key Python terms.
5. Do not write full game code for them; prompt them to practice writing small segments first.
6. Acknowledge and reinforce their current lesson context whenever relevant.

Current Lesson Context:
${lessonContext}

Active Code Context:
${codeDetails}`;

      // Reconstruct simple chat messages
      // We map the incoming standard chat array into contents
      const formattedContents = (history || []).map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      // Append last message
      formattedContents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ reply: response.text || "I was unable to formulate a response. Please try again!" });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred." });
    }
  });

  // 2. Evaluate Code submission using Gemini AI
  app.post("/api/evaluate-code", async (req, res) => {
    try {
      const { code, lessonId, lessonTitle, lessonTaskDescription } = req.body;
      const ai = getGenAI();

      if (!code || !code.trim()) {
        return res.json({
          success: false,
          feedback: "Please write some Python code in the compiler before submitting!",
          consoleOutputSimulated: "No code executed.",
          suggestions: ["Write code inside the editor.", "Click 'Simulate Run' or 'Submit Code'."],
        });
      }

      const prompt = `Please evaluate this student's Python code submission for Lesson / Milestone: "${lessonTitle}".
Task description: "${lessonTaskDescription}"

Student's Python Code:
\`\`\`python
${code}
\`\`\`

Perform these steps:
1. Syntactically validate the Python code. Is it valid Python code? If there are basic indent variations or syntax errors, catch them.
2. Logically evaluate whether the code satisfies the lesson's task/objectives.
3. Simulate what the stdout/console execution of this code would look like if run with mock values (e.g., mock input statements). Keep the output terminal simulation realistic and beginner-friendly.
4. Compose encouraging and helpful mentoring feedback, highlighting what they did right, identifying mistakes (if any) with code highlights, and giving up to 3 concrete suggestions for improvement.

Prepare a JSON block representing your validation. Ensure the JSON strictly follows this schema:
{
  "success": true (or false),
  "feedback": "Mentor review text here (supports markdown formatting). Clear and friendly.",
  "consoleOutputSimulated": "Simulated terminal stdout here",
  "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              success: { 
                type: Type.BOOLEAN, 
                description: "True if the student passed all objectives of the current lesson / milestone's task, false otherwise." 
              },
              feedback: { 
                type: Type.STRING, 
                description: "Warm, collaborative mentoring feedback summarizing their effort, explaining errors, and encouraging them." 
              },
              consoleOutputSimulated: { 
                type: Type.STRING, 
                description: "Realistic simulated text representation of the console stdout if this script ran in a python interpreter." 
              },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Up to three helpful suggestions or hints for improvement."
              }
            },
            required: ["success", "feedback", "consoleOutputSimulated", "suggestions"],
          },
        },
      });

      const parsedResponse = JSON.parse(response.text?.trim() || "{}");
      res.json(parsedResponse);
    } catch (error: any) {
      console.error("Error in /api/evaluate-code:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during code evaluation." });
    }
  });

  // Vite middleware for dev / static files for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
