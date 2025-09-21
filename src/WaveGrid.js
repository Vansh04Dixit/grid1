import React, { useEffect, useRef, useState } from "react";

export default function WaveGrid({ rows = 15, cols = 20, speed = 80, spread = 3, running = true }) {
  const [center, setCenter] = useState(0);
  const dirRef = useRef(1);
  const colsRef = useRef(cols);
  colsRef.current = cols;

  const hueShiftRef = useRef(0);
  const [, tick] = useState(0);

  // Transition period in ms
  const transitionPeriod = 3000;

  useEffect(() => {
    if (!running) return;

    const start = performance.now();

    const id = setInterval(() => {
      // Move center
      setCenter((prev) => {
        let next = prev + dirRef.current;
        if (next >= colsRef.current - 1) {
          next = colsRef.current - 1;
          dirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });

      // Update hue shift based on time
      const now = performance.now();
      hueShiftRef.current = ((now - start) / transitionPeriod) * 2 * Math.PI;
      tick((t) => t + 1);
    }, Math.max(20, speed));

    return () => clearInterval(id);
  }, [speed, running]);

  useEffect(() => {
    setCenter((c) => Math.max(0, Math.min(cols - 1, c)));
  }, [cols]);

  const computeColumnStyle = (colIndex) => {
    const d = (colIndex - center) / Math.max(0.0001, spread);
    const intensity = Math.exp(-d * d * 0.8);

    const lightness = 12 + intensity * 70;
    const saturation = 90;

    // Hue oscillates between neon green (140) and sparkling blue (200) in 3s
    const baseHue = 140;
    const targetHue = 200;
    const hue = baseHue + ((targetHue - baseHue) * ((Math.sin(hueShiftRef.current) + 1) / 2));

    const glowIntensity = Math.pow(intensity, 1.25);
    const shadowStrength = Math.max(0, glowIntensity * 12);

    const background = `hsl(${hue.toFixed(1)}, ${saturation}%, ${lightness.toFixed(1)}%)`;
    const boxShadow =
      glowIntensity > 0.04
        ? `0 0 ${Math.max(2, shadowStrength)}px hsla(${hue.toFixed(1)}, ${saturation}%, ${Math.min(50, lightness).toFixed(1)}%, ${Math.min(0.8, glowIntensity)})`
        : "none";

    return { background, boxShadow, borderColor: `rgba(0,0,0,${0.55 - intensity * 0.25})` };
  };

  const cellSize = Math.min(36, Math.floor(720 / cols));
  const gridStyle = {
    gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
    gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
    gap: `${Math.max(2, Math.floor(cellSize * 0.08))}px`,
  };

  return (
    <div className="wave-wrapper">
      <div className="screen">
        <div className="grid" style={gridStyle}>
          {Array.from({ length: rows * cols }).map((_, idx) => {
            const c = idx % cols;
            const colStyle = computeColumnStyle(c);

            return (
              <div
                key={idx}
                className="cell"
                style={{
                  width: cellSize,
                  height: cellSize,
                  background: colStyle.background,
                  boxShadow: colStyle.boxShadow,
                  border: `1px solid ${colStyle.borderColor}`,
                  borderRadius: 2,
                }}
                aria-hidden
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
