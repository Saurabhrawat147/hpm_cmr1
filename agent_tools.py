from langchain_core.tools import tool
from datetime import date

# Tool 1: Log Interaction (Mandatory)
@tool
def log_interaction(hcp_name: str, type: str, summary: str, sentiment: str):
    """Logs a new interaction with an HCP into the database."""
    # Logic to insert into SQL database (using models.py) goes here
    return f"Successfully logged interaction with {hcp_name}."

# Tool 2: Edit Interaction (Mandatory)
@tool
def edit_interaction(interaction_id: int, field: str, new_value: str):
    """Updates a specific field of an existing interaction log."""
    # Logic to update SQL record
    return f"Updated {field} for interaction ID {interaction_id}."

# Tool 3: Get HCP History
@tool
def get_hcp_history(hcp_name: str):
    """Retrieves past interactions for a specific HCP to provide context."""
    return f"Retrieved last 5 interactions for {hcp_name}..."

# Tool 4: Schedule Follow-up
@tool
def schedule_follow_up(hcp_name: str, date_str: str, topic: str):
    """Schedules a future meeting or reminder."""
    return f"Follow-up scheduled with {hcp_name} on {date_str} regarding {topic}."

# Tool 5: Analyze Sentiment
@tool
def analyze_outcomes(interaction_text: str):
    """Analyzes the text to extract key outcomes and action items."""
    return "Extracted outcomes: Client requested generic samples."