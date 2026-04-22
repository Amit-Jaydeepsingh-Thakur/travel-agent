import { lookupCityMetadata } from "../utils/request-parser.js";

export async function searchBookingHotels(tripRequest) {
  const apiKey = process.env.RAPIDAPI_KEY;
  const apiHost = process.env.RAPIDAPI_HOST_BOOKING;

  if (!apiKey || !apiHost) {
    return [];
  }

  try {
    const allResults = [];

    for (const stop of tripRequest.cityStops) {
      const metadata = lookupCityMetadata(stop.city);
      const locationQuery = encodeURIComponent(stop.city);
      const destId = metadata?.bookingDestId || stop.bookingDestId || "-1456928";
      const departureDate = new Date(`${stop.endDate}T00:00:00Z`);
      departureDate.setUTCDate(departureDate.getUTCDate() + 1);

      const searchUrl =
        `https://${apiHost}/api/v1/hotels/searchHotels?dest_id=${destId}` +
        `&search_type=CITY&arrival_date=${stop.startDate}` +
        `&departure_date=${departureDate.toISOString().slice(0, 10)}` +
        `&adults=${Math.max(1, tripRequest.travelers || 1)}&room_qty=1&page_number=1` +
        `&units=metric&temperature_unit=c&languagecode=en-us&currency_code=EUR`;

      const response = await fetch(searchUrl, {
        headers: {
          "x-rapidapi-key": apiKey,
          "x-rapidapi-host": apiHost,
        },
      });

      if (!response.ok) {
        continue;
      }

      const json = await response.json();
      const hotels = json?.data?.hotels || json?.data?.result || [];

      allResults.push(
        ...hotels.slice(0, 3).map((hotel) => ({
          name: hotel.property?.name || hotel.hotel_name || "Recommended hotel",
          city: stop.city,
          neighborhood:
            hotel.property?.wishlistName ||
            hotel.accessibilityLabel ||
            stop.city,
          pricePerNight:
            hotel.property?.priceBreakdown?.grossPrice?.value
              ? `EUR ${Math.round(hotel.property.priceBreakdown.grossPrice.value)}`
              : "See listing",
          totalPrice:
            hotel.property?.priceBreakdown?.grossPrice?.value
              ? `EUR ${Math.round(hotel.property.priceBreakdown.grossPrice.value)}`
              : "See listing",
          priceValue: Math.round(hotel.property?.priceBreakdown?.grossPrice?.value || 0),
          rating: Number(hotel.property?.reviewScore || hotel.review_score || 0),
          score: Math.round(Number(hotel.property?.reviewScore || hotel.review_score || 0) * 10),
          highlights: hotel.property?.propertyClass
            ? [`Class ${hotel.property.propertyClass}`, "Booking API result"]
            : ["Booking API result"],
          checkIn: stop.startDate,
          checkOut: departureDate.toISOString().slice(0, 10),
          roomType: tripRequest.travelers > 2 ? "Family room" : "Standard double",
          url:
            hotel.property?.url ||
            `https://www.booking.com/searchresults.html?ss=${locationQuery}`,
        }))
      );
    }

    return allResults;
  } catch {
    return [];
  }
}
