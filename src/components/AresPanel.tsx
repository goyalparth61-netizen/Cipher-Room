import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useTerminalLogs } from "@/hooks/useTerminalLogs";
import { useRandomGlitch } from "@/hooks/useRandomGlitch";

const DIAGNOSTICS = [
  { label: "Neural Network", status: "ACTIVE" as const },
  { label: "Threat Detection", status: "ACTIVE" as const },
  { label: "Mission Generator", status: "ACTIVE" as const },
  { label: "Facility Control", status: "ACTIVE" as const },
  { label: "Behavior Analysis", status: "ACTIVE" as const },
];

const MISSION_STATUSES = [
  "MISSION: ECHO-7 — IN PROGRESS",
  "SECTOR: OMEGA — SECURE",
  "SATELLITE LINK — STABLE",
  "DRONE RECON — ACTIVE",
  "DATA CORE — SYNCHRONIZED",
  "QUANTUM ENCRYPTION — ONLINE",
];

function TacticalMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isGlitching = useRandomGlitch(20000, 40000);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let time = 0;
    let scanY = 0;

    // Pre-generate continent outline points (simplified world map)
    const continents: {
      x: number;
      y: number;
      points: { x: number; y: number }[];
    }[] = [
      { x: 25, y: 40, points: generateBlob(14, 10, 6) }, // North America
      { x: 30, y: 60, points: generateBlob(6, 8, 4) }, // South America
      { x: 50, y: 38, points: generateBlob(16, 10, 6) }, // Europe/Africa
      { x: 55, y: 50, points: generateBlob(10, 14, 5) }, // Africa
      { x: 70, y: 30, points: generateBlob(14, 8, 6) }, // Asia
      { x: 82, y: 42, points: generateBlob(8, 6, 4) }, // Australia
    ];

    function generateBlob(radiusX: number, radiusY: number, variance: number) {
      const points = [];
      const count = 12 + Math.floor(Math.random() * 6);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const rv = 1 + (Math.random() - 0.5) * (variance / radiusX);
        points.push({
          x: Math.cos(angle) * radiusX * rv,
          y: Math.sin(angle) * radiusY * rv,
        });
      }
      return points;
    }

    // Generate nodes (mission points)
    const nodes = Array.from({ length: 7 }, (_, i) => ({
      x: 20 + Math.random() * 110,
      y: 15 + Math.random() * 130,
      phase: (i / 7) * Math.PI * 2,
      label: `NODE-${String.fromCharCode(65 + i)}`,
    }));

    // Generate hex grid
    const hexRadius = 12;
    const hexHeight = hexRadius * Math.sqrt(3);
    const hexWidth = hexRadius * 2;
    const hexes: { x: number; y: number }[] = [];
    for (let row = -1; row < 15; row++) {
      for (let col = -1; col < 10; col++) {
        const x =
          col * hexWidth * 0.75 + (row % 2 === 0 ? 0 : hexWidth * 0.375);
        const y = row * hexHeight * 0.5;
        hexes.push({ x, y });
      }
    }

    const drawHex = (cx: number, cy: number, r: number) => {
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const hx = cx + r * Math.cos(angle);
        const hy = cy + r * Math.sin(angle);
        if (i === 0) ctx!.moveTo(hx, hy);
        else ctx!.lineTo(hx, hy);
      }
      ctx!.closePath();
    };

    const draw = () => {
      time += 0.008;
      scanY += 0.25;
      if (scanY > canvas.height) scanY = 0;

      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // --- Background ---
      ctx.fillStyle = "rgba(5, 5, 10, 0.95)";
      ctx.fillRect(0, 0, w, h);

      // --- Hexagonal Grid ---
      ctx.strokeStyle = "rgba(255, 27, 27, 0.06)";
      ctx.lineWidth = 0.5;
      hexes.forEach((hex) => {
        drawHex(hex.x, hex.y, hexRadius);
        ctx.stroke();
      });

      // --- Glitch distortion check ---
      const glitchOffset = isGlitching ? (Math.random() - 0.5) * 8 : 0;

      ctx.save();
      if (isGlitching) {
        ctx.translate(glitchOffset, 0);
      }

      // --- Continents (world map) ---
      const pulseGlow = Math.sin(time * 0.5) * 0.1 + 0.15;
      continents.forEach((cont, ci) => {
        const phase = ci * 0.3;
        const driftX = Math.sin(time * 0.1 + phase) * 1.5;
        const driftY = Math.cos(time * 0.08 + phase) * 1;
        const cx = cont.x + driftX;
        const cy = cont.y + driftY;

        ctx.beginPath();
        cont.points.forEach((pt, i) => {
          const px = cx + pt.x;
          const py = cy + pt.y;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.strokeStyle = `rgba(255, 27, 27, ${pulseGlow})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 27, 27, ${pulseGlow * 0.15})`;
        ctx.fill();
      });

      // --- Network Connections ---
      nodes.forEach((node, i) => {
        nodes.forEach((other, j) => {
          if (j <= i) return;
          const dist = Math.hypot(node.x - other.x, node.y - other.y);
          if (dist > 60) return;
          const alpha = (1 - dist / 60) * 0.4;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.strokeStyle = `rgba(255, 27, 27, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();

          // Data packets traveling along connections
          const packetProgress = (time * 0.5 + i + j) % 1;
          const px = node.x + (other.x - node.x) * packetProgress;
          const py = node.y + (other.y - node.y) * packetProgress;
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 255, 180, ${0.4 + Math.sin(time * 2) * 0.2})`;
          ctx.fill();
        });
      });

      // --- Pulsing Mission Nodes ---
      nodes.forEach((node) => {
        const pulse = Math.sin(time * 1.5 + node.phase) * 0.3 + 0.7;
        const r = 2.5 + pulse * 2;

        // Outer glow
        const grad = ctx.createRadialGradient(
          node.x,
          node.y,
          0,
          node.x,
          node.y,
          r * 3,
        );
        grad.addColorStop(0, `rgba(255, 27, 27, ${pulse * 0.2})`);
        grad.addColorStop(1, "rgba(255, 27, 27, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 3, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 27, 27, ${0.5 + pulse * 0.3})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(0, 255, 180, ${pulse * 0.4})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Node label
        ctx.fillStyle = `rgba(255, 27, 27, ${0.3 + pulse * 0.2})`;
        ctx.font = "5px 'JetBrains Mono', monospace";
        ctx.fillText(node.label, node.x + r + 3, node.y + 2);
      });

      // --- Rotating Radar Sweep ---
      const sweepAngle = time * 0.3;
      const sweepGrad = ctx.createConicGradient
        ? ctx.createConicGradient(sweepAngle, w / 2, h / 2)
        : null;
      if (sweepGrad) {
        sweepGrad.addColorStop(0, "rgba(0, 255, 180, 0.08)");
        sweepGrad.addColorStop(0.02, "rgba(0, 255, 180, 0.02)");
        sweepGrad.addColorStop(0.05, "rgba(0, 255, 180, 0)");
        sweepGrad.addColorStop(1, "rgba(0, 255, 180, 0)");
        ctx.fillStyle = sweepGrad;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 80, 0, Math.PI * 2);
        ctx.fill();
      }

      // Radar sweep line
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(
        w / 2 + Math.cos(sweepAngle) * 80,
        h / 2 + Math.sin(sweepAngle) * 80,
      );
      ctx.strokeStyle = "rgba(0, 255, 180, 0.15)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // --- Scanning Line ---
      ctx.beginPath();
      ctx.moveTo(5, scanY);
      ctx.lineTo(w - 5, scanY);
      ctx.strokeStyle = `rgba(0, 255, 180, ${0.15 + Math.sin(time * 2) * 0.05})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Scan glow
      const scanGrad = ctx.createLinearGradient(0, scanY - 10, 0, scanY + 10);
      scanGrad.addColorStop(0, "rgba(0, 255, 180, 0)");
      scanGrad.addColorStop(0.5, "rgba(0, 255, 180, 0.03)");
      scanGrad.addColorStop(1, "rgba(0, 255, 180, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(5, scanY - 10, w - 10, 20);

      ctx.restore();

      // --- Glitch overlay (applied after restore so it affects everything) ---
      if (isGlitching) {
        // Random horizontal slice displacement
        const sliceY = Math.random() * h;
        ctx.fillStyle = `rgba(255, 27, 27, 0.03)`;
        ctx.fillRect(0, sliceY, w, 2 + Math.random() * 4);
        ctx.fillStyle = `rgba(0, 100, 255, 0.02)`;
        ctx.fillRect(Math.random() * 10, sliceY + 1, w, 1);
      }

      // --- Signal Strength Indicators (bottom left) ---
      const signalX = 10;
      const signalY = h - 25;
      ctx.fillStyle = "rgba(0, 255, 180, 0.3)";
      ctx.font = "4px 'JetBrains Mono', monospace";
      ctx.fillText("SIGNAL", signalX, signalY - 2);
      for (let i = 0; i < 5; i++) {
        const barH = 3 + Math.sin(time * 2 + i * 0.5) * 2 + 3;
        ctx.fillStyle = `rgba(0, 255, 180, ${0.2 + i * 0.12})`;
        ctx.fillRect(signalX + i * 7, signalY + 3 - barH, 4, barH);
      }

      // --- Live Diagnostics (top left corner on canvas) ---
      ctx.fillStyle = "rgba(0, 255, 180, 0.25)";
      ctx.font = "4px 'JetBrains Mono', monospace";
      const sysTime = new Date().toLocaleTimeString();
      ctx.fillText(`SYS: ${sysTime}`, 8, 10);
      ctx.fillText(`UPTIME: ${Math.floor(time)}s`, 8, 17);
      ctx.fillText(`NODES: ${nodes.length}`, 8, 24);
      ctx.fillText(`SECTOR: OMEGA`, 8, 31);

      // --- Mission Status (bottom scrolling) ---
      const statusIndex = Math.floor(time * 0.15) % MISSION_STATUSES.length;
      ctx.fillStyle = "rgba(255, 27, 27, 0.3)";
      ctx.font = "4px 'JetBrains Mono', monospace";
      const statusText = MISSION_STATUSES[statusIndex];
      ctx.fillText(`> ${statusText}`, 60, h - 10);

      // --- Holographic floating glow ---
      const holofade1 = 0.03 + Math.sin(time * 0.2) * 0.015;
      const holofade2 = 0.02 + Math.cos(time * 0.25 + 1) * 0.01;
      const holoGrad1 = ctx.createRadialGradient(
        w * 0.3,
        h * 0.4,
        0,
        w * 0.3,
        h * 0.4,
        50,
      );
      holoGrad1.addColorStop(0, `rgba(0, 255, 180, ${holofade1})`);
      holoGrad1.addColorStop(1, "rgba(0, 255, 180, 0)");
      ctx.fillStyle = holoGrad1;
      ctx.fillRect(0, 0, w, h);

      const holoGrad2 = ctx.createRadialGradient(
        w * 0.7,
        h * 0.6,
        0,
        w * 0.7,
        h * 0.6,
        40,
      );
      holoGrad2.addColorStop(0, `rgba(255, 27, 27, ${holofade2})`);
      holoGrad2.addColorStop(1, "rgba(255, 27, 27, 0)");
      ctx.fillStyle = holoGrad2;
      ctx.fillRect(0, 0, w, h);

      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [isGlitching]);

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={220}
      className="w-full h-[220px] opacity-90"
    />
  );
}

export default function AresPanel() {
  const logs = useTerminalLogs();

  return (
    <motion.div
      className="fixed right-4 top-[50%] -translate-y-1/2 z-40 w-[240px] hidden lg:block"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
    >
      <div className="border border-[rgba(255,40,40,0.2)] bg-[rgba(15,15,15,0.35)] backdrop-blur-[8px] p-4 rounded-sm">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-red-900/30">
          <div className="w-2 h-2 rounded-full bg-red-500/60 animate-pulse" />
          <span className="text-[9px] tracking-[0.2em] text-[#eeeeee]/60 uppercase">
            ARES — TACTICAL COMMAND
          </span>
        </div>

        {/* Tactical Map replacing wireframe face */}
        <div className="mb-3 border border-red-900/20 bg-black/60 rounded p-0.5">
          <TacticalMap />
        </div>

        {/* Diagnostics */}
        <div className="space-y-1 mb-3 pb-3 border-b border-red-900/30">
          {DIAGNOSTICS.map((diag) => (
            <div
              key={diag.label}
              className="flex items-center justify-between text-[10px] tracking-wider"
            >
              <span className="text-[#8d8d8d]">{diag.label}</span>
              <span
                className={`flex items-center gap-1 ${
                  diag.status === "ACTIVE"
                    ? "text-green-400/80"
                    : "text-yellow-400/80"
                }`}
              >
                <span className="w-1 h-1 rounded-full bg-current" />
                {diag.status}
              </span>
            </div>
          ))}
        </div>

        {/* Terminal logs */}
        <div className="space-y-0.5">
          <span className="text-[8px] tracking-[0.15em] text-[#8d8d8d]/60 uppercase mb-1 block">
            Live Feed
          </span>
          <div className="h-[80px] overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a0a]/60 pointer-events-none z-10" />
            <div className="space-y-0.5 animate-scroll-logs">
              {logs.map((log, i) => (
                <div
                  key={`${log}-${i}`}
                  className="text-[9px] text-red-400/50 tracking-wider whitespace-nowrap"
                >
                  <span className="text-red-500/30">[</span>
                  {new Date().toLocaleTimeString()}
                  <span className="text-red-500/30">]</span> {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
