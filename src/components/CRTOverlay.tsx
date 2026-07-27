import { useEffect, useRef } from "react";

export default function CRTOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let scanlineY = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Scanline (reduced opacity by 50%)
      scanlineY += 2;
      if (scanlineY > canvas.height) scanlineY = 0;

      ctx.fillStyle = "rgba(255, 255, 255, 0.007)";
      ctx.fillRect(0, scanlineY, canvas.width, 1);

      // Static scanlines overlay (reduced opacity by 50%)
      ctx.fillStyle = "rgba(0, 0, 0, 0.015)";
      for (let y = 0; y < canvas.height; y += 4) {
        ctx.fillRect(0, y, canvas.width, 0.5);
      }

      // Vignette (reduced by 50% — only 15% edge darkening)
      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.height * 0.4,
        canvas.width / 2,
        canvas.height / 2,
        canvas.height * 0.85,
      );
      gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
      gradient.addColorStop(0.7, "rgba(0, 0, 0, 0)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0.15)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Noise texture (reduced opacity by 50%)
      const imageData = ctx.createImageData(4, 4);
      for (let i = 0; i < imageData.data.length; i += 4) {
        const noise = Math.random() * 20;
        imageData.data[i] = noise;
        imageData.data[i + 1] = noise;
        imageData.data[i + 2] = noise;
        imageData.data[i + 3] = 4;
      }
      const pattern = ctx.createPattern(
        (() => {
          const c = document.createElement("canvas");
          c.width = 4;
          c.height = 4;
          const cx = c.getContext("2d")!;
          cx.putImageData(imageData, 0, 0);
          return c;
        })(),
        "repeat",
      );
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Chromatic aberration (subtle edge shift)
      // Very subtle - just a hint
      ctx.fillStyle = "rgba(255, 0, 0, 0.001)";
      ctx.fillRect(1, 0, 1, canvas.height);
      ctx.fillStyle = "rgba(0, 0, 255, 0.001)";
      ctx.fillRect(0, 0, 1, canvas.height);

      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[7] pointer-events-none"
      aria-hidden="true"
    />
  );
}
