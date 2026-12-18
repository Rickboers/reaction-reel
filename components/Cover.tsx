"use client";
import { useEffect, useRef, useState } from "react";

// An image that steps aside when the file is missing, so what is underneath shows instead.
export default function Cover({ src }: { src?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const i = ref.current;
    if (i?.complete && !i.naturalWidth) setGone(true);
  }, []);
  if (!src || gone) return null;
  return <img ref={ref} src={src} alt="" loading="lazy" onError={() => setGone(true)} />;
}
