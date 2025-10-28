import { Player } from "../../core/models/player";
import { SongWrapper } from "./song-wrapper";

export class BoardObject {
    songWrapper: SongWrapper | null = null;
    player: Player | null = null;

    constructor(song: SongWrapper | null){
        this.songWrapper = song
    }
    signTokenToPlayer(player: Player){
        this.player = player
    }
}