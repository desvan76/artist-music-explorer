export default function Section({ id, title, action, children }) {
  return (
    <section id={id} className="scroll-mt-24" aria-labelledby={id ? `${id}-heading` : undefined}>
      <div className="mb-4 flex items-end justify-between">
        <h2 id={id ? `${id}-heading` : undefined} className="text-xl font-bold tracking-tight text-white">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
