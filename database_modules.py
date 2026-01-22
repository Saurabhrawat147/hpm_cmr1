from sqlalchemy import Column, Integer, String, Date, Text
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class InteractionLog(Base):
    __tablename__ = "interaction_logs"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String, index=True)
    interaction_type = Column(String) # e.g., Meeting, Call
    interaction_date = Column(Date)
    topics_discussed = Column(Text)
    sentiment = Column(String) # Positive, Neutral, Negative
    outcomes = Column(Text)
    next_steps = Column(Text)