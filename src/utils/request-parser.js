const cityCatalog = {
  paris: { airport: "CDG", bookingDestId: "-1456928", country: "France" },
  london: { airport: "LHR", bookingDestId: "-2601889", country: "United Kingdom" },
  rome: { airport: "FCO", bookingDestId: "-126693", country: "Italy" },
  amsterdam: { airport: "AMS", bookingDestId: "-2140479", country: "Netherlands" },
  barcelona: { airport: "BCN", bookingDestId: "-372490", country: "Spain" },
  dubai: { airport: "DXB", bookingDestId: "-782831", country: "United Arab Emirates" },
  tokyo: { airport: "HND", bookingDestId: "-246227", country: "Japan" },
  singapore: { airport: "SIN", bookingDestId: "-73635", country: "Singapore" },
  delhi: { airport: "DEL", bookingDestId: "-2095734", country: "India" },
  mumbai: { airport: "BOM", bookingDestId: "-2092174", country: "India" },
  bangalore: { airport: "BLR", bookingDestId: "-2090174", country: "India" },
  bengaluru: { airport: "BLR", bookingDestId: "-2090174", country: "India" },
  india: { airport: "DEL", bookingDestId: "-2095734", country: "India" },
};

const monthNames = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

function normalizeSpaces(value) {
  return value.replace(/\s+/g, " ").trim();
}

function titleCase(value) {
  return normalizeSpaces(value)
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function addDays(dateString, daysToAdd) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}

function getTripYear(monthIndex) {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();
  return monthIndex < currentMonth ? currentYear + 1 : currentYear;
}

function normalizeDatePart(day, month) {
  const monthIndex = monthNames.indexOf(month.toLowerCase());
  if (monthIndex < 0) {
    return null;
  }

  const date = new Date(Date.UTC(getTripYear(monthIndex), monthIndex, Number(day)));
  return date.toISOString().slice(0, 10);
}

function parseDateRange(prompt) {
  const normalized = prompt.toLowerCase();
  const rangeMatch = normalized.match(
    /(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(?:to|-)\s+(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)?/
  );

  if (!rangeMatch) {
    const startDate = new Date().toISOString().slice(0, 10);
    return {
      startDate,
      endDate: addDays(startDate, 4),
    };
  }

  const start = normalizeDatePart(rangeMatch[1], rangeMatch[2]);
  const end = normalizeDatePart(rangeMatch[3], rangeMatch[4] || rangeMatch[2]);
  if (!start || !end) {
    const fallbackStart = new Date().toISOString().slice(0, 10);
    return {
      startDate: fallbackStart,
      endDate: addDays(fallbackStart, 4),
    };
  }

  return { startDate: start, endDate: end };
}

function extractDestinationClause(prompt) {
  const normalized = normalizeSpaces(prompt.toLowerCase());
  const patterns = [
    /itinerary for (.+?) from \d{1,2}(?:st|nd|rd|th)? [a-z]+/,
    /trip to (.+?) from \d{1,2}(?:st|nd|rd|th)? [a-z]+/,
    /visit (.+?) from \d{1,2}(?:st|nd|rd|th)? [a-z]+/,
    /for (.+?) from \d{1,2}(?:st|nd|rd|th)? [a-z]+/,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return "paris";
}

function splitDestinations(rawDestinationClause) {
  const cleaned = rawDestinationClause
    .replace(/\b(plan|an|a|itinerary|trip|travel|detailed|please|suggest)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const parts = cleaned
    .split(/\s*(?:,| and | then | via )\s*/i)
    .map((part) => titleCase(part))
    .filter(Boolean);

  return parts.length > 0 ? [...new Set(parts)] : ["Paris"];
}

function extractOrigin(prompt) {
  const matches = [...prompt.toLowerCase().matchAll(/from\s+([a-z\s]+?)(?=,|\.|$|\s+please|\s+for\s|\s+with\s)/g)];
  if (matches.length === 0) {
    return "India";
  }

  const origin = matches[matches.length - 1][1];
  return titleCase(origin.replace(/[,\s]+$/, ""));
}

function extractTravelers(prompt) {
  const normalized = prompt.toLowerCase();
  const explicitMatch = normalized.match(/(\d+)\s*(?:traveler|travellers|travelers|people|adults|guests)/);
  if (explicitMatch) {
    return Number(explicitMatch[1]);
  }

  if (normalized.includes("solo")) {
    return 1;
  }
  if (normalized.includes("couple")) {
    return 2;
  }
  if (normalized.includes("family")) {
    return 4;
  }

  return 2;
}

function extractBudget(prompt) {
  const normalized = prompt.toLowerCase();
  const inrMatch = normalized.match(/(?:budget\s*)?(?:inr|rs\.?|rupees?)\s*([\d,]+)/);
  const eurMatch = normalized.match(/(?:budget\s*)?(?:eur|euro|euros)\s*([\d,]+)/);

  if (inrMatch) {
    return { style: "mid-range", amount: Number(inrMatch[1].replace(/,/g, "")), currency: "INR" };
  }
  if (eurMatch) {
    return { style: "mid-range", amount: Number(eurMatch[1].replace(/,/g, "")), currency: "EUR" };
  }

  if (normalized.includes("luxury")) {
    return { style: "luxury", amount: null, currency: "INR" };
  }
  if (normalized.includes("budget")) {
    return { style: "budget", amount: null, currency: "INR" };
  }

  return { style: "mid-range", amount: null, currency: "INR" };
}

function extractTravelStyle(prompt) {
  const normalized = prompt.toLowerCase();
  if (normalized.includes("family")) {
    return "family";
  }
  if (normalized.includes("romantic") || normalized.includes("honeymoon")) {
    return "romantic";
  }
  if (normalized.includes("adventure")) {
    return "adventure";
  }
  if (normalized.includes("work")) {
    return "business";
  }
  return "culture + food";
}

function extractInterests(prompt) {
  const normalized = prompt.toLowerCase();
  const interestMap = [
    ["food", "food"],
    ["restaurant", "food"],
    ["museum", "museums"],
    ["art", "art"],
    ["shopping", "shopping"],
    ["nightlife", "nightlife"],
    ["history", "history"],
    ["kids", "family"],
    ["family", "family"],
    ["romantic", "romance"],
    ["architecture", "architecture"],
  ];

  const interests = interestMap
    .filter(([keyword]) => normalized.includes(keyword))
    .map(([, value]) => value);

  return interests.length > 0 ? [...new Set(interests)] : ["food", "landmarks", "culture"];
}

function getAirportCode(place) {
  return cityCatalog[place.toLowerCase()]?.airport || "DEL";
}

function getBookingDestId(place) {
  return cityCatalog[place.toLowerCase()]?.bookingDestId || "-1456928";
}

function allocateCityStops(destinations, startDate, durationDays) {
  const baseDays = Math.floor(durationDays / destinations.length);
  const remainder = durationDays % destinations.length;
  let cursor = startDate;

  return destinations.map((city, index) => {
    const days = baseDays + (index < remainder ? 1 : 0);
    const safeDays = Math.max(1, days);
    const checkIn = cursor;
    const checkOut = addDays(checkIn, Math.max(1, safeDays - 1));

    cursor = addDays(checkOut, 1);

    return {
      city,
      airport: getAirportCode(city),
      bookingDestId: getBookingDestId(city),
      startDate: checkIn,
      endDate: checkOut,
      days: safeDays,
      nights: Math.max(0, safeDays - 1),
    };
  });
}

export function inferTripRequest(prompt) {
  const rawDestinationClause = extractDestinationClause(prompt);
  const destinations = splitDestinations(rawDestinationClause);
  const origin = extractOrigin(prompt);
  const { startDate, endDate } = parseDateRange(prompt);
  const msPerDay = 1000 * 60 * 60 * 24;
  const durationDays = Math.max(
    1,
    Math.round((new Date(`${endDate}T00:00:00Z`) - new Date(`${startDate}T00:00:00Z`)) / msPerDay) + 1
  );
  const travelers = extractTravelers(prompt);
  const budget = extractBudget(prompt);
  const cityStops = allocateCityStops(destinations, startDate, durationDays);

  return {
    rawPrompt: prompt,
    origin,
    originAirport: getAirportCode(origin),
    destination: destinations[0],
    destinations,
    destinationAirport: getAirportCode(destinations[0]),
    startDate,
    endDate,
    durationDays,
    travelers,
    budgetStyle: budget.style,
    budgetCurrency: budget.currency,
    budgetAmount: budget.amount,
    travelStyle: extractTravelStyle(prompt),
    interests: extractInterests(prompt),
    cityStops,
  };
}

export function lookupCityMetadata(city) {
  return cityCatalog[city.toLowerCase()] || null;
}
