import { PlaylistedTrack } from "@spotify/web-api-ts-sdk";

export interface Player{
    id: number,
    name: Text,
    points: number,
    songsList: PlaylistedTrack[],
    specialTokens: number,
    hasTurn: boolean
}