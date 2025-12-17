
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { GeminiChat } from './components/GeminiChat';
import { ImageGen } from './components/ImageGen';
import { fetchAllData } from './services/dataService';
import { DataSet, SheetType } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<'dashboard' | 'chat' | 'creative'>('dashboard');
  const [data, setData] = useState<Record<SheetType, DataSet> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const fetchedData = await fetchAllData();
      
      // Basic validation to ensure we parsed something useful
      const hasData = Object.values(fetchedData).some(d => d.rows.length > 0);
      if (!hasData) {
        console.warn("Parsed datasets are empty. Check CSV format.");
      }
      
      setData(fetchedData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch or parse dashboard data. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto-refresh every 2 hours (in ms)
    const interval = setInterval(loadData, 2 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center">
           <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
           <p className="mt-4 text-slate-400 font-medium">Initializing LeadSight AI...</p>
           <p className="text-xs text-slate-600 mt-2">Connecting to Live Sheets...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-red-900/50 p-8 rounded-xl max-w-md text-center">
            <h2 className="text-xl font-bold text-red-500 mb-2">Connection Error</h2>
            <p className="text-slate-400 mb-6">{error}</p>
            <button 
                onClick={loadData}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
                Retry Connection
            </button>
        </div>
      </div>
    );
  }

  return (
    <Layout activeView={activeView} onViewChange={setActiveView}>
      {activeView === 'dashboard' && (
        <Dashboard 
          data={data} 
          lastUpdated={new Date()} 
          onRefresh={loadData} 
        />
      )}
      {activeView === 'chat' && (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-white">AI Analyst Chat</h2>
            <GeminiChat dataContext={Object.values(data)} />
        </div>
      )}
      {activeView === 'creative' && (
        <div className="max-w-5xl mx-auto">
           <ImageGen />
        </div>
      )}
    </Layout>
  );
}
