import { PlaylistedTrack, Track} from "@spotify/web-api-ts-sdk";

export interface Player{
    id: number,
    device_id: string;
    name: string,
    points: number,
    songsList: PlaylistedTrack<Track>[],
    specialTokens: number,
    hasTurn: boolean
}