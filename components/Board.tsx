
import React from 'react';
import { Chess, Square } from 'chess.js';
import { GameState, SquareType } from '../types';
import { getSquareConfig } from '../constants';
import SquareComponent from './Square';

interface BoardProps {
  chess: Chess;
  game: GameState;
  onSquareClick: (square: string) => void;
  selectedSquare: string | null;
  validMoves: any[];
}

const Board: React.FC<BoardProps> = ({ chess, game, onSquareClick, selectedSquare, validMoves }) => {
  const board = chess.board();

  return (
    <div className="grid grid-cols-8 grid-rows-8 w-full h-full border-4 border-slate-800">
      {board.map((row, rowIndex) =>
        row.map((piece, colIndex) => {
          const square = (String.fromCharCode(97 + colIndex) + (8 - rowIndex)) as Square;
          const config = getSquareConfig(rowIndex, colIndex);
          const isSelected = selectedSquare === square;
          const isValidMove = validMoves.some(m => m.to === square);
          const owner = game.ownership[square];
          const houses = game.houses[square] || 0;

          return (
            <SquareComponent
              key={square}
              square={square}
              piece={piece}
              config={config}
              isSelected={isSelected}
              isValidMove={isValidMove}
              owner={owner}
              houses={houses}
              isDark={(rowIndex + colIndex) % 2 === 1}
              onClick={() => onSquareClick(square)}
            />
          );
        })
      )}
    </div>
  );
};

export default Board;
