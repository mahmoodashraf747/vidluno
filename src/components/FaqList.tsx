import { PlusIcon } from "./Icons";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq-list">
      {items.map((item, i) => (
        <details className="faq-item" key={i} open={i === 0}>
          <summary>
            <span>{item.q}</span>
            <span className="plus" aria-hidden="true">
              <PlusIcon />
            </span>
          </summary>
          <div className="answer">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
