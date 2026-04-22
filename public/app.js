const form = document.querySelector("#planner-form");
const promptInput = document.querySelector("#prompt");
const status = document.querySelector("#status");
const results = document.querySelector("#results");

function card(title, body) {
  return `
    <article class="result-card">
      <h3>${title}</h3>
      ${body}
    </article>
  `;
}

function list(items, renderItem) {
  return `<div class="stack">${items.map(renderItem).join("")}</div>`;
}

function renderPlan(data) {
  const overview = card(
    "Trip overview",
    `
      <p>${data.overview}</p>
      <div class="meta-grid">
        <div><span>Route</span><strong>${data.tripRequest.origin} to ${data.tripRequest.destination}</strong></div>
        <div><span>Dates</span><strong>${data.tripRequest.startDate} to ${data.tripRequest.endDate}</strong></div>
        <div><span>Style</span><strong>${data.tripRequest.travelStyle}</strong></div>
        <div><span>Budget</span><strong>${data.tripRequest.budgetStyle}</strong></div>
        <div><span>Travelers</span><strong>${data.tripRequest.travelers}</strong></div>
        <div><span>Cities</span><strong>${data.tripRequest.destinations.join(" -> ")}</strong></div>
      </div>
    `
  );

  const recommendations = card(
    "Agent picks",
    `
      <div class="meta-grid">
        <div><span>Best flight</span><strong>${data.recommendations.bestFlight?.airline || "N/A"}</strong></div>
        <div><span>Best hotel</span><strong>${data.recommendations.bestHotel?.name || "N/A"}</strong></div>
        <div><span>Best restaurant</span><strong>${data.recommendations.bestRestaurant?.name || "N/A"}</strong></div>
        <div><span>Estimated total</span><strong>${data.budgetSummary.currency} ${data.budgetSummary.totalEstimate}</strong></div>
      </div>
      <p class="budget-note">
        ${
          data.budgetSummary.withinBudget === null
            ? "No hard budget was provided, so this is a planning estimate."
            : data.budgetSummary.withinBudget
              ? "This first-pass plan appears to fit within the stated budget."
              : "This first-pass plan is likely above budget and needs cheaper options."
        }
      </p>
    `
  );

  const cityFlow = card(
    "City flow",
    list(
      data.tripRequest.cityStops,
      (stop) => `
        <div class="item-card">
          <strong>${stop.city}</strong>
          <p>${stop.startDate} to ${stop.endDate}</p>
          <p>${stop.days} day(s) • ${stop.nights} night(s)</p>
          <p>Airport: ${stop.airport}</p>
        </div>
      `
    )
  );

  const flights = card(
    "Flight options",
    list(
      data.flights,
      (flight) => `
        <div class="item-card">
          <strong>${flight.airline}</strong>
          <p>${(flight.tags || []).join(" • ")}</p>
          <p>${flight.route} • ${flight.duration} • ${flight.stops}</p>
          <p>${flight.departure} -> ${flight.arrival}</p>
          <p>${flight.cabin} • ${flight.price}</p>
          <p>${flight.reason || ""}</p>
          <a href="${flight.deepLink}" target="_blank" rel="noreferrer">Open flight search</a>
        </div>
      `
    )
  );

  const hotels = card(
    "Stay recommendations",
    list(
      data.hotels,
      (hotel) => `
        <div class="item-card">
          <strong>${hotel.name}</strong>
          <p>${hotel.city} • ${hotel.neighborhood} • Rating ${hotel.rating}</p>
          <p>${hotel.pricePerNight} per night • Total ${hotel.totalPrice}</p>
          <p>${hotel.roomType} • ${hotel.highlights.join(" • ")}</p>
          <a href="${hotel.url}" target="_blank" rel="noreferrer">View property</a>
        </div>
      `
    )
  );

  const restaurants = card(
    "Restaurant ideas",
    list(
      data.restaurants,
      (place) => `
        <div class="item-card">
          <strong>${place.name}</strong>
          <p>${place.city} • ${place.cuisine} • ${place.meal}</p>
          <p>${place.neighborhood}</p>
          <p>${place.budget}</p>
          <p>${place.whyGo}</p>
          <p>${place.bookingHint || ""}</p>
        </div>
      `
    )
  );

  const itinerary = card(
    "Day-by-day itinerary",
    list(
      data.itinerary,
      (day) => `
        <div class="day-card">
          <div class="day-header">
            <strong>Day ${day.day}</strong>
            <span>${day.date}</span>
          </div>
          <p class="theme">${day.theme}</p>
          <p><strong>City:</strong> ${day.city}</p>
          <p><strong>Stay:</strong> ${day.stay}</p>
          <p><strong>Transport:</strong> ${day.transport}</p>
          <p><strong>Morning:</strong> ${day.morning}</p>
          <p><strong>Afternoon:</strong> ${day.afternoon}</p>
          <p><strong>Evening:</strong> ${day.evening}</p>
        </div>
      `
    )
  );

  results.innerHTML = overview + recommendations + cityFlow + flights + hotels + restaurants + itinerary;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "Building your trip plan...";
  results.innerHTML = "";

  try {
    const response = await fetch("/api/plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt: promptInput.value }),
    });

    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.error || "Unable to generate a plan.");
    }

    status.textContent = `Done. Providers: ${json.sources.flightsProvider}, ${json.sources.hotelsProvider}, ${json.sources.restaurantsProvider}.`;
    renderPlan(json);
  } catch (error) {
    status.textContent = error.message;
  }
});
