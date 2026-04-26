# Aaroh AI
## Personalized Learning and Employability Platform for Tier 2 and Tier 3 College Students in India

## 1. Executive Summary
Aaroh AI is an AI-assisted learning and employability platform designed for college students in India's tier 2 and tier 3 cities. The platform addresses resource fragmentation by offering one unified system that:

1. Diagnoses learner readiness through domain-specific onboarding assessments.
2. Generates personalized study roadmaps using multi-format resources (video, PDF, notes, quizzes, projects).
3. Continuously adapts recommendations from learner behavior and explicit feedback.
4. Extends into placement readiness with resume-based mock interviews and targeted gap feedback.

The market need is significant. India has one of the world's largest higher-education systems, and non-metro online learning demand continues to rise. Aaroh AI positions itself as a low-cost, guidance-first learner operating system rather than only a content library.

## 2. Problem Statement
Students do not primarily suffer from lack of content; they suffer from lack of structure.

Key pain points:

1. Scattered resources: Videos, notes, tests, and guidance are distributed across multiple channels.
2. No personalization: Most platforms push generic sequences that ignore readiness and skill gaps.
3. Weak feedback loops: Learner dislikes and performance data rarely reshape the study plan.
4. Employability disconnect: Learning often does not convert into interview readiness or placement outcomes.

For tier 2 and tier 3 learners, this challenge is amplified by limited local mentorship and weaker placement ecosystems.

## 3. Vision
Build a learner operating system that can answer three questions continuously:

1. Where is the learner now?
2. What should the learner do next?
3. Is the learner becoming placement-ready?

## 4. Target Segment
Primary segment (launch):

1. Undergraduate engineering students in tier 2 and tier 3 colleges.
2. Career goal orientation: placements, internships, and practical skill-building.
3. Mobile-first, cost-sensitive users requiring guided progression.

Expansion segment (phase 2+): management, commerce, and science cohorts.

## 5. Opportunity Snapshot (India)
The following indicators establish market potential and urgency:

1. Higher education enrolled around 4.33 crore students (AISHE 2021-22).
2. Gross Enrolment Ratio (GER) reported 28.4 in AISHE 2021-22.
3. Engineering and technology remained a major UG enrollment discipline (AISHE 2021-22).
4. Industry reports indicate strong and increasing online education demand from non-metro cities.

Note: Before external presentation, validate all numeric references against the latest AISHE/ASHE and official releases because annual updates can shift figures.

## 6. Proposed Solution
### 6.1 Smart Onboarding and Diagnostic
At signup, Aaroh AI collects:

1. Domain and subdomain
2. Career goal
3. Baseline preferences
4. Diagnostic answers (10-15 questions)

Output:

1. Readiness score
2. Predicted level (`beginner`, `intermediate`, `advanced`)
3. Topic-wise strengths and weaknesses

### 6.2 AI-Personalized Roadmap Engine
Roadmap generation uses:

1. Assessment skill gaps
2. Learner goal
3. Difficulty level
4. Content-type preferences

Roadmap content mix includes:

1. Lectures/videos
2. PDF and lecture notes
3. Quizzes and assignments
4. Projects and milestone checks

### 6.3 Feedback-Driven Iteration Loop
Learners can like/dislike resources, skip items, and rate relevance. The platform uses this signal to regenerate future roadmap items and reduce unwanted formats.

### 6.4 Employability Layer
Includes:

1. Resume upload and skill extraction
2. Role-aware mock interview generation
3. Answer evaluation and recommendations
4. Repeat practice with progress trend tracking

## 7. Product Workflow
| Stage | Learner Action | Platform Response | Result |
|---|---|---|---|
| Signup | Creates account, selects domain and goal | Initializes learner profile | Personalized baseline |
| Diagnostic | Attempts domain test | Computes skill map + predicted level | Readiness snapshot |
| Roadmap | Starts personalized plan | Curates mixed-format sequence | Structured path |
| Learn + Feedback | Completes modules and rates relevance | Re-prioritizes roadmap | Better fit over time |
| Employability | Uploads resume, gives mock interview | Evaluates answers, highlights gaps | Placement readiness support |

## 8. AI and Data Architecture
### 8.1 MVP AI Stack
1. Rule + score hybrid for roadmap ranking.
2. Level classifier model for onboarding difficulty prediction.
3. Lightweight interview evaluator for initial scoring and guidance.

### 8.2 Data Objects
1. Learner Profile: domain, goals, preference vectors, activity history.
2. Competency Map: topics, prerequisites, role-skill mapping.
3. Content Graph: type, topic, difficulty, outcomes, ratings.
4. Feedback Events: likes/dislikes/skips/ratings.
5. Outcome Signals: quiz performance, completion, interview scores.

### 8.3 Recommended Data Strategy
Phase 1: synthetic + expert-authored priors.
Phase 2: anonymized real usage telemetry with explicit consent.
Phase 3: model retraining by cohort and drift monitoring.

## 9. Business Model
Freemium-first:

1. Free: onboarding diagnostic, baseline roadmap, limited quizzes.
2. Premium: advanced personalization, detailed analytics, interview packs, resume intelligence.
3. Institutional (B2B): campus dashboards, placement-cell analytics, cohort benchmarks.

## 10. Go-To-Market
1. Pilot with 2-5 engineering colleges in tier 2/3 cities.
2. Student ambassador model and placement-cell partnerships.
3. Outcome-driven messaging: consistency, test gains, interview readiness.
4. Referral loops from interview practice and peer competitions.

## 11. Implementation Plan
### Phase 1: MVP (0-3 months)
1. Auth + profile + diagnostic
2. v1 roadmap generation
3. content interaction tracking
4. mock interview basic module

### Phase 2: Personalization Upgrade (3-6 months)
1. stronger recommendation scoring
2. multilingual support
3. dropout-risk signals
4. richer interview evaluation

### Phase 3: Scale and Institutional Layer (6-12 months)
1. college dashboards
2. placement analytics
3. API integrations for campus systems

## 12. KPIs (What Success Looks Like)
1. Assessment-to-roadmap activation rate
2. Week-4 learner retention
3. Content completion rate
4. Improvement in periodic mock scores
5. Interview score progression
6. Placement/internship conversion indicators (partner colleges)

## 13. Risks and Mitigation
1. Low trust in recommendations: show explainable reasons for roadmap items.
2. Data sparsity at launch: bootstrap with synthetic and curated priors.
3. Content quality variability: rating and moderation loop.
4. Over-complex UX: mobile-first minimal flow with progressive detail.

## 14. Why Aaroh AI Can Win
1. Focused on underserved segment with high need and high digital adoption.
2. Combines learning progression with employability outcomes.
3. Uses iterative personalization instead of static course catalogs.
4. Can scale from direct-to-student to institutional partnerships.

## 15. Verification Checklist (Before Final Submission)
1. Update AISHE enrollment and GER to latest release year.
2. Validate non-metro online learning growth claim with latest published source.
3. Confirm any employability statistics from official or credible industry publications.
4. Add source links in appendix for every major data point.

---

Prepared for: Aaroh AI founding team
Version: v1.0
Date: April 2026
