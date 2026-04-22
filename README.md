# Travel Agent MVP

A lightweight travel planning app that accepts a natural-language prompt like:

`I want to plan an itinerary for Paris from 1st May to 10th May from India.`

The app now returns:

- A parsed trip brief
- Multi-city stop allocation
- Flight options
- Hotel recommendations
- Restaurant suggestions
- Agent-ranked top picks
- Budget estimate and fit check
- A day-by-day itinerary
- Booking-style deep links

## Run locally

1. Copy `.env.example` to `.env` if you want live provider keys.
2. Start the app:

```bash
npm start
```

3. Open `http://localhost:3000`

## Environment variables

- `OPENAI_API_KEY`: optional, used to generate a polished trip overview summary
- `OPENAI_MODEL`: optional model name override
- `RAPIDAPI_KEY`: optional, used for live Booking.com-style hotel results
- `RAPIDAPI_HOST_BOOKING`: optional RapidAPI host value
- `AMADEUS_CLIENT_ID`: optional, used for live flight offers
- `AMADEUS_CLIENT_SECRET`: optional, used for live flight offers
- `GOOGLE_MAPS_API_KEY`: optional, used for live restaurant suggestions

## Notes

- The app works without API keys using curated mock flight, hotel, and restaurant data.
- `src/providers/booking-provider.js` is the Booking.com-style hotel wrapper.
- `src/providers/amadeus-provider.js` can pull live flights when Amadeus test credentials are configured.
- `src/providers/places-provider.js` can pull live restaurant suggestions from Google Places.
- The app supports prompts with multiple cities such as `Paris and Amsterdam`.
