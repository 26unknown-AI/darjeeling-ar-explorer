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
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-lg w-full p-5 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              Vintage Darjeeling Blind Puzzles
            </h2>
            <p className="text-xs text-slate-400">
              9 archival plates • Blind 3×3 grid with Place &amp; Swap controls
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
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
                    ? 'bg-purple-500 text-white border-purple-300'
                    : solved
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-purple-400'
                }`}
              >
                #{idx + 1} ({count}/9)
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-amber-300">
            {puzzleMeta.title} ({puzzleMeta.year})
          </div>
          <div className="text-[11px] text-slate-400">
            {progress.collectedPieces.length}/9 Pieces Found
          </div>
        </div>

        {/* Blind 3x3 Board OR Revealed Vintage Image on Completion */}
        {isSolved ? (
          <div className="rounded-2xl overflow-hidden border border-emerald-400/50 bg-slate-900/90 mb-3">
            <img
              src={puzzleMeta.imageUrl}
              alt={puzzleMeta.title}
              className="w-full h-48 object-cover"
            />
            <div className="p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-300 text-sm font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Vintage Plate Restored! (+150 EXP &amp; +50 Coins)
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {puzzleMeta.caption}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-3 rounded-2xl border border-slate-700/60 mb-3">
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
                      ? 'border-cyan-400 bg-cyan-500/20 ring-2 ring-cyan-400/50'
                      : pieceIdx === null
                      ? 'border-dashed border-slate-600 hover:border-purple-400 bg-slate-800/40'
                      : isCorrect
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {pieceIdx === null ? (
                    <span className="text-xs font-mono text-slate-500">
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
          <div className="flex items-center justify-between gap-2 bg-cyan-500/10 border border-cyan-400/30 rounded-xl px-3 py-2 mb-3 text-xs">
            <span className="text-cyan-200 flex items-center gap-1.5">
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
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 font-semibold"
            >
              <Undo2 className="w-3 h-3" />
              Return to Tray
            </button>
          </div>
        )}

        {feedback && (
          <div className="text-xs text-center text-purple-300 bg-purple-500/10 border border-purple-500/30 rounded-xl px-3 py-2 mb-3">
            {feedback}
          </div>
        )}

        {/* Collected Tray */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-300">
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
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Board
            </button>
          )}
        </div>

        {unplacedPieces.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-2">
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
                    ? 'bg-purple-500 text-white border-purple-300 ring-2 ring-purple-300/60'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-purple-400'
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
