
import React from 'react';
import { Piece, Square as ChessSquare } from 'chess.js';
import { SquareConfig, SquareType, PlayerColor } from '../types';

interface SquareProps {
  square: ChessSquare;
  piece: Piece | null;
  config: SquareConfig;
  isSelected: boolean;
  isValidMove: boolean;
  owner: PlayerColor | null;
  houses: number;
  isDark: boolean;
  onClick: () => void;
}

const SquareComponent: React.FC<SquareProps> = ({
  square, piece, config, isSelected, isValidMove, owner, houses, isDark, onClick
}) => {
  const getPieceIcon = (p: Piece) => {
    const color = p.color === 'w' ? 'text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]' : 'text-slate-900 drop-shadow-[0_2px_2px_rgba(255,255,255,0.2)]';
    const pieces: Record<string, string> = {
      p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚'
    };
    return <span className={`text-4xl select-none ${color}`}>{pieces[p.type]}</span>;
  };

  const getOverlayStyles = () => {
    if (isSelected) return 'bg-yellow-400/50';
    if (isValidMove) return 'bg-green-400/40 ring-2 ring-inset ring-green-500';
    return '';
  };

  const propertyStyle = config.type === SquareType.PROPERTY ? config.property?.colorGroup : '';
  const baseBg = isDark ? 'bg-slate-400/20' : 'bg-white/10';

  return (
    <div 
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center cursor-pointer transition-all duration-200 border-[0.5px] border-black/10 ${baseBg} ${propertyStyle} ${getOverlayStyles()}`}
    >
      {/* Property/Square Labels */}
      <div className="absolute top-0.5 left-0.5 text-[8px] font-bold opacity-40 uppercase tracking-tighter">
        {square}
      </div>
      
      {config.label && (
        <div className="absolute bottom-0.5 text-[7px] font-black text-center leading-none text-slate-800 uppercase px-0.5">
          {config.label}
        </div>
      )}

      {/* Houses */}
      {houses > 0 && (
        <div className="absolute top-0 right-0 flex gap-0.5 p-0.5">
          {Array.from({ length: houses }).map((_, i) => (
            <div key={i} className="w-2 h-2 bg-green-800 rounded-sm shadow-sm" />
          ))}
        </div>
      )}

      {/* Owner Indicator */}
      {owner && (
        <div className={`absolute bottom-0 inset-x-0 h-1 ${owner === 'w' ? 'bg-white' : 'bg-slate-900'} shadow-inner opacity-80`} />
      )}

      {/* Piece */}
      <div className="z-10 transform transition-transform active:scale-90">
        {piece && getPieceIcon(piece)}
        {!piece && isValidMove && <div className="w-3 h-3 bg-black/10 rounded-full" />}
      </div>
    </div>
  );
};

export default SquareComponent;
