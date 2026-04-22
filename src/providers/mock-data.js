function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getBudgetMultiplier(style) {
  if (style === "budget") {
    return 0.82;
  }
  if (style === "luxury") {
    return 1.7;
  }
  return 1;
}

function getFlightBaseSet(tripRequest) {
  const origin = tripRequest.originAirport || "DEL";
  const destination = tripRequest.destinationAirport || "CDG";
  const multiplier = getBudgetMultiplier(tripRequest.budgetStyle);
  const travelerCount = tripRequest.travelers || 2;

  return [
    {
      airline: "Air India",
      route: `${origin} -> ${destination}`,
      departure: `${tripRequest.startDate} 02:15`,
      arrival: `${tripRequest.startDate} 08:10`,
      duration: "10h 25m",
      stops: "1 stop via Delhi",
      cabin: tripRequest.budgetStyle === "luxury" ? "Premium Economy" : "Economy",
      priceValue: Math.round(64800 * multiplier * travelerCount),
      score: 92,
      reason: "Best balance of cost and arrival time.",
    },
    {
      airline: "Vistara + Air France",
      route: `${origin} -> ${destination}`,
      departure: `${tripRequest.startDate} 01:05`,
      arrival: `${tripRequest.startDate} 09:40`,
      duration: "12h 05m",
      stops: "1 stop via Mumbai",
      cabin: tripRequest.budgetStyle === "budget" ? "Economy Lite" : "Economy Flex",
      priceValue: Math.round(71200 * multiplier * travelerCount),
      score: 88,
      reason: "Comfortable connection and flexible fare family.",
    },
    {
      airline: "Emirates",
      route: `${origin} -> ${destination}`,
      departure: `${tripRequest.startDate} 04:00`,
      arrival: `${tripRequest.startDate} 13:15`,
      duration: "12h 45m",
      stops: "1 stop via Dubai",
      cabin: tripRequest.budgetStyle === "luxury" ? "Business" : "Economy Saver",
      priceValue: Math.round(80100 * multiplier * travelerCount),
      score: 84,
      reason: "Good premium option when comfort matters more than price.",
    },
  ];
}

export function getMockFlights(tripRequest) {
  return getFlightBaseSet(tripRequest).map((flight) => ({
    ...flight,
    price: formatCurrency(flight.priceValue, "INR"),
    deepLink: "https://www.booking.com/flights/",
    tags: flight.score >= 90 ? ["Top pick", "Balanced"] : ["Alternative"],
  }));
}

function hotelCatalogForCity(city) {
  const normalized = city.toLowerCase();

  if (normalized === "amsterdam") {
    return [
      ["The Hoxton Amsterdam", "Canal Belt", 255, 9.0, ["Canal views", "Design hotel", "Central"]],
      ["Hotel Estheréa", "Singel", 238, 9.1, ["Classic charm", "Walkable", "Couple-friendly"]],
      ["Conscious Hotel Westerpark", "Westerpark", 185, 8.7, ["Green stay", "Budget-conscious", "Stylish"]],
    ];
  }

  if (normalized === "rome") {
    return [
      ["Hotel Artemide", "Via Nazionale", 260, 9.3, ["Reliable luxury", "Spa", "Central"]],
      ["The Guardian", "Repubblica", 205, 8.8, ["Modern", "Value", "Transit access"]],
      ["iQ Hotel Roma", "Monti", 218, 9.1, ["Roof terrace", "Great service", "Walkable"]],
    ];
  }

  return [
    ["Hotel Malte - Astotel", "2nd arrondissement", 245, 9.1, ["Central Paris", "Family-friendly", "Metro access"]],
    ["citizenM Paris Opera", "Opera", 229, 8.8, ["Modern rooms", "Late-night dining", "Walkable"]],
    ["Le Relais Montmartre", "Montmartre", 210, 9.0, ["Boutique stay", "Quiet street", "Great breakfast"]],
  ];
}

export function getMockHotels(tripRequest) {
  const multiplier = getBudgetMultiplier(tripRequest.budgetStyle);

  return tripRequest.cityStops.flatMap((stop) =>
    hotelCatalogForCity(stop.city).map(([name, neighborhood, nightlyRate, rating, highlights], index) => {
      const adjustedNightlyRate = Math.round(nightlyRate * multiplier);
      const totalValue = adjustedNightlyRate * Math.max(1, stop.nights || 1);
      return {
        name,
        city: stop.city,
        neighborhood,
        pricePerNight: `EUR ${adjustedNightlyRate}`,
        totalPrice: `EUR ${totalValue}`,
        priceValue: totalValue,
        rating,
        score: Math.round(rating * 10) - index,
        highlights,
        checkIn: stop.startDate,
        checkOut: addOneDay(stop.endDate),
        roomType: tripRequest.travelers > 2 ? "Family room" : "Standard double",
        url: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(stop.city)}`,
      };
    })
  );
}

function addOneDay(dateString) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function restaurantCatalogForCity(city) {
  const normalized = city.toLowerCase();
  if (normalized === "amsterdam") {
    return [
      ["Foodhallen", "Global food hall", "Lunch", "Oud-West", "EUR 15-30", "Flexible stop with many choices."],
      ["De Kas", "Farm-to-table", "Dinner", "Watergraafsmeer", "EUR 55-85", "Great for one standout meal."],
      ["Bakers & Roasters", "Brunch", "Breakfast", "De Pijp", "EUR 15-25", "Easy morning favorite."],
    ];
  }

  if (normalized === "rome") {
    return [
      ["Roscioli", "Roman deli", "Lunch", "Centro Storico", "EUR 20-45", "Excellent tasting stop."],
      ["Armando al Pantheon", "Roman classics", "Dinner", "Pantheon", "EUR 35-60", "Ideal for a signature meal."],
      ["Marigold Roma", "Bakery and brunch", "Breakfast", "Ostiense", "EUR 12-24", "Lighter modern option."],
    ];
  }

  return [
    ["Bouillon Chartier", "Classic French", "Dinner", "Grands Boulevards", "EUR 20-35", "Historic brasserie with approachable prices."],
    ["Breizh Cafe", "Crepes and cider", "Lunch", "Le Marais", "EUR 18-30", "Excellent casual stop between museum visits."],
    ["Pink Mamma", "Italian", "Dinner", "Pigalle", "EUR 25-45", "Lively atmosphere for one special evening."],
    ["Cafe de Flore", "Parisian cafe", "Breakfast", "Saint-Germain-des-Pres", "EUR 15-28", "Iconic breakfast stop on a lighter sightseeing day."],
  ];
}

export function getMockRestaurants(tripRequest) {
  return tripRequest.destinations.flatMap((city) =>
    restaurantCatalogForCity(city).map(([name, cuisine, meal, neighborhood, budget, whyGo], index) => ({
      name,
      city,
      cuisine,
      meal,
      neighborhood,
      budget,
      whyGo,
      score: 90 - index,
      bookingHint: "Reserve 2-5 days ahead for the best time slot.",
    }))
  );
}
