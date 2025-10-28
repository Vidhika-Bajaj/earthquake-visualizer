import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Component to auto-fit map bounds to all earthquake locations
function FitBounds({ earthquakes }) {
  const map = useMap();
  useEffect(() => {
    if (earthquakes.length) {
      const bounds = earthquakes.map(eq => [eq.geometry.coordinates[1], eq.geometry.coordinates[0]]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [earthquakes, map]);
  return null;
}

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [minMag, setMinMag] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(false); // Dark/light theme toggle

  // Fetch earthquake data from USGS
  useEffect(() => {
    fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson')
      .then(res => res.json())
      .then(data => {
        setEarthquakes(data.features);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  // Helper to determine color based on magnitude
  const getColorByMagnitude = (mag) => {
    if (mag < 3) return 'green';
    if (mag < 5) return 'orange';
    return 'red';
  };

  if (loading) {
    return (
      <div style={{ color: '#fff', textAlign: 'center', marginTop: '2rem' }}>
        Loading earthquakes...
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <h1 style={{
        textAlign: 'center',
        margin: '1rem',
        color: '#fff',
        fontSize: '2rem',
        textShadow: '1px 1px 3px rgba(0,0,0,0.5)'
      }}>
        🌍 Earthquake Visualizer
      </h1>

      {/* Controls: Magnitude Filter + Dark/Light Toggle */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0.5rem',
        marginBottom: '0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ color: '#fff' }}>Min Magnitude:</label>
          <input
            type="number"
            value={minMag}
            onChange={(e) => setMinMag(Number(e.target.value))}
            style={{
              padding: '0.3rem 0.5rem',
              width: '4rem',
              borderRadius: '4px',
              border: '1px solid #ccc'
            }}
          />
        </div>
        <button
          onClick={() => setIsDark(prev => !prev)}
          style={{
            padding: '0.3rem 0.8rem',
            borderRadius: '4px',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: '#646cff',
            color: '#fff',
            fontWeight: 'bold'
          }}
        >
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      {/* Map */}
      <MapContainer center={[20, 0]} zoom={2} style={{ flex: 1, width: '100%' }}>
        <TileLayer
          url={isDark
            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Auto-fit map bounds */}
        <FitBounds earthquakes={earthquakes.filter(eq => eq.properties.mag >= minMag)} />

        {/* Earthquake markers */}
        {earthquakes
          .filter(eq => eq.properties.mag >= minMag)
          .map(eq => {
            const [lon, lat] = eq.geometry.coordinates;
            const mag = eq.properties.mag;
            const place = eq.properties.place;
            return (
              <CircleMarker
                key={eq.id}
                center={[lat, lon]}
                radius={mag * 2} // scale radius by magnitude
                pathOptions={{
                  color: getColorByMagnitude(mag),
                  fillColor: getColorByMagnitude(mag),
                  fillOpacity: 0.5
                }}
                eventHandlers={{
                  mouseover: (e) => e.target.setStyle({ fillOpacity: 0.8 }),
                  mouseout: (e) => e.target.setStyle({ fillOpacity: 0.5 })
                }}
              >
                <Popup>
                  <strong>{place}</strong><br />
                  Magnitude: {mag}
                </Popup>
              </CircleMarker>
            );
          })}
      </MapContainer>
    </div>
  );
}

export default App;
