export type Role = "system" | "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: Role;
  content: string;
};

export function formatChat(messages: readonly ChatMessage[]): string {
  const endsWithAssistant = messages[messages.length - 1]?.role === "assistant";

  const turns = messages.map((message, index) => {
    if (endsWithAssistant && index === messages.length - 1) {
      return `<|im_start|>assistant<|im_sep|>${message.content}`;
    }

    return `<|im_start|>${message.role}<|im_sep|>${message.content}<|im_end|>`;
  });

  if (endsWithAssistant) return turns.join("\n");

  return [...turns, "<|im_start|>assistant<|im_sep|>"].join("\n");
}
