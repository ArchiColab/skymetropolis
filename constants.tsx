
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { BuildingConfig, BuildingType, EnergyTip } from './types';

// Map Settings
export const GRID_SIZE = 15;

// Game Settings
export const TICK_RATE_MS = 2000; // Game loop updates every 2 seconds (1 Day)
export const INITIAL_FUNDS = 5000;

export const MAX_ELECTRICITY = 1000; // Game Over limit
export const VICTORY_POPULATION = 2000; // Win condition

export const BUILDINGS: Record<BuildingType, BuildingConfig> = {
  [BuildingType.None]: {
    type: BuildingType.None,
    cost: 0,
    name: 'Bulldoze',
    description: 'Clear a tile (Cost: €50)',
    color: '#ef4444', 
    popGen: 0,
    profitGen: 0,
    powerDraw: 0,
  },
  [BuildingType.Road]: {
    type: BuildingType.Road,
    cost: 20,
    name: 'Road',
    description: 'Streetlights use 1kW',
    color: '#374151',
    popGen: 0,
    profitGen: 0,
    powerDraw: 1, // Fixed consumption per road tile
  },
  [BuildingType.Residential]: {
    type: BuildingType.Residential,
    cost: 200,
    name: 'Housing Project',
    description: '150 Pop, Uses 20kW',
    color: '#f87171',
    popGen: 150, // Updated to 150 citizens
    profitGen: 0,
    powerDraw: 20,
  },
  [BuildingType.Commercial]: {
    type: BuildingType.Commercial,
    cost: 500,
    name: 'Commercial',
    description: 'Profit €10/day, Uses 50kW',
    color: '#60a5fa', 
    popGen: 0,
    profitGen: 10,
    powerDraw: 50,
  },
  [BuildingType.DataCenter]: { // Replaces Industrial
    type: BuildingType.DataCenter,
    cost: 2000,
    name: 'Data Center',
    description: 'Profit €100/day, Uses 300kW',
    color: '#6366f1', // Indigo
    popGen: 0,
    profitGen: 100,
    powerDraw: 300,
  },
  [BuildingType.Park]: {
    type: BuildingType.Park,
    cost: 100,
    name: 'Park',
    description: 'Eco-friendly. 0kW',
    color: '#4ade80',
    popGen: 5,
    profitGen: 0,
    powerDraw: 0,
  },
};

export const SOLAR_UPGRADE_COST = 150;
export const SOLAR_POWER_REDUCTION = 15; // Reduces power draw significantly

export const ENERGY_TIPS_LIST: EnergyTip[] = [
  { text: "Install solar panels on residential buildings to drop power usage by 75%.", category: 'tip' },
  { text: "Data Centers generate massive profits but consume 300kW each. Build carefully!", category: 'warning' },
  { text: "Keep your total power usage under 1000kW to avoid grid failure.", category: 'warning' },
  { text: "Commercial zones provide steady income with moderate power usage.", category: 'info' },
  { text: "Road streetlights add up. Don't build unnecessary roads.", category: 'tip' },
  { text: "Save funds during the day to invest in expensive infrastructure later.", category: 'tip' },
  { text: "Parks don't consume electricity and boost district happiness.", category: 'info' },
  { text: "You need 2000 residents to win the district contract.", category: 'info' },
  { text: "Upgrading to solar costs €150 but saves money on grid expansion long-term.", category: 'tip' },
  { text: "Watch the electricity gauge! Hitting 1000kW will crash the system.", category: 'warning' },
  { text: "A mix of Commercial and Data Centers balances risk and reward.", category: 'tip' },
  { text: "Every 150 residents require roughly 20kW of power without solar.", category: 'info' },
  { text: "Bulldozing refunds nothing but costs €50. Plan ahead.", category: 'warning' },
  { text: "High density housing increases population fast, but watch the load.", category: 'tip' },
  { text: "Sustainable growth wins the game. Don't rush Data Centers.", category: 'info' },
];
