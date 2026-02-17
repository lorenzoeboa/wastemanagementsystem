# Waste Tracking Map Setup Guide

## Overview
The Waste Tracking Map feature provides real-time tracking of waste collection points with interactive routing from the user's current location to the selected collection point. This implementation uses **Mapbox**, which offers a free tier with generous usage limits.

## Features
- 🗺️ **Interactive Mapbox Map** - Beautiful, fast map rendering with WebGL
- 📍 **Real-time User Location** - Automatic geolocation detection
- 🛣️ **Route Calculation** - Visual distance and time estimation using Haversine formula
- 📊 **Collection Point Details** - Capacity, status, category, and contact information
- 🎯 **Multiple Collection Points** - View and navigate to different waste hubs
- 📱 **Responsive Design** - Works on desktop and mobile devices
- ✨ **Smooth Animations** - Fly-to transitions and interactive markers

## Setup Instructions

### 1. Get a Mapbox Access Token (Optional - Works with Demo Token)

**Free Alternative:** The component includes a demo token that works without registration.

**For Production:**
1. Go to [Mapbox Account](https://account.mapbox.com/tokens/)
2. Sign up for a free account (no credit card required for free tier)
3. Create a new access token
4. Copy your token

### 2. Install Dependencies

```bash
cd client
npm install
```

Mapbox dependencies are already included:
- `mapbox-gl` - Core mapping library
- `@mapbox/mapbox-gl-geocoder` - Geocoding support

### 3. Configure Environment Variables

Add your Mapbox token to `client/.env`:

```env
VITE_MAPBOX_ACCESS_TOKEN=your_token_here
```

Or use the included demo token (works without registration).

### 4. Start the Application

```bash
npm run dev
```

### 5. Access the Waste Tracking Map

1. Log in to your Eco account
2. Click on the "Map" link in the navigation bar
3. Or navigate to `http://localhost:5173/waste-tracking`

## Component Structure

### WasteTrackingMap.jsx
Main component that handles:
- Geolocation detection
- Interactive map initialization
- Marker management
- Route calculation
- Info window display

### WasteTracking.jsx
Page wrapper that:
- Ensures user authentication
- Renders the map component
- Handles page layout

## How It Works

1. **Geolocation**: On load, the app requests user's current location
2. **Mock Data**: 5 waste collection points are displayed on the map
3. **User Interaction**: Click any marker to see:
   - Collection point details
   - Distance from user location
   - Estimated travel time
   - Route visualization on map
4. **Navigation**: Click "Get Directions" to navigate to the selected point

## Mock Collection Points

The system includes 5 pre-configured waste collection points:
- Main Waste Hub (Times Square area)
- East Side Collection (Lower East Side)
- West District Station (West Village)
- Downtown Terminal (Financial District)
- Academic Waste Point (East Village)

Each point includes:
- Location coordinates
- Capacity level (%)
- Status (Available/Collecting)
- Waste category

## Customization

### Adding Real Collection Points

Edit `WasteTrackingMap.jsx` and replace `mockWastePoints` with API data:

```jsx
// Instead of mock data:
const [wastePoints, setWastePoints] = useState([]);

useEffect(() => {
  // Fetch from your backend
  const fetchCollectionPoints = async () => {
    const response = await api.get('/waste-collection-points');
    setWastePoints(response.data);
  };
  
  fetchCollectionPoints();
}, []);
```

### Styling the Map

Customize map appearance by modifying marker icons and colors:

```jsx
// Update marker colors for different statuses
icon={{
  fillColor: point.status === 'Collecting' ? '#F97316' : '#10B981',
  // ... other properties
}}
```

### Environment-Specific Settings

For production, ensure:
1. API key has proper domain restrictions
2. Billing is enabled on Google Cloud Console
3. API quotas are configured appropriately

## Troubleshooting

### Map Not Loading
- Check browser console for errors
- Verify Google Maps API key is set in `.env`
- Ensure APIs are enabled in Google Cloud Console
- Check that domain is allowed in API key restrictions

### Geolocation Not Working
- Browser may need geolocation permission
- Works best over HTTPS in production
- Falls back to default NYC location if unavailable

### Route Not Calculating
- Ensure both user location and destination are valid
- Check Google Directions API is enabled
- Verify API quotas haven't been exceeded

## Performance Considerations

- Markers are cached after initial load
- Routes are calculated only when a point is selected
- Info windows are dynamically created/destroyed
- Map re-centers when new route is selected

## Future Enhancements

- Real-time waste collection tracking
- Historical route analysis
- Integration with backend collection points database
- Multi-destination planning
- Waste type filtering
- Collection schedule information
- Real-time capacity updates
- User preference storage

## Security Notes

- API key should be environment-specific
- In production, use API key restrictions
- Consider using backend proxy for API calls
- Store sensitive data securely
