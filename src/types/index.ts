export interface GooglePlacesSearchApiResponse {
  places?: PlaceSearchResult[]
}

export interface PlaceSearchResult {
  id: string,
  displayName?: {
    languageCode?: string,
    text?: string
  },
  photos?: PlacePhoto[],
  primaryType?: string,
}

export interface PlacePhoto {
  name?: string,
}

export interface Restaurant {
  id: string,
  restaurantName?: string,
  primaryType?: string,
  photoUrl: string,
}
