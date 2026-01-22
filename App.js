import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setField, addChatMessage } from './interactionSlice';
import axios from 'axios';

// Styles to match the screenshot design
const styles = {
  container: { display: 'flex', height: '100vh', fontFamily: 'Inter, sans-serif', background: '#f4f6f8' },
  leftPanel: { flex: 2, padding: '30px', overflowY: 'auto', background: '#fff' },
  rightPanel: { flex: 1, background: '#fff', borderLeft: '1px solid #ddd', display: 'flex', flexDirection: 'column' },
  title: { fontSize: '32px', fontWeight: '700', marginBottom: '30px', color: '#1a1a1a' },
  sectionHeader: { fontSize: '16px', fontWeight: '600', marginTop: '25px', marginBottom: '15px', color: '#333' },
  inputGroup: { marginBottom: '20px' },
  row: { display: 'flex', gap: '30px' },
  col: (flex = 1) => ({ flex, minWidth: 0 }),
  label: { display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px', color: '#333' },
  input: { width: '100%', padding: '12px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '14px', fontFamily: 'Inter, sans-serif' },
  textarea: { width: '100%', padding: '12px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '14px', fontFamily: 'Inter, sans-serif', minHeight: '100px', resize: 'vertical' },
  link: { color: '#1976d2', cursor: 'pointer', fontSize: '13px', marginTop: '8px', textDecoration: 'none' },
  subSectionHeader: { fontSize: '14px', fontWeight: '600', marginTop: '15px', marginBottom: '10px', color: '#333' },
  tagContainer: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' },
  tag: { background: '#f0f0f0', padding: '6px 12px', borderRadius: '4px', fontSize: '13px', border: '1px solid #ddd' }
};

export default function LogInteraction() {
  const dispatch = useDispatch();
  const form = useSelector((state) => state.interaction);
  const [chatInput, setChatInput] = useState('');
  const [materials, setMaterials] = useState(['Brochures']);
  const [newMaterial, setNewMaterial] = useState('');
  const [samples, setSamples] = useState([]);
  const [newSample, setNewSample] = useState('');

  const handleSendChat = async () => {
    if (!chatInput) return;
    
    dispatch(addChatMessage({ sender: 'User', text: chatInput }));
    
    try {
      const res = await axios.post('http://localhost:8000/chat', { message: chatInput });
      dispatch(addChatMessage({ sender: 'AI', text: res.data.response }));
      
      // Extract form data from AI response
      if (res.data.extracted_data) {
        const data = res.data.extracted_data;
        if (data.hcp_name) dispatch(setField({ field: 'hcpName', value: data.hcp_name }));
        if (data.interaction_type) dispatch(setField({ field: 'interactionType', value: data.interaction_type }));
        if (data.notes) dispatch(setField({ field: 'notes', value: data.notes }));
        if (data.sentiment) dispatch(setField({ field: 'sentiment', value: data.sentiment }));
      }
    } catch (err) {
      console.error(err);
      dispatch(addChatMessage({ sender: 'AI', text: 'Error: Make sure backend is running on http://localhost:8000' }));
    }
    setChatInput('');
  };

  const addMaterial = () => {
    if (newMaterial.trim()) {
      setMaterials([...materials, newMaterial]);
      setNewMaterial('');
    }
  };

  const addSample = () => {
    if (newSample.trim()) {
      setSamples([...samples, newSample]);
      setNewSample('');
    }
  };

  return (
    <div style={styles.container}>
      {/* LEFT PANEL: The Form */}
      <div style={styles.leftPanel}>
        <h1 style={styles.title}>Log HCP Interaction</h1>
        
        {/* Interaction Details Section */}
        <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '6px' }}>
          <h2 style={styles.sectionHeader}>Interaction Details</h2>
          
          {/* HCP Name and Interaction Type */}
          <div style={styles.row}>
            <div style={{...styles.col(1), ...styles.inputGroup}}>
              <label style={styles.label}>HCP Name</label>
              <input 
                style={{...styles.input, background: '#f5f5f5', cursor: 'not-allowed'}} 
                placeholder="Auto-filled by AI..." 
                value={form.hcpName}
                readOnly
              />
            </div>
            <div style={{...styles.col(1), ...styles.inputGroup}}>
              <label style={styles.label}>Interaction Type</label>
              <select 
                style={{...styles.input, background: '#f5f5f5', cursor: 'not-allowed'}}
                value={form.interactionType}
                disabled
              >
                <option>Meeting</option>
                <option>Call</option>
                <option>Email</option>
                <option>Conference</option>
              </select>
            </div>
          </div>

          {/* Date and Time */}
          <div style={styles.row}>
            <div style={{...styles.col(1), ...styles.inputGroup}}>
              <label style={styles.label}>Date</label>
              <input 
                style={styles.input} 
                type="date"
                value={form.date}
                onChange={(e) => dispatch(setField({ field: 'date', value: e.target.value }))}
              />
            </div>
            <div style={{...styles.col(1), ...styles.inputGroup}}>
              <label style={styles.label}>Time</label>
              <input 
                style={styles.input} 
                type="time"
                value={form.time || ''}
                onChange={(e) => dispatch(setField({ field: 'time', value: e.target.value }))}
              />
            </div>
          </div>

          {/* Attendees */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Attendees</label>
            <input 
              style={styles.input} 
              placeholder="Enter names or search..."
              value={form.attendees || ''}
              onChange={(e) => dispatch(setField({ field: 'attendees', value: e.target.value }))}
            />
          </div>

          {/* Topics Discussed */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Topics Discussed</label>
            <textarea 
              style={{...styles.textarea, background: '#f5f5f5', cursor: 'not-allowed'}}
              placeholder="Auto-filled by AI..."
              value={form.notes}
              readOnly
            />
            <div style={styles.link}>🎤 Summarize from Voice Note (Requires Consent)</div>
          </div>
        </div>

        {/* Materials Section */}
        <h2 style={styles.sectionHeader}>Materials Shared / Samples Distributed</h2>
        <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '6px' }}>
          <h3 style={styles.subSectionHeader}>Materials Shared</h3>
          <div style={styles.tagContainer}>
            {materials.map((material, idx) => (
              <span key={idx} style={styles.tag}>
                {material}
              </span>
            ))}
          </div>
          
          <div style={{display: 'flex', gap: '10px', marginTop: '15px'}}>
            <input 
              style={{...styles.input, flex: 1}}
              placeholder="Add material..."
              value={newMaterial}
              onChange={(e) => setNewMaterial(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addMaterial()}
            />
            <button 
              onClick={addMaterial}
              style={{padding: '12px 20px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500'}}
            >
              🔍 Search/Add
            </button>
          </div>

          <h3 style={{...styles.subSectionHeader, marginTop: '20px'}}>Samples Distributed</h3>
          {samples.length === 0 ? (
            <p style={{color: '#999', fontSize: '14px'}}>No samples added.</p>
          ) : (
            <div style={styles.tagContainer}>
              {samples.map((sample, idx) => (
                <span key={idx} style={styles.tag}>
                  {sample}
                </span>
              ))}
            </div>
          )}
          
          <div style={{display: 'flex', gap: '10px', marginTop: '15px'}}>
            <input 
              style={{...styles.input, flex: 1}}
              placeholder="Add sample..."
              value={newSample}
              onChange={(e) => setNewSample(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addSample()}
            />
            <button 
              onClick={addSample}
              style={{padding: '12px 20px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500'}}
            >
              ➕ Add Sample
            </button>
          </div>
        </div>

        {/* Sentiment Section */}
        <h2 style={styles.sectionHeader}>Observed/Inferred HCP Sentiment</h2>
        <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '6px', display: 'flex', gap: '30px', opacity: 0.6, pointerEvents: 'none' }}>
          {[
            { value: 'Positive', emoji: '😊' },
            { value: 'Neutral', emoji: '😐' },
            { value: 'Negative', emoji: '😔' }
          ].map(sentiment => (
            <label key={sentiment.value} style={{display: 'flex', alignItems: 'center', gap: '10px', cursor: 'not-allowed', fontSize: '14px'}}>
              <input 
                type="radio"
                name="sentiment"
                checked={form.sentiment === sentiment.value}
                disabled
                style={{cursor: 'not-allowed'}}
              />
              <span style={{fontSize: '20px'}}>{sentiment.emoji}</span>
              <span>{sentiment.value}</span>
            </label>
          ))}
        </div>

        {/* Outcomes Section */}
        <h2 style={styles.sectionHeader}>Outcomes</h2>
        <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '6px' }}>
          <textarea 
            style={{...styles.textarea}}
            placeholder="Key outcomes or agreements..."
            value={form.outcomes || ''}
            onChange={(e) => dispatch(setField({ field: 'outcomes', value: e.target.value }))}
          />
        </div>

        {/* Follow-up Actions Section */}
        <h2 style={styles.sectionHeader}>Follow-up Actions</h2>
        <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '6px' }}>
          <textarea 
            style={{...styles.textarea}}
            placeholder="Next steps, action items, or follow-up required..."
            value={form.followupActions || ''}
            onChange={(e) => dispatch(setField({ field: 'followupActions', value: e.target.value }))}
          />
        </div>
      </div>

      {/* RIGHT PANEL: AI Assistant */}
      <div style={styles.rightPanel}>
        <div style={{padding: '20px', borderBottom: '1px solid #eee'}}>
          <h3 style={{margin: '0', fontSize: '16px', fontWeight: '600'}}>🤖 AI Assistant</h3>
          <p style={{fontSize: '12px', color: '#666', margin: '5px 0 0 0'}}>Log interaction via chat</p>
        </div>
        
        <div style={{flex: 1, padding: '20px', overflowY: 'auto', background: '#f9f9f9'}}>
          {form.chatHistory.map((msg, idx) => (
            <div key={idx} style={{marginBottom: '12px'}}>
              <div style={{
                textAlign: msg.sender === 'User' ? 'right' : 'left',
                marginBottom: '4px'
              }}>
                <span style={{fontSize: '12px', fontWeight: '600', color: '#666'}}>
                  {msg.sender}
                </span>
              </div>
              <div style={{
                display: 'inline-block',
                maxWidth: '85%',
                background: msg.sender === 'User' ? '#1976d2' : '#e8e8e8',
                color: msg.sender === 'User' ? '#fff' : '#333',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                marginLeft: msg.sender === 'User' ? 'auto' : '0',
                marginRight: msg.sender === 'User' ? '0' : 'auto',
                display: 'block',
                textAlign: 'left'
              }}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div style={{padding: '20px', borderTop: '1px solid #eee'}}>
          <textarea 
            style={{...styles.textarea, marginBottom: '10px'}}
            placeholder="Describe interaction..." 
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendChat();
              }
            }}
          />
          <button 
            onClick={handleSendChat}
            style={{width: '100%', padding: '12px', background: '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500'}}
          >
            Log Interaction
          </button>
        </div>
      </div>
    </div>
  );
}
