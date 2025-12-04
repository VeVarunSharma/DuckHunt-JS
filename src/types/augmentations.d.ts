// Type augmentations for PIXI.js v4 and GSAP v1

declare module "pixi.js" {
  export class Point {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: number, y: number): void;
  }

  export class Texture {
    static from(source: any): Texture;
  }

  export const loader: {
    resources: any;
    add(name: string, url?: string): typeof loader;
    load(cb: () => void): typeof loader;
  };

  export function autoDetectRenderer(
    width: number,
    height: number,
    options?: any
  ): any;

  export class Graphics {
    beginFill(color: number, alpha?: number): void;
    drawRect(x: number, y: number, width: number, height: number): void;
    endFill(): void;
    position: Point;
    visible: boolean;
  }

  export class Container {
    children: any[];
    scale: Point;
    interactive: boolean;
    mousedown: any;
    touchstart: any;
    addChild(child: any): void;
    addChildAt(child: any, index: number): void;
    removeChild(child: any): void;
    removeChildren(start?: number, end?: number): void;
    setChildIndex(child: any, index: number): void;
  }

  export class Sprite {
    anchor: Point;
    position: Point;
    visible: boolean;
    width: number;
    height: number;
    parent: Container;
  }

  export class Text {
    text: string | number;
    position: Point;
    anchor: Point;
    constructor(text: string, style?: any);
  }

  namespace extras {
    class AnimatedSprite extends Sprite {
      textures: Texture[];
      animationSpeed: number;
      loop: boolean;
      constructor(textures: Texture[]);
      play(): void;
      stop(): void;
      gotoAndPlay(frameNumber: number): void;
      gotoAndStop(frameNumber: number): void;
    }
  }

  namespace interaction {
    interface InteractionEvent {
      data: InteractionData;
    }

    interface InteractionData {
      global: Point;
    }
  }

  namespace loaders {
    interface Loader {
      resources: any;
      add(name: string, url?: string): Loader;
      load(cb: () => void): Loader;
    }
  }
}

declare module "gsap" {
  interface TweenConfig {
    ease?: string | any;
  }
}

// Augment Howler types for audio sprite compatibility
declare module "howler" {
  interface HowlOptions {
    sprite?: any;
  }
}
