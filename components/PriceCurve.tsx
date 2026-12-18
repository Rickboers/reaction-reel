import { site } from "@/site.config";

// The price ladder as a line: sold, now, next, peak.
export default function PriceCurve({ now }: { now: number }) {
  const t = site.tiers;
  const max = t[t.length - 1].price, min = t[0].price;
  const x = (i: number) => 30 + (i * 500) / Math.max(1, t.length - 1);
  const y = (p: number) => 68 - (40 * (p - min)) / Math.max(1, max - min);
  const pts = (a: number, b: number) => t.slice(a, b).map((s, i) => `${x(a + i)},${y(s.price)}`).join(" ");
  const label = (i: number) => (i < now ? "sold" : i === now ? "now" : i === now + 1 ? "next" : i === t.length - 1 ? "peak" : "");
  return (
    <svg className="curve" viewBox="0 0 560 98" role="img" aria-label={`The price is $${t[now].price} now and goes up to $${max}`}>
      <polyline points={pts(now, t.length)} fill="none" stroke="#2e2f2b" strokeWidth="1.5" strokeDasharray="3 5" />
      <polyline points={pts(0, now + 1)} fill="none" stroke="#16ad66" strokeWidth="2" />
      {t.map((s, i) => (
        <g key={s.price} textAnchor="middle">
          <circle cx={x(i)} cy={y(s.price)} r={i === now ? 7 : 4.5} fill={i <= now ? "#16ad66" : "#0b0c0a"} stroke={i <= now ? "#16ad66" : "#6d7069"} strokeWidth="1.5" />
          <text x={x(i)} y={y(s.price) - 13} fill={i === now ? "#f2f2ee" : "#6d7069"} fontSize={i === now ? 15 : 13.5} fontWeight={i === now ? 600 : 400}>${s.price}</text>
          <text x={x(i)} y={y(s.price) + 22} fill={i === now ? "#3ccf86" : "#6d7069"} fontSize="11.5">{label(i)}</text>
        </g>
      ))}
    </svg>
  );
}
