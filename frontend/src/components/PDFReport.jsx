import jsPDF from "jspdf";

function PDFReport({
  briefing,
  departure,
  destination,
  metar,
  destinationMetar,
  taf,
  destinationTaf,
  risk,
  notams,
  selectedFlight,
}) {
  const generatePDF = () => {
    if (!briefing) {
      return;
    }

    const doc = new jsPDF();

    const pageWidth =
      doc.internal.pageSize.getWidth();

    const pageHeight =
      doc.internal.pageSize.getHeight();

    const margin = 18;

    let y = 20;


    // =====================================================
    // HELPERS
    // =====================================================

    const addPageIfNeeded = (
      requiredHeight = 15
    ) => {
      if (
        y + requiredHeight >
        pageHeight - 18
      ) {
        doc.addPage();
        y = 20;
      }
    };


    const addText = (
      text,
      options = {}
    ) => {
      const {
        size = 10,
        bold = false,
        spacing = 6,
      } = options;

      doc.setFontSize(size);

      doc.setFont(
        "helvetica",
        bold
          ? "bold"
          : "normal"
      );

      const lines =
        doc.splitTextToSize(
          String(text ?? "N/A"),
          pageWidth -
            margin * 2
        );

      addPageIfNeeded(
        lines.length * spacing + 4
      );

      doc.text(
        lines,
        margin,
        y
      );

      y +=
        lines.length *
        spacing;
    };


    const addSection = (
      title
    ) => {
      addPageIfNeeded(20);

      y += 6;

      doc.setFontSize(13);

      doc.setFont(
        "helvetica",
        "bold"
      );

      doc.text(
        title,
        margin,
        y
      );

      y += 4;

      doc.setLineWidth(0.3);

      doc.line(
        margin,
        y,
        pageWidth - margin,
        y
      );

      y += 8;
    };


    const addBulletList = (
      items
    ) => {
      if (!items?.length) {
        addText("None reported.");
        return;
      }

      items.forEach(
        (item) => {
          addText(
            `• ${item}`,
            {
              size: 9,
              spacing: 5,
            }
          );

          y += 1;
        }
      );
    };


    const cleanText = (
      value
    ) => {
      if (
        value === null ||
        value === undefined
      ) {
        return "N/A";
      }

      if (
        typeof value ===
        "object"
      ) {
        return JSON.stringify(
          value
        );
      }

      return String(value);
    };


    // =====================================================
    // HEADER
    // =====================================================

    doc.setFontSize(22);

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.text(
      "AeroMind AI",
      margin,
      y
    );

    y += 8;

    doc.setFontSize(11);

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.text(
      "Pre-Flight Operational Decision Support Report",
      margin,
      y
    );

    y += 10;

    doc.setLineWidth(0.5);

    doc.line(
      margin,
      y,
      pageWidth - margin,
      y
    );

    y += 10;


    // =====================================================
    // FLIGHT INFORMATION
    // =====================================================

    addSection(
      "Flight Information"
    );

    addText(
      `Route: ${departure} → ${destination}`,
      {
        size: 12,
        bold: true,
        spacing: 7,
      }
    );

    if (
      selectedFlight?.aircraft
    ) {
      addText(
        `Aircraft: ${cleanText(
          selectedFlight.aircraft
        )}`
      );
    }

    if (
      selectedFlight?.flightNumber
    ) {
      addText(
        `Flight: ${cleanText(
          selectedFlight.flightNumber
        )}`
      );
    }

    addText(
      `Report Generated: ${new Date().toLocaleString(
        "en-IN"
      )}`
    );


    // =====================================================
    // RISK ASSESSMENT
    // =====================================================

    addSection(
      "Operational Risk Assessment"
    );

    addText(
      `Risk Score: ${
        risk?.score ??
        briefing.score ??
        "N/A"
      } / 100`,
      {
        size: 12,
        bold: true,
        spacing: 7,
      }
    );

    addText(
      `Risk Level: ${
        risk?.level ??
        briefing.level ??
        "N/A"
      }`,
      {
        bold: true,
      }
    );

    addText(
      `Recommended Action: ${
        briefing.action ??
        briefing.aiBriefing
          ?.recommendedAction ??
        "N/A"
      }`,
      {
        bold: true,
      }
    );


    // =====================================================
    // SITUATION
    // =====================================================

    if (
      briefing.aiBriefing
        ?.situation
    ) {
      addSection(
        "Operational Situation"
      );

      addText(
        briefing.aiBriefing
          .situation,
        {
          size: 10,
          spacing: 6,
        }
      );
    }


    // =====================================================
    // DEPARTURE METAR
    // =====================================================

    addSection(
      `Departure Weather — ${departure}`
    );

    if (metar) {
      addText(
        `Raw METAR: ${cleanText(
          metar.rawOb
        )}`
      );

      if (
        metar.visibility !==
        undefined
      ) {
        addText(
          `Visibility: ${cleanText(
            metar.visibility
          )}`
        );
      }

      if (
        metar.wspd !==
        undefined
      ) {
        addText(
          `Wind: ${cleanText(
            metar.wspd
          )} kt`
        );
      }

      if (
        metar.temp !==
        undefined
      ) {
        addText(
          `Temperature: ${cleanText(
            metar.temp
          )} °C`
        );
      }

      if (
        metar.wxString
      ) {
        addText(
          `Weather: ${cleanText(
            metar.wxString
          )}`
        );
      }
    } else {
      addText(
        "Departure METAR unavailable."
      );
    }


    // =====================================================
    // DESTINATION METAR
    // =====================================================

    addSection(
      `Destination Weather — ${destination}`
    );

    if (
      destinationMetar
    ) {
      addText(
        `Raw METAR: ${cleanText(
          destinationMetar.rawOb
        )}`
      );

      if (
        destinationMetar.visibility !==
        undefined
      ) {
        addText(
          `Visibility: ${cleanText(
            destinationMetar.visibility
          )}`
        );
      }

      if (
        destinationMetar.wspd !==
        undefined
      ) {
        addText(
          `Wind: ${cleanText(
            destinationMetar.wspd
          )} kt`
        );
      }

      if (
        destinationMetar.temp !==
        undefined
      ) {
        addText(
          `Temperature: ${cleanText(
            destinationMetar.temp
          )} °C`
        );
      }

      if (
        destinationMetar.wxString
      ) {
        addText(
          `Weather: ${cleanText(
            destinationMetar.wxString
          )}`
        );
      }
    } else {
      addText(
        "Destination METAR unavailable."
      );
    }


    // =====================================================
    // TAF
    // =====================================================

    addSection(
      `Departure TAF — ${departure}`
    );

    if (taf) {
      addText(
        cleanText(
          taf.rawTAF ||
          taf.rawOb ||
          taf.text ||
          taf
        ),
        {
          size: 9,
          spacing: 5,
        }
      );
    } else {
      addText(
        "Departure TAF unavailable."
      );
    }


    addSection(
      `Destination TAF — ${destination}`
    );

    if (
      destinationTaf
    ) {
      addText(
        cleanText(
          destinationTaf.rawTAF ||
          destinationTaf.rawOb ||
          destinationTaf.text ||
          destinationTaf
        ),
        {
          size: 9,
          spacing: 5,
        }
      );
    } else {
      addText(
        "Destination TAF unavailable."
      );
    }


    // =====================================================
    // PRIMARY CONCERNS
    // =====================================================

    if (
      briefing.aiBriefing
        ?.primaryConcerns
    ) {
      addSection(
        "Primary Concerns"
      );

      addBulletList(
        briefing.aiBriefing
          .primaryConcerns
      );
    }


    // =====================================================
    // FORECAST CONCERNS
    // =====================================================

    if (
      briefing.aiBriefing
        ?.forecastConcerns
    ) {
      addSection(
        "Forecast Concerns"
      );

      addBulletList(
        briefing.aiBriefing
          .forecastConcerns
      );
    }


    // =====================================================
    // OPERATIONAL IMPACT
    // =====================================================

    if (
      briefing.aiBriefing
        ?.operationalImpact
    ) {
      addSection(
        "Operational Impact"
      );

      addBulletList(
        briefing.aiBriefing
          .operationalImpact
      );
    }


    // =====================================================
    // ALTERNATE AIRPORT
    // =====================================================

    if (
      selectedFlight
        ?.alternate
    ) {
      addSection(
        "Alternate Airport"
      );

      const alternate =
        selectedFlight.alternate;

      addText(
        `Airport: ${
          alternate.airport ||
          "N/A"
        }`,
        {
          bold: true,
        }
      );

      if (
        alternate.reason
      ) {
        addText(
          `Reason: ${alternate.reason}`
        );
      }
    }


    // =====================================================
    // NOTAMS
    // =====================================================

    addSection(
      "NOTAM Information"
    );

    if (
      notams?.length
    ) {
      notams.forEach(
        (notam, index) => {
          addText(
            `${index + 1}. ${
              notam.title ||
              "NOTAM"
            }`,
            {
              bold: true,
            }
          );

          if (
            notam.description
          ) {
            addText(
              notam.description,
              {
                size: 9,
                spacing: 5,
              }
            );
          }

          if (
            notam.source
          ) {
            addText(
              `Source: ${notam.source}`,
              {
                size: 8,
                spacing: 5,
              }
            );
          }

          y += 3;
        }
      );
    } else {
      addText(
        "No NOTAM records available."
      );
    }


    // =====================================================
    // GEMINI AI
    // =====================================================

    if (
      briefing.aiBriefing
        ?.realAIAnalysis
    ) {
      addSection(
        "Gemini AI Analysis"
      );

      addText(
        briefing.aiBriefing
          .realAIAnalysis,
        {
          size: 9,
          spacing: 5,
        }
      );

      if (
        briefing.aiBriefing
          ?.model
      ) {
        y += 4;

        addText(
          `AI Model: ${briefing.aiBriefing.model}`,
          {
            size: 8,
            spacing: 5,
          }
        );
      }
    }


    // =====================================================
    // DATA CONFIDENCE
    // =====================================================

    if (
      briefing.aiBriefing
        ?.dataConfidence
    ) {
      addSection(
        "Data Confidence"
      );

      addText(
        briefing.aiBriefing
          .dataConfidence
      );
    }


    // =====================================================
    // DISCLAIMER
    // =====================================================

    addPageIfNeeded(35);

    y += 8;

    doc.setFontSize(9);

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.text(
      "IMPORTANT DISCLAIMER",
      margin,
      y
    );

    y += 6;

    doc.setFont(
      "helvetica",
      "normal"
    );

    const disclaimer =
      "This report contains software-generated aviation decision support based on data available to AeroMind AI at the time of generation. It does not constitute flight clearance, dispatch authorization, air traffic control instruction, or authoritative aviation information. Pilots and operators must use current official aviation sources and applicable operational procedures.";

    const disclaimerLines =
      doc.splitTextToSize(
        disclaimer,
        pageWidth -
          margin * 2
      );

    doc.text(
      disclaimerLines,
      margin,
      y
    );


    // =====================================================
    // FOOTER ON EVERY PAGE
    // =====================================================

    const pageCount =
      doc.getNumberOfPages();

    for (
      let page = 1;
      page <= pageCount;
      page++
    ) {
      doc.setPage(page);

      doc.setFontSize(8);

      doc.setFont(
        "helvetica",
        "normal"
      );

      doc.text(
        `AeroMind AI · Page ${page} of ${pageCount}`,
        margin,
        pageHeight - 10
      );
    }


    // =====================================================
    // DOWNLOAD
    // =====================================================

    const filename =
      `AeroMind-${departure}-${destination}-PreFlight-Report.pdf`;

    doc.save(
      filename
    );
  };


  return (
    <button
      type="button"
      className="pdf-report-button"
      onClick={
        generatePDF
      }
      disabled={!briefing}
    >
      📄 Download PDF Report
    </button>
  );
}

export default PDFReport;