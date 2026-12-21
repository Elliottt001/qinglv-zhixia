import {createPlayer} from './qx-player.js';
import {floor} from './ground.js';

// The stage passes accepted displacement; the former collision projector (second
// argument) remains optional for compatibility and must not move the player twice.
export function traveller(surface=floor){return createPlayer(surface);}
