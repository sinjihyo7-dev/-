import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Send, Trash2 } from "lucide-react";
import { SPORTS_DATA, SPORTS_MAP } from "../data/sportsData";
import type { ChatMessage, SportId } from "../types/sports";

interface AITutorPanelProps {
  selectedSport: SportId;
  pendingPrompt: {
    sportId: SportId;
    prompt: string;
    context: string;
    nonce: number;
  } | null;
  onSelectSport: (sportId: SportId) => void;
  onClearPending: () => void;
  onQuestionSent: () => void;
}

export function AITutorPanel({
  selectedSport,
  pendingPrompt,
  onSelectSport,
  onClearPending,
  onQuestionSent,
}: AITutorPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "안녕하세요! 스포룰즈 실시간 AI 체육 코치입니다. 농구·배구·축구·배드민턴·야구 경기 중 헷갈리는 반칙이나 라인 판정, 전략이 있다면 편하게 물어보세요.",
      createdAt: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [topicContext, setTopicContext] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastHandledNonce = useRef<number>(0);

  const activeSport = SPORTS_MAP[selectedSport];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const sendMessage = async (
    textToSend: string,
    sportForMsg: SportId,
    ctx: string
  ) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg("");
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      sportId: sportForMsg,
      createdAt: Date.now(),
    };

    const assistantId = `assistant-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      sportId: sportForMsg,
      createdAt: Date.now() + 1,
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, placeholderAssistant]);
    setInput("");
    setIsStreaming(true);
    onQuestionSent();

    try {
      const response = await fetch("/api/tutor/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sportName: SPORTS_MAP[sportForMsg].name,
          topicContext: ctx,
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errData.error || `요청 실패 (HTTP ${response.status})`
        );
      }

      if (!response.body) {
        throw new Error("스트리밍 응답 본문을 읽을 수 없습니다.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const chunk of lines) {
          const dataLine = chunk
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine.slice(6)) as {
            text?: string;
            done?: boolean;
            error?: string;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + payload.text }
                  : m
              )
            );
          }
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "AI 코치와 연결하는 중 오류가 발생했습니다.";
      setErrorMsg(msg);
      setMessages((prev) =>
        prev.filter((m) => m.id !== assistantId || m.content.length > 0)
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.nonce !== lastHandledNonce.current) {
      lastHandledNonce.current = pendingPrompt.nonce;
      setTopicContext(pendingPrompt.context);
      void sendMessage(
        pendingPrompt.prompt,
        pendingPrompt.sportId,
        pendingPrompt.context
      );
      onClearPending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input, selectedSport, topicContext);
  };

  const handleClear = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content:
          "대화를 새로 시작했습니다. 궁금한 체육 종목의 규칙이나 심판 판정 상황을 물어보세요!",
        createdAt: Date.now(),
      },
    ]);
    setTopicContext("");
    setErrorMsg("");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Context & Quick Prompts Sidebar (4 cols) */}
      <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-slate-900">
            실시간 AI 규칙 코치
          </h1>
          <p className="text-xs leading-relaxed text-slate-500">
            종목을 선택하고 질문하면 실시간 스트리밍으로 맞춤형 규칙 피드백을 제공합니다. 질문할 때마다 +10 XP를 얻습니다.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">질문 대상 종목</p>
          <div className="flex flex-wrap gap-1.5">
            {SPORTS_DATA.map((sport) => (
              <button
                key={sport.id}
                type="button"
                onClick={() => onSelectSport(sport.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  selectedSport === sport.id
                    ? "border-sky-600 bg-sky-50 text-sky-900 font-semibold"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {sport.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-700">
            {activeSport.name} 추천 질문 바로 보내기
          </p>
          <div className="space-y-2">
            {activeSport.quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isStreaming}
                onClick={() => void sendMessage(prompt, selectedSport, "")}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs leading-relaxed text-slate-700 hover:border-sky-300 hover:bg-sky-50/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Right Chat Stream Workspace (8 cols) */}
      <section className="lg:col-span-8 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden min-h-[560px] max-h-[680px]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 bg-slate-50/70">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-900">
              {activeSport.name} 전담 코치 상담실
            </span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>실시간 스트리밍 응답</span>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            대화 초기화
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? "bg-sky-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  {msg.content || (
                    <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      코치가 답변을 정리하고 있습니다...
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">응답을 불러올 수 없습니다</p>
                <p className="mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-white p-4"
        >
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`${activeSport.name} 규칙이나 헷갈리는 판정 상황을 입력해 보세요...`}
              disabled={isStreaming}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              질문하기
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
