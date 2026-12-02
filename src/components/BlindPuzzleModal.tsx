import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { PuzzleState } from '../types/game';

interface BlindPuzzleModalProps {
  puzzle: PuzzleState;
  onPlacePiece: (slotIndex: number, pieceIndex: number) => void;
  onResetBoard: () => void;
  onClose: () => void;
}

const PIECE_LABELS = [
  'Kangchenjunga Peak',
  'Toy Train Steam',
  'Tiger Hill Dawn',
  'Tea Terraces',
  'Batasia Spiral',
  'Prayer Flags',
  'Ghoom Monastery',
  'Chowrasta Mall',
  'Himalayan Mist',
];

export const BlindPuzzleModal: React.FC<BlindPuzzleModalProps> = ({
  puzzle,
  onPlacePiece,
  onResetBoard,
  onClose,
}) => {
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const placedSet = new Set(
    puzzle.boardSlots.filter((p): p is number => p !== null)
  );
  const unplacedPieces = puzzle.collectedPieces.filter((p) => !placedSet.has(p));

  const isSolved = puzzle.boardSlots.every((val, idx) => val === idx);

  const handleSlotClick = (slotIdx: number) => {
    if (selectedPiece === null) {
      setFeedback('Select a collected piece below first.');
      return;
    }
    if (puzzle.boardSlots[slotIdx] !== null) {
      setFeedback('That slot is already occupied.');
      return;
    }

    onPlacePiece(slotIdx, selectedPiece);
    if (selectedPiece === slotIdx) {
      setFeedback(`Snap! Piece #${selectedPiece + 1} locked into its true position.`);
    } else {
      setFeedback(`Placed Piece #${selectedPiece + 1} — keep testing its fit!`);
    }
    setSelectedPiece(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-glass rounded-3xl max-w-md w-full p-5 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">Blind Darjeeling Jigsaw</h2>
            <p className="text-xs text-slate-400">
              No ghost guide — place pieces by intuition & snap feedback
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3x3 Blind Board */}
        <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-3 rounded-2xl border border-slate-700/60 mb-3">
          {puzzle.boardSlots.map((pieceIdx, slotIdx) => {
            const isCorrect = pieceIdx === slotIdx;
            return (
              <button
                key={slotIdx}
                onClick={() => handleSlotClick(slotIdx)}
                className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center p-1 text-center transition ${
                  pieceIdx === null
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
                      {PIECE_LABELS[pieceIdx]}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="text-xs text-center text-purple-300 bg-purple-500/10 border border-purple-500/30 rounded-xl px-3 py-2 mb-3">
            {feedback}
          </div>
        )}

        {isSolved && (
          <div className="bg-emerald-500/15 border border-emerald-400/40 rounded-xl px-3.5 py-3 mb-3 space-y-1.5">
            <div className="flex items-center justify-center gap-2 text-emerald-300 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Panorama Complete! (+150 EXP &amp; 50 Coins)
            </div>
            <p className="text-xs text-slate-200 text-center leading-relaxed">
              Darjeeling&rsquo;s &ldquo;Queen of the Hills&rdquo; (2,050 m) unites
              the UNESCO Toy Train spiral, 19th-century tea estates, and golden
              dawn views of Mount Kangchenjunga (8,586 m).
            </p>
          </div>
        )}

        {/* Collected Tray */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-300">
            Collected Pieces ({unplacedPieces.length} unplaced)
          </span>
          <button
            onClick={onResetBoard}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Board
          </button>
        </div>

        {unplacedPieces.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            {puzzle.collectedPieces.length < 9
              ? 'Explore in AR to collect more puzzle pieces!'
              : 'All collected pieces are placed on the board.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {unplacedPieces.map((pieceIdx) => (
              <button
                key={pieceIdx}
                onClick={() => setSelectedPiece(pieceIdx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                  selectedPiece === pieceIdx
                    ? 'bg-purple-500 text-white border-purple-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-purple-400'
                }`}
              >
                #{pieceIdx + 1} {PIECE_LABELS[pieceIdx]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
