"use client";

import { useEffect, useRef, useState } from "react";

/** One Adcash banner slot.
 *
 *  The wrapper starts collapsed, so a slot with no ad leaves no empty box and
 *  moves nothing. The inner mount keeps the zone's real size, which is what
 *  Adcash measures when it draws, and the wrapper only opens once something
 *  with height actually landed in it. If nothing is drawn within eight
 *  seconds, it stays collapsed for good: no gap, no shift, no broken layout.
 */
export function AdcashBanner({
  zoneId,
  width,
  height,
}: {
  zoneId: string;
  width: number;
  height: number;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let stopped = false;
    let timer: number | undefined;
    const startedAt = Date.now();

    const watch = () => {
      if (stopped) return;
      const el = mount.current;
      if (el) {
        const filled = Array.from(el.children).some(
          (child) => (child as HTMLElement).getBoundingClientRect().height > 8,
        );
        if (filled) {
          setShown(true);
          return;
        }
      }
      if (Date.now() - startedAt < 8000) timer = window.setTimeout(watch, 200);
    };

    const run = () => {
      if (stopped) return;
      const aclib = (window as unknown as { aclib?: { runBanner: (o: { zoneId: string }) => void } }).aclib;
      if (aclib && typeof aclib.runBanner === "function") {
        try {
          aclib.runBanner({ zoneId });
        } catch {
          /* a dead banner must never break the page */
        }
        watch();
        return;
      }
      if (Date.now() - startedAt < 8000) {
        timer = window.setTimeout(run, 150);
        return;
      }
      /* No library within the window: the wrapper stays collapsed. */
    };

    run();
    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [zoneId]);

  return (
    <div className={`adslot${shown ? " adslot-on" : ""}`} aria-hidden={!shown}>
      <div className="adslot-inner" style={{ maxWidth: width, height }}>
        <div ref={mount} className="adslot-mount" />
      </div>
    </div>
  );
}
