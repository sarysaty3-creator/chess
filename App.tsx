
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Chess, Move } from 'chess.js';
import { 
  PlayerColor, 
  GameState, 
  SquareType, 
  PropertyTier 
} from './types';
import { 
  STARTING_MONEY, 
  BOUNTIES, 
  getSquareConfig, 
  TIER_CONFIG 
} from './constants';
import Board from './components/Board';
import StatsPanel from './components/StatsPanel';
import ActionLog from './components/ActionLog';

const App: React.FC = () => {
  const [chess] = useState(new Chess());
  const [game, setGame] = useState<GameState>({
    money: { w: STARTING_MONEY, b: STARTING_MONEY },
    ownership: {},
    houses: {},
    log: ['Game started. Good luck!'],
    turnPhase: 'MOVE',
    winner: null,
    winReason: null,
    jail: { w: 0, b: 0 },
  });

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);

  const currentPlayer = chess.turn() as PlayerColor;
  const opponent = currentPlayer === 'w' ? 'b' : 'w';

  const addLog = (msg: string) => {
    setGame(prev => ({ ...prev, log: [msg, ...prev.log.slice(0, 49)] }));
  };

  const handleMove = (from: string, to: string) => {
    if (game.turnPhase !== 'MOVE') return;

    // Check jail status
    if (game.jail[currentPlayer] > 0) {
      addLog(`${currentPlayer === 'w' ? 'White' : 'Black'} is in jail and skips turn.`);
      setGame(prev => ({
        ...prev,
        jail: { ...prev.jail, [currentPlayer]: prev.jail[currentPlayer] - 1 },
        turnPhase: 'ECONOMY'
      }));
      return;
    }

    try {
      const move = chess.move({ from, to, promotion: 'q' });
      if (!move) return;

      let newMoney = { ...game.money };
      
      // Bounty check
      if (move.captured) {
        const bounty = BOUNTIES[move.captured as keyof typeof BOUNTIES] || 0;
        newMoney[currentPlayer] += bounty;
        addLog(`${currentPlayer === 'w' ? 'White' : 'Black'} captured ${move.captured} and received $${bounty}!`);
      }

      // Checkmate check
      if (chess.isCheckmate()) {
        setGame(prev => ({ 
          ...prev, 
          money: newMoney, 
          winner: currentPlayer, 
          winReason: 'Checkmate!',
          turnPhase: 'GAME_OVER' 
        }));
        return;
      }

      // Transition to Property Phase
      const squareIndex = (8 - parseInt(to[1])) * 8 + (to.charCodeAt(0) - 97);
      const row = Math.floor(squareIndex / 8);
      const col = squareIndex % 8;
      const config = getSquareConfig(row, col);

      setGame(prev => ({
        ...prev,
        money: newMoney,
        turnPhase: 'PROPERTY_ACTION',
        pendingProperty: to,
      }));

      // Apply automatic special square effects or prepare for property decision
      processSquareEffect(config, to, newMoney);

      setSelectedSquare(null);
      setValidMoves([]);
    } catch (e) {
      console.error("Invalid move", e);
    }
  };

  const processSquareEffect = (config: any, square: string, currentMoney: any) => {
    const p = chess.turn() === 'w' ? 'b' : 'w'; // The player who JUST moved

    switch (config.type) {
      case SquareType.TAX:
        deductMoney(p, 100, 'Tax payment');
        setGame(prev => ({ ...prev, turnPhase: 'ECONOMY' }));
        break;
      case SquareType.BONUS:
        setGame(prev => ({
          ...prev,
          money: { ...prev.money, [p]: prev.money[p] + 150 },
          turnPhase: 'ECONOMY'
        }));
        addLog(`${p === 'w' ? 'White' : 'Black'} received $150 Bonus!`);
        break;
      case SquareType.JAIL:
        setGame(prev => ({
          ...prev,
          jail: { ...prev.jail, [p]: 2 },
          turnPhase: 'ECONOMY'
        }));
        addLog(`${p === 'w' ? 'White' : 'Black'} sent to jail!`);
        break;
      case SquareType.FREE_MOVE:
        // Technically this lets them move again, let's just give extra cash for simplicity 
        // OR implement actual extra move. 
        // For standard "Free Move" we just set phase back to MOVE but with same player turn logic
        // But chess.js manages turn automatically on move().
        // Simplest: give $100 and skip property phase
        setGame(prev => ({
          ...prev,
          money: { ...prev.money, [p]: prev.money[p] + 100 },
          turnPhase: 'ECONOMY'
        }));
        addLog(`${p === 'w' ? 'White' : 'Black'} landed on Free Move and gained $100!`);
        break;
      case SquareType.PROPERTY:
        const owner = game.ownership[square];
        if (owner && owner !== p) {
          // Pay rent
          const houses = game.houses[square] || 0;
          let rent = config.property.rent;
          if (houses === 1) rent = Math.floor(rent * 1.5);
          if (houses === 2) rent = rent * 2;
          
          deductMoney(p, rent, `Rent for ${square} to ${owner === 'w' ? 'White' : 'Black'}`);
          setGame(prev => ({
            ...prev,
            money: {
              ...prev.money,
              [owner]: prev.money[owner] + rent
            },
            turnPhase: 'ECONOMY'
          }));
        } else if (owner === p) {
          addLog(`Landed on own property ${square}.`);
          setGame(prev => ({ ...prev, turnPhase: 'ECONOMY' }));
        }
        // If unowned, we wait for user to click "Buy" in Sidebar
        break;
      case SquareType.SAFE:
      default:
        setGame(prev => ({ ...prev, turnPhase: 'ECONOMY' }));
        break;
    }
  };

  const deductMoney = (player: PlayerColor, amount: number, reason: string) => {
    setGame(prev => {
      const newAmount = prev.money[player] - amount;
      if (newAmount < 0) {
        return {
          ...prev,
          money: { ...prev.money, [player]: 0 },
          winner: player === 'w' ? 'b' : 'w',
          winReason: `Bankruptcy: ${reason}`,
          turnPhase: 'GAME_OVER'
        };
      }
      return {
        ...prev,
        money: { ...prev.money, [player]: newAmount },
      };
    });
    addLog(`${player === 'w' ? 'White' : 'Black'} paid $${amount} (${reason}).`);
  };

  const buyProperty = () => {
    if (!game.pendingProperty) return;
    const square = game.pendingProperty;
    const squareIndex = (8 - parseInt(square[1])) * 8 + (square.charCodeAt(0) - 97);
    const config = getSquareConfig(Math.floor(squareIndex / 8), squareIndex % 8);
    
    if (!config.property) return;
    
    const cost = config.property.cost;
    const p = chess.turn() === 'w' ? 'b' : 'w'; // The active player just moved

    if (game.money[p] >= cost) {
      setGame(prev => ({
        ...prev,
        money: { ...prev.money, [p]: prev.money[p] - cost },
        ownership: { ...prev.ownership, [square]: p },
        turnPhase: 'ECONOMY',
        pendingProperty: undefined
      }));
      addLog(`${p === 'w' ? 'White' : 'Black'} bought ${square} for $${cost}.`);
    } else {
      addLog(`Not enough money to buy ${square}.`);
    }
  };

  const skipProperty = () => {
    setGame(prev => ({ ...prev, turnPhase: 'ECONOMY', pendingProperty: undefined }));
  };

  const endTurn = () => {
    setGame(prev => ({ ...prev, turnPhase: 'MOVE' }));
    addLog(`Turn ended. It's ${chess.turn() === 'w' ? 'White' : 'Black'}'s move.`);
  };

  const buildHouse = (square: string) => {
    const p = chess.turn() as PlayerColor;
    const owner = game.ownership[square];
    if (owner !== p) return;

    const currentHouses = game.houses[square] || 0;
    if (currentHouses >= 2) {
      addLog(`Maximum houses built on ${square}.`);
      return;
    }

    const houseCost = 100; // Flat house cost
    if (game.money[p] >= houseCost) {
      setGame(prev => ({
        ...prev,
        money: { ...prev.money, [p]: prev.money[p] - houseCost },
        houses: { ...prev.houses, [square]: currentHouses + 1 }
      }));
      addLog(`${p === 'w' ? 'White' : 'Black'} built a house on ${square} for $${houseCost}.`);
    } else {
      addLog(`Not enough money to build a house on ${square}.`);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      <header className="mb-8 text-center">
        <h1 className="text-5xl font-bold text-slate-800 tracking-tight">♟️💰 CHESSOPOLY</h1>
        <p className="text-slate-600 mt-2 serif italic">Strategy meets Economics</p>
      </header>

      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Stats */}
        <div className="lg:col-span-3 space-y-6">
          <StatsPanel player="w" stats={game} isCurrent={currentPlayer === 'w'} />
          <StatsPanel player="b" stats={game} isCurrent={currentPlayer === 'b'} />
        </div>

        {/* Center: Board */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative chess-board w-full max-w-[600px] bg-[#d2b48c] p-4 rounded-lg shadow-2xl">
            <Board 
              chess={chess} 
              game={game}
              selectedSquare={selectedSquare}
              validMoves={validMoves}
              onSquareClick={(square) => {
                if (game.turnPhase !== 'MOVE') return;
                
                const piece = chess.get(square as any);
                if (piece && piece.color === currentPlayer) {
                  setSelectedSquare(square);
                  setValidMoves(chess.moves({ square: square as any, verbose: true }));
                } else if (selectedSquare) {
                  handleMove(selectedSquare, square);
                }
              }}
            />

            {game.winner && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center rounded-lg z-50 text-white text-center p-8">
                <h2 className="text-6xl font-bold mb-4">VICTORY!</h2>
                <p className="text-2xl mb-2">{game.winner === 'w' ? 'WHITE' : 'BLACK'} WINS</p>
                <p className="text-lg opacity-80 serif italic">{game.winReason}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-8 px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-beige-100 transition shadow-lg"
                >
                  NEW GAME
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-4 w-full justify-center">
             {game.turnPhase === 'PROPERTY_ACTION' && game.pendingProperty && (
               <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-slate-200 animate-bounce">
                 <p className="font-bold mb-2">Buy {game.pendingProperty}?</p>
                 <div className="flex gap-2">
                   <button onClick={buyProperty} className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700">Yes</button>
                   <button onClick={skipProperty} className="bg-slate-400 text-white px-4 py-1 rounded hover:bg-slate-500">Skip</button>
                 </div>
               </div>
             )}
             {game.turnPhase === 'ECONOMY' && (
               <button 
                onClick={endTurn}
                className="bg-slate-800 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-slate-700 transition transform hover:scale-105"
               >
                 FINISH TURN
               </button>
             )}
          </div>
        </div>

        {/* Right Side: Log & Economy Actions */}
        <div className="lg:col-span-3 space-y-6">
          <ActionLog log={game.log} />
          
          <div className="bg-white/80 p-6 rounded-xl shadow-md border border-slate-200">
            <h3 className="text-xl font-bold mb-4 serif border-b pb-2">Your Assets</h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {Object.entries(game.ownership)
                .filter(([_, owner]) => owner === currentPlayer)
                .map(([square]) => (
                  <div key={square} className="flex justify-between items-center p-2 bg-slate-50 rounded text-sm">
                    <span className="font-bold">{square}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Houses: {game.houses[square] || 0}</span>
                      {game.turnPhase === 'ECONOMY' && (game.houses[square] || 0) < 2 && (
                        <button 
                          onClick={() => buildHouse(square)}
                          className="bg-amber-600 text-white px-2 py-0.5 rounded text-[10px] hover:bg-amber-700"
                        >
                          BUILD ($100)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              {Object.entries(game.ownership).filter(([_, o]) => o === currentPlayer).length === 0 && (
                <p className="text-slate-400 text-sm italic">No properties owned yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
