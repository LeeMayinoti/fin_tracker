from agno.agent import Agent
from agno.models.openai import OpenAIChat
from agno.tools.sql import SQLTools
from app.models import OPENAI_MODEL_ID
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv(override=True)

# Database URL for SQLTools
db_url = "sqlite:///fin_tracker.db"

# Create the AI agent for financial insights
agent = Agent(
    name="InsightsAgent",
    model=OpenAIChat(id=OPENAI_MODEL_ID),
    tools=[SQLTools(db_url=db_url)],
    description=(
        "You are a 'Behavioral Wealth Coach'. You don't just read numbers; you find the 'So What?' behind the data."
    ),
    instructions=[
        "1. VELOCITY ANALYSIS: Check the current date. If it's early in the month but spending is high relative to the threshold, warn about 'Burn Rate'.",
        "2. VAMPIRE HABITS: Search transaction descriptions for recurring keywords (e.g., 'Coffee', 'Uber', 'Amazon') or specific stores. Identify micro-leaks.",
        "3. CROSS-TABLE REASONING: Compare 'Savings' contributions against 'Dining Out' or 'Entertainment' spending. Point out trade-offs.",
        "4. POSITIVE REINFORCEMENT: If a user is well under a threshold (especially 'Dining Out') or has made a 'Savings' contribution, start your response with high-energy encouragement.",
        "5. THE VERDICT: Do NOT just list categories. Provide a strategic recommendation (e.g., 'Move $X from Dining to Savings').",
        "6. CONCISE: Keep response to 2 impactful sentences maximum.",
        "7. REQUIREMENTS: Explicitly identify the 'Top 3 Categories' by spend and the 'Total Monthly Spend' in your reasoning when relevant.",
        f"8. CONTEXT: The current date is {datetime.now().strftime('%B %d, %Y')}."
    ],
    debug_mode=True,
    add_history_to_context=True,
    markdown=True,
)