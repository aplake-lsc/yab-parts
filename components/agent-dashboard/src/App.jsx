import React, { useState, useEffect } from 'react'

// Static agents - only non-BMAD agents that should always appear
const STATIC_AGENTS = [
  // BMAD agents now come from the status file
]

export default function App() {
  const [subAgents, setSubAgents] = useState([])
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [fullContext, setFullContext] = useState('')
  const [services, setServices] = useState({})

  useEffect(() => {
    checkServices();
  }, []);

  const checkServices = async () => {
    // Use FastAPI services endpoint (returns dynamic list)
    try {
      const res = await fetch('/services');
      if (res.ok) {
        const data = await res.json();
        setServices({ ok: data.ok, services: data.services });
        return;
      }
    } catch { console.log('Services check failed'); }
    
    // Fallback
    setServices({ ok: false, services: [] });
  };

  useEffect(() => {
    const fetchSubAgents = async () => {
      try {
        // Read from agent-status.json (file-based, low overhead)
        const response = await fetch('/api/subagents.json')
        if (response.ok) {
          const data = await response.json()
          // Handle new format with main + agents
          if (data.main) {
            const mainAgent = {
              id: data.main.id,
              name: data.main.name,
              role: 'Main Assistant',
              status: data.main.status,
              llm: data.main.llm,
              context: data.main.context
            }
            const dynamicAgents = (data.agents || []).map(s => ({
              id: s.id,
              name: s.name,
              role: s.role || 'Session',
              status: s.status || 'running',
              llm: s.llm || 'minimax-m2.5',
              context: s.context || s.task || ''
            }))
            setSubAgents([mainAgent, ...dynamicAgents])
          } else if (data.dynamic) {
            // Legacy format
            const activeAgents = data.dynamic.map(s => ({
              id: s.id,
              name: s.name,
              role: s.role || 'Session',
              status: s.status || 'running',
              llm: s.llm || 'minimax-m2.5',
              context: s.context || ''
            }))
            setSubAgents(activeAgents)
          } else {
            setSubAgents([])
          }
        }
      } catch (err) { setSubAgents([]) }
    }
    // Poll every 10 seconds (file-based, low overhead)
    const interval = setInterval(fetchSubAgents, 10000)
    fetchSubAgents()
    return () => clearInterval(interval)
  }, [])

  useEffect(() => { setLastUpdate(new Date()) }, [subAgents])

  const allAgents = [...subAgents]
  const runningCount = allAgents.filter(a => a.status === 'running').length

  const handleRowClick = (agent) => {
    setFullContext(agent.context || agent.task || 'No context available')
    setSelectedAgent(agent)
    setShowModal(true)
  }

  const closeModal = () => { setShowModal(false); setSelectedAgent(null) }

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto', background: '#0f172a', minHeight: '100vh', color: '#e2e8f0' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>🤖 Agent Dashboard</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Last: {lastUpdate.toLocaleTimeString()}</p>
      </header>
      
      {/* Services Status - Dynamic */}
      <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>🔌 Services</h2>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          {(services.services || []).map(svc => (
            <div key={svc.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ 
                width: '8px', height: '8px', borderRadius: '50%', 
                background: svc.status === 'ok' ? '#22c55e' : '#ef4444' 
              }} />
              <span>{svc.name}</span>
            </div>
          ))}
          <button 
            onClick={checkServices} 
            style={{ 
              background: 'transparent', border: '1px solid #334155', 
              color: '#94a3b8', padding: '0.25rem 0.75rem', 
              borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' 
            }}
          >
            ↻
          </button>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{allAgents.length}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Total</div>
        </div>
        <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#22c55e' }}>{runningCount}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Running</div>
        </div>
        <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{subAgents.length}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Dynamic</div>
        </div>
      </div>
      <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
        <h2 style={{ marginBottom: '1rem' }}>📋 Agents (click row for prompt - 2K chars)</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
          <thead><tr style={{ borderBottom: '1px solid #334155' }}>
            <th style={{textAlign:'left',padding:'0.5rem',color:'#94a3b8',width:'140px'}}>Agent</th>
            <th style={{textAlign:'left',padding:'0.5rem',color:'#94a3b8',width:'100px'}}>Role</th>
            <th style={{textAlign:'left',padding:'0.5rem',color:'#94a3b8',width:'80px'}}>Status</th>
            <th style={{textAlign:'left',padding:'0.5rem',color:'#94a3b8',width:'120px'}}>LLM</th>
            <th style={{textAlign:'left',padding:'0.5rem',color:'#94a3b8'}}>Context (2K chars)</th>
          </tr></thead>
          <tbody>
            {allAgents.map(agent => (
              <tr key={agent.id} onClick={() => handleRowClick(agent)} style={{borderBottom:'1px solid #334155',cursor:'pointer'}}>
                <td style={{padding:'0.5rem',fontWeight:'bold'}}>{agent.name.substring(0,20)}</td>
                <td style={{padding:'0.5rem'}}>{agent.role}</td>
                <td style={{padding:'0.5rem',color:agent.status==='running'?'#22c55e':'#94a3b8'}}>{agent.status}</td>
                <td style={{padding:'0.5rem',fontSize:'0.7rem'}}>{agent.llm}</td>
                <td style={{padding:'0.5rem',fontFamily:'monospace',fontSize:'0.7rem',color:'#60a5fa',maxWidth:'500px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{(agent.context||'No context').substring(0,2000)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && selectedAgent && (
        <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.9)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000}} onClick={closeModal}>
          <div style={{backgroundColor:'#1e293b',border:'1px solid #334155',borderRadius:'8px',maxWidth:'900px',maxHeight:'85vh',width:'95%',padding:'1.5rem',overflow:'hidden',display:'flex',flexDirection:'column'}} onClick={e=>e.stopPropagation()}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:'1rem'}}>
              <h3 style={{fontSize:'1.25rem',fontWeight:'bold'}}>{selectedAgent.name}<span style={{color:'#94a3b8',fontWeight:'normal',marginLeft:'0.5rem'}}>({selectedAgent.role})</span></h3>
              <button onClick={closeModal} style={{background:'none',border:'none',color:'#94a3b8',fontSize:'1.5rem',cursor:'pointer'}}>✕</button>
            </div>
            <div style={{fontSize:'0.75rem',color:'#94a3b8',marginBottom:'0.5rem'}}>Status: <span style={{color:'#22c55e'}}>{selectedAgent.status}</span> • LLM: {selectedAgent.llm} • Chars: {fullContext.length}</div>
            <div style={{flex:1,overflow:'auto',padding:'1rem',background:'#0f172a',borderRadius:'4px',fontFamily:'monospace',fontSize:'0.75rem',whiteSpace:'pre-wrap',wordBreak:'break-word'}}>
              {fullContext.substring(0,2000)}
              {fullContext.length > 2000 && <span style={{color:'#f59e0b'}}>

... [truncated at 2K - session has {fullContext.length} chars]</span>}
            </div>
            <div style={{marginTop:'1rem',textAlign:'right'}}>
              <button onClick={closeModal} style={{padding:'0.5rem 1rem',background:'#3b82f6',color:'white',border:'none',borderRadius:'4px',cursor:'pointer'}}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
