function buildFallbackSummary({ tripRequest, recommendations, budgetSummary }) {
  return [
    `This ${tripRequest.durationDays}-day ${tripRequest.travelStyle} trip covers ${tripRequest.destinations.join(", ")} at a ${tripRequest.budgetStyle} pace.`,
    `Top flight: ${recommendations.bestFlight?.airline || "selected flight option"}.`,
    `Top hotel: ${recommendations.bestHotel?.name || "selected hotel"} in ${recommendations.bestHotel?.city || tripRequest.destination}.`,
    budgetSummary.withinBudget === null
      ? `Estimated trip total: ${budgetSummary.currency} ${budgetSummary.totalEstimate}.`
      : budgetSummary.withinBudget
        ? `Estimated total stays within the stated budget.`
        : `Estimated total is above the stated budget, so lower-cost alternates may be needed.`,
    "The plan keeps arrival and transfer days lighter, then concentrates stronger sightseeing and meal recommendations on the best-paced days.",
  ].join(" ");
}

export async function generateAgentNarrative(payload) {
  if (!process.env.OPENAI_API_KEY) {
    return buildFallbackSummary(payload);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content: [
              {
                type: "input_text",
                text:
                  "You are a premium travel planner. Summarize the trip in 140 words max. " +
                  "Mention the route, pace, best flight, best hotel, whether the budget looks realistic, and why the itinerary works.",
              },
            ],
          },
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: JSON.stringify(payload),
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      return buildFallbackSummary(payload);
    }

    const json = await response.json();
    return json.output_text || buildFallbackSummary(payload);
  } catch {
    return buildFallbackSummary(payload);
  }
}
