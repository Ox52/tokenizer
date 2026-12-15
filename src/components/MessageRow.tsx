import type { ChatMessage, Role } from "../lib/chatTemplate";
import { Select, type SelectOption } from "./Select";

type MessageRowProps = {
  message: ChatMessage;
  onChange: (id: string, patch: Partial<Pick<ChatMessage, "role" | "content">>) => void;
  onRemove: (id: string) => void;
};

const ROLE_OPTIONS: SelectOption<Exclude<Role, "system">>[] = [
  { value: "user", label: "User" },
  { value: "assistant", label: "Assistant" },
];

const SYSTEM_LABEL_CLASS = "w-[150px] shrink-0 rounded-md border border-white/20 bg-black/30 px-3 py-2 text-sm font-medium text-gray-200 backdrop-blur-md";

export function MessageRow({ message, onChange, onRemove }: MessageRowProps) {
  return (
    <div className="flex items-center gap-2">
      {message.role === "system" ? (
        <div className={SYSTEM_LABEL_CLASS}>System</div>
      ) : (
        <Select
          value={message.role}
          options={ROLE_OPTIONS}
          ariaLabel="Message role"
          className="w-[150px] shrink-0"
          onChange={(role) => onChange(message.id, { role })}
        />
      )}

      <input
        value={message.content}
        onChange={(event) => onChange(message.id, { content: event.target.value })}
        placeholder="Message content"
        aria-label="Message content"
        className="min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 py-2 font-mono text-sm text-white outline-none backdrop-blur-md placeholder:text-gray-400 focus:border-white/40"
      />

      {message.role !== "system" && (
        <button
          type="button"
          onClick={() => onRemove(message.id)}
          aria-label="Remove message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/20 bg-black/30 text-lg leading-none text-white backdrop-blur-md hover:border-white/35 hover:bg-black/45"
        >
          ×
        </button>
      )}
    </div>
  );
}
