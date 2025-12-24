
export interface TechEvent {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  location: string;
  city: string;
  geoCategory: string;
  websiteUrl: string;
  description: string;
  statusPrice: string;
  opsNote: string;
  relevancyScore: number;
  sources?: Array<{ title: string; uri: string }>;
  isFavorite?: boolean;
}

export enum LoadingStatus {
  IDLE = 'idle',
  SEARCHING = 'searching',
  FILTERING = 'filtering',
  ERROR = 'error',
}
