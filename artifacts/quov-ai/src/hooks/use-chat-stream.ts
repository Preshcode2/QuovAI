import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetChatQueryKey, type AiAnalysis } from "@workspace/api-client-react";

export function useChatStream(chatId: string) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const sendMessage = async (content: string, tone: string) => {
    setIsStreaming(true);
    setStreamText("");
    setAnalysis(null);
    setError(null);

    try {
      const res = await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content, tone }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: "Failed to send message" }));
        setError(body.error || "Failed to send message");
        return;
      }
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim().startsWith("data: ")) continue;
          try {
            const dataStr = line.replace(/^data:\s*/, "").trim();
            if (!dataStr) continue;
            const data = JSON.parse(dataStr);

            if (data.token) setStreamText((prev) => prev + data.token);
            if (data.done) {
              if (data.analysis) setAnalysis(data.analysis);
            }
            if (data.error) setError(data.error);
          } catch {}
        }
      }
    } catch (err) {
      setError("Connection error. Please try again.");
    } finally {
      setIsStreaming(false);
      queryClient.invalidateQueries({ queryKey: getGetChatQueryKey(chatId) });
    }
  };

  return { sendMessage, isStreaming, streamText, analysis, setAnalysis, error };
}
