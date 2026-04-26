const { execFile } = require('child_process');
const path = require('path');

function parsePredictionOutput(stdout) {
  const lines = String(stdout || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  // The predictor prints one JSON line at the end.
  const jsonLine = lines[lines.length - 1];
  if (!jsonLine) {
    throw new Error('Predictor returned empty output');
  }

  return JSON.parse(jsonLine);
}

function predictLevelWithPython(features) {
  return new Promise((resolve, reject) => {
    const pythonExecutable = process.env.PYTHON_EXECUTABLE || 'python';
    const predictorScript = path.resolve(__dirname, '..', '..', 'ml', 'predict_level.py');
    const artifactsDir = process.env.ML_ARTIFACTS_DIR || path.resolve(__dirname, '..', '..', 'ml', 'artifacts');

    const args = [
      predictorScript,
      '--artifacts',
      artifactsDir,
      '--json',
      JSON.stringify(features)
    ];

    execFile(
      pythonExecutable,
      args,
      { timeout: Number(process.env.PYTHON_PREDICT_TIMEOUT_MS || 15000) },
      (error, stdout, stderr) => {
        if (error) {
          return reject(
            new Error(
              `Python predictor failed: ${error.message}. ${stderr ? `stderr: ${stderr}` : ''}`
            )
          );
        }

        try {
          const parsed = parsePredictionOutput(stdout);
          return resolve(parsed);
        } catch (parseErr) {
          return reject(
            new Error(
              `Failed to parse predictor output: ${parseErr.message}. stdout: ${stdout}. stderr: ${stderr}`
            )
          );
        }
      }
    );
  });
}

module.exports = {
  predictLevelWithPython
};
