import audioSpriteSheet from "../../dist/audio.json";

const Howler = require("howler");
const sound = new Howler.Howl(audioSpriteSheet as any);

export default sound;
