export function buildStructuredPlan({ tripRequest, overview, flights, hotels, restaurants, itinerary, recommendations, budgetSummary }) {
  return {
    summary: overview,
    travelerProfile: {
      travelers: tripRequest.travelers,
      style: tripRequest.travelStyle,
      interests: tripRequest.interests,
      budgetStyle: tripRequest.budgetStyle,
      budgetAmount: tripRequest.budgetAmount,
      budgetCurrency: tripRequest.budgetCurrency,
    },
    route: {
      origin: tripRequest.origin,
      destinations: tripRequest.destinations,
      dates: {
        start: tripRequest.startDate,
        end: tripRequest.endDate,
      },
      cityStops: tripRequest.cityStops,
    },
    recommendations,
    budgetSummary,
    inventory: {
      flights: flights.options,
      hotels: hotels.options,
      restaurants: restaurants.options,
    },
    itinerary,
  };
}
