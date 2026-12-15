import { useMemo, useState } from "react";
import { MessageRow } from "./components/MessageRow";
import { Select } from "./components/Select";
import { TokenChips } from "./components/TokenChips";
import { formatChat, type ChatMessage } from "./lib/chatTemplate";
import { ENCODINGS, encodeWith, type EncodingName } from "./lib/encodings";
import "./index.css";

const INITIAL_MESSAGES: ChatMessage[] = [
  { id: "message-1", role: "system", content: "You are a helpful assistant" },
  { id: "message-2", role: "user", content: "Hello!" },
  { id: "message-3", role: "assistant", content: "" },
];

const cardClass = "rounded-lg border border-white/15 bg-white/10 p-4 shadow-lg shadow-black/20 backdrop-blur-xl";

export function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [encoding, setEncoding] = useState<EncodingName>("my-bpe");
  const [formattedPrompt, setFormattedPrompt] = useState(() => formatChat(INITIAL_MESSAGES));

  const encoded = useMemo(() => {
    const result = encodeWith(encoding, formattedPrompt);
    return {
      ids: result.ids,
      decodeToken: result.decodeToken,
      roundTripOk: result.decode(result.ids) === formattedPrompt,
    };
  }, [encoding, formattedPrompt]);

  const updateMessage = (
    id: string,
    patch: Partial<Pick<ChatMessage, "role" | "content">>,
  ) => {
    const next = messages.map((message) => (message.id === id ? { ...message, ...patch } : message));
    setMessages(next);
    setFormattedPrompt(formatChat(next));
  };

  const removeMessage = (id: string) => {
    const next = messages.filter((message) => message.id !== id);
    setMessages(next);
    setFormattedPrompt(formatChat(next));
  };

  return (
    <main className="eden-bg flex h-screen w-full items-center justify-center overflow-hidden px-6 py-4">
      <div aria-hidden="true" className="eden-glow" />
      <div aria-hidden="true" className="eden-horizon">
        <div className="eden-orb" />
      </div>
      <div className="relative z-[1] flex max-h-full w-full max-w-[1400px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-white">Tokenizer</h1>

          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-300">Encoding</span>
            <Select
              value={encoding}
              options={ENCODINGS}
              ariaLabel="Encoding"
              className="w-[230px]"
              onChange={setEncoding}
            />
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
          <section className="flex min-h-0 flex-col gap-4">
            <div className="space-y-2">
              {messages.map((message) => (
                <MessageRow
                  key={message.id}
                  message={message}
                  onChange={updateMessage}
                  onRemove={removeMessage}
                />
              ))}
            </div>

            <div className="space-y-2">
              <label htmlFor="formatted-prompt" className="block text-xs font-semibold uppercase tracking-wide text-gray-300">
                Formatted prompt
              </label>
              <textarea
                id="formatted-prompt"
                value={formattedPrompt}
                onChange={(event) => setFormattedPrompt(event.target.value)}
                className="h-[190px] w-full resize-none rounded-lg border border-white/20 bg-white/10 p-3 font-mono text-xs leading-relaxed text-gray-100 outline-none backdrop-blur-md focus:border-white/40"
              />
            </div>
          </section>

          <section className="flex min-h-0 flex-col gap-4">
            <div className={cardClass}>
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-300">Token count</div>
              <div className="mt-2 text-3xl font-semibold tabular-nums">{encoded.ids.length}</div>
            </div>

            <div className={cardClass}>
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-300">Tokens</div>
              <div className="max-h-[210px] overflow-y-auto pr-1">
                <TokenChips ids={encoded.ids} decodeToken={encoded.decodeToken} />
              </div>
            </div>

            <div className={cardClass}>
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-300">Token IDs</div>
              <div className="mt-2 max-h-[96px] overflow-y-auto break-all font-mono text-xs leading-relaxed text-gray-100">
                {encoded.ids.join(", ")}
              </div>
              <div className={`mt-3 text-xs ${encoded.roundTripOk ? "text-emerald-300" : "text-rose-300"}`}>
                Round trip: {encoded.roundTripOk ? "OK" : "mismatch"}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default App;
