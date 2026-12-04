import { useCallback, useLayoutEffect, useRef } from 'react';
import React from 'react';

type DragRegion = 'left' | 'right' | 'any';

interface PanelBounds {
  minLeft: number;
  maxLeft: number;
  minTop: number;
  maxTop: number;
}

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

function getPanelBounds(panel: HTMLElement, region: DragRegion): PanelBounds {
  const shell = panel.closest<HTMLElement>('[data-portrait-shell]');
  const shellRect = shell?.getBoundingClientRect();
  const bounds = shellRect ?? {
    left: 0,
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  };
  const panelRect = panel.getBoundingClientRect();
  let minLeft = bounds.left + 8;
  let maxLeft = Math.max(minLeft, bounds.right - panelRect.width - 8);

  if (shell && region !== 'any') {
    const siblingRegion = region === 'left' ? 'right' : 'left';
    const sibling = shell.querySelector<HTMLElement>(
      `[data-panel-region="${siblingRegion}"]`
    );
    const siblingRect = sibling?.getBoundingClientRect();
    if (siblingRect && region === 'left') {
      maxLeft = Math.min(maxLeft, siblingRect.left - panelRect.width - 8);
    } else if (siblingRect && region === 'right') {
      minLeft = Math.max(minLeft, siblingRect.right + 8);
    }
  }

  return {
    minLeft,
    maxLeft: Math.max(minLeft, maxLeft),
    minTop: bounds.top + 8,
    maxTop: Math.max(bounds.top + 8, bounds.bottom - panelRect.height - 8),
  };
}

export function useDraggablePanel<T extends HTMLElement>(
  region: DragRegion = 'any',
  layoutKey?: boolean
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

  const clampToBounds = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const rect = panel.getBoundingClientRect();
    const bounds = getPanelBounds(panel, region);
    const left = Math.max(bounds.minLeft, Math.min(bounds.maxLeft, rect.left));
    const top = Math.max(bounds.minTop, Math.min(bounds.maxTop, rect.top));
    applyOffset(
      offsetRef.current.x + left - rect.left,
      offsetRef.current.y + top - rect.top
    );
  }, [applyOffset, region]);

  useLayoutEffect(() => {
    clampToBounds();
    window.addEventListener('resize', clampToBounds);
    return () => window.removeEventListener('resize', clampToBounds);
  }, [clampToBounds, layoutKey]);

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

      const bounds = getPanelBounds(panel, region);
      const left = Math.max(
        bounds.minLeft,
        Math.min(bounds.maxLeft, drag.left + event.clientX - drag.startX)
      );
      const top = Math.max(
        bounds.minTop,
        Math.min(bounds.maxTop, drag.top + event.clientY - drag.startY)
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
