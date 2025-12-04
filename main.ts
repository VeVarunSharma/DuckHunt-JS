import Game from "./src/modules/Game";

document.addEventListener(
  "DOMContentLoaded",
  () => {
    const game = new Game({
      spritesheet: "sprites.json",
    });

    game.load();
  },
  false
);
