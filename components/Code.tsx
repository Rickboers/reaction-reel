import Copy from "./Copy";

export default function Code({ title, children }: { title: string; children: string }) {
  return (
    <div className="code">
      <div className="code-top"><span>{title}</span><Copy text={children} className="code-copy" /></div>
      <pre><code>{children}</code></pre>
    </div>
  );
}
