# Deploy Aaroh AI on Vercel

## Important note about Python + TensorFlow on Vercel
This project now includes a backend endpoint that invokes `ml/predict_level.py`.

For production on Vercel, serverless constraints often make TensorFlow-based Python inference heavy.
Recommended approach:
1. Keep this endpoint for local/dev and controlled environments.
2. In Vercel production, use fallback heuristic in `assessment.js` when Python invocation fails.
3. Move model inference to a dedicated ML service later (FastAPI + container host).

## 1. Prerequisites
1. Vercel account and CLI installed.
2. MongoDB Atlas URI.

## 2. Environment variables in Vercel
Set these in Vercel Project Settings:

- `MONGODB_URI` = your Atlas URI
- `JWT_SECRET` = strong random secret
- `NODE_ENV` = production
- `ROADMAP_REGEN_CONFIDENCE_THRESHOLD` = 0.6
- `PYTHON_EXECUTABLE` = python
- `ML_ARTIFACTS_DIR` = ml/artifacts
- `PYTHON_PREDICT_TIMEOUT_MS` = 15000

Optional:
- `OPENAI_API_KEY` if needed by future AI modules

## 3. Deploy command
From project root:

```bash
vercel --prod
```

If this is first deploy:
1. Select current directory.
2. Link/create project.
3. Confirm build settings (it will use `vercel.json`).

## 4. Verify after deploy
1. Open `/api/health`
2. Register/login flow
3. Submit assessment and verify response includes:
   - `predictedLevel`
   - `predictionConfidence`
   - `predictionSource`
4. Open roadmap and confirm `/api/roadmap/current` can auto-regenerate when confidence is below threshold.

## 5. If Python predictor fails on Vercel
Current backend already falls back to heuristic model inside `assessment.js` and records `predictionSource: heuristic`.
This keeps user flow functional.
