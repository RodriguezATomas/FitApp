"use client";

import { useEffect, useState, type RefObject } from "react";

// Mide el ancho real del contenedor para dibujar a tamaño 1:1 y que el texto no se achique.
export function useElementWidth(ref: RefObject<HTMLElement | null>, fallbackWidth: number): number {
  const [width, setWidth] = useState(fallbackWidth);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}
