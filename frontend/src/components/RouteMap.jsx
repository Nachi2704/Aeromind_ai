function RouteMap() {
  return (
    <section className="card">
      <div className="card-header">
        <h2>Route & Terrain</h2>
      </div>

      <div className="map">
        <div className="route-line"></div>

        <div className="airport-marker departure-marker">
          <span>VABB</span>
        </div>

        <div className="airport-marker destination-marker">
          <span>VIDP</span>
        </div>
      </div>

      <div className="info-row">
        <span>Terrain Status</span>
        <strong>Clear</strong>
      </div>
    </section>
  );
}

export default RouteMap;