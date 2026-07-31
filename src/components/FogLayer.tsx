import { useEffect, useRef } from "react";

export default function FogLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      time += 0.002;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height + 50,
        0,
        canvas.width / 2,
        canvas.height + 50,
        canvas.height * 0.7,
      );

      const fogOpacity = (0.12 + Math.sin(time * 0.5) * 0.04) * 0.5;
      gradient.addColorStop(0, `rgba(255, 27, 27, ${fogOpacity})`);
      gradient.addColorStop(0.3, `rgba(123, 0, 0, ${fogOpacity * 0.5})`);
      gradient.addColorStop(0.6, `rgba(5, 5, 5, ${fogOpacity * 0.2})`);
      gradient.addColorStop(1, "rgba(5, 5, 5, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Secondary fog layer
      const gradient2 = ctx.createRadialGradient(
        canvas.width * (0.3 + Math.sin(time * 0.3) * 0.2),
        canvas.height * 0.8,
        0,
        canvas.width * (0.3 + Math.sin(time * 0.3) * 0.2),
        canvas.height * 0.8,
        canvas.height * 0.5,
      );
      gradient2.addColorStop(0, `rgba(255, 27, 27, ${fogOpacity * 0.3})`);
      gradient2.addColorStop(1, "rgba(5, 5, 5, 0)");
      ctx.fillStyle = gradient2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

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
      className="fixed inset-0 z-[6] pointer-events-none"
      aria-hidden="true"
    />
  );
}
