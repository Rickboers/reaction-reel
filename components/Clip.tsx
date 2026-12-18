import type { Reaction } from "@/lib/data";

export default function Clip({ r, wm }: { r: Reaction; wm?: boolean }) {
  return (
    <>
      <video src={r.preview} poster={r.poster} autoPlay muted loop playsInline preload="metadata" aria-label={`${r.name}, ${r.emotion}`} />
      {wm && <span className="wm">PREVIEW</span>}
    </>
  );
}

// Name and emotion under a clip.
export function Who({ r }: { r: Reaction }) {
  return (
    <div className="who">
      <span className="avatar">{r.poster && <img src={r.poster} alt="" />}</span>
      <span><b>{r.name}</b><small>{r.emotion}</small></span>
    </div>
  );
}
