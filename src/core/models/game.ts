import { Player } from "./player";
import { Playlist, Track } from '@spotify/web-api-ts-sdk';

export interface Game{
    game_ID: number,
    players: Player[],
    turnsLeft: number,
    playlist: Playlist,
    currentSong: Track
    hasStarted: boolean,
    isOnline: boolean,
    canJoin: boolean
    
}