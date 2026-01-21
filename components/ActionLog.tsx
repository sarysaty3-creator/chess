
import React from 'react';

interface ActionLogProps {
  log: string[];
}

const ActionLog: React.FC<ActionLogProps> = ({ log }) => {
  return (
    <div className="bg-slate-900 text-slate-300 p-6 rounded-xl shadow-lg h-64 flex flex-col">
      <h3 className="text-xs font-black text-slate-500 mb-4 tracking-[0.2em] uppercase">Activity Log</h3>
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar text-sm font-medium">
        {log.map((entry, i) => (
          <div key={i} className={`pb-2 border-b border-white/5 last:border-0 ${i === 0 ? 'text-white' : 'opacity-60'}`}>
            <span className="text-[10px] text-slate-500 mr-2 opacity-50">[{log.length - i}]</span>
            {entry}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActionLog;
