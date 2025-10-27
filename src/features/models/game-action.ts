import { Player } from "../../core/models/player";

export interface GameAction {
    player: Player,
    index: number;
}