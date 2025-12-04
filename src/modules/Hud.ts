import * as PIXI from "pixi.js";
import { assign as _extend } from "lodash/object";

interface TextBoxOptions {
  style?: {
    fontFamily?: string;
    fontSize?: string;
    align?: string;
    fill?: string;
  };
  location?: PIXI.Point;
  anchor?: {
    x: number;
    y: number;
  };
}

interface TextureCounterOptions {
  texture: string;
  spritesheet: string;
  location?: PIXI.Point;
  max?: number;
  rowMax?: number;
}

/**
 * Hud
 * The heads up display class, or Hud is an abstraction that aids in the creation
 * and visual updating of text boxes that display useful information to the
 * user as they play the game.
 *
 * The instantiator of this class is responsible for displaying it at the proper
 * depth in its parent container.
 */
class Hud extends PIXI.Container {
  // Dynamic properties that get created by createTextBox and createTextureBasedCounter
  bullets: number = 0;
  round: number = 0;
  ducks: number = 0;
  bonus: number = 0;
  hit: number = 0;
  score: number = 0;

  // Internal text boxes and containers
  [key: string]: any;

  constructor() {
    super();
  }

  /**
   * createTextBox
   * This method defines a property key on the Hud object that when modified
   * ensures the text box is visually updated. This is accomplished using ES6 getters
   * and setters.
   * @param name This name becomes a property key on the Hud object
   * @param opts Object to convey style, location, anchor point, etc of the text box
   */
  createTextBox(name: string, opts?: TextBoxOptions): void {
    // set defaults, and allow them to be overwritten
    const options = _extend(
      {
        style: {
          fontFamily: "Arial",
          fontSize: "18px",
          align: "left",
          fill: "white",
        },
        location: new PIXI.Point(0, 0),
        anchor: {
          x: 0.5,
          y: 0.5,
        },
      },
      opts
    );

    this[name + "TextBox"] = new PIXI.Text("", options.style);
    const textBox = this[name + "TextBox"];
    textBox.position.set(options.location.x, options.location.y);
    textBox.anchor.set(options.anchor.x, options.anchor.y);
    this.addChild(textBox);

    Object.defineProperty(this, name, {
      set: (val: any) => {
        textBox.text = val;
      },
      get: () => {
        return textBox.text;
      },
    });
  }

  /**
   * createTextureBasedCounter
   * Creates a container with sprite-based counters
   * @param name Property name for the counter
   * @param opts Options for the texture-based counter
   */
  createTextureBasedCounter(name: string, opts: TextureCounterOptions): void {
    const options = _extend(
      {
        texture: "",
        spritesheet: "",
        location: new PIXI.Point(0, 0),
      },
      opts
    );

    this[name + "Container"] = new PIXI.Container();
    const container = this[name + "Container"];
    container.position.set(options.location.x, options.location.y);
    this.addChild(container);

    Object.defineProperty(this, name, {
      set: (val: number) => {
        const gameTextures =
          PIXI.loader.resources[options.spritesheet].textures;
        const texture = gameTextures[options.texture];
        const childCount = container.children.length;

        if (options.max && val > options.max) {
          val = options.max;
        }

        if (childCount < val) {
          for (let i = childCount; i < val; i++) {
            const item = new PIXI.extras.AnimatedSprite([texture]);
            let yPos = 0;
            let xPosDelta = i;

            if (options.rowMax && options.rowMax < val) {
              yPos = item.height * Math.floor(i / options.rowMax);
              xPosDelta = i % options.rowMax;
            }

            item.position.set(item.width * xPosDelta, yPos);
            container.addChild(item);
          }
        } else if (val !== childCount) {
          container.removeChildren(val, childCount);
        }
      },
    });
  }
}

export default Hud;
