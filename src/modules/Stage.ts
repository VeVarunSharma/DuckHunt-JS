import * as PIXI from "pixi.js";
import BPromise from "bluebird";
import { some as _some } from "lodash/collection";
import { delay as _delay } from "lodash/function";
import { inRange as _inRange } from "lodash/number";
import * as Utils from "../libs/utils";
import Duck from "./Duck";
import Dog from "./Dog";
import Hud from "./Hud";

const MAX_X = 800;
const MAX_Y = 600;

const DUCK_POINTS = {
  ORIGIN: new PIXI.Point(MAX_X / 2, MAX_Y),
};

const DOG_POINTS = {
  DOWN: new PIXI.Point(MAX_X / 2, MAX_Y),
  UP: new PIXI.Point(MAX_X / 2, MAX_Y - 230),
  SNIFF_START: new PIXI.Point(0, MAX_Y - 130),
  SNIFF_END: new PIXI.Point(MAX_X / 2, MAX_Y - 130),
};

const HUD_LOCATIONS = {
  SCORE: new PIXI.Point(MAX_X - 10, 10),
  WAVE_STATUS: new PIXI.Point(MAX_X - 11, MAX_Y - 30),
  LEVEL_CREATOR_LINK: new PIXI.Point(MAX_X - 11, MAX_Y - 10),
  FULL_SCREEN_LINK: new PIXI.Point(MAX_X - 130, MAX_Y - 10),
  PAUSE_LINK: new PIXI.Point(MAX_X - 318, MAX_Y - 10),
  MUTE_LINK: new PIXI.Point(MAX_X - 236, MAX_Y - 10),
  GAME_STATUS: new PIXI.Point(MAX_X / 2, MAX_Y * 0.45),
  REPLAY_BUTTON: new PIXI.Point(MAX_X / 2, MAX_Y * 0.56),
  BULLET_STATUS: new PIXI.Point(10, 10),
  DEAD_DUCK_STATUS: new PIXI.Point(10, MAX_Y * 0.91),
  MISSED_DUCK_STATUS: new PIXI.Point(10, MAX_Y * 0.95),
};

const FLASH_MS = 60;
const FLASH_SCREEN = new PIXI.Graphics();
FLASH_SCREEN.beginFill(0xffffff);
FLASH_SCREEN.drawRect(0, 0, MAX_X, MAX_Y);
FLASH_SCREEN.endFill();
FLASH_SCREEN.position.x = 0;
FLASH_SCREEN.position.y = 0;

interface StageOptions {
  spritesheet: string;
}

interface ClickPoint {
  x: number;
  y: number;
}

class Stage extends PIXI.Container {
  private locked: boolean;
  private spritesheet: string;
  ducks: Duck[];
  dog: Dog;
  flashScreen: PIXI.Graphics;
  hud: Hud;

  /**
   * Stage Constructor
   * Container for the game
   * @param opts Stage options
   */
  constructor(opts: StageOptions) {
    super();
    this.locked = false;
    this.spritesheet = opts.spritesheet;
    (this as any).interactive = true;
    this.ducks = [];
    this.dog = new Dog({
      spritesheet: opts.spritesheet,
      downPoint: DOG_POINTS.DOWN,
      upPoint: DOG_POINTS.UP,
    });
    this.dog.visible = false;
    this.flashScreen = FLASH_SCREEN;
    this.flashScreen.visible = false;
    this.hud = new Hud();

    this._setStage();
    this.scaleToWindow();
  }

  static scoreBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.SCORE;
  }

  static waveStatusBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.WAVE_STATUS;
  }

  static gameStatusBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.GAME_STATUS;
  }

  static pauseLinkBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.PAUSE_LINK;
  }

  static muteLinkBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.MUTE_LINK;
  }

  static fullscreenLinkBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.FULL_SCREEN_LINK;
  }

  static levelCreatorLinkBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.LEVEL_CREATOR_LINK;
  }

  static replayButtonLocation(): PIXI.Point {
    return HUD_LOCATIONS.REPLAY_BUTTON;
  }

  static bulletStatusBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.BULLET_STATUS;
  }

  static deadDuckStatusBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.DEAD_DUCK_STATUS;
  }

  static missedDuckStatusBoxLocation(): PIXI.Point {
    return HUD_LOCATIONS.MISSED_DUCK_STATUS;
  }

  pause(): void {
    this.dog.timeline.pause();
    this.ducks.forEach((duck) => {
      duck.timeline.pause();
    });
  }

  resume(): void {
    this.dog.timeline.play();
    this.ducks.forEach((duck) => {
      duck.timeline.play();
    });
  }

  /**
   * scaleToWindow
   * Helper method that scales the stage container to the window size
   */
  scaleToWindow(): void {
    (this as any).scale.set(
      window.innerWidth / MAX_X,
      window.innerHeight / MAX_Y
    );
  }

  /**
   * _setStage
   * Private method that adds all of the main pieces to the scene
   */
  private _setStage(): this {
    const background = new PIXI.extras.AnimatedSprite([
      PIXI.loader.resources[this.spritesheet].textures["scene/back/0.png"],
    ]);
    background.position.set(0, 0);

    const tree = new PIXI.extras.AnimatedSprite([
      PIXI.loader.resources[this.spritesheet].textures["scene/tree/0.png"],
    ]);
    tree.position.set(100, 237);

    this.addChild(tree);
    this.addChild(background);
    this.addChild(this.dog);
    this.addChild(this.flashScreen);
    this.addChild(this.hud);

    return this;
  }

  /**
   * preLevelAnimation
   * Helper method that runs the level intro animation with the dog and returns a promise that resolves
   * when it's complete
   */
  preLevelAnimation(): Promise<void> {
    return new BPromise<void>((resolve) => {
      this.cleanUpDucks();

      const sniffOpts = {
        startPoint: DOG_POINTS.SNIFF_START,
        endPoint: DOG_POINTS.SNIFF_END,
      };

      const findOpts = {
        onComplete: () => {
          this.setChildIndex(this.dog, 0);
          resolve();
        },
      };

      this.dog.sniff(sniffOpts).find(findOpts);
    });
  }

  /**
   * addDucks
   * Helper method that adds ducks to the container and causes them to fly around randomly
   * @param numDucks How many ducks to add to the stage
   * @param speed Value from 0 (slow) to 10 (fast) that determines how fast the ducks will fly
   */
  addDucks(numDucks: number, speed: number): void {
    for (let i = 0; i < numDucks; i++) {
      const duckColor = i % 2 === 0 ? "red" : "black";

      const newDuck = new Duck({
        spritesheet: this.spritesheet,
        colorProfile: duckColor,
        maxX: MAX_X,
        maxY: MAX_Y,
      });
      newDuck.position.set(DUCK_POINTS.ORIGIN.x, DUCK_POINTS.ORIGIN.y);
      this.addChildAt(newDuck, 0);
      newDuck.randomFlight({
        speed,
      });

      this.ducks.push(newDuck);
    }
  }

  /**
   * shotsFired
   * Click handler for the stage, scales the location of the click to ensure coordinate system
   * alignment and then calculates if any of the ducks were hit and should be shot
   * @param clickPoint Point where the container was clicked in real coordinates
   * @param radius The "blast radius" of the player's weapon
   * @returns The number of ducks hit with the shot
   */
  shotsFired(clickPoint: ClickPoint, radius: number): number {
    // flash the screen
    this.flashScreen.visible = true;
    _delay(() => {
      this.flashScreen.visible = false;
    }, FLASH_MS);

    let ducksShot = 0;
    for (let i = 0; i < this.ducks.length; i++) {
      const duck = this.ducks[i];
      const scaledClick = this.getScaledClickLocation(clickPoint);
      if (
        duck["alive"] &&
        Utils.pointDistance(duck.position, scaledClick) < radius
      ) {
        ducksShot++;
        duck.shot();
        duck.timeline.add(() => {
          if (!this.isLocked()) {
            this.dog.retrieve();
          }
        });
      }
    }
    return ducksShot;
  }

  clickedReplay(clickPoint: ClickPoint): boolean {
    // this link is in the middle of the page, general radius search is sufficient here
    return (
      Utils.pointDistance(
        this.getScaledClickLocation(clickPoint),
        HUD_LOCATIONS.REPLAY_BUTTON
      ) < 200
    );
  }

  clickedLevelCreatorLink(clickPoint: ClickPoint): boolean {
    const scaledClickPoint = this.getScaledClickLocation(clickPoint);

    // with this link we have a very narrow hit box, radius search is not appropriate
    return (
      _inRange(
        scaledClickPoint.x,
        HUD_LOCATIONS.LEVEL_CREATOR_LINK.x - 110,
        HUD_LOCATIONS.LEVEL_CREATOR_LINK.x
      ) &&
      _inRange(
        scaledClickPoint.y,
        HUD_LOCATIONS.LEVEL_CREATOR_LINK.y - 30,
        HUD_LOCATIONS.LEVEL_CREATOR_LINK.y + 10
      )
    );
  }

  clickedPauseLink(clickPoint: ClickPoint): boolean {
    const scaledClickPoint = this.getScaledClickLocation(clickPoint);
    return (
      _inRange(
        scaledClickPoint.x,
        HUD_LOCATIONS.PAUSE_LINK.x - 110,
        HUD_LOCATIONS.PAUSE_LINK.x
      ) &&
      _inRange(
        scaledClickPoint.y,
        HUD_LOCATIONS.PAUSE_LINK.y - 30,
        HUD_LOCATIONS.PAUSE_LINK.y + 10
      )
    );
  }

  clickedFullscreenLink(clickPoint: ClickPoint): boolean {
    const scaledClickPoint = this.getScaledClickLocation(clickPoint);
    return (
      _inRange(
        scaledClickPoint.x,
        HUD_LOCATIONS.FULL_SCREEN_LINK.x - 110,
        HUD_LOCATIONS.FULL_SCREEN_LINK.x
      ) &&
      _inRange(
        scaledClickPoint.y,
        HUD_LOCATIONS.FULL_SCREEN_LINK.y - 30,
        HUD_LOCATIONS.FULL_SCREEN_LINK.y + 10
      )
    );
  }

  clickedMuteLink(clickPoint: ClickPoint): boolean {
    const scaledClickPoint = this.getScaledClickLocation(clickPoint);
    return (
      _inRange(
        scaledClickPoint.x,
        HUD_LOCATIONS.MUTE_LINK.x - 110,
        HUD_LOCATIONS.MUTE_LINK.x
      ) &&
      _inRange(
        scaledClickPoint.y,
        HUD_LOCATIONS.MUTE_LINK.y - 30,
        HUD_LOCATIONS.MUTE_LINK.y + 10
      )
    );
  }

  getScaledClickLocation(clickPoint: ClickPoint): ClickPoint {
    const scale = (this as any).scale;
    return {
      x: clickPoint.x / scale.x,
      y: clickPoint.y / scale.y,
    };
  }

  /**
   * flyAway
   * Helper method that causes the sky to change color and the ducks to fly away
   * @returns Promise resolved when all the ducks have flown away
   */
  flyAway(): Promise<void> {
    this.dog.stopAndClearTimeline();
    this.dog.laugh();
    this.lock();
    const duckPromises: Promise<void>[] = [];

    for (let i = 0; i < this.ducks.length; i++) {
      const duck = this.ducks[i];
      if (duck["alive"]) {
        duckPromises.push(
          new BPromise<void>((resolve) => {
            duck.stopAndClearTimeline();
            duck.flyTo({
              point: new PIXI.Point(MAX_X / 2, -500),
              onComplete: resolve,
            });
          })
        );
      }
    }

    return BPromise.all(duckPromises)
      .then(() => this.cleanUpDucks())
      .then(() => this.unlock());
  }

  /**
   * cleanUpDucks
   * Helper that removes all ducks from the container and object
   */
  cleanUpDucks(): void {
    for (let i = 0; i < this.ducks.length; i++) {
      this.removeChild(this.ducks[i]);
    }
    this.ducks = [];
  }

  /**
   * ducksAlive
   * Helper that returns a boolean value depending on whether or not ducks are alive
   */
  ducksAlive(): boolean {
    return _some(this.ducks, (duck) => {
      return duck["alive"];
    });
  }

  /**
   * ducksActive
   * Helper that returns a boolean value depending on whether or not ducks are animating
   */
  ducksActive(): boolean {
    return _some(this.ducks, (duck) => {
      return duck.isActive();
    });
  }

  /**
   * dogActive
   * Helper proxy method that returns a boolean depending on whether the dog is animating
   */
  dogActive(): boolean {
    return this.dog.isActive();
  }

  /**
   * isActive
   * High level helper to determine if things are animating on the stage
   */
  isActive(): boolean {
    return this.dogActive() || this.ducksAlive() || this.ducksActive();
  }

  /**
   * lock
   * Lock the stage to prevent new animations from being added to timelines
   */
  lock(): void {
    this.locked = true;
  }

  /**
   * unlock
   * Unlock the stage so that new animations can be added to timelines
   */
  unlock(): void {
    this.locked = false;
  }

  /**
   * isLocked
   * Helper to tell if the stage is locked to new animations or not
   */
  isLocked(): boolean {
    return this.locked;
  }
}

export default Stage;
