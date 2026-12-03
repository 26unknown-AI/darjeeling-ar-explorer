import React, { useState } from 'react';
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

  const puzzleMeta =
    VINTAGE_PUZZLES.find((vp) => vp.id === activePuzzleId) ??
    VINTAGE_PUZZLES[0];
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

  const handleSlotClick = (slotIdx: number) => {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-2 backdrop-blur-sm sm:p-4">
      <div className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200 bg-[#FAF7F2] p-4 text-slate-800 shadow-2xl sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-violet-800">
              Missions · Puzzle
            </p>
            <h2 className="text-lg font-bold text-slate-800">
              Vintage Darjeeling Blind Puzzles
            </h2>
            <p className="text-xs text-slate-500">
              9 archival plates • Blind 3×3 grid with Place &amp; Swap controls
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
              src={puzzleMeta.imageUrl}
              alt={puzzleMeta.title}
              className="w-full h-48 object-cover"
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
          <div className="mb-3 grid grid-cols-3 gap-2 rounded-2xl border border-stone-200 bg-white p-3">
            {progress.boardSlots.map((pieceIdx, slotIdx) => {
              const isCorrect = pieceIdx === slotIdx;
              const isSlotSelected = selectedSlot === slotIdx;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  onClick={() => handleSlotClick(slotIdx)}
                  className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center p-1 text-center transition ${
                    isSlotSelected
                      ? 'border-cyan-500 bg-cyan-50 ring-2 ring-cyan-400/50'
                      : pieceIdx === null
                      ? 'border-dashed border-stone-300 bg-stone-50 hover:border-violet-400'
                      : isCorrect
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                      : 'border-amber-400 bg-amber-50 text-amber-900'
                  }`}
                >
                  {pieceIdx === null ? (
                    <span className="text-xs font-mono text-slate-400">
                      Slot {slotIdx + 1}
                    </span>
                  ) : (
                    <>
                      <span className="text-sm font-bold">#{pieceIdx + 1}</span>
                      <span className="text-[10px] leading-tight mt-0.5">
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
            Tray ({unplacedPieces.length} unplaced)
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
                onClick={() => {
                  setSelectedTrayPiece(
                    selectedTrayPiece === pieceIdx ? null : pieceIdx
                  );
                  setSelectedSlot(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                  selectedTrayPiece === pieceIdx
                    ? 'bg-violet-700 text-white border-violet-500 ring-2 ring-violet-300/60'
                    : 'bg-white text-slate-700 border-stone-300 hover:border-violet-400'
                }`}
              >
                #{pieceIdx + 1} {puzzleMeta.pieceLabels[pieceIdx]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
