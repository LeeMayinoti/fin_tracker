# 🏗️ FinTrack System Architecture

This document outlines the architectural design of the FinTrack Behavioral Wealth Intelligence system. The system is designed using a **Layered Service-Oriented Architecture**, separating concerns between the User Interface, the Application Logic, and the Intelligence Layer.

## 🗺️ High-Level Component Diagram

```mermaid
graph TD
    subgraph Client_Layer [User Interface - Browser]
        UI[Vanilla JS / HTML5 / CSS3]
        Charts[Chart.js - Analytics]
    end

    subgraph API_Layer [Application Layer - FastAPI]
        RestAPI[REST Endpoints]
        OS[Agno AgentOS Hub]
    end

    subgraph Intelligence_Layer [AI Reasoning - Agno]
        Agent[InsightsAgent - Behavioral Coach]
        Tools[SQLTools - DB Connector]
        LLM[OpenAI GPT-4o-mini]
    end

    subgraph Data_Layer [Data Persistence]
        ORM[SQLAlchemy ORM]
        DB[(SQLite Database)]
    end

    %% Flow Connections
    UI <-->|Fetch API / JSON| RestAPI
    RestAPI <--> ORM
    ORM <--> DB
    
    %% AI Flow
    RestAPI <--> Agent
    Agent <--> LLM
    Agent --> Tools
    Tools <--> DB
    
    style UI fill:#6366f1,stroke:#fff,stroke-width:2px,color:#fff
    style Agent fill:#a855f7,stroke:#fff,stroke-width:2px,color:#fff
    style DB fill:#1e293b,stroke:#fff,stroke-width:2px,color:#fff
    style RestAPI fill:#10b981,stroke:#fff,stroke-width:2px,color:#fff
```

## 🧩 Layer Responsibilities

### 1. Presentation Layer (Frontend)
- **Vanilla JS & Fetch API**: Manages state and communicates with the backend asynchronously.
- **Chart.js**: Provides visual summarization of spending trends and category distribution.
- **Glassmorphism UI**: High-end styling focused on readability and proactive "Thermal Alerts" (red budget warnings).

### 2. Application Layer (Backend)
- **FastAPI**: Provides a high-performance, asynchronous bridge.
- **Pydantic**: Ensures strict data validation for both Transactions and Thresholds.
- **AgentOS Integration**: Serves the AI management console and the main financial application concurrently on the same port.

### 3. Intelligence Layer (Agno Agent)
- **InsightsAgent**: A specialized persona instructed to verify **Burn Rate**, **Vampire Habits**, and **Trade-off Analysis**.
- **SQLTools**: Allows the AI to "see" the database without manual human intervention.
- **Reasoning Loop**: Uses the current date and user-defined thresholds to provide "The Verdict" rather than just row-data.

### 4. Data Layer
- **SQLite**: Local-first, file-based relational storage.
- **SQLAlchemy**: Decouples the application logic from the database engine, allowing for easy migration to PostgreSQL or MySQL in the future.

---

## 🔄 The Insight Loop
1. User adds a **Transaction**.
2. Frontend triggers `fetchInsights()`.
3. FastAPI invokes `InsightsAgent.run()`.
4. Agent uses **SQLTools** to analyze Top 3 categories and current date.
5. Agent returns a **Behavioral Verdict**.
6. UI displays the verdict in a premium glass card.
