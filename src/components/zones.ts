import { AVATAR_BOX, SAFE, SAFE_BOX } from "../layout";

/**
 * Where scene content (title, cards, numbers) lives: inside the safe box,
 * above the avatar. Captions sit below the avatar at the bottom of the safe box.
 */
const top = SAFE.top + 20;
const bottom = AVATAR_BOX.y - 40;
export const CONTENT_BOX = { x: SAFE_BOX.x, y: top, width: SAFE_BOX.width, height: bottom - top };
