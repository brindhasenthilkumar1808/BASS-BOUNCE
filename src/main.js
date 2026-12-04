import { createGameEngine } from "./engine/gameEngine.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas?.getContext("2d");

if (!(canvas instanceof HTMLCanvasElement) || !context) {
  throw new Error("Bass Bounce could not initialize its Canvas rendering context.");
}

const game = createGameEngine({ canvas, context });
game.initialize();

window.addEventListener("pagehide", game.cleanup);
window.addEventListener("pageshow", game.initialize);
