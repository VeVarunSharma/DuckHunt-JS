// Type definitions for Duck Hunt game

import * as PIXI from "pixi.js";
import { TimelineLite } from "gsap";

// ============================================================================
// Character Types
// ============================================================================

export type CharacterState = string;

export interface CharacterOptions {
  state?: CharacterState;
  speed?: number;
  frames?: any;
  [key: string]: any;
}

// ============================================================================
// Dog Types
// ============================================================================

export type DogState =
  | "double"
  | "single"
  | "find"
  | "jump"
  | "laugh"
  | "sniff";

export interface DogOptions extends CharacterOptions {
  state?: DogState;
  ducksCaught?: number;
  ducksNeeded?: number;
}

// ============================================================================
// Duck Types
// ============================================================================

export type DuckState =
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "dead"
  | "shot";
export type DuckColor = "black" | "red" | "blue";

export interface DuckOptions extends CharacterOptions {
  state?: DuckState;
  color?: DuckColor;
  speed?: number;
  isShot?: boolean;
  points?: number;
}

// ============================================================================
// Stage Types
// ============================================================================

export interface StageOptions {
  [key: string]: any;
}

// ============================================================================
// HUD Types
// ============================================================================

export interface HudOptions {
  [key: string]: any;
}

// HUD properties that are dynamically created
export interface HudProperties {
  bullets: number;
  round: number;
  ducks: number;
  bonus: number;
  hit: number;
  score: number;
  [key: string]: number;
}

// ============================================================================
// Game Types
// ============================================================================

export interface GameOptions {
  skipIntro?: boolean;
  level?: number;
  wave?: number;
  round?: number;
  score?: number;
  bonus?: number;
  [key: string]: any;
}

export interface WaveResult {
  isComplete: boolean;
  ducksShot: number;
}

// ============================================================================
// Level Data Types
// ============================================================================

export interface LevelData {
  round: number;
  ducks: number;
  bonus: number;
  durations: {
    dog: number;
    fly: number;
    flyaway: number;
  };
  speeds: {
    min: number;
    max: number;
  };
}

// ============================================================================
// PIXI Extensions
// ============================================================================

export interface PixiInteractionEvent
  extends PIXI.interaction.InteractionEvent {
  data: PIXI.interaction.InteractionData;
}

// ============================================================================
// Utility Types
// ============================================================================

export type Callback = (...args: any[]) => void;

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

// ============================================================================
// Animation Types
// ============================================================================

export interface AnimationFrames {
  [state: string]: PIXI.Texture[];
}

export interface SpriteSheetData {
  frames: any;
  meta?: any;
}
