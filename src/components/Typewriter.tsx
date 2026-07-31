import { useState, useEffect, useRef } from "react";

interface TypewriterProps {
  lines: { text: string; delay?: number }[];
  onComplete?: () => void;
  className?: string;
}

export default function Typewriter({
  lines,
  onComplete,
  className = "",
}: TypewriterProps) {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(true);
  const lineRef = useRef<HTMLDivElement>(null);

  // Blinking cursor
  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Type lines one by one
  useEffect(() => {
    if (currentLineIndex >= lines.length) {
      onComplete?.();
      return;
    }

    const line = lines[currentLineIndex];
    const timeout = setTimeout(() => {
      setVisibleLines((prev) => [...prev, line.text]);
      setCurrentLineIndex((prev) => prev + 1);
    }, line.delay ?? 400);

    return () => clearTimeout(timeout);
  }, [currentLineIndex, lines, onComplete]);

  // Auto-scroll
  useEffect(() => {
    lineRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleLines]);

  return (
    <div className={`font-mono text-sm leading-relaxed ${className}`}>
      {visibleLines.map((line, i) => (
        <div key={i} className="text-red-500/90">
          <span className="text-red-400">{">"}</span> {line}
        </div>
      ))}
      {currentLineIndex < lines.length && (
        <div className="inline-flex items-center">
          <span className="text-red-400">{">"}</span>{" "}
          <span
            className={`inline-block w-[6px] h-[14px] bg-red-500 ml-1 ${
              cursorVisible ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      )}
      <div ref={lineRef} />
    </div>
  );
}
