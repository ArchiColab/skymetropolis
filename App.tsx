
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Grid, TileData, BuildingType, CityStats, EnergyTip, NewsItem, GameState } from './types';
import { GRID_SIZE, BUILDINGS, TICK_RATE_MS, INITIAL_FUNDS, SOLAR_UPGRADE_COST, SOLAR_POWER_REDUCTION, MAX_ELECTRICITY, VICTORY_POPULATION } from './constants';
import IsoMap from './components/IsoMap';
import UIOverlay from './components/UIOverlay';
import StartScreen from './components/StartScreen';
import { generateEnergyTip, generateNewsEvent } from './services/geminiService';

const createInitialGrid = (): Grid => {
  const grid: Grid = [];
  const center = GRID_SIZE / 2;

  for (let y = 0; y < GRID_SIZE; y++) {
    const row: TileData[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      const dist = Math.sqrt((x-center)*(x-center) + (y-center)*(y-center));
      row.push({ x, y, buildingType: BuildingType.None });
    }
    grid.push(row);
  }
  return grid;
};

function App() {
  const [gameState, setGameState] = useState<GameState>('playing');
  const [gameStarted, setGameStarted] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);

  const [grid, setGrid] = useState<Grid>(createInitialGrid);
  // Initial Stats
  const [stats, setStats] = useState<CityStats>({ 
      funds: INITIAL_FUNDS, 
      profit: 0, 
      electricity: 0, 
      population: 0, 
      day: 1 
  });
  const [selectedTool, setSelectedTool] = useState<BuildingType>(BuildingType.Road);
  
  const [currentTip, setCurrentTip] = useState<EnergyTip | null>(null);
  const [newsFeed, setNewsFeed] = useState<NewsItem[]>([]);
  
  const gridRef = useRef(grid);
  const statsRef = useRef(stats);
  const aiEnabledRef = useRef(aiEnabled);

  useEffect(() => { gridRef.current = grid; }, [grid]);
  useEffect(() => { statsRef.current = stats; }, [stats]);
  useEffect(() => { aiEnabledRef.current = aiEnabled; }, [aiEnabled]);

  const addNewsItem = useCallback((item: NewsItem) => {
    setNewsFeed(prev => [...prev.slice(-20), item]); // Increased feed history
  }, []);

  const fetchTip = useCallback(() => {
    // Synchronous local tip generation
    const tip = generateEnergyTip(statsRef.current);
    setCurrentTip(tip);
  }, []);

  const fetchNews = useCallback(async () => {
    if (!aiEnabledRef.current) return;
    // Increased probability of fetching news (35% chance per tick)
    if (Math.random() > 0.35) return; 
    
    const news = await generateNewsEvent(statsRef.current);
    if (news) addNewsItem(news);
  }, [addNewsItem]);


  useEffect(() => {
    if (!gameStarted) return;
    addNewsItem({ id: Date.now().toString(), text: "Energy grid online. Mission: 2000 Residents | Limit: 1000kW", type: 'positive' });
    fetchTip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameStarted]);


  // --- Game Loop ---
  useEffect(() => {
    if (!gameStarted || gameState !== 'playing') return;

    const intervalId = setInterval(() => {
      let dailyProfit = 0;
      let totalElectricity = 0;
      let totalPop = 0;

      gridRef.current.flat().forEach(tile => {
        if (tile.buildingType !== BuildingType.None) {
          const config = BUILDINGS[tile.buildingType];
          
          // Calculate Power
          let tilePower = config.powerDraw;
          if (tile.buildingType === BuildingType.Residential && tile.hasSolar) {
            tilePower = Math.max(0, tilePower - SOLAR_POWER_REDUCTION);
          }
          totalElectricity += tilePower;

          // Calculate Profit
          dailyProfit += config.profitGen;

          // Calculate Pop (simplified, no growth curve, just instant pop for now)
          totalPop += config.popGen;
        }
      });

      // Win/Loss Conditions
      if (totalElectricity > MAX_ELECTRICITY) {
        setGameState('gameOver');
        setStats(prev => ({ ...prev, electricity: totalElectricity })); // Update final stat
        return;
      }

      if (totalPop >= VICTORY_POPULATION) {
        setGameState('victory');
        setStats(prev => ({ ...prev, population: totalPop })); // Update final stat
        return;
      }

      setStats(prev => {
        const newStats = {
          funds: prev.funds + dailyProfit, // Add daily profit to total investment funds
          profit: dailyProfit,
          electricity: totalElectricity,
          population: totalPop,
          day: prev.day + 1,
        };
        return newStats;
      });

      fetchNews();

    }, TICK_RATE_MS);

    return () => clearInterval(intervalId);
  }, [fetchNews, gameStarted, gameState]);

  // --- Periodic Tip Update ---
  useEffect(() => {
    if (!gameStarted || gameState !== 'playing') return;
    const interval = setInterval(() => {
        fetchTip();
    }, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [gameStarted, gameState, fetchTip]);


  // --- Interaction Logic ---

  const handleTileClick = useCallback((x: number, y: number) => {
    if (!gameStarted || gameState !== 'playing') return; 

    const currentGrid = gridRef.current;
    const currentStats = statsRef.current;
    const tool = selectedTool; 
    
    if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return;

    const currentTile = currentGrid[y][x];
    const buildingConfig = BUILDINGS[tool];

    // Bulldoze
    if (tool === BuildingType.None) {
      if (currentTile.buildingType !== BuildingType.None) {
        const demolishCost = 50;
        if (currentStats.funds >= demolishCost) {
            const newGrid = currentGrid.map(row => [...row]);
            newGrid[y][x] = { ...currentTile, buildingType: BuildingType.None, hasSolar: false };
            setGrid(newGrid);
            setStats(prev => ({ ...prev, funds: prev.funds - demolishCost }));
        } else {
            addNewsItem({id: Date.now().toString(), text: "Insufficient funds for demolition.", type: 'negative'});
        }
      }
      return;
    }

    // Solar Upgrade Logic (Clicking existing residential with residential tool)
    if (tool === BuildingType.Residential && currentTile.buildingType === BuildingType.Residential) {
        if (!currentTile.hasSolar) {
            if (currentStats.funds >= SOLAR_UPGRADE_COST) {
                const newGrid = currentGrid.map(row => [...row]);
                newGrid[y][x] = { ...currentTile, hasSolar: true };
                setGrid(newGrid);
                setStats(prev => ({ ...prev, funds: prev.funds - SOLAR_UPGRADE_COST }));
                addNewsItem({id: Date.now().toString(), text: "Solar panels installed.", type: 'positive'});
            } else {
                addNewsItem({id: Date.now().toString(), text: "Insufficient funds for solar upgrade.", type: 'negative'});
            }
        }
        return;
    }

    // Placement Logic
    if (currentTile.buildingType === BuildingType.None) {
      if (currentStats.funds >= buildingConfig.cost) {
        setStats(prev => ({ ...prev, funds: prev.funds - buildingConfig.cost }));
        
        const newGrid = currentGrid.map(row => [...row]);
        newGrid[y][x] = { ...currentTile, buildingType: tool, hasSolar: false };
        setGrid(newGrid);
      } else {
        addNewsItem({id: Date.now().toString() + Math.random(), text: `Insufficient investment funds for ${buildingConfig.name}.`, type: 'negative'});
      }
    }
  }, [selectedTool, addNewsItem, gameStarted, gameState]);


  const handleStart = (enabled: boolean) => {
    setAiEnabled(enabled);
    setGameStarted(true);
    setGameState('playing');
    setGrid(createInitialGrid());
    setStats({ funds: INITIAL_FUNDS, profit: 0, electricity: 0, population: 0, day: 1 });
    setNewsFeed([]);
  };

  const handleRestart = () => {
    handleStart(aiEnabled);
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden selection:bg-transparent selection:text-transparent bg-sky-900">
      <IsoMap 
        grid={grid} 
        onTileClick={handleTileClick} 
        hoveredTool={selectedTool}
        population={stats.population}
      />
      
      {!gameStarted && (
        <StartScreen onStart={handleStart} />
      )}

      {gameStarted && (
        <UIOverlay
          stats={stats}
          gameState={gameState}
          selectedTool={selectedTool}
          onSelectTool={setSelectedTool}
          currentTip={currentTip}
          newsFeed={newsFeed}
          onRequestTip={fetchTip}
          aiEnabled={aiEnabled}
          onRestart={handleRestart}
        />
      )}

      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .animate-fade-in { animation: fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .mask-image-b { -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 15%); mask-image: linear-gradient(to bottom, transparent 0%, black 15%); }
        .writing-mode-vertical { writing-mode: vertical-rl; text-orientation: mixed; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
      `}</style>
    </div>
  );
}

export default App;
