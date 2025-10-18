import { PlaylistedTrack } from "@spotify/web-api-ts-sdk";

export interface Player{
    id: number,
    name: string,
    points: number,
    songsList: PlaylistedTrack[],
    specialTokens: number,
    hasTurn: boolean
}