import { Player } from "../../core/models/player";
import { SongWrapper } from "./song-wrapper";

export class BoardObject {
    songWrapper: SongWrapper | null = null;
    player: Player | null = null;
    id: string = ""

    constructor(song: SongWrapper | null){
        this.songWrapper = song;
        if(song){
            console.log(song)
            this.id = song.track.uri;
        }
    }
    signTokenToPlayer(player: Player){
        this.player = player;
        this.id = player.name;
    }
}
