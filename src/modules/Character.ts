import * as PIXI from "pixi.js";
import { TimelineLite } from "gsap";
import { find as _find } from "lodash/collection";

interface StateObject {
  name: string;
  animationSpeed: number;
  textures?: PIXI.Texture[];
  loop?: boolean;
}

class Character extends PIXI.extras.AnimatedSprite {
  protected states: StateObject[];
  public timeline: TimelineLite;
  private stateVal: string = "";

  /**
   * Character Constructor
   * @param spriteId The leading id of this Character's resources in the spritesheet
   * @param spritesheet The object property to ask PIXI's resource loader for
   * @param states The states that can be found in the spritesheet for the given sprite id
   */
  constructor(spriteId: string, spritesheet: string, states: StateObject[]) {
    const gameTextures = PIXI.loader.resources[spritesheet].textures;

    for (const textureKey in gameTextures) {
      if (
        !Object.prototype.hasOwnProperty.call(gameTextures, textureKey) ||
        textureKey.indexOf(spriteId) === -1
      ) {
        continue;
      }

      const parts = textureKey.split("/");
      parts.length -= 1; // truncate to remove media file

      const state = parts.join("/").replace(spriteId + "/", "");

      // Only add textures if the state is supported by the class
      const stateObj = _find(states, { name: state });
      if (!stateObj) {
        continue;
      }

      if (Object.prototype.hasOwnProperty.call(stateObj, "textures")) {
        stateObj.textures!.push(gameTextures[textureKey]);
      } else {
        Object.defineProperty(stateObj, "textures", {
          value: [gameTextures[textureKey]],
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
    }

    super(states[0].textures!);
    this.states = states;
    this.animationSpeed = this.states[0].animationSpeed;
    this.timeline = new TimelineLite({
      autoRemoveChildren: true,
    });
  }

  /**
   * stopAndClearTimeline
   * Helper method that stops any existing animation where it is, and removes all other animations
   * that are scheduled to run in the Character's timeline.
   */
  stopAndClearTimeline(): this {
    this.timeline.pause();
    const timelineItem = this.timeline.getChildren();
    for (let i = 0; i < timelineItem.length; i++) {
      timelineItem[i].kill();
    }
    this.timeline.play();
    return this;
  }

  /**
   * isActive
   * Helper method that determines whether the Character's timeline is active
   */
  isActive(): boolean {
    return this.timeline.isActive();
  }

  /**
   * addToTimeline
   * Adds any valid item to the timeline, typically this will be a function or a tween
   * @param item Function or tween to add to the timeline
   */
  addToTimeline(item: any): this {
    this.timeline.add(item);
    return this;
  }

  /**
   * state - setter
   * Helper method that sets the state on the character and adjusts the object's texture if possible
   * @param value Name of the state to set on the character which should match a texture
   *   specified in the spritesheet
   * @throws {Error} In order for a state to be set, a texture must be specified in the spritesheet
   */
  set state(value: string) {
    const stateObj = _find(this.states, { name: value });
    if (!stateObj) {
      throw new Error(
        "The requested state (" +
          value +
          ") is not available for this Character."
      );
    }
    this.stateVal = value;

    // animation is jacked when there's only one texture in latest pixi
    // this hack is gross, prolly better to render two identical frames
    // or fix general jank
    if (stateObj.textures!.length === 1) {
      stateObj.textures = stateObj.textures!.concat(stateObj.textures!);
    }
    this.textures = stateObj.textures!;
    this.animationSpeed = stateObj.animationSpeed;
    this.loop = Object.prototype.hasOwnProperty.call(stateObj, "loop")
      ? stateObj.loop!
      : true;
    this.play();
  }

  /**
   * state - getter
   * Helper method that returns the existing state
   */
  get state(): string {
    return this.stateVal ? this.stateVal : "";
  }
}

export default Character;
