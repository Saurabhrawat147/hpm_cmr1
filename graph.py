import os
from agent_tools import (
    analyze_outcomes, 
    schedule_follow_up,
    log_interaction,
    edit_interaction,
    get_hcp_history
)
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_groq import ChatGroq
from typing import TypedDict, Annotated
from langchain_core.messages import BaseMessage
import operator

# Set your Groq API Key
os.environ["GROQ_API_KEY"] = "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"

# Define State
class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], operator.add]

# Initialize LLM (Gemma2-9b-it as requested)
llm = ChatGroq(model="llama-3.1-70b-versatile")

# Bind tools to LLM
tools = [log_interaction, edit_interaction, get_hcp_history, schedule_follow_up, analyze_outcomes]
llm_with_tools = llm.bind_tools(tools)

# Define Nodes
def agent(state):
    return {"messages": [llm_with_tools.invoke(state["messages"])]}

# Build Graph
builder = StateGraph(AgentState)
builder.add_node("agent", agent)
builder.add_node("tools", ToolNode(tools))

builder.set_entry_point("agent")

# Logic: If LLM calls a tool, go to 'tools', otherwise END
def should_continue(state):
    last_message = state["messages"][-1]
    if last_message.tool_calls:
        return "tools"
    return END

builder.add_conditional_edges("agent", should_continue)
builder.add_edge("tools", "agent") # Loop back to agent after tool usage

graph = builder.compile()