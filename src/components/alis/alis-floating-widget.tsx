"use client";

import * as React from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { AlisBookIcon } from "@/components/brand/alis-book-icon";
import { AlisChatCore } from "@/components/alis/alis-chat-core";
import { Button } from "@/components/ui/button";

/**
 * Draggable floating Alis mascot (blue book with avocado emblem) present on all authenticated routes.
 */
export function AlisFloatingWidget() {
  const [open, setOpen] = React.useState(false);
  const constraintsRef = React.useRef<HTMLDivElement>(null);
  const draggedRef = React.useRef(false);

  return (
    <>
      <div ref={constraintsRef} className="pointer-events-none fixed inset-4 z-50" />

      {open ? (
        <div className="fixed right-3 left-3 bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))] z-50 shadow-2xl shadow-black/50 sm:right-6 sm:left-auto sm:w-[400px] lg:bottom-20">
          <div className="relative">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cerrar chat de Alis"
              onClick={() => setOpen(false)}
              className="absolute top-2 right-11 z-10 h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
            <AlisChatCore compact contextType="global" />
          </div>
        </div>
      ) : null}

      <motion.button
        type="button"
        drag
        dragConstraints={constraintsRef}
        dragMomentum={false}
        onDragStart={() => {
          draggedRef.current = true;
        }}
        onDragEnd={() => {
          setTimeout(() => {
            draggedRef.current = false;
          }, 80);
        }}
        onClick={() => {
          if (!draggedRef.current) setOpen((v) => !v);
        }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Abrir asistente Alis (arrastrable)"
        data-testid="alis-floating-button"
        className="fixed right-3.5 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-50 flex cursor-grab items-center gap-2 rounded-2xl border border-sky-400/40 bg-card/95 p-1.5 shadow-xl shadow-primary/25 backdrop-blur-md active:cursor-grabbing sm:pr-3 lg:right-5 lg:bottom-5"
      >
        <AlisBookIcon size={40} pulse={!open} />
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-bold leading-none text-foreground">Alis</span>
          <span className="mt-0.5 block text-[10px] text-sky-400">Asistente técnico</span>
        </span>
      </motion.button>
    </>
  );
}
