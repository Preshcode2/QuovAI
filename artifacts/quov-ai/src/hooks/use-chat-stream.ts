import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetChatQueryKey, type AiAnalysis } from "@workspace/api-client-react";

export function useChatStream(chatId: string) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const queryClient = useQueryClient();

  const sendMessage = async (content: string, tone: string) => {
    setIsStreaming(true);
    setStreamText("");
    setAnalysis(null);

    try {
      const res = await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, tone }),
      });

      if (!res.ok) throw new Error("Failed to send message");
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
          if (line.trim().startsWith("data: ")) {
            try {
              const dataStr = line.replace(/^data:\s*/, "").trim();
              if (!dataStr) continue;
              const data = JSON.parse(dataStr);
              
              if (data.token) {
                setStreamText((prev) => prev + data.token);
              }
              if (data.done && data.analysis) {
                setAnalysis(data.analysis);
              }
            } catch (e) {
              console.error("Error parsing SSE chunk:", e, line);
            }
          }
        }
      }
    } catch (error) {
      console.error("Stream error:", error);
    } finally {
      setIsStreaming(false);
      // Invalidate so the actual message gets pulled from DB
      queryClient.invalidateQueries({ queryKey: getGetChatQueryKey(chatId) });
    }
  };

  return { sendMessage, isStreaming, streamText, analysis, setAnalysis };
}
