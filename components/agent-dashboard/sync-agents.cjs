#!/usr/bin/env node
const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const API_FILE = path.join(__dirname, 'public/api/subagents.json');
const SESSIONS_DIR = path.join(process.env.HOME || '/home/aplake', '.openclaw/agents/main/sessions');

function getConversationPrompt(sessionKey, sessionId) {
  try {
    let jsonlFile = path.join(SESSIONS_DIR, `${sessionId}.jsonl`);
    if (!fs.existsSync(jsonlFile)) {
      const keyPart = sessionKey.split(':').pop();
      jsonlFile = path.join(SESSIONS_DIR, `${keyPart}.jsonl`);
      if (!fs.existsSync(jsonlFile)) return null;
    }
    
    const content = fs.readFileSync(jsonlFile, 'utf8');
    const lines = content.trim().split('\n');
    
    // Search last 50 lines for user message - get more context (up to 2K)
    const recentLines = lines.slice(-50);
    
    for (let i = recentLines.length - 1; i >= 0; i--) {
      try {
        const d = JSON.parse(recentLines[i]);
        const msg = d.message || {};
        const role = msg.role;
        
        if (role === 'user') {
          const c = msg.content;
          if (Array.isArray(c)) {
            for (const item of c) {
              if (item.type === 'text') {
                return item.text.substring(0, 2000).replace(/\n/g, ' ');
              }
            }
          }
          if (typeof c === 'string') {
            return c.substring(0, 2000).replace(/\n/g, ' ');
          }
        }
      } catch (e) {}
    }
  } catch (e) {}
  return null;
}

function buildAgentData() {
  let sessions = { sessions: [] };
  try {
    const out = execSync('openclaw sessions list --json --active 60', { encoding: 'utf8', timeout: 5000 });
    sessions = JSON.parse(out);
  } catch (e) {}

  const now = new Date().toISOString();
  const dynamicAgents = [];
  
  if (sessions.sessions) {
    const seen = new Set();
    sessions.sessions.forEach(s => {
      const id = s.sessionId || s.key;
      if (seen.has(id)) return;
      seen.add(id);
      
      const ctx = getConversationPrompt(s.key, id);
      const isCron = s.kind === 'cron';
      
      let name = s.key.split(':').pop() || 'Session';
      if (name.length > 26) name = name.substring(0, 23) + '...';
      
      dynamicAgents.push({
        id,
        name: name,
        role: isCron ? 'Cron' : 'Session',
        status: 'running',
        task: s.lastChannel || 'Active',
        llm: s.model || 'minimax-m2.5',
        context: ctx || (isCron ? 'Scheduled task' : 'Waiting...')
      });
    });
  }

  return {
    updated: now,
    main: { id: 'main', name: 'Yab', status: 'running', task: `${dynamicAgents.length} active`, llm: 'minimax-m2.5', context: 'Main session' },
    agents: [
      { id: 'bmad-pm', name: 'BMAD-PM', role: 'Product Manager', status: 'idle', llm: 'minimax-m2.5', context: 'Ready' },
      { id: 'bmad-architect', name: 'BMAD-Archi', role: 'Architect', status: 'idle', llm: 'minimax-m2.5', context: 'Ready' },
      { id: 'bmad-dev', name: 'BMAD-Dev', role: 'Developer', status: 'idle', llm: 'minimax-m2.5', context: 'Ready' },
      { id: 'bmad-sm', name: 'BMAD-SM', role: 'Scrum Master', status: 'idle', llm: 'minimax-m2.5', context: 'Ready' },
      { id: 'bmad-analyst', name: 'BMAD-Analyst', role: 'Analyst', status: 'idle', llm: 'minimax-m2.5', context: 'Ready' },
    ],
    dynamic: dynamicAgents
  };
}

const data = buildAgentData();
fs.writeFileSync(API_FILE, JSON.stringify(data, null, 2));

console.log('Updated:', data.updated, '- Sessions:', data.dynamic.length);
data.dynamic.forEach(d => {
  console.log(`  ${d.name}: ${(d.context || '').substring(0, 80)}... (${(d.context || '').length} chars)`);
});
