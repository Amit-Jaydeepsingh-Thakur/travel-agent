import { getMockFlights, getMockHotels, getMockRestaurants } from "./mock-data.js";
import { searchBookingHotels } from "./booking-provider.js";
import { searchAmadeusFlights } from "./amadeus-provider.js";
import { searchGooglePlacesRestaurants } from "./places-provider.js";

export async function searchFlights(tripRequest) {
  const liveFlights = await searchAmadeusFlights(tripRequest);
  if (liveFlights.length > 0) {
    return {
      provider: "amadeus-live",
      options: liveFlights,
    };
  }

  const options = getMockFlights(tripRequest);
  return {
    provider: "mock-flight-catalog",
    options,
  };
}

export async function searchHotels(tripRequest) {
  const liveHotels = await searchBookingHotels(tripRequest);
  if (liveHotels.length > 0) {
    return {
      provider: "booking-rapidapi",
      options: liveHotels,
    };
  }

  return {
    provider: "mock-booking-wrapper",
    options: getMockHotels(tripRequest),
  };
}

export async function searchRestaurants(tripRequest) {
  const liveRestaurants = await searchGooglePlacesRestaurants(tripRequest);
  if (liveRestaurants.length > 0) {
    return {
      provider: "google-places-live",
      options: liveRestaurants,
    };
  }

  return {
    provider: "mock-restaurant-curator",
    options: getMockRestaurants(tripRequest),
  };
}
