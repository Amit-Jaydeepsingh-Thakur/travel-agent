function rankByScore(items) {
  return [...items].sort((a, b) => (b.score || 0) - (a.score || 0));
}

function parseMoneyString(value) {
  const numeric = Number(String(value || "").replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
}

export function pickTopRecommendations({ flights, hotels, restaurants }) {
  return {
    bestFlight: rankByScore(flights.options)[0] || null,
    bestHotel: rankByScore(hotels.options)[0] || null,
    bestRestaurant: rankByScore(restaurants.options)[0] || null,
  };
}

export function buildBudgetSummary({ tripRequest, flights, hotels }) {
  const topFlight = rankByScore(flights.options)[0];
  const topHotel = rankByScore(hotels.options)[0];
  const flightEstimate = topFlight?.priceValue || parseMoneyString(topFlight?.price);
  const hotelEstimate = topHotel?.priceValue || parseMoneyString(topHotel?.totalPrice);
  const localDaily = tripRequest.budgetStyle === "luxury" ? 220 : tripRequest.budgetStyle === "budget" ? 90 : 145;
  const localSpendEstimate = localDaily * tripRequest.durationDays * Math.max(1, tripRequest.travelers / 2);
  const totalEstimate = Math.round(flightEstimate + hotelEstimate + localSpendEstimate);
  const budgetGap =
    tripRequest.budgetAmount && tripRequest.budgetCurrency === "INR"
      ? tripRequest.budgetAmount - totalEstimate
      : null;

  return {
    flightEstimate,
    hotelEstimate,
    localSpendEstimate,
    totalEstimate,
    currency: tripRequest.budgetCurrency || "INR",
    withinBudget: budgetGap === null ? null : budgetGap >= 0,
    budgetGap,
  };
}
