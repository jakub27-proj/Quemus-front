import { GameAction } from "./game-action";
import { Player } from "./player";
import { Playlist, PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';

export interface Game{
    game_ID: number,
    host_device_ID: string,
    players: Player[],
    actions: GameAction[],
    turnsLeft: number,
    playlist: Playlist,
    currentSong: PlaylistedTrack<Track> | null
    hasStarted: boolean,
    online: boolean,
    canJoin: boolean
}
