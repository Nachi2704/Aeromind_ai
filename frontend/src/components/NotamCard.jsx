function NotamCard() {
  return (
    <section className="card">
      <div className="card-header">
        <h2>NOTAM Intelligence</h2>
      </div>

      <div className="alert">
        <span className="dot amber"></span>

        <div>
          <strong>Taxiway Work</strong>
          <p>Operational impact: Moderate</p>
        </div>
      </div>

      <div className="alert">
        <span className="dot green"></span>

        <div>
          <strong>Runway Available</strong>
          <p>No closure detected</p>
        </div>
      </div>

      <div className="alert">
        <span className="dot amber"></span>

        <div>
          <strong>Temporary Procedure</strong>
          <p>Review before departure</p>
        </div>
      </div>
    </section>
  );
}

export default NotamCard;