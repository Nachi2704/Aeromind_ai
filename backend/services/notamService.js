const demoNotams = {
  VABB: [
    {
      id: "DEMO-VABB-001",
      type: "amber",
      title: "Taxiway Maintenance",
      description:
        "Maintenance activity may cause moderate operational impact.",
      source: "DEMO DATA",
    },
    {
      id: "DEMO-VABB-002",
      type: "green",
      title: "Runway Operations",
      description:
        "No simulated runway closure is currently reported.",
      source: "DEMO DATA",
    },
    {
      id: "DEMO-VABB-003",
      type: "amber",
      title: "Temporary Procedure",
      description:
        "Review temporary operating procedures before departure.",
      source: "DEMO DATA",
    },
  ],

  VIDP: [
    {
      id: "DEMO-VIDP-001",
      type: "amber",
      title: "Taxiway Restriction",
      description:
        "Simulated taxiway restriction may affect ground operations.",
      source: "DEMO DATA",
    },
    {
      id: "DEMO-VIDP-002",
      type: "green",
      title: "Runway Available",
      description:
        "No simulated runway closure is currently reported.",
      source: "DEMO DATA",
    },
  ],

  VOBL: [
    {
      id: "DEMO-VOBL-001",
      type: "green",
      title: "Normal Operations",
      description:
        "No significant simulated operational restriction.",
      source: "DEMO DATA",
    },
  ],
};

async function fetchNotams(icao) {
  const airport =
    icao.toUpperCase();

  return {
    airport,
    source: "DEMO DATA",
    live: false,
    notams:
      demoNotams[airport] || [],
  };
}

module.exports = {
  fetchNotams,
};
