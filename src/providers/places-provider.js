function formatGooglePlace(place) {
  const locationParts = [place.addressComponents?.[2]?.longText, place.addressComponents?.[3]?.longText].filter(Boolean);
  return {
    name: place.displayName?.text || "Restaurant",
    city: locationParts[1] || locationParts[0] || "Destination",
    cuisine: place.primaryTypeDisplayName?.text || "Restaurant",
    meal: "Lunch or dinner",
    neighborhood: locationParts[0] || "Central district",
    budget: place.priceLevel || "See listing",
    whyGo: place.editorialSummary?.text || "Live place result.",
    score: Math.round(place.rating ? place.rating * 20 : 80),
    bookingHint: "Check Maps for current hours and reserve if available.",
    url: place.googleMapsUri || "",
  };
}

export async function searchGooglePlacesRestaurants(tripRequest) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return [];
  }

  try {
    const queries = tripRequest.destinations.slice(0, 2).map((city) => `${city} best restaurants`);
    const results = [];

    for (const query of queries) {
      const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.displayName,places.formattedAddress,places.primaryTypeDisplayName,places.rating,places.editorialSummary,places.googleMapsUri,places.priceLevel,places.addressComponents",
        },
        body: JSON.stringify({
          textQuery: query,
          maxResultCount: 5,
        }),
      });

      if (!response.ok) {
        continue;
      }

      const json = await response.json();
      results.push(...(json.places || []).map(formatGooglePlace));
    }

    return results.slice(0, 8);
  } catch {
    return [];
  }
}
