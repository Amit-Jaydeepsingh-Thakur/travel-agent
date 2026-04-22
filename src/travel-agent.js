import { inferTripRequest } from "./utils/request-parser.js";
import { buildDayByDayItinerary } from "./utils/itinerary-builder.js";
import { searchFlights, searchHotels, searchRestaurants } from "./providers/index.js";
import { generateAgentNarrative } from "./providers/openai-provider.js";
import { buildBudgetSummary, pickTopRecommendations } from "./utils/recommendation-engine.js";
import { buildStructuredPlan } from "./utils/structured-output.js";

export async function travelPlannerAgent(prompt) {
  if (!prompt || !prompt.trim()) {
    const error = new Error("Please enter a travel planning request.");
    error.statusCode = 400;
    throw error;
  }

  const tripRequest = inferTripRequest(prompt);

  const [flights, hotels, restaurants] = await Promise.all([
    searchFlights(tripRequest),
    searchHotels(tripRequest),
    searchRestaurants(tripRequest),
  ]);

  const recommendations = pickTopRecommendations({
    flights,
    hotels,
    restaurants,
  });

  const budgetSummary = buildBudgetSummary({
    tripRequest,
    flights,
    hotels,
  });

  const itinerary = buildDayByDayItinerary({
    tripRequest,
    flights,
    hotels,
    restaurants,
    recommendations,
  });

  const agentSummary = await generateAgentNarrative({
    tripRequest,
    recommendations,
    budgetSummary,
    itinerary,
  });

  const plan = buildStructuredPlan({
    tripRequest,
    overview: agentSummary,
    flights,
    hotels,
    restaurants,
    itinerary,
    recommendations,
    budgetSummary,
  });

  return {
    tripRequest,
    overview: agentSummary,
    recommendations,
    budgetSummary,
    sources: {
      flightsProvider: flights.provider,
      hotelsProvider: hotels.provider,
      restaurantsProvider: restaurants.provider,
    },
    flights: flights.options,
    hotels: hotels.options,
    restaurants: restaurants.options,
    itinerary,
    plan,
    bookingLinks: hotels.options.map((hotel) => ({
      label: `View ${hotel.name}`,
      url: hotel.url,
    })),
  };
}
