import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react';
import { VINTAGE_PUZZLES } from '../data/vintagePuzzles';
import { SinglePuzzleProgress } from '../types/game';

interface BlindPuzzleModalProps {
  puzzles: Record<string, SinglePuzzleProgress>;
  activePuzzleId: string;
  onSelectPuzzle: (puzzleId: string) => void;
  onPlacePiece: (
    puzzleId: string,
    slotIndex: number,
    pieceIndex: number
  ) => void;
  onSwapSlots: (puzzleId: string, slotA: number, slotB: number) => void;
  onReturnToTray: (puzzleId: string, slotIndex: number) => void;
  onResetBoard: (puzzleId: string) => void;
  onClose: () => void;
}

function getPuzzlePieceStyle(
  imageUrl: string,
  pieceIndex: number
): React.CSSProperties {
  const positions = ['0%', '50%', '100%'] as const;
  const column = pieceIndex % 3;
  const row = Math.floor(pieceIndex / 3);
  return {
    backgroundImage: `url("${imageUrl}")`,
    backgroundSize: '300% 300%',
    backgroundPosition: `${positions[column]} ${positions[row]}`,
    backgroundRepeat: 'no-repeat',
  };
}

function useNormalizedPuzzleImage(imageUrl: string): string {
  const [normalizedImage, setNormalizedImage] = useState<{
    source: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    let disposed = false;
    const image = new Image();
    image.onload = () => {
      if (disposed) return;

      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 900;
      const context = canvas.getContext('2d');
      if (!context || image.naturalWidth === 0 || image.naturalHeight === 0) {
        console.warn('Could not normalize puzzle artwork.', imageUrl);
        setNormalizedImage({ source: imageUrl, url: imageUrl });
        return;
      }

      const scale = Math.max(
        canvas.width / image.naturalWidth,
        canvas.height / image.naturalHeight
      );
      const cropWidth = canvas.width / scale;
      const cropHeight = canvas.height / scale;
      const cropX = (image.naturalWidth - cropWidth) / 2;
      const cropY = (image.naturalHeight - cropHeight) / 2;

      try {
        context.drawImage(
          image,
          cropX,
          cropY,
          cropWidth,
          cropHeight,
          0,
          0,
          canvas.width,
          canvas.height
        );
        setNormalizedImage({
          source: imageUrl,
          url: canvas.toDataURL('image/png'),
        });
      } catch (error) {
        console.warn('Could not normalize puzzle artwork.', error);
        setNormalizedImage({ source: imageUrl, url: imageUrl });
      }
    };
    image.onerror = () => {
      if (!disposed) {
        console.warn('Could not load puzzle artwork for normalization.', imageUrl);
        setNormalizedImage({ source: imageUrl, url: imageUrl });
      }
    };
    image.src = imageUrl;

    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [imageUrl]);

  return normalizedImage?.source === imageUrl ? normalizedImage.url : imageUrl;
}

type PuzzleDragSource =
  | { type: 'tray'; pieceIndex: number }
  | { type: 'slot'; slotIndex: number; pieceIndex: number };

interface ActivePuzzleDrag {
  pointerId: number;
  source: PuzzleDragSource;
  startX: number;
  startY: number;
  moved: boolean;
}

interface PuzzleDragPreview {
  pieceIndex: number;
  x: number;
  y: number;
  moved: boolean;
}

export const BlindPuzzleModal: React.FC<BlindPuzzleModalProps> = ({
  puzzles,
  activePuzzleId,
  onSelectPuzzle,
  onPlacePiece,
  onSwapSlots,
  onReturnToTray,
  onResetBoard,
  onClose,
}) => {
  const [selectedTrayPiece, setSelectedTrayPiece] = useState<number | null>(
    null
  );
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<PuzzleDragPreview | null>(
    null
  );
  const dragRef = useRef<ActivePuzzleDrag | null>(null);
  const suppressClickRef = useRef(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  const puzzleMeta =
    VINTAGE_PUZZLES.find((vp) => vp.id === activePuzzleId) ??
    VINTAGE_PUZZLES[0];
  const puzzleImageUrl = useNormalizedPuzzleImage(puzzleMeta.imageUrl);
  const progress: SinglePuzzleProgress = puzzles[puzzleMeta.id] ?? {
    collectedPieces: [],
    boardSlots: Array(9).fill(null),
    completed: false,
  };

  const placedSet = new Set(
    progress.boardSlots.filter((p): p is number => p !== null)
  );
  const unplacedPieces = progress.collectedPieces.filter(
    (p) => !placedSet.has(p)
  );
  const isSolved = progress.boardSlots.every((val, idx) => val === idx);

  const beginDrag = (
    event: React.PointerEvent<HTMLButtonElement>,
    source: PuzzleDragSource
  ) => {
    if (isSolved || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      source,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    setDragPreview({
      pieceIndex: source.pieceIndex,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    });
  };

  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const moved =
      drag.moved ||
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= 6;
    dragRef.current = { ...drag, moved };
    setDragPreview({
      pieceIndex: drag.source.pieceIndex,
      x: event.clientX,
      y: event.clientY,
      moved,
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    setDragPreview(null);
    if (!drag.moved) return;

    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);

    const slotElement = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-puzzle-slot]');
    const targetSlot = slotElement
      ? Number(slotElement.dataset.puzzleSlot)
      : Number.NaN;

    if (
      Number.isInteger(targetSlot) &&
      targetSlot >= 0 &&
      targetSlot < 9
    ) {
      if (drag.source.type === 'tray') {
        const displacedPiece = progress.boardSlots[targetSlot];
        onPlacePiece(puzzleMeta.id, targetSlot, drag.source.pieceIndex);
        setFeedback(
          displacedPiece === null
            ? `Placed Piece #${drag.source.pieceIndex + 1} in Slot ${targetSlot + 1}.`
            : `Placed Piece #${drag.source.pieceIndex + 1}; the displaced piece returned to the tray.`
        );
        setSelectedTrayPiece(null);
        setSelectedSlot(null);
      } else if (targetSlot !== drag.source.slotIndex) {
        onSwapSlots(puzzleMeta.id, drag.source.slotIndex, targetSlot);
        setFeedback(
          `Swapped Slot ${drag.source.slotIndex + 1} with Slot ${targetSlot + 1}.`
        );
        setSelectedSlot(null);
      }
    } else {
      setFeedback('Drop the piece onto a puzzle slot.');
    }
  };

  const cancelDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragPreview(null);
  };

  const consumeDragClick = () => {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  };

  const handleSlotClick = (slotIdx: number) => {
    if (consumeDragClick()) return;
    if (isSolved) return;

    // 1. Place from tray
    if (selectedTrayPiece !== null) {
      if (progress.boardSlots[slotIdx] !== null) {
        setFeedback('Slot occupied! Tap a placed piece to swap or return.');
        return;
      }
      onPlacePiece(puzzleMeta.id, slotIdx, selectedTrayPiece);
      setFeedback(
        selectedTrayPiece === slotIdx
          ? `Snap! Piece #${selectedTrayPiece + 1} locked into its true position.`
          : `Placed Piece #${selectedTrayPiece + 1} in Slot ${slotIdx + 1}.`
      );
      setSelectedTrayPiece(null);
      setSelectedSlot(null);
      return;
    }

    // 2. Swap or select placed slot
    if (selectedSlot !== null) {
      if (selectedSlot === slotIdx) {
        setSelectedSlot(null);
        setFeedback('Selection cleared.');
        return;
      }
      onSwapSlots(puzzleMeta.id, selectedSlot, slotIdx);
      setFeedback(
        `Swapped Slot ${selectedSlot + 1} with Slot ${slotIdx + 1}.`
      );
      setSelectedSlot(null);
      return;
    }

    if (progress.boardSlots[slotIdx] !== null) {
      setSelectedSlot(slotIdx);
      setFeedback(
        `Selected Slot ${slotIdx + 1}. Tap another slot to Swap, or tap Return to Tray.`
      );
    } else {
      setFeedback('Select a collected piece in the tray below to Place it.');
    }
  };

  return (
    <div
      ref={modalRef}
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-2 backdrop-blur-sm sm:p-4"
    >
      <div className="max-h-[calc(100%_-_1rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200 bg-[#FAF7F2] p-4 text-slate-800 shadow-2xl sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-violet-800">
              Missions · Puzzle
            </p>
            <h2 className="text-lg font-bold text-slate-800">
              Vintage Darjeeling 3×3 Jigsaw Puzzles
            </h2>
            <p className="text-xs text-slate-500">
              Drag a piece to its slot, or tap a piece and then a slot.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-600 hover:bg-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 9 Vintage Puzzle Selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3">
          {VINTAGE_PUZZLES.map((vp, idx) => {
            const pState = puzzles[vp.id];
            const solved = pState?.completed;
            const count = pState?.collectedPieces.length ?? 0;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => {
                  onSelectPuzzle(vp.id);
                  setSelectedTrayPiece(null);
                  setSelectedSlot(null);
                  setFeedback(null);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold shrink-0 border transition ${
                  vp.id === puzzleMeta.id
                    ? 'bg-violet-700 text-white border-violet-500'
                    : solved
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-700 border-stone-300 hover:border-violet-400'
                }`}
              >
                #{idx + 1} ({count}/9)
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-amber-800">
            {puzzleMeta.title} ({puzzleMeta.year})
          </div>
          <div className="text-[11px] text-slate-500">
            {progress.collectedPieces.length}/9 Pieces Found
          </div>
        </div>

        {/* Blind 3x3 Board OR Revealed Vintage Image on Completion */}
        {isSolved ? (
          <div className="mb-3 overflow-hidden rounded-2xl border border-emerald-300 bg-white">
            <img
              src={puzzleImageUrl}
              alt={puzzleMeta.title}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Vintage Plate Restored! (+150 EXP &amp; +50 Coins)
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                {puzzleMeta.caption}
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-3 grid aspect-[4/3] grid-cols-3 grid-rows-3 overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-stone-300">
            {progress.boardSlots.map((pieceIdx, slotIdx) => {
              const isCorrect = pieceIdx === slotIdx;
              const isSlotSelected = selectedSlot === slotIdx;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  data-puzzle-slot={slotIdx}
                  aria-label={
                    pieceIdx === null
                      ? `Empty puzzle slot ${slotIdx + 1}`
                      : `Puzzle slot ${slotIdx + 1}, piece ${pieceIdx + 1}: ${puzzleMeta.pieceLabels[pieceIdx]}`
                  }
                  onClick={() => handleSlotClick(slotIdx)}
                  onPointerDown={
                    pieceIdx === null
                      ? undefined
                      : (event) =>
                          beginDrag(event, {
                            type: 'slot',
                            slotIndex: slotIdx,
                            pieceIndex: pieceIdx,
                          })
                  }
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={cancelDrag}
                  className={`relative flex min-h-0 flex-col items-center justify-center overflow-hidden p-1 text-center transition ${
                    pieceIdx === null
                      ? 'bg-stone-50'
                      : 'touch-none select-none cursor-grab active:cursor-grabbing'
                  } ${
                    isSlotSelected
                      ? 'z-10 bg-cyan-50 ring-2 ring-inset ring-cyan-400'
                      : pieceIdx === null
                      ? ''
                      : isCorrect
                      ? 'text-emerald-900 ring-2 ring-inset ring-emerald-400'
                      : 'text-amber-900 ring-2 ring-inset ring-amber-400'
                  }`}
                >
                  {pieceIdx === null ? (
                    <>
                      <span className="pointer-events-none absolute inset-1 border border-dashed border-stone-300" />
                      <span className="pointer-events-none relative text-xs font-mono text-slate-400">
                        Slot {slotIdx + 1}
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={getPuzzlePieceStyle(puzzleImageUrl, pieceIdx)}
                      />
                      <span className="pointer-events-none absolute inset-0 z-[5] shadow-[inset_0_1px_3px_rgba(255,255,255,0.5),inset_0_-2px_4px_rgba(15,23,42,0.45)]" />
                      <span className="pointer-events-none relative z-10 rounded bg-slate-950/60 px-1 text-[9px] font-bold text-white">
                        #{pieceIdx + 1}
                      </span>
                      <span className="pointer-events-none relative z-10 mt-0.5 rounded bg-slate-950/60 px-1 text-[9px] leading-tight text-white">
                        {puzzleMeta.pieceLabels[pieceIdx]}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Swap / Return Controls */}
        {!isSolved && selectedSlot !== null && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 text-cyan-900">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Tap another slot to Swap with Slot {selectedSlot + 1}
            </span>
            <button
              type="button"
              onClick={() => {
                onReturnToTray(puzzleMeta.id, selectedSlot);
                setSelectedSlot(null);
                setFeedback('Returned piece to tray.');
              }}
              className="flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-stone-100"
            >
              <Undo2 className="w-3 h-3" />
              Return to Tray
            </button>
          </div>
        )}

        {feedback && (
          <div className="mb-3 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-center text-xs text-violet-800">
            {feedback}
          </div>
        )}

        {/* Collected Tray */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-700">
            Unplaced Pieces ({unplacedPieces.length})
          </span>
          {!isSolved && (
            <button
              type="button"
              onClick={() => {
                onResetBoard(puzzleMeta.id);
                setSelectedSlot(null);
                setSelectedTrayPiece(null);
              }}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Board
            </button>
          )}
        </div>

        {unplacedPieces.length === 0 ? (
          <p className="py-2 text-center text-xs text-slate-500">
            {progress.collectedPieces.length < 9
              ? 'Collect Puzzle Pieces in AR to unlock more fragments!'
              : 'All collected pieces are placed on the board.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {unplacedPieces.map((pieceIdx) => (
              <button
                key={pieceIdx}
                type="button"
                onPointerDown={(event) =>
                  beginDrag(event, { type: 'tray', pieceIndex: pieceIdx })
                }
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={cancelDrag}
                onClick={() => {
                  if (consumeDragClick()) return;
                  setSelectedTrayPiece(
                    selectedTrayPiece === pieceIdx ? null : pieceIdx
                  );
                  setSelectedSlot(null);
                }}
                className={`touch-none select-none px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-grab active:cursor-grabbing ${
                  selectedTrayPiece === pieceIdx
                    ? 'bg-violet-700 text-white border-violet-500 ring-2 ring-violet-300/60'
                    : 'bg-white text-slate-700 border-stone-300 hover:border-violet-400'
                } flex items-center gap-2`}
              >
                <span
                  aria-hidden="true"
                  className="aspect-[4/3] h-8 shrink-0 rounded border border-stone-300 bg-cover shadow-sm"
                  style={getPuzzlePieceStyle(puzzleImageUrl, pieceIdx)}
                />
                <span>
                  #{pieceIdx + 1} {puzzleMeta.pieceLabels[pieceIdx]}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      {dragPreview?.moved && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[60] h-[4.5rem] w-24 overflow-hidden rounded-lg border-2 border-violet-400 bg-white shadow-2xl"
          style={{
            left:
              dragPreview.x -
              (modalRef.current?.getBoundingClientRect().left ?? 0) -
              48,
            top:
              dragPreview.y -
              (modalRef.current?.getBoundingClientRect().top ?? 0) -
              36,
            ...getPuzzlePieceStyle(puzzleImageUrl, dragPreview.pieceIndex),
          }}
        >
          <span className="absolute inset-0 shadow-[inset_0_1px_3px_rgba(255,255,255,0.6),inset_0_-2px_4px_rgba(15,23,42,0.5)]" />
        </div>
      )}
    </div>
  );
};
