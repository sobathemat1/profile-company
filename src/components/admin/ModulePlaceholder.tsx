import Link from "next/link";

export function ModulePlaceholder({
  title,
  description,
  sprint,
  items,
}: {
  title: string;
  description: string;
  sprint: string;
  items: string[];
}) {
  return (
    <div className="flex flex-col gap-6 max-w-[900px]">
      <div className="border-b border-sh-border-strong pb-4 flex items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-[4px] bg-[#ede9fe] px-2 py-0.5 font-mono text-[11px] font-bold text-sh-purple mb-2">
            {sprint}
          </span>
          <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
            {title}
          </h1>
          <p className="text-[13px] text-sh-muted mt-1">{description}</p>
        </div>
        <Link
          href="/admin"
          className="h-[36px] inline-flex items-center rounded-[4px] border border-sh-border-strong bg-sh-white px-3.5 text-[13px] font-semibold text-sh-ink hover:bg-sh-pajamas shrink-0"
        >
          ← Overview
        </Link>
      </div>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-3">
        <h2 className="text-[14px] font-bold text-sh-ink">
          Cakupan Fitur yang Disiapkan
        </h2>
        <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[13px] text-sh-muted">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
