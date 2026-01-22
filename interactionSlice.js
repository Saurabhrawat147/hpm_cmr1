import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  hcpName: '',
  date: new Date().toISOString().split('T')[0],
  time: '',
  interactionType: 'Meeting',
  attendees: '',
  notes: '',
  sentiment: 'Neutral',
  outcomes: '',
  followupActions: '',
  chatHistory: [] // Stores the AI chat logs
};

export const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    setField: (state, action) => {
      state[action.payload.field] = action.payload.value;
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push(action.payload);
    }
  },
});

export const { setField, addChatMessage } = interactionSlice.actions;
export default interactionSlice.reducer;
