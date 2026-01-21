
import React from 'react';
import { PlayerColor, GameState } from '../types';

interface StatsProps {
  player: PlayerColor;
  stats: GameState;
  isCurrent: boolean;
}

const StatsPanel: React.FC<StatsProps> = ({ player, stats, isCurrent }) => {
  const isWhite = player === 'w';
  const name = isWhite ? 'WHITE' : 'BLACK';
  const balance = stats.money[player];
  const propertiesCount = Object.values(stats.ownership).filter(o => o === player).length;
  
  return (
    <div className={`p-6 rounded-2xl transition-all duration-300 border-2 ${
      isCurrent 
        ? 'bg-white shadow-xl border-amber-400 scale-105 ring-4 ring-amber-100' 
        : 'bg-white/40 shadow-sm border-transparent'
    }`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className={`text-2xl font-bold serif tracking-wide ${isWhite ? 'text-slate-800' : 'text-slate-900'}`}>
          {name}
        </h2>
        {isCurrent && <span className="text-xs bg-amber-400 text-white px-2 py-0.5 rounded-full font-bold animate-pulse">ACTIVE</span>}
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between items-end">
          <span className="text-slate-500 text-sm font-medium">BALANCE</span>
          <span className="text-3xl font-black text-slate-800">${balance.toLocaleString()}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <div className="text-center">
            <span className="block text-[10px] text-slate-400 uppercase font-bold">Assets</span>
            <span className="text-lg font-bold">{propertiesCount}</span>
          </div>
          <div className="text-center">
            <span className="block text-[10px] text-slate-400 uppercase font-bold">In Jail</span>
            <span className="text-lg font-bold">{stats.jail[player] > 0 ? `${stats.jail[player]}t` : 'No'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
