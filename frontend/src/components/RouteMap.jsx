import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import { airports } from "../data/flightData";

import "leaflet/dist/leaflet.css";


/* =====================================================
   AIRPORT RESOLUTION
   ===================================================== */

function resolveAirport(airport) {
  if (!airport) {
    return null;
  }

  if (
    airport.coordinates ||
    airport.lat != null ||
    airport.latitude != null
  ) {
    return airport;
  }

  if (
    typeof airport === "string" &&
    airports[airport]
  ) {
    return airports[airport];
  }

  return null;
}


/* =====================================================
   COORDINATES
   ===================================================== */

function getCoordinates(airport) {
  if (!airport) {
    return null;
  }

  if (
    airport.coordinates?.lat != null &&
    airport.coordinates?.lng != null
  ) {
    return [
      Number(airport.coordinates.lat),
      Number(airport.coordinates.lng),
    ];
  }

  if (
    airport.lat != null &&
    airport.lng != null
  ) {
    return [
      Number(airport.lat),
      Number(airport.lng),
    ];
  }

  if (
    airport.latitude != null &&
    airport.longitude != null
  ) {
    return [
      Number(airport.latitude),
      Number(airport.longitude),
    ];
  }

  if (
    airport.lat != null &&
    airport.lon != null
  ) {
    return [
      Number(airport.lat),
      Number(airport.lon),
    ];
  }

  return null;
}


/* =====================================================
   GREAT-CIRCLE DISTANCE
   ===================================================== */

function calculateDistanceKm(
  departureCoordinates,
  destinationCoordinates
) {
  const earthRadiusKm = 6371;

  const lat1 =
    (departureCoordinates[0] *
      Math.PI) /
    180;

  const lat2 =
    (destinationCoordinates[0] *
      Math.PI) /
    180;

  const deltaLat =
    ((destinationCoordinates[0] -
      departureCoordinates[0]) *
      Math.PI) /
    180;

  const deltaLon =
    ((destinationCoordinates[1] -
      departureCoordinates[1]) *
      Math.PI) /
    180;

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLon / 2) ** 2;

  const c =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return earthRadiusKm * c;
}


/* =====================================================
   INITIAL BEARING
   ===================================================== */

function calculateBearing(
  departureCoordinates,
  destinationCoordinates
) {
  const lat1 =
    (departureCoordinates[0] *
      Math.PI) /
    180;

  const lat2 =
    (destinationCoordinates[0] *
      Math.PI) /
    180;

  const deltaLon =
    ((destinationCoordinates[1] -
      departureCoordinates[1]) *
      Math.PI) /
    180;

  const y =
    Math.sin(deltaLon) *
    Math.cos(lat2);

  const x =
    Math.cos(lat1) *
      Math.sin(lat2) -
    Math.sin(lat1) *
      Math.cos(lat2) *
      Math.cos(deltaLon);

  const bearing =
    (Math.atan2(y, x) *
      180) /
    Math.PI;

  return (bearing + 360) % 360;
}


/* =====================================================
   BEARING LABEL
   ===================================================== */

function getBearingLabel(bearing) {
  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];

  const index =
    Math.round(bearing / 22.5) %
    16;

  return directions[index];
}


/* =====================================================
   MAP VIEWPORT
   ===================================================== */

function RouteViewport({
  departureCoordinates,
  destinationCoordinates,
}) {
  const map = useMap();

  const bounds = [
    departureCoordinates,
    destinationCoordinates,
  ];

  map.fitBounds(bounds, {
    padding: [50, 50],
    maxZoom: 7,
  });

  return null;
}


/* =====================================================
   MAP MARKERS
   ===================================================== */

function createAirportIcon(type) {
  return L.divIcon({
    className:
      "aeromind-map-marker",

    html: `
      <div class="aeromind-marker ${type}">
        <div class="aeromind-marker-dot"></div>
      </div>
    `,

    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}


/* =====================================================
   ROUTE MAP
   ===================================================== */

function RouteMap({
  departure,
  destination,
  terrain,
}) {
  const departureAirport =
    resolveAirport(departure);

  const destinationAirport =
    resolveAirport(destination);

  const departureCoordinates =
    getCoordinates(
      departureAirport
    );

  const destinationCoordinates =
    getCoordinates(
      destinationAirport
    );


  /* ===================================================
     FALLBACK
     =================================================== */

  if (
    !departureAirport ||
    !destinationAirport ||
    !departureCoordinates ||
    !destinationCoordinates
  ) {
    return (
      <section className="card route-map-card">

        <div className="card-header">

          <div>
            <h2>
              Route & Terrain
            </h2>
          </div>

          <span>
            ROUTE VISUALIZATION
          </span>

        </div>


        <div className="map-unavailable">

          <strong>
            Route map unavailable
          </strong>

          <p>
            Geographic coordinates are not
            currently available for this route.
          </p>

        </div>

      </section>
    );
  }


  /* ===================================================
     ROUTE CALCULATIONS
     =================================================== */

  const distanceKm =
    calculateDistanceKm(
      departureCoordinates,
      destinationCoordinates
    );

  const bearing =
    calculateBearing(
      departureCoordinates,
      destinationCoordinates
    );

  const bearingLabel =
    getBearingLabel(bearing);


  const routeLine = [
    departureCoordinates,
    destinationCoordinates,
  ];


  const center = [
    (
      departureCoordinates[0] +
      destinationCoordinates[0]
    ) / 2,

    (
      departureCoordinates[1] +
      destinationCoordinates[1]
    ) / 2,
  ];


  const departureCode =
    departureAirport.code ||
    "DEP";

  const destinationCode =
    destinationAirport.code ||
    "DEST";


  const departureCity =
    departureAirport.city ||
    "";

  const destinationCity =
    destinationAirport.city ||
    "";


  return (
    <section className="card route-map-card">

      {/* ==============================================
          HEADER
          ============================================== */}

      <div className="card-header">

        <div>

          <h2>
            Route & Terrain
          </h2>

          <p className="selector-subtitle">
            Geographic route visualization between
            the selected airports.
          </p>

        </div>

        <span>
          ROUTE VISUALIZATION
        </span>

      </div>


      {/* ==============================================
          MAP
          ============================================== */}

      <div className="real-route-map">

        <MapContainer
          key={`${departureCode}-${destinationCode}`}
          center={center}
          zoom={6}
          scrollWheelZoom={false}
          style={{
            width: "100%",
            height: "100%",
          }}
        >

          
<TileLayer
  attribution='&copy; OpenStreetMap contributors'
  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
/>



          <RouteViewport
            departureCoordinates={
              departureCoordinates
            }
            destinationCoordinates={
              destinationCoordinates
            }
          />


          
{/* ROUTE GLOW */}
<Polyline
  positions={routeLine}
  pathOptions={{
    color: "#ff2bd6",
    weight: 9,
    opacity: 0.18,
    lineCap: "round",
  }}
/>

{/* MAIN FLIGHT ROUTE */}
<Polyline
  positions={routeLine}
  pathOptions={{
    color: "#ff35dc",
    weight: 3.5,
    opacity: 1,
    lineCap: "round",
  }}
/>



          {/* DEPARTURE */}

          <Marker
            position={
              departureCoordinates
            }
            icon={
              createAirportIcon(
                "departure"
              )
            }
          >

            <Popup>

              <strong>
                {departureCode}
              </strong>

              <br />

              {departureCity}

              <br />

              Departure Airport

            </Popup>

          </Marker>


          {/* DESTINATION */}

          <Marker
            position={
              destinationCoordinates
            }
            icon={
              createAirportIcon(
                "destination"
              )
            }
          >

            <Popup>

              <strong>
                {destinationCode}
              </strong>

              <br />

              {destinationCity}

              <br />

              Destination Airport

            </Popup>

          </Marker>

        </MapContainer>

      </div>


      {/* ==============================================
          ROUTE IDENTIFICATION
          ============================================== */}

      <div className="route-map-info">

        <div>

          <span>
            Departure
          </span>

          <strong>
            {departureCode}
          </strong>

          <small>
            {departureCity}
          </small>

        </div>


        <div className="route-map-arrow">
          →
        </div>


        <div>

          <span>
            Destination
          </span>

          <strong>
            {destinationCode}
          </strong>

          <small>
            {destinationCity}
          </small>

        </div>

      </div>


      {/* ==============================================
          ROUTE METRICS
          ============================================== */}

      <div className="route-metrics">

        <div>

          <span>
            Great-Circle Distance
          </span>

          <strong>
            {Math.round(distanceKm).toLocaleString()} km
          </strong>

        </div>


        <div>

          <span>
            Initial Bearing
          </span>

          <strong>
            {Math.round(bearing)}°
          </strong>

        </div>


        <div>

          <span>
            Route Direction
          </span>

          <strong>
            {bearingLabel}
          </strong>

        </div>

      </div>


      {/* ==============================================
          TERRAIN
          ============================================== */}

      <div className="terrain-summary">

        <div>

          <span>
            Terrain Assessment
          </span>

          <strong>
            {terrain?.classification ||
              "Visualization only"}
          </strong>

        </div>


        <div>

          <span>
            Maximum Elevation
          </span>

          <strong>
            {terrain?.maxElevationFt != null
              ? `${Math.round(
                  terrain.maxElevationFt
                )} ft`
              : "N/A"}
          </strong>

        </div>


        <div>

          <span>
            Data Source
          </span>

          <strong>
            Open-Meteo / DEM
          </strong>

        </div>

      </div>


      {/* ==============================================
          DISCLAIMER
          ============================================== */}

      <p className="terrain-disclaimer">

        Route distance and bearing are geographic
        calculations between airport coordinates.
        They do not represent airway routing,
        ATC clearance, minimum safe altitude,
        obstacle clearance, or flight-planning guidance.

      </p>

    </section>
  );
}


export default RouteMap;