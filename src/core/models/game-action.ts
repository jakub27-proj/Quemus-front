import { Player } from "./player";

export interface GameAction {
    player: Player,
    index: number;
}