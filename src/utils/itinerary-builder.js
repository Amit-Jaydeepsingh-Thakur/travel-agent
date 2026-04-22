function addDays(dateString, daysToAdd) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}

const dayTemplates = [
  {
    theme: "Arrival and easy reset",
    morning: "Arrival logistics, SIM card setup, and hotel check-in planning.",
    afternoon: "Light walk in a nearby neighborhood with coffee and a short landmark stop.",
    evening: "Simple dinner and early rest to adjust to local time.",
  },
  {
    theme: "Signature sights",
    morning: "Start early with the most iconic sight before peak crowds.",
    afternoon: "Have lunch nearby and continue with a second major attraction.",
    evening: "Take a scenic evening walk and book a stronger restaurant choice.",
  },
  {
    theme: "Culture and museum day",
    morning: "Visit a museum or heritage site that fits the trip style.",
    afternoon: "Slow lunch, garden stroll, and flexible free time.",
    evening: "Choose a neighborhood dinner and a lower-effort night.",
  },
  {
    theme: "Neighborhood immersion",
    morning: "Bakery breakfast and district walk with boutique or market stops.",
    afternoon: "Long lunch, galleries, cafes, or shopping depending on interests.",
    evening: "Reserve a well-rated local restaurant.",
  },
  {
    theme: "Buffer and discovery day",
    morning: "Sleep in a bit and keep the morning unscheduled.",
    afternoon: "Optional day trip, shopping block, or secondary attraction.",
    evening: "Final special dinner or live music.",
  },
];

function getRestaurantsForCity(restaurants, city) {
  return restaurants.options.filter((restaurant) => restaurant.city === city);
}

function getTopHotelForCity(hotels, city) {
  return [...hotels.options]
    .filter((hotel) => hotel.city === city)
    .sort((a, b) => (b.score || 0) - (a.score || 0))[0];
}

export function buildDayByDayItinerary({ tripRequest, flights, hotels, restaurants, recommendations }) {
  const itinerary = [];
  let absoluteDay = 1;

  tripRequest.cityStops.forEach((stop, stopIndex) => {
    const cityRestaurants = getRestaurantsForCity(restaurants, stop.city);
    const primaryHotel = getTopHotelForCity(hotels, stop.city) || hotels.options[0];

    for (let dayIndex = 0; dayIndex < stop.days; dayIndex += 1) {
      const template = dayTemplates[dayIndex] || dayTemplates[dayTemplates.length - 1];
      const isFirstOverallDay = absoluteDay === 1;
      const isLastOverallDay = absoluteDay === tripRequest.durationDays;
      const isTransferDay = stopIndex > 0 && dayIndex === 0;
      const restaurant = cityRestaurants[dayIndex % Math.max(1, cityRestaurants.length)] || restaurants.options[0];
      const date = addDays(stop.startDate, dayIndex);

      itinerary.push({
        day: absoluteDay,
        date,
        city: stop.city,
        theme: isLastOverallDay
          ? `Departure from ${stop.city}`
          : isTransferDay
            ? `Transfer into ${stop.city}`
            : template.theme,
        stay: primaryHotel?.name || "Recommended hotel",
        transport: isFirstOverallDay
          ? `Inbound flight: ${recommendations.bestFlight?.airline || flights.options[0]?.airline || "selected airline"}`
          : isTransferDay
            ? `Intercity transfer into ${stop.city}. Prefer train for close European hops and flight for longer routes.`
            : "Use transit, walking, and one reserved ride when needed.",
        morning: isLastOverallDay
          ? "Breakfast, final packing, and check-out coordination."
          : isTransferDay
            ? `Travel to ${stop.city}, check in, and keep the first block light.`
            : template.morning,
        afternoon: isLastOverallDay
          ? "Airport transfer with a buffer for refunds, tax-free processing, or lounge time."
          : template.afternoon,
        evening: isLastOverallDay
          ? "Departure journey."
          : `${template.evening} Dining option: ${restaurant?.name || "Recommended restaurant"} in ${restaurant?.neighborhood || stop.city}.`,
      });

      absoluteDay += 1;
    }
  });

  return itinerary;
}
