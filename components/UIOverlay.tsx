
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useRef } from 'react';
import { BuildingType, CityStats, EnergyTip, NewsItem, GameState } from '../types';
import { BUILDINGS, SOLAR_UPGRADE_COST, SOLAR_POWER_REDUCTION, MAX_ELECTRICITY, VICTORY_POPULATION } from '../constants';

interface UIOverlayProps {
  stats: CityStats;
  gameState: GameState;
  selectedTool: BuildingType;
  onSelectTool: (type: BuildingType) => void;
  currentTip: EnergyTip | null;
  newsFeed: NewsItem[];
  onRequestTip: () => void;
  aiEnabled: boolean;
  onRestart: () => void;
}

const tools = [
  BuildingType.None, // Bulldoze
  BuildingType.Road,
  BuildingType.Residential,
  BuildingType.Commercial,
  BuildingType.DataCenter,
  BuildingType.Park,
];

const ToolButton: React.FC<{
  type: BuildingType;
  isSelected: boolean;
  onClick: () => void;
  funds: number;
}> = ({ type, isSelected, onClick, funds }) => {
  const config = BUILDINGS[type];
  const canAfford = funds >= config.cost;
  const isBulldoze = type === BuildingType.None;
  
  const bgColor = isBulldoze ? config.color : config.color;

  return (
    <button
      onClick={onClick}
      disabled={!isBulldoze && !canAfford}
      className={`
        relative flex flex-col items-center justify-center rounded-lg border-2 transition-all shadow-lg backdrop-blur-sm flex-shrink-0
        w-16 h-16 md:w-20 md:h-20
        ${isSelected ? 'border-white bg-white/20 scale-110 z-10' : 'border-gray-600 bg-gray-900/80 hover:bg-gray-800'}
        ${!isBulldoze && !canAfford ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      title={`${config.name}: ${config.description}`}
    >
      <div className="w-8 h-8 md:w-10 md:h-10 rounded mb-1 border border-black/30 shadow-inner flex items-center justify-center overflow-hidden" style={{ backgroundColor: isBulldoze ? 'transparent' : bgColor }}>
        {isBulldoze && <div className="w-full h-full bg-red-600 text-white flex justify-center items-center font-bold text-lg">✕</div>}
        {type === BuildingType.Road && <div className="w-full h-2 bg-gray-800 transform -rotate-45"></div>}
      </div>
      <span className="text-[9px] font-bold text-white uppercase tracking-wider drop-shadow-md leading-none mb-1">{config.name}</span>
      {config.cost > 0 && (
        <div className="flex flex-col items-center leading-none gap-0.5">
            <span className={`text-[9px] font-mono ${canAfford ? 'text-green-300' : 'text-red-400'}`}>€{config.cost}</span>
            <span className="text-[8px] text-orange-300 font-mono">⚡{config.powerDraw}kW</span>
        </div>
      )}
    </button>
  );
};

const UIOverlay: React.FC<UIOverlayProps> = ({
  stats,
  gameState,
  selectedTool,
  onSelectTool,
  currentTip,
  newsFeed,
  onRequestTip,
  aiEnabled,
  onRestart
}) => {
  const newsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (newsRef.current) {
      newsRef.current.scrollTop = newsRef.current.scrollHeight;
    }
  }, [newsFeed]);

  const electricityPercent = (stats.electricity / MAX_ELECTRICITY) * 100;
  const isDanger = electricityPercent > 80;
  const isWarning = electricityPercent > 60;
  
  const electricityColor = isDanger ? 'text-red-500' : isWarning ? 'text-orange-400' : 'text-emerald-300';

  return (
    <>
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2 md:p-4 font-sans z-10">
      
      {/* Top Bar: Energy & Finances */}
      <div className="flex flex-col gap-2 w-full">
        
        {/* Main Header + Stats */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-start pointer-events-auto gap-2 w-full max-w-full">
            
            {/* Stats Panel */}
            <div className="bg-slate-900/95 text-white p-2 md:p-3 rounded-xl border border-slate-600 shadow-2xl backdrop-blur-md flex flex-wrap gap-x-4 gap-y-2 items-center justify-between w-full md:w-auto relative overflow-hidden">
                {/* Danger pulse if critical */}
                {isDanger && <div className="absolute inset-0 bg-red-500/10 animate-pulse pointer-events-none"></div>}

                {/* Electricity - Main Focus */}
                <div className="flex flex-col min-w-[100px]">
                    <span className={`text-[9px] md:text-[10px] uppercase font-bold tracking-widest flex items-center gap-1 ${isDanger ? 'text-red-400 animate-pulse' : 'text-orange-400'}`}>
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"></path></svg>
                        Energy Load
                    </span>
                    <span className={`text-xl md:text-3xl font-black font-mono drop-shadow-md ${electricityColor}`}>
                        {stats.electricity.toLocaleString()} <span className="text-sm opacity-70">/ {MAX_ELECTRICITY}kW</span>
                    </span>
                    {/* Progress Bar */}
                    <div className="w-full h-1 bg-gray-700 rounded-full mt-1 overflow-hidden">
                        <div className={`h-full transition-all duration-500 ${isDanger ? 'bg-red-500' : 'bg-orange-400'}`} style={{width: `${Math.min(electricityPercent, 100)}%`}}></div>
                    </div>
                </div>

                <div className="w-px h-8 bg-slate-700"></div>

                {/* Investment Funds */}
                <div className="flex flex-col min-w-[80px]">
                    <span className="text-[9px] md:text-[10px] text-green-400 uppercase font-bold tracking-widest">Funds</span>
                    <span className="text-lg md:text-2xl font-black text-green-100 font-mono drop-shadow-md">€{stats.funds.toLocaleString()}</span>
                </div>

                <div className="w-px h-8 bg-slate-700"></div>

                {/* Profit */}
                <div className="flex flex-col min-w-[80px]">
                    <span className="text-[9px] md:text-[10px] text-emerald-400 uppercase font-bold tracking-widest">Daily Profit</span>
                    <span className="text-base md:text-xl font-bold text-emerald-200 font-mono drop-shadow-md">
                        +€{stats.profit.toLocaleString()}
                    </span>
                </div>

                <div className="w-px h-8 bg-slate-700"></div>

                {/* Population */}
                <div className="flex flex-col min-w-[60px]">
                    <span className="text-[9px] md:text-[10px] text-blue-400 uppercase font-bold tracking-widest">Pop Goal</span>
                    <span className="text-base md:text-xl font-bold text-blue-200 font-mono drop-shadow-md">
                        {stats.population.toLocaleString()} <span className="text-xs text-blue-400/70">/ {VICTORY_POPULATION}</span>
                    </span>
                </div>
                
                <div className="w-px h-8 bg-slate-700 hidden md:block"></div>

                {/* Day */}
                <div className="flex flex-col items-end hidden md:flex">
                    <span className="text-[9px] md:text-[10px] text-slate-400 uppercase font-bold tracking-widest">Day</span>
                    <span className="text-base md:text-lg font-bold text-white font-mono">{stats.day}</span>
                </div>
            </div>

            {/* AI Advisor Panel */}
            <div className={`w-full md:w-80 bg-indigo-900/90 text-white rounded-xl border-2 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.4)] backdrop-blur-md overflow-hidden transition-all ${!aiEnabled ? 'opacity-90' : ''}`}>
                <div className="bg-indigo-800/80 px-3 md:px-4 py-1.5 md:py-2 flex justify-between items-center border-b border-indigo-600">
                    <span className="font-bold uppercase text-[10px] md:text-xs tracking-widest flex items-center gap-2 shadow-sm">
                    <span className={`w-2 h-2 rounded-full ${aiEnabled ? 'bg-cyan-400' : 'bg-green-400'}`}></span>
                    Energy Advisor
                    </span>
                    <button onClick={onRequestTip} className="text-[10px] bg-indigo-700 hover:bg-indigo-600 px-2 py-0.5 rounded uppercase font-bold transition-colors">
                        Next Tip
                    </button>
                </div>
                
                <div className="p-3 md:p-4 min-h-[60px] flex items-center justify-center">
                    {currentTip ? (
                        <p className={`text-xs md:text-sm font-medium leading-tight drop-shadow italic text-center ${currentTip.category === 'warning' ? 'text-amber-300' : 'text-indigo-100'}`}>
                            "{currentTip.text}"
                        </p>
                    ) : (
                        <div className="text-xs text-gray-400 italic">Analysing grid data...</div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Bottom Bar: Tools & News */}
      <div className="flex flex-col-reverse md:flex-row md:justify-between md:items-end pointer-events-auto mt-auto gap-2 w-full max-w-full">
        
        <div className="flex flex-col gap-1 w-full md:w-auto">
            {/* Contextual Help */}
            {selectedTool === BuildingType.Residential && (
                <div className="bg-black/50 text-cyan-300 px-3 py-1 rounded text-[10px] backdrop-blur text-center border border-cyan-500/30">
                    Tip: Click existing housing to install Solar Panels (€{SOLAR_UPGRADE_COST} | -{SOLAR_POWER_REDUCTION}kW)
                </div>
            )}
            
            <div className="flex gap-1 md:gap-2 bg-gray-900/80 p-1 md:p-2 rounded-2xl border border-gray-600/50 backdrop-blur-xl shadow-2xl w-full overflow-x-auto no-scrollbar justify-start md:justify-start">
            <div className="flex gap-1 md:gap-2 min-w-max px-1">
                {tools.map((type) => (
                <ToolButton
                    key={type}
                    type={type}
                    isSelected={selectedTool === type}
                    onClick={() => onSelectTool(type)}
                    funds={stats.funds}
                />
                ))}
            </div>
            <div className="text-[8px] text-gray-500 uppercase writing-mode-vertical flex items-center justify-center font-bold tracking-widest border-l border-gray-700 pl-1 ml-1 select-none">Build</div>
            </div>
        </div>

        {/* News Feed */}
        <div className="w-full md:w-80 h-32 md:h-48 bg-black/80 text-white rounded-xl border border-gray-700/80 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden relative">
          <div className="bg-gray-800/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-300 border-b border-gray-600 flex justify-between items-center">
            <span>District Feed</span>
            <span className={`w-1.5 h-1.5 rounded-full ${aiEnabled ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></span>
          </div>
          
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,rgba(255,255,255,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] opacity-30 z-20"></div>
          
          <div ref={newsRef} className="flex-1 overflow-y-auto p-2 md:p-3 space-y-2 text-[10px] md:text-xs font-mono scroll-smooth mask-image-b z-10">
            {newsFeed.length === 0 && <div className="text-gray-500 italic text-center mt-10">System startup...</div>}
            {newsFeed.map((news) => (
              <div key={news.id} className={`
                border-l-2 pl-2 py-1 transition-all animate-fade-in leading-tight relative
                ${news.type === 'positive' ? 'border-green-500 text-green-200 bg-green-900/20' : ''}
                ${news.type === 'negative' ? 'border-red-500 text-red-200 bg-red-900/20' : ''}
                ${news.type === 'neutral' ? 'border-blue-400 text-blue-100 bg-blue-900/20' : ''}
              `}>
                <span className="opacity-70 text-[8px] absolute top-0.5 right-1">{new Date(Number(news.id.split('.')[0])).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                {news.text}
              </div>
            ))}
          </div>
        </div>

      </div>
      
      {/* Credits */}
      <div className="absolute bottom-1 right-2 md:right-4 text-[8px] md:text-[9px] text-white/30 font-mono text-right pointer-events-auto hover:text-white/60 transition-colors">
        <a href="https://x.com/ammaar" target="_blank" rel="noreferrer">Created by @ammaar</a>
      </div>
    </div>

    {/* End Game Modals */}
    {gameState !== 'playing' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 pointer-events-auto animate-fade-in">
            <div className={`max-w-md w-full p-8 rounded-2xl border-2 shadow-2xl text-center relative overflow-hidden ${gameState === 'victory' ? 'bg-indigo-900/90 border-cyan-400' : 'bg-red-900/90 border-red-500'}`}>
                {/* Background Glow */}
                <div className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-30 ${gameState === 'victory' ? 'bg-cyan-400' : 'bg-red-500'}`}></div>
                
                <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter relative z-10">
                    {gameState === 'victory' ? 'Victory!' : 'System Failure'}
                </h2>
                <div className="text-lg text-white/80 mb-6 font-medium relative z-10">
                    {gameState === 'victory' 
                        ? `You built a thriving metropolis with ${stats.population} residents!` 
                        : `Energy consumption exceeded safety limits. Grid collapse.`}
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-8 text-sm relative z-10">
                    <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-white/50 uppercase text-[10px] font-bold">Residents</div>
                        <div className="text-xl font-mono text-white">{stats.population}</div>
                    </div>
                    <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-white/50 uppercase text-[10px] font-bold">Days Survived</div>
                        <div className="text-xl font-mono text-white">{stats.day}</div>
                    </div>
                </div>

                <button 
                    onClick={onRestart}
                    className={`relative z-10 w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all transform hover:scale-[1.02] shadow-lg
                        ${gameState === 'victory' 
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-white shadow-cyan-500/30' 
                            : 'bg-red-500 hover:bg-red-400 text-white shadow-red-500/30'
                        }`}
                >
                    Try Again
                </button>
            </div>
        </div>
    )}
    </>
  );
};

export default UIOverlay;
