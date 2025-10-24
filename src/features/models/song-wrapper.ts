import { PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';

export interface SongWrapper extends PlaylistedTrack<Track> {
  isHidden?: boolean;
  backgroundColor?: string;
}