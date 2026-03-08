# 💰 FinTrack: Behavioral Wealth Intelligence
> A Finance Management System integrated with Agno AI AgentOS.

## 🎯 The Vision
FinTrack is not just a tracking tool; it is a **Behavioral Wealth Coach**. While traditional apps only tell you what you *spent*, FinTrack uses AI to tell you what you *should do next* based on your specific thresholds, spending velocity, and habit patterns.

## 🛠️ Technical Stack
- **Backend:** FastAPI (Python) - High-performance asynchronous API framework.
- **Intelligence:** Agno AgentOS - Orchestrating an AI agent with direct SQL Tool access.
- **Database:** SQLite + SQLAlchemy - Robust local-first relational storage.
- **Frontend:** Vanilla JavaScript + Glassmorphism CSS - A premium, zero-dependency modern UI.

## 🧠 Intelligence Engine: The InsightsAgent
The core differentiator of FinTrack is the `InsightsAgent`. 
- **Tool-Augmented Reasoning:** Unlike standard GPT wrappers, this agent uses `SQLTools` to query the `transaction_records` and `category_thresholds` tables in real-time.
- **Pattern Recognition:** It analyzes the `description` field to find hidden habits (e.g., "Too many coffee house transactions") that standard categories might miss.
- **Velocity Analysis:** It calculates spending speed relative to the time remaining in the month to provide proactive warnings.

## 🏗️ System Architecture
1. **The DB Layer:** Manages CRUD operations for transactions and user-defined budget thresholds.
2. **The API Layer:** Provides RESTful endpoints for the UI and facilitates the "Advisor Insight" retrieval.
3. **The UI Layer:** A dark-mode Dashboard that uses "Thermal Triggers" (visual red alerts) when expenditures breach the intelligence-layer benchmarks.

## 🚀 Installation & Launch
1. **Dependencies:** Ensure you have the requirements installed:
   ```bash
   pip install -r requirements.txt
   ```
2. **Launch:** Run the application from the root directory:
   ```bash
   python -m app.main
   ```
3. **Access:** 
   - **Main Dashboard:** [http://localhost:8000/static/index.html](http://localhost:8000/static/index.html)
   - **Agno Agent Console:** [http://localhost:8000/](http://localhost:8000/)

## 📈 Roadmap
- [x] Multi-category Thresholding & Management
- [x] Proactive AI Advisor Insights (1.0)
- [x] Premium Dark Glassmorphism UI
- [ ] Predictive Bill Forecasting (using historical trends)
- [ ] Data Export (CSV/PDF) for tax purposes
