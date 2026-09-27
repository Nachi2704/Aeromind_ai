const db = require("../database/database");


// =====================================================
// SAVE BRIEFING
// =====================================================

function saveBriefing(
  userId,
  briefing
) {
  const aiBriefing =
    briefing.aiBriefing || {};

  const aiResult =
    briefing.aiResult || {};

  const alternate =
    briefing.aiContext
      ?.alternateConsideration || {};

  const statement = db.prepare(`
    INSERT INTO briefings (
      user_id,
      departure,
      destination,
      risk_score,
      risk_level,
      recommended_action,
      situation,
      primary_concerns,
      forecast_concerns,
      operational_impact,
      alternate_airport,
      alternate_reason,
      data_confidence,
      ai_model,
      ai_analysis,
      created_at
    )
    VALUES (
      @user_id,
      @departure,
      @destination,
      @risk_score,
      @risk_level,
      @recommended_action,
      @situation,
      @primary_concerns,
      @forecast_concerns,
      @operational_impact,
      @alternate_airport,
      @alternate_reason,
      @data_confidence,
      @ai_model,
      @ai_analysis,
      @created_at
    )
  `);

  const result = statement.run({
    user_id:
      userId,

    departure:
      briefing.departure,

    destination:
      briefing.destination,

    risk_score:
      briefing.score ?? null,

    risk_level:
      briefing.level ?? null,

    recommended_action:
      briefing.action ??
      aiBriefing.recommendedAction ??
      null,

    situation:
      aiBriefing.situation ??
      null,

    primary_concerns:
      JSON.stringify(
        aiBriefing.primaryConcerns ||
          []
      ),

    forecast_concerns:
      JSON.stringify(
        aiBriefing.forecastConcerns ||
          []
      ),

    operational_impact:
      JSON.stringify(
        aiBriefing.operationalImpact ||
          []
      ),

    alternate_airport:
      alternate.airport ??
      null,

    alternate_reason:
      alternate.reason ??
      null,

    data_confidence:
      aiBriefing.dataConfidence ??
      null,

    ai_model:
      aiResult.model ??
      aiBriefing.model ??
      null,

    ai_analysis:
      aiBriefing.realAIAnalysis ??
      null,

    created_at:
      new Date().toISOString(),
  });

  return getBriefingById(
    userId,
    result.lastInsertRowid
  );
}


// =====================================================
// GET USER BRIEFINGS
// =====================================================

function getBriefings(
  userId
) {
  return db
    .prepare(`
      SELECT *
      FROM briefings
      WHERE user_id = ?
      ORDER BY created_at DESC
    `)
    .all(userId)
    .map(formatBriefing);
}


// =====================================================
// GET ONE USER BRIEFING
// =====================================================

function getBriefingById(
  userId,
  id
) {
  const briefing =
    db
      .prepare(`
        SELECT *
        FROM briefings
        WHERE id = ?
        AND user_id = ?
      `)
      .get(
        id,
        userId
      );

  if (!briefing) {
    return null;
  }

  return formatBriefing(
    briefing
  );
}


// =====================================================
// FORMAT BRIEFING
// =====================================================

function formatBriefing(
  briefing
) {
  return {
    ...briefing,

    primary_concerns:
      JSON.parse(
        briefing.primary_concerns ||
          "[]"
      ),

    forecast_concerns:
      JSON.parse(
        briefing.forecast_concerns ||
          "[]"
      ),

    operational_impact:
      JSON.parse(
        briefing.operational_impact ||
          "[]"
      ),
  };
}


module.exports = {
  saveBriefing,
  getBriefings,
  getBriefingById,
};