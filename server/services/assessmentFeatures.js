function buildAssessmentFeatures(assessment, processedAnswers, timeSpentMinutes) {
  const totalQuestions = assessment.questions.length;
  const totalScore = processedAnswers.filter((a) => a.isCorrect).length;
  const accuracy = totalQuestions > 0 ? totalScore / totalQuestions : 0;

  const totalTimeSeconds = Math.max((timeSpentMinutes || 0) * 60, 1);
  const avgTimePerQ = totalQuestions > 0 ? totalTimeSeconds / totalQuestions : totalTimeSeconds;

  const topicBuckets = {
    'Data Structures': 'dsa_score',
    Algorithms: 'dsa_score',
    Database: 'dbms_score',
    DBMS: 'dbms_score',
    'Operating Systems': 'os_score',
    OS: 'os_score',
    OOP: 'oops_score',
    OOPS: 'oops_score',
    'Programming Concepts': 'oops_score'
  };

  const topicCounters = {
    dsa_score: { correct: 0, total: 0 },
    os_score: { correct: 0, total: 0 },
    dbms_score: { correct: 0, total: 0 },
    oops_score: { correct: 0, total: 0 }
  };

  assessment.questions.forEach((q, index) => {
    const bucket = topicBuckets[q.topic] || null;
    if (!bucket) return;

    topicCounters[bucket].total += 1;
    if (processedAnswers[index]?.isCorrect) {
      topicCounters[bucket].correct += 1;
    }
  });

  const normalizeTopicScore = ({ correct, total }) => {
    if (total === 0) return 0;
    return Math.round((correct / total) * 4);
  };

  return {
    total_score: totalScore,
    accuracy,
    avg_time_per_q: avgTimePerQ,
    confidence: 3,
    dsa_score: normalizeTopicScore(topicCounters.dsa_score),
    os_score: normalizeTopicScore(topicCounters.os_score),
    dbms_score: normalizeTopicScore(topicCounters.dbms_score),
    oops_score: normalizeTopicScore(topicCounters.oops_score)
  };
}

function estimateLevel(features) {
  const weightedScore =
    features.accuracy * 0.55 +
    (features.dsa_score + features.os_score + features.dbms_score + features.oops_score) / 16 * 0.25 +
    Math.min(features.confidence / 5, 1) * 0.1 +
    Math.min(features.total_score / Math.max(features.avg_time_per_q, 1), 0.4) * 0.1;

  if (weightedScore >= 0.68) return 'advanced';
  if (weightedScore >= 0.4) return 'intermediate';
  return 'beginner';
}

module.exports = {
  buildAssessmentFeatures,
  estimateLevel
};
