
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TechEvent, LoadingStatus } from './types';
import { fetchLiveEvents } from './services/geminiService';
import EventCard from './components/EventCard';
import ExportBlock from './components/ExportBlock';

type SortOption = 'date-asc' | 'date-desc' | 'geography' | 'score-desc';

const App: React.FC = () => {
  const [events, setEvents] = useState<TechEvent[]>([]);
  const [status, setStatus] = useState<LoadingStatus>(LoadingStatus.IDLE);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('score-desc');

  const currentDate = new Date().toISOString().split('T')[0];
  const geoOrder = ['Pune', 'Mumbai', 'Bengaluru', 'Dubai', 'Singapore', 'Rest of Asia', 'UK', 'USA'];

  const handleRefresh = useCallback(async () => {
    setStatus(LoadingStatus.SEARCHING);
    try {
      const freshEvents = await fetchLiveEvents(currentDate);
      setEvents(freshEvents);
      setLastUpdate(new Date().toLocaleTimeString());
      setStatus(LoadingStatus.IDLE);
    } catch (err) {
      console.error(err);
      setStatus(LoadingStatus.ERROR);
    }
  }, [currentDate]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  const toggleFavorite = (id: string) => {
    setEvents(prev => prev.map(ev => 
      ev.id === id ? { ...ev, isFavorite: !ev.isFavorite } : ev
    ));
  };

  const processedEvents = useMemo(() => {
    let result = [...events];
    
    if (filterFavorites) {
      result = result.filter(e => e.isFavorite);
    }

    result.sort((a, b) => {
      if (sortBy === 'date-asc') {
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      } else if (sortBy === 'date-desc') {
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      } else if (sortBy === 'score-desc') {
        return (b.relevancyScore || 0) - (a.relevancyScore || 0);
      } else if (sortBy === 'geography') {
        const indexA = geoOrder.indexOf(a.geoCategory);
        const indexB = geoOrder.indexOf(b.geoCategory);
        
        const weightA = indexA === -1 ? 999 : indexA;
        const weightB = indexB === -1 ? 999 : indexB;
        
        if (weightA !== weightB) return weightA - weightB;
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      }
      return 0;
    });

    return result;
  }, [events, filterFavorites, sortBy, geoOrder]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-blue-100 selection:text-blue-900">
      {/* Header / Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200">
                <i className="fa-solid fa-radar text-xl animate-pulse"></i>
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 leading-none tracking-tight">FocusFew <span className="text-blue-600 font-normal">Intelligence</span></h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5">
                  RevOps & ABM Event Radar v2.0
                </p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-4">
              {/* Filter Toggle */}
              <div className="bg-slate-100 p-1.5 rounded-xl flex gap-1 border border-slate-200">
                <button
                  onClick={() => setFilterFavorites(false)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${!filterFavorites ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  All Feeds
                </button>
                <button
                  onClick={() => setFilterFavorites(true)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${filterFavorites ? 'bg-white text-rose-600 shadow-md ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <i className="fa-solid fa-heart mr-2"></i>
                  Shortlist
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <i className="fa-solid fa-arrow-down-wide-short text-slate-400 text-[10px]"></i>
                </div>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-white border border-slate-200 rounded-xl pl-8 pr-10 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer hover:border-slate-300 shadow-sm"
                >
                  <option value="score-desc">Sort by: Relevancy Score</option>
                  <option value="geography">Sort by: Geography (Pune First)</option>
                  <option value="date-asc">Sort by: Date (Soonest)</option>
                  <option value="date-desc">Sort by: Date (Latest)</option>
                </select>
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  <i className="fa-solid fa-chevron-down text-slate-400 text-[10px]"></i>
                </div>
              </div>

              <button
                onClick={handleRefresh}
                disabled={status === LoadingStatus.SEARCHING}
                className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-xs font-black hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg hover:shadow-slate-200 active:scale-95"
              >
                <i className={`fa-solid fa-arrows-rotate ${status === LoadingStatus.SEARCHING ? 'animate-spin' : ''}`}></i>
                Scan 2026
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Executive Summary Stats */}
        {status === LoadingStatus.IDLE && processedEvents.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Verified</p>
              <h3 className="text-2xl font-black text-slate-900">{processedEvents.length} <span className="text-slate-300 text-sm font-medium">Events</span></h3>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Avg Relevancy</p>
              <h3 className="text-2xl font-black text-slate-900">
                {(processedEvents.reduce((acc, curr) => acc + curr.relevancyScore, 0) / processedEvents.length).toFixed(1)} 
                <span className="text-yellow-400 text-sm ml-1"><i className="fa-solid fa-star"></i></span>
              </h3>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Priority Regions</p>
              <h3 className="text-2xl font-black text-slate-900">
                {new Set(processedEvents.map(e => e.geoCategory)).size} <span className="text-slate-300 text-sm font-medium">Zones</span>
              </h3>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Last Updated</p>
              <h3 className="text-2xl font-black text-slate-900">{lastUpdate || '--:--'}</h3>
            </div>
          </div>
        )}

        {status === LoadingStatus.SEARCHING && (
          <div className="flex flex-col items-center justify-center py-40 text-slate-500 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-blue-50">
              <div className="h-full bg-blue-600 w-1/3 animate-[loading_2s_infinite_ease-in-out]"></div>
            </div>
            <div className="relative mb-8">
              <div className="w-24 h-24 border-8 border-slate-50 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <i className="fa-solid fa-satellite text-blue-200 text-3xl"></i>
              </div>
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-4">Gathering Intel</h2>
            <p className="text-slate-500 text-center max-w-md leading-relaxed px-6 font-medium">
              We're analyzing global conference schedules, filtering for FocusFew's RevOps criteria, and prioritizing Pune-centric geography.
            </p>
            <style>{`
              @keyframes loading {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(300%); }
              }
            `}</style>
          </div>
        )}

        {status === LoadingStatus.ERROR && (
          <div className="bg-white border-2 border-rose-100 p-16 rounded-[2.5rem] text-center shadow-xl">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-12">
              <i className="fa-solid fa-bolt-lightning text-3xl"></i>
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-4">Signal Lost</h3>
            <p className="mb-10 text-slate-500 max-w-md mx-auto font-medium">
              The live search engine hit a temporary threshold or network block. Verify your API credentials and attempt a manual re-scan.
            </p>
            <button onClick={handleRefresh} className="bg-rose-600 text-white px-10 py-4 rounded-2xl font-black hover:bg-rose-700 transition-all shadow-xl shadow-rose-200 active:scale-95">
              Force Sync
            </button>
          </div>
        )}

        {status === LoadingStatus.IDLE && (
          <div className="space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              {processedEvents.length > 0 ? (
                processedEvents.map(event => (
                  <EventCard 
                    key={event.id} 
                    event={event} 
                    onToggleFavorite={toggleFavorite} 
                  />
                ))
              ) : (
                <div className="col-span-full py-40 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 group">
                  <i className="fa-solid fa-calendar-day text-6xl mb-6 opacity-10 group-hover:opacity-20 transition-opacity"></i>
                  <p className="font-black text-xl text-slate-900">Radar Silence</p>
                  <p className="text-sm font-medium mt-2">No events meet the current filtering/favorite parameters.</p>
                </div>
              )}
            </div>

            <section className="bg-slate-950 rounded-[3rem] p-10 lg:p-16 text-white shadow-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none rotate-12">
                <i className="fa-solid fa-terminal text-[240px]"></i>
              </div>
              <div className="relative z-10 flex flex-col lg:flex-row gap-16 items-center">
                <div className="lg:w-2/5">
                  <div className="bg-blue-600/10 text-blue-400 border border-blue-500/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest inline-block mb-6">
                    Integration Ready
                  </div>
                  <h3 className="text-4xl font-black mb-6 leading-tight">Master Planner Export</h3>
                  <p className="text-slate-400 text-lg leading-relaxed mb-8 font-medium">
                    Bridge the gap between raw intelligence and team execution. Copy this automation block to generate your FocusFew 2026 Event Roadmap in Excel format.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                      <i className="fa-solid fa-check-circle text-emerald-400 mb-2"></i>
                      <p className="text-xs font-bold">XLSX Export</p>
                    </div>
                    <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                      <i className="fa-solid fa-check-circle text-emerald-400 mb-2"></i>
                      <p className="text-xs font-bold">Scored List</p>
                    </div>
                  </div>
                </div>
                <div className="lg:w-3/5 w-full">
                  <ExportBlock events={processedEvents} />
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 mt-24 pb-16">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-r border-slate-200 pr-6">
              © 2026 FocusFew Ops Agent
            </div>
            <div className="flex gap-4">
              <a href="https://www.focusfew.com/" target="_blank" rel="noreferrer" className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors">Website</a>
              <a href="#" className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors">Policy</a>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grounding: Search Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
