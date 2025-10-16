import { Player } from "./player";
import { Playlist, PlaylistedTrack } from '@spotify/web-api-ts-sdk';

export interface Game{
    game_ID: number,
    players: Player[],
    turnsLeft: number,
    playlist: Playlist,
    currentSong: PlaylistedTrack
    hasStarted: boolean,
    isOnline: boolean,
    canJoin: boolean
    
}