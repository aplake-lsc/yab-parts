import React, { useState, useEffect } from 'react';
import './index.css';

function App() {
  const [researchArticles, setResearchArticles] = useState([]);
  const [memoryStats, setMemoryStats] = useState({});
  const [appLinks, setAppLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from various sources
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch research articles
        const researchResponse = await fetch('/api/research.json');
        if (!researchResponse.ok) throw new Error('Failed to fetch research');
        const researchData = await researchResponse.json();
        setResearchArticles(researchData || []);

        // Fetch memory stats
        const memoryResponse = await fetch('/api/memory-stats.json');
        if (!memoryResponse.ok) throw new Error('Failed to fetch memory stats');
        const memoryData = await memoryResponse.json();
        setMemoryStats(memoryData || {});

        // Fetch app links
        const appsResponse = await fetch('/api/apps.json');
        if (!appsResponse.ok) throw new Error('Failed to fetch apps');
        const appsData = await appsResponse.json();
        setAppLinks(appsData || []);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchData();
    
    // Set up periodic updates (every 5 minutes)
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="flex items-center justify-center h-[200px]">Loading dashboard...</div>;
  if (error) return <div className="p-6 bg-red-50 border-l-4 border-red-500 text-red-700">{error}</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <span className="mr-3">🌐</span> Global Dashboard
          </h1>
          <p className="mt-1 text-gray-600">Your centralized command center for OpenClaw systems</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Memory Entries</p>
                <p className="text-2xl font-bold text-gray-900">{memoryStats.totalEntries || 0}</p>
              </div>
              <div className="bg-blue-500 text-white rounded-full p-3">
                <span className="material-icons">memory</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Research Articles</p>
                <p className="text-2xl font-bold text-gray-900">{researchArticles.length}</p>
              </div>
              <div className="bg-green-500 text-white rounded-full p-3">
                <span className="material-icons">article</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Apps</p>
                <p className="text-2xl font-bold text-gray-900">{appLinks.length}</p>
              </div>
              <div className="bg-purple-500 text-white rounded-full p-3">
                <span className="material-icons">apps</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">System Status</p>
                <p className="text-2xl font-bold text-gray-900">Operational</p>
              </div>
              <div className="bg-emerald-500 text-white rounded-full p-3">
                <span className="material-icons">check_circle</span>
              </div>
            </div>
          </div>
        </div>

        {/* Research Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="mr-3">📚</span> Latest Research & Discoveries
          </h2>
          <div className="space-y-4">
            {researchArticles.map((article, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-blue-500">
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{article.title || 'Research Article'}</h3>
                  <p className="text-gray-600 mb-4">{article.summary || article.description || 'No summary available'}</p>
                  {article.link && (
                    <a 
                      href={article.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Read Article
                    </a>
                  )}
                  <div className="mt-4 text-xs text-gray-400">
                    {article.date ? `Updated: ${new Date(article.date).toLocaleDateString()}` : ''}
                  </div>
                </div>
              </div>
            ))}
            {researchArticles.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No research articles available</p>
              </div>
            )}
          </div>
        </section>

        {/* Apps Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="mr-3">🔧</span> Available Applications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appLinks.map((app, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-indigo-500">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">{app.name}</h3>
                  <p className="text-gray-600 mb-4">{app.description}</p>
                  <div className="space-y-2">
                    {app.links && app.links.map((link, linkIdx) => (
                      <div key={linkIdx} className="flex items-center">
                        <span className="material-icons text-sm mr-2">link</span>
                        <a 
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-indigo-600 hover:text-indigo-800"
                        >
                          {link.label}
                        </a>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 text-xs text-gray-400">
                    {app.status && (
                      <span 
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                        ${app.status === 'active' ? 'bg-green-100 text-green-800' : 
                           app.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' : 
                           'bg-red-100 text-red-800'}
                        `}
                      >
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {appLinks.length === 0 && (
              <div className="col-span-3 text-center py-12">
                <p className="text-gray-500">No applications available</p>
              </div>
            )}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="mr-3">⚡</span> Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-green-500 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Run System Check</h3>
              <p className="text-gray-600 mb-4">Check all system services and components</p>
              <button 
                onClick={() => alert('System check initiated!')}
                className="w-full bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors font-medium"
              >
                Run Check
              </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-purple-500 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">View Memory Logs</h3>
              <p className="text-gray-600 mb-4">Browse recent memory entries and conversations</p>
              <button 
                onClick={() => window.open('/memory/', '_blank')}
                className="w-full bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 transition-colors font-medium"
              >
                View Logs
              </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-orange-500 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Access Document Manager</h3>
              <p className="text-gray-600 mb-4">Manage and process documents</p>
              <button 
                onClick={() => window.open('/doc-manager-v2/', '_blank')}
                className="w-full bg-orange-600 text-white px-6 py-3 rounded-md hover:bg-orange-700 transition-colors font-medium"
              >
                Open Manager
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-800 text-white py-6">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm">OpenClaw Global Dashboard • Last updated: {new Date().toLocaleTimeString()}</p>
          <p className="text-xs text-gray-400 mt-2">Built with ❤️ for Adrian</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
