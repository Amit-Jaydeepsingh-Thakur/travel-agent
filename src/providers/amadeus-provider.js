function formatAmadeusFlight(offer) {
  const itinerary = offer.itineraries?.[0];
  const firstSegment = itinerary?.segments?.[0];
  const lastSegment = itinerary?.segments?.[itinerary?.segments?.length - 1];
  const carrier = offer.validatingAirlineCodes?.[0] || firstSegment?.carrierCode || "Airline";
  const priceValue = Number(offer.price?.grandTotal || 0);

  return {
    airline: carrier,
    route: `${firstSegment?.departure?.iataCode || "Origin"} -> ${lastSegment?.arrival?.iataCode || "Destination"}`,
    departure: firstSegment?.departure?.at || "",
    arrival: lastSegment?.arrival?.at || "",
    duration: itinerary?.duration || "See listing",
    stops: `${Math.max(0, (itinerary?.segments?.length || 1) - 1)} stop(s)`,
    cabin: offer.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.cabin || "Economy",
    priceValue: Math.round(priceValue),
    price: `EUR ${Math.round(priceValue)}`,
    deepLink: "https://www.booking.com/flights/",
    score: 85,
    reason: "Live Amadeus offer.",
    tags: ["Live API"],
  };
}

async function getAccessToken() {
  const clientId = process.env.AMADEUS_CLIENT_ID;
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    return null;
  }

  const json = await response.json();
  return json.access_token || null;
}

export async function searchAmadeusFlights(tripRequest) {
  const token = await getAccessToken();
  if (!token) {
    return [];
  }

  try {
    const params = new URLSearchParams({
      originLocationCode: tripRequest.originAirport,
      destinationLocationCode: tripRequest.destinationAirport,
      departureDate: tripRequest.startDate,
      adults: String(Math.max(1, tripRequest.travelers || 1)),
      max: "5",
      currencyCode: "EUR",
    });

    const response = await fetch(
      `https://test.api.amadeus.com/v2/shopping/flight-offers?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      return [];
    }

    const json = await response.json();
    return (json.data || []).slice(0, 5).map(formatAmadeusFlight);
  } catch {
    return [];
  }
}
