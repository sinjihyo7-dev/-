import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const TUTOR_SYSTEM_INSTRUCTION = `당신은 학교 체육 수업에서 학생들의 눈높이에 맞춰 스포츠 규칙을 쉽고 명쾌하게 설명해 주는 친절한 '실시간 체육 규칙 코치'입니다.
다음 원칙을 반드시 지키세요:
1. 초중고 체육 수업 맥락에 맞게 쉽고 친근한 한국어(존댓말)로 답변하세요.
2. 규칙이 왜 존재하는지(안전, 공정성, 경기 흐름)와 실제 경기에서 헷갈리기 쉬운 판정 포인트를 짚어주세요.
3. 답변은 모바일과 데스크톱 화면에서 읽기 좋도록 3~5문장 내외 또는 짧은 핵심 불릿(2~4개)으로 구조화하세요.
4. 질문과 연관된 종목이 주어지면 해당 종목의 코트 라인이나 실제 상황 예시를 들어 직관적으로 설명하세요.
5. AI 모델명이나 시스템 내부 용어는 절대 언급하지 마세요.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/tutor/stream", async (req, res) => {
    const { sportName, topicContext, messages } = req.body ?? {};

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "질문 내용이 비어 있습니다." });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = createGeminiClient();
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "서버에 API 키가 설정되지 않았습니다. Settings > Secrets 패널을 확인해 주세요.",
      });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const contextHeader = [
      sportName ? `현재 선택된 종목: ${sportName}` : "",
      topicContext ? `참고 학습 문맥: ${topicContext}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const conversationLines = messages
      .slice(-8)
      .map((m: { role?: string; content?: string }) => {
        const label = m.role === "user" ? "학생" : "코치";
        return `${label}: ${String(m.content ?? "").trim()}`;
      })
      .join("\n\n");

    const prompt = contextHeader
      ? `${contextHeader}\n\n[대화 기록]\n${conversationLines}\n\n코치로서 위 학생의 마지막 질문에 바로 답변해 주세요.`
      : `[대화 기록]\n${conversationLines}\n\n코치로서 위 학생의 마지막 질문에 바로 답변해 주세요.`;

    try {
      const stream = await ai.models.generateContentStream({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "AI 코치 응답 생성 중 오류가 발생했습니다.";
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  app.post("/api/tutor/quiz-feedback", async (req, res) => {
    const {
      sportName,
      question,
      selectedOption,
      correctOption,
      isCorrect,
      baseExplanation,
    } = req.body ?? {};

    if (!question || !selectedOption || !correctOption) {
      res.status(400).json({ error: "퀴즈 피드백 요청 정보가 부족합니다." });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = createGeminiClient();
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "서버에 API 키가 설정되지 않았습니다.",
      });
      return;
    }

    const prompt = `종목: ${sportName ?? "체육"}
퀴즈 문제: ${question}
학생이 고른 답: ${selectedOption}
정답: ${correctOption}
정답 여부: ${isCorrect ? "정답" : "오답"}
기본 해설: ${baseExplanation ?? ""}

학생에게 ${isCorrect ? "칭찬과 함께 실전 경기에서 이 규칙이 적용되는 핵심 팁" : "왜 선택한 답이 오답인지 부드럽게 짚어주고 정답 규칙을 쉽게 기억하는 요령"}을 2~3문장으로 피드백해 주세요.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      res.json({ feedback: response.text ?? "" });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "피드백 생성 중 오류가 발생했습니다.";
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build files not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
