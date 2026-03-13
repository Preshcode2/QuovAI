const MODELS = [
  "arcee-ai/trinity-large-preview",
  "z-ai/glm-4.5-air",
  "meta-llama/llama-3.3-70b-instruct",
  "cognitivecomputations/dolphin-mistral-24b",
  "google/gemini-2.0-flash",
];

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function streamWithCascade(
  messages: ChatMessage[],
  onToken: (token: string) => void,
  onDone: () => void,
  onError: (err: Error) => void,
): Promise<void> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not set");

  for (const model of MODELS) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://quov.ai",
          "X-Title": "Quov AI",
        },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
        }),
      });

      if (!res.ok || !res.body) continue;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") {
            onDone();
            return;
          }
          try {
            const parsed = JSON.parse(data);
            const token = parsed.choices?.[0]?.delta?.content;
            if (token) onToken(token);
          } catch {}
        }
      }
      onDone();
      return;
    } catch (e) {
      continue;
    }
  }
  onError(new Error("All models in cascade failed"));
}

export async function generateWithCascade(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not set");

  for (const model of MODELS) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://quov.ai",
          "X-Title": "Quov AI",
        },
        body: JSON.stringify({ model, messages, stream: false }),
      });

      if (!res.ok) continue;
      const json = await res.json();
      const content = json.choices?.[0]?.message?.content;
      if (content) return content;
    } catch (e) {
      continue;
    }
  }
  throw new Error("All models in cascade failed");
}
