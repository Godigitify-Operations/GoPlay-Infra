export type FaqItem = { question: string; answer: string };

export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="max-w-3xl border-t">
      {items.map((item) => (
        <details key={item.question} className="border-b">
          <summary className="cursor-pointer py-4 text-lg font-semibold">
            {item.question}
          </summary>
          <p className="pb-5 text-muted-foreground">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
