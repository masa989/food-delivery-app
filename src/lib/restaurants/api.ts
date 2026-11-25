import { GooglePlacesDetailsApiResponse, PlaceDetailsAll, type GooglePlacesSearchApiResponse } from '@/types/index'
import { transformPlaceResults } from '@/lib/restaurants/utils'

//近くのレストランを取得
export async function fetchRestaurants() {

  const url = "https://places.googleapis.com/v1/places:searchNearby"

  const apiKey = process.env.GOOGLE_API_KEY

  const header = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey!,
    "X-Goog-FieldMask": "places.id,places.displayName,places.primaryType,places.photos"
  }

  const desiredTypes = [
    "japanese_restaurant",
    "cafe",
    "cafeteria",
    "coffee_shop",
    "chinese_restaurant",
    "fast_food_restaurant",
    "hamburger_restaurant",
    "french_restaurant",
    "italian_restaurant",
    "pizza_restaurant",
    "ramen_restaurant",
    "sushi_restaurant",
    "korean_restaurant",
    "indian_restaurant",
    "japanese_izakaya_restaurant"
  ];

  const requestBody = {
    "includedTypes": desiredTypes,
    "maxResultCount": 10,
    "locationRestriction": {
      "circle": {
        "center": {
          "latitude": 35.6669248, //渋谷
          "longitude": 139.6514163 //渋谷
        },
        "radius": 1500.0,

      },
    },
    "languageCode": "ja",
    "rankPreference": "DISTANCE"
  }

  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(requestBody),
    headers: header,
    next: { revalidate: 86400 }
  })

  if (!response.ok) {
    const errorData = response.json();
    console.error(errorData)
    return { error: `NearbySearchリクエスト失敗: ${response.status}` }
  }

  const data: GooglePlacesSearchApiResponse = await response.json()
  console.log(data)

  if (!data.places) {
    return { data: [] }
  }

  const nearbyPlaces = data.places

  const matchingPlaces = nearbyPlaces.filter((place) => place.primaryType && desiredTypes.includes(place.primaryType))

  const Restaurants = await transformPlaceResults(matchingPlaces)

  console.log(Restaurants)
  return { data: Restaurants }
}


//カテゴリー検索
export async function fetchCategoryRestaurants(category: string) {
  const url = "https://places.googleapis.com/v1/places:searchNearby"

  const apiKey = process.env.GOOGLE_API_KEY

  const header = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey!,
    "X-Goog-FieldMask": "places.id,places.displayName,places.primaryType,places.photos"
  }

  const requestBody = {
    "includedPrimaryTypes": [category],
    "maxResultCount": 10,
    "locationRestriction": {
      "circle": {
        "center": {
          "latitude": 35.6669248, //渋谷
          "longitude": 139.6514163 //渋谷
        },
        "radius": 2500.0,

      },
    },
    "languageCode": "ja",
    "rankPreference": "DISTANCE"
  }

  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(requestBody),
    headers: header,
    next: { revalidate: 86400 }
  })

  if (!response.ok) {
    const errorData = response.json();
    console.error(errorData)
    return { error: `NearbySearchリクエスト失敗: ${response.status}` }
  }

  const data: GooglePlacesSearchApiResponse = await response.json()
  console.log(data)

  if (!data.places) {
    return { data: [] }
  }

  const nearbyCategoryPlaces = data.places

  const categoryRestaurants = await transformPlaceResults(nearbyCategoryPlaces)

  console.log(categoryRestaurants)
  return { data: categoryRestaurants }
}

//キーワード検索
export async function fetchRestaurantsByKeyword(query: string) {
  const url = "https://places.googleapis.com/v1/places:searchText"

  const apiKey = process.env.GOOGLE_API_KEY

  const header = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey!,
    "X-Goog-FieldMask": "places.id,places.displayName,places.primaryType,places.photos"
  }

  const requestBody = {
    "textQuery": query,
    "pageSize": 10,
    "locationBias": {
      "circle": {
        "center": {
          "latitude": 35.6669248, //渋谷
          "longitude": 139.6514163 //渋谷
        },
        "radius": 2500.0,

      },
    },
    "languageCode": "ja",
    "rankPreference": "DISTANCE"
  }

  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(requestBody),
    headers: header,
    next: { revalidate: 86400 }
  })

  if (!response.ok) {
    const errorData = response.json();
    console.error(errorData)
    return { error: `NearbySearchリクエスト失敗: ${response.status}` }
  }

  const data: GooglePlacesSearchApiResponse = await response.json()
  console.log(data)

  if (!data.places) {
    return { data: [] }
  }

  const textSearchPlaces = data.places

  const restaurants = await transformPlaceResults(textSearchPlaces)

  console.log(restaurants)
  return { data: restaurants }
}


//近くのラーメン店を取得
export async function fetchRamenRestaurants() {
  const url = "https://places.googleapis.com/v1/places:searchNearby"

  const apiKey = process.env.GOOGLE_API_KEY

  const header = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey!,
    "X-Goog-FieldMask": "places.id,places.displayName,places.primaryType,places.photos"
  }

  const requestBody = {
    "includedPrimaryTypes": ["ramen_restaurant"],
    "maxResultCount": 10,
    "locationRestriction": {
      "circle": {
        "center": {
          "latitude": 35.6669248, //渋谷
          "longitude": 139.6514163 //渋谷
        },
        "radius": 2500.0,

      },
    },
    "languageCode": "ja",
    "rankPreference": "DISTANCE"
  }

  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(requestBody),
    headers: header,
    next: { revalidate: 86400 }
  })

  if (!response.ok) {
    const errorData = await response.json();
    console.error(errorData)
    return { error: `NearbySearchリクエスト失敗: ${response.status}` }
  }

  const data: GooglePlacesSearchApiResponse = await response.json()
  console.log(data)

  if (!data.places) {
    return { data: [] }
  }

  const nearbyRamenPlaces = data.places

  const RamenRestaurants = await transformPlaceResults(nearbyRamenPlaces)

  console.log(RamenRestaurants)
  return { data: RamenRestaurants }
}

export async function getPhotoUrl(name: string, maxWidth = 400) {
  "use cache"
  console.log("get実行")
  const apiKey = process.env.GOOGLE_API_KEY
  const url = `https://places.googleapis.com/v1/${name}/media?key=${apiKey}&maxWidthPx=${maxWidth}`
  return url
}


export async function getPlaceDetails(placeId: string, fields: string[], sessionToken?: string) {
  console.log("fileds", fields)

  let url: string

  const fieldsParam = fields.join(",")

  if (sessionToken) {
    url = `https://places.googleapis.com/v1/places/${placeId}?sessionToken=${sessionToken}&languageCode=ja`
  } else {
    url = `https://places.googleapis.com/v1/places/${placeId}?languageCode=ja`
  }

  const apiKey = process.env.GOOGLE_API_KEY

  const header = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey!,
    // "X-Goog-FieldMask": "places.id,places.displayName,places.primaryType,places.photos"
    "X-Goog-FieldMask": fieldsParam
  }

  //今回はGETのため、bodyは使えないため削除
  const response = await fetch(url, {
    method: "GET",
    headers: header,
    next: { revalidate: 86400 }
  })

  if (!response.ok) {
    const errorData = response.json();
    console.error(errorData)
    return { error: `PlaceDetailsリクエスト失敗: ${response.status}` }
  }



  const data: GooglePlacesDetailsApiResponse = await response.json()

  const results: PlaceDetailsAll = {}

  if (fields.includes("location") && data.location) {
    results.location = data.location
  }


  console.log("PlacesDetails", data)

  return { data: results }



}
