const CHIP_COLORS = [
  "bg-rose-200",
  "bg-amber-200",
  "bg-emerald-200",
  "bg-sky-200",
  "bg-violet-200",
  "bg-orange-200",
  "bg-lime-200",
  "bg-indigo-200",
];

type TokenChipsProps = {
  ids: number[];
  decodeToken: (id: number) => string;
};

function displayToken(token: string): string {
  return token.replace(/\n/g, "↵").replace(/\t/g, "⇥");
}

export function TokenChips({ ids, decodeToken }: TokenChipsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id, index) => (
        <span
          key={`${id}-${index}`}
          title={`Token ID: ${id}`}
          className={`${CHIP_COLORS[index % CHIP_COLORS.length]} whitespace-pre-wrap break-words rounded border border-black/5 px-1.5 py-1 font-mono text-[13px] leading-5 text-gray-900`}
        >
          {displayToken(decodeToken(id))}
        </span>
      ))}
    </div>
  );
}
