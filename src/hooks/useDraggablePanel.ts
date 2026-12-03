import { useCallback, useRef } from 'react';
import React from 'react';

type DragRegion = 'left' | 'right' | 'any';

interface ActiveDrag {
  pointerId: number;
  startX: number;
  startY: number;
  left: number;
  top: number;
  originX: number;
  originY: number;
  nextX: number;
  nextY: number;
  animationFrame: number;
}

export function useDraggablePanel<T extends HTMLElement>(
  region: DragRegion = 'any'
) {
  const panelRef = useRef<T | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<ActiveDrag | null>(null);

  const applyOffset = useCallback((x: number, y: number) => {
    const panel = panelRef.current;
    if (!panel) return;
    offsetRef.current = { x, y };
    panel.style.setProperty('--drag-x', `${x}px`);
    panel.style.setProperty('--drag-y', `${y}px`);
  }, []);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const panel = panelRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        left: rect.left,
        top: rect.top,
        originX: offsetRef.current.x,
        originY: offsetRef.current.y,
        nextX: offsetRef.current.x,
        nextY: offsetRef.current.y,
        animationFrame: 0,
      };
    },
    []
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      const panel = panelRef.current;
      if (!drag || drag.pointerId !== event.pointerId || !panel) return;

      const rect = panel.getBoundingClientRect();
      const minLeft = region === 'right'
        ? Math.min(window.innerWidth / 2 + 8, window.innerWidth - rect.width - 8)
        : 8;
      const maxLeft = region === 'left'
        ? Math.max(8, window.innerWidth / 2 - rect.width - 8)
        : Math.max(minLeft, window.innerWidth - rect.width - 8);
      const minTop = 8;
      const maxTop = Math.max(minTop, window.innerHeight - rect.height - 8);
      const left = Math.max(
        minLeft,
        Math.min(maxLeft, drag.left + event.clientX - drag.startX)
      );
      const top = Math.max(
        minTop,
        Math.min(maxTop, drag.top + event.clientY - drag.startY)
      );

      drag.nextX = drag.originX + left - drag.left;
      drag.nextY = drag.originY + top - drag.top;
      if (drag.animationFrame) return;
      drag.animationFrame = window.requestAnimationFrame(() => {
        drag.animationFrame = 0;
        applyOffset(drag.nextX, drag.nextY);
      });
    },
    [applyOffset, region]
  );

  const endDrag = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (drag.animationFrame) {
        window.cancelAnimationFrame(drag.animationFrame);
      }
      applyOffset(drag.nextX, drag.nextY);
      dragRef.current = null;
    },
    [applyOffset]
  );

  return {
    panelRef,
    dragStyle: {
      transform: `translate3d(var(--drag-x, 0px), var(--drag-y, 0px), 0)${
        region === 'any' ? '' : ' translateY(-50%)'
      }`,
    },
    dragHandleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}
