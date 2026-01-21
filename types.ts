
export type PlayerColor = 'w' | 'b';

export enum SquareType {
  SAFE = 'SAFE',
  PROPERTY = 'PROPERTY',
  TAX = 'TAX',
  BONUS = 'BONUS',
  JAIL = 'JAIL',
  FREE_MOVE = 'FREE_MOVE',
}

export enum PropertyTier {
  LOW = 'LOW',
  MID = 'MID',
  HIGH = 'HIGH',
}

export interface PropertyData {
  tier: PropertyTier;
  cost: number;
  rent: number;
  colorGroup: string;
}

export interface SquareConfig {
  type: SquareType;
  property?: PropertyData;
  label?: string;
}

export interface GameState {
  money: { w: number; b: number };
  ownership: Record<string, PlayerColor | null>; // square index as key (e.g., "32")
  houses: Record<string, number>;
  log: string[];
  turnPhase: 'MOVE' | 'PROPERTY_ACTION' | 'ECONOMY' | 'GAME_OVER';
  winner: PlayerColor | null;
  winReason: string | null;
  jail: { w: number; b: number }; // turns left in jail
  pendingProperty?: string; // square currently being interacted with
}
