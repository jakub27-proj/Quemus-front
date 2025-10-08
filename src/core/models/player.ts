import { PlaylistedTrack } from "@spotify/web-api-ts-sdk";

export interface Player{
    id: number,
    points: number,
    songsList: PlaylistedTrack[],
    specialTokens: number,
    hasTurn: boolean
}