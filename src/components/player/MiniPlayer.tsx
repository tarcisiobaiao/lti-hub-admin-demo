import { useState, useRef, useCallback, useEffect } from "react";
import { X, Maximize2, GripHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/data/studentMockData";

interface MiniPlayerProps {
  lesson: Lesson;
  onExpand: () => void;
  onClose: () => void;
}

export function MiniPlayer({ lesson, onExpand, onClose }: MiniPlayerProps) {
  const [position, setPosition] = useState({ x: 24, y: 24 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      setDragging(true);
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: position.x,
        origY: position.y,
      };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [position]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging || !dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: Math.max(0, dragRef.current.origX - dx),
        y: Math.max(0, dragRef.current.origY - dy),
      });
    },
    [dragging]
  );

  const onPointerUp = useCallback(() => {
    setDragging(false);
    dragRef.current = null;
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "fixed z-50 shadow-2xl shadow-black/50 rounded-xl overflow-hidden",
        "ring-1 ring-white/[0.1] bg-black",
        "transition-shadow duration-200",
        dragging ? "cursor-grabbing shadow-2xl" : "cursor-default"
      )}
      style={{
        width: 280,
        height: 160,
        right: position.x,
        bottom: position.y,
      }}
      role="region"
      aria-label="Mini player de vídeo"
    >
      {/* Drag handle */}
      <div
        className="absolute top-0 left-0 right-0 z-20 h-7 flex items-center justify-center cursor-grab active:cursor-grabbing bg-gradient-to-b from-black/60 to-transparent"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        aria-label="Arrastar mini player"
      >
        <GripHorizontal className="h-3.5 w-3.5 text-white/40" />
      </div>

      {/* Controls overlay */}
      <div className="absolute top-1 right-1 z-20 flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-white/60 hover:text-white hover:bg-white/10"
          onClick={onExpand}
          aria-label="Expandir para modo dividido"
        >
          <Maximize2 className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-white/60 hover:text-white hover:bg-white/10"
          onClick={onClose}
          aria-label="Fechar mini player"
        >
          <X className="h-3 w-3" />
        </Button>
      </div>

      {/* Video placeholder */}
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/40 via-transparent to-black/20">
        <div className="text-center">
          <p className="text-[10px] text-white/40 font-medium truncate max-w-[240px] px-2">{lesson.title}</p>
        </div>
      </div>

      {/* Duration badge */}
      <div className="absolute bottom-1.5 right-1.5 z-10 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5 text-[10px] text-white/50 font-mono">
        {lesson.durationMinutes}:00
      </div>
    </div>
  );
}
