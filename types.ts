
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
export enum BuildingType {
  None = 'None',
  Road = 'Road',
  Residential = 'Residential',
  Commercial = 'Commercial',
  DataCenter = 'DataCenter', // Replaces Industrial
  Park = 'Park',
}

export interface BuildingConfig {
  type: BuildingType;
  cost: number;
  name: string;
  description: string;
  color: string; // Main color for 3D material
  popGen: number; // Population generation per tick
  profitGen: number; // Euro generation per tick
  powerDraw: number; // Electricity consumption per tick (kW)
}

export interface TileData {
  x: number;
  y: number;
  buildingType: BuildingType;
  variant?: number;
  hasSolar?: boolean; // For Residential upgrades
}

export type Grid = TileData[][];

export interface CityStats {
  funds: number; // Investment budget (Euro)
  profit: number; // Daily income (Euro)
  electricity: number; // Total consumption (kW)
  population: number;
  day: number;
}

export interface EnergyTip {
  text: string;
  category: 'tip' | 'warning' | 'info';
}

export interface NewsItem {
  id: string;
  text: string;
  type: 'positive' | 'negative' | 'neutral';
}

export type GameState = 'playing' | 'victory' | 'gameOver';
