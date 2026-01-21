
import { SquareType, PropertyTier, SquareConfig } from './types';

export const STARTING_MONEY = 1500;

export const BOUNTIES = {
  p: 50,
  n: 100,
  b: 100,
  r: 150,
  q: 300,
  k: 0,
};

export const TIER_CONFIG = {
  [PropertyTier.LOW]: { cost: 100, rent: 25 },
  [PropertyTier.MID]: { cost: 200, rent: 50 },
  [PropertyTier.HIGH]: { cost: 300, rent: 75 },
};

export const COLOR_GROUPS = {
  2: 'bg-red-200',
  3: 'bg-green-200',
  4: 'bg-blue-200',
  5: 'bg-amber-200',
};

export const getSquareConfig = (row: number, col: number): SquareConfig => {
  // Corners
  if (row === 0 && col === 0) return { type: SquareType.TAX, label: 'TAX $100' };
  if (row === 0 && col === 7) return { type: SquareType.BONUS, label: 'BONUS $150' };
  if (row === 7 && col === 0) return { type: SquareType.JAIL, label: 'JAIL' };
  if (row === 7 && col === 7) return { type: SquareType.FREE_MOVE, label: 'FREE MOVE' };

  // Safe Rows
  if (row <= 1 || row >= 6) return { type: SquareType.SAFE };

  // Central High-value
  const isCentral = (row === 3 || row === 4) && (col === 3 || col === 4);
  if (isCentral) {
    return {
      type: SquareType.PROPERTY,
      property: {
        tier: PropertyTier.HIGH,
        cost: TIER_CONFIG[PropertyTier.HIGH].cost,
        rent: TIER_CONFIG[PropertyTier.HIGH].rent,
        colorGroup: COLOR_GROUPS[row as keyof typeof COLOR_GROUPS] || 'bg-slate-200',
      },
    };
  }

  // Edge Properties (Rows 2-5)
  const isEdge = col === 0 || col === 7;
  const tier = isEdge ? PropertyTier.LOW : PropertyTier.MID;

  return {
    type: SquareType.PROPERTY,
    property: {
      tier,
      cost: TIER_CONFIG[tier].cost,
      rent: TIER_CONFIG[tier].rent,
      colorGroup: COLOR_GROUPS[row as keyof typeof COLOR_GROUPS] || 'bg-slate-200',
    },
  };
};
