import { TweenMax } from "gsap";
import { noop as _noop } from "lodash/util";
import { assign as _extend } from "lodash/object";
import * as PIXI from "pixi.js";
import sound from "./Sound";
import Character from "./Character";

interface DogOptions {
  spritesheet: string;
  downPoint?: PIXI.Point;
  upPoint?: PIXI.Point;
}

interface SniffOptions {
  startPoint?: PIXI.Point;
  endPoint?: PIXI.Point;
  onStart?: () => void;
  onComplete?: () => void;
}

interface UpDownTweenOptions {
  startPoint?: PIXI.Point;
  endPoint?: PIXI.Point;
  onStart?: () => void;
  onComplete?: () => void;
}

interface FindOptions {
  onStart?: () => void;
  onComplete?: () => void;
}

interface SitOptions {
  point?: PIXI.Point;
  onStart?: () => void;
  onComplete?: () => void;
  pre?: () => void;
}

class Dog extends Character {
  private toRetrieve: number;
  private maxRetrieve: number;
  private options: DogOptions;
  private sniffSoundId: number | null;

  /**
   * Dog Constructor
   * @param options Configuration options
   */
  constructor(options: DogOptions) {
    const states = [
      {
        name: "double",
        animationSpeed: 0.1,
      },
      {
        name: "single",
        animationSpeed: 0.1,
      },
      {
        name: "find",
        animationSpeed: 0.1,
      },
      {
        name: "jump",
        animationSpeed: 0.1,
        loop: false,
      },
      {
        name: "laugh",
        animationSpeed: 0.1,
      },
      {
        name: "sniff",
        animationSpeed: 0.1,
      },
    ];
    super("dog", options.spritesheet, states);
    this.toRetrieve = 0;
    this.maxRetrieve = 3;
    this.anchor.set(0.5, 0);
    this.options = options;
    this.sniffSoundId = null;
  }

  /**
   * sniff
   * @param opts Sniff animation options
   */
  sniff(opts?: SniffOptions): this {
    const options = _extend(
      {
        startPoint: this.position,
        endPoint: this.position,
        onStart: _noop,
        onComplete: _noop,
      },
      opts
    );

    this.sit({
      point: options.startPoint,
      pre: () => {
        this.visible = false;
      },
    });

    this.timeline.to(this.position, 2, {
      x: options.endPoint.x,
      y: options.endPoint.y,
      ease: "Linear.easeNone",
      onStart: () => {
        this.visible = true;
        this.parent.setChildIndex(this, this.parent.children.length - 1);
        this.state = "sniff";
        this.sniffSoundId = sound.play("sniff");
        options.onStart();
      },
      onComplete: () => {
        sound.stop(this.sniffSoundId);
        options.onComplete();
      },
    });

    return this;
  }

  /**
   * upDownTween
   * @param opts Up/down animation options
   */
  upDownTween(opts?: UpDownTweenOptions): this {
    const options = _extend(
      {
        startPoint: this.options.downPoint || this.position,
        endPoint: this.options.upPoint || this.position,
        onStart: _noop,
        onComplete: _noop,
      },
      opts
    );

    this.sit({
      point: options.startPoint,
    });

    this.timeline.add(
      TweenMax.to(this.position, 0.4, {
        y: options.endPoint.y,
        yoyo: true,
        repeat: 1,
        repeatDelay: 0.5,
        ease: "Linear.easeNone" as any,
        onStart: () => {
          this.visible = true;
          options.onStart.call(this);
        },
        onComplete: options.onComplete,
      })
    );
    return this;
  }

  /**
   * find
   * @param opts Find animation options
   */
  find(opts?: FindOptions): this {
    const options = _extend(
      {
        onStart: _noop,
        onComplete: _noop,
      },
      opts
    );

    this.timeline.add(() => {
      sound.play("barkDucks");
      this.state = "find";
      options.onStart();
    });

    this.timeline.add(
      TweenMax.to(this.position, 0.2, {
        y: "-=100",
        ease: "Strong.easeOut" as any,
        delay: 0.4,
        onStart: () => {
          this.state = "jump";
        },
        onComplete: () => {
          this.visible = false;
          options.onComplete();
        },
      })
    );

    return this;
  }

  /**
   * sit
   * @param opts Sit options
   */
  sit(opts?: SitOptions): this {
    const options = _extend(
      {
        point: this.position,
        onStart: _noop,
        onComplete: _noop,
        pre: _noop,
      },
      opts
    );

    this.timeline.add(() => {
      if (options.pre) {
        options.pre();
      }
      options.onStart();
      this.position.set(options.point.x, options.point.y);
      options.onComplete();
    });
    return this;
  }

  /**
   * retrieve
   */
  retrieve(): this {
    // To avoid ridiculous chains of animations that last forever we can limit this a bit
    if (this.toRetrieve + 1 >= this.maxRetrieve) {
      return this;
    }
    this.toRetrieve++;
    this.upDownTween({
      onStart: () => {
        if (this.toRetrieve >= 2) {
          this.state = "double";
          this.toRetrieve -= 2;
        } else if (this.toRetrieve === 1) {
          this.state = "single";
          this.toRetrieve -= 1;
        }
      },
    });
    return this;
  }

  /**
   * laugh
   */
  laugh(): this {
    this.toRetrieve = 0;
    this.upDownTween({
      onStart: () => {
        this.state = "laugh";
        sound.play("laugh");
      },
    });

    return this;
  }

  /**
   * isActive
   */
  isActive(): boolean {
    return super.isActive() && this.toRetrieve > 0;
  }
}

export default Dog;
