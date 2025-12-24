
import React from 'react';
import { TechEvent } from '../types';

interface EventCardProps {
  event: TechEvent;
  onToggleFavorite: (id: string) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onToggleFavorite }) => {
  const renderStars = (score: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= score) {
        stars.push(<i key={i} className="fa-solid fa-star text-yellow-400"></i>);
      } else if (i - 0.5 <= score) {
        stars.push(<i key={i} className="fa-solid fa-star-half-stroke text-yellow-400"></i>);
      } else {
        stars.push(<i key={i} className="fa-regular fa-star text-slate-200"></i>);
      }
    }
    return stars;
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-500 group flex flex-col h-full">
      <div className="p-8 flex-grow">
        {/* Top Header Row */}
        <div className="flex justify-between items-start mb-6 gap-4">
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-2">
               <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-wider rounded-lg">
                {event.geoCategory}
               </span>
               <span className="px-2.5 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-wider rounded-lg">
                2026
               </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
              {event.title}
            </h2>
            
            <div className="flex items-center gap-2 mt-4">
              <div className="flex gap-0.5 text-[10px]">
                {renderStars(event.relevancyScore)}
              </div>
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-tighter ml-1">
                <span className="text-slate-900">{event.relevancyScore.toFixed(1)}</span>/5 Match Score
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => onToggleFavorite(event.id)}
            className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all duration-300 ${
              event.isFavorite 
                ? 'bg-rose-50 text-rose-500 shadow-inner' 
                : 'bg-slate-50 text-slate-300 hover:bg-slate-100 hover:text-slate-400'
            }`}
            title={event.isFavorite ? "Remove from shortlisted" : "Add to shortlist"}
          >
            <i className={`${event.isFavorite ? 'fa-solid' : 'fa-regular'} fa-heart text-xl`}></i>
          </button>
        </div>

        {/* Fact Sheet */}
        <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 mb-8 space-y-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Event City</span>
            <span className="text-sm font-black text-slate-900">{event.city}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Start Date</span>
              <span className="text-xs font-bold text-slate-600">{event.startDate}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">End Date</span>
              <span className="text-xs font-bold text-slate-600">{event.endDate}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-t border-slate-100 pt-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Venue / Location</span>
            <span className="text-xs font-medium text-slate-500 leading-relaxed">{event.location}</span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pricing & Access</span>
            <span className="text-xs font-bold text-blue-600">{event.statusPrice}</span>
          </div>
        </div>

        {/* Intelligence Sections */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              <i className="fa-solid fa-align-left text-blue-500"></i>
              Intelligence Overview
            </div>
            <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-500">
              {event.description}
            </p>
          </div>

          <div className="bg-blue-50/30 rounded-2xl p-5 border border-blue-100/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
              <i className="fa-solid fa-lightbulb text-6xl"></i>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2 relative z-10">
              <i className="fa-solid fa-bolt"></i>
              FocusFew Ops Strategic Note
            </div>
            <p className="text-slate-900 text-sm font-bold italic leading-relaxed relative z-10">
              "{event.opsNote}"
            </p>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-auto">
        <a 
          href={event.websiteUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-white border border-slate-200 px-5 py-2.5 rounded-xl text-xs font-black text-slate-900 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm"
        >
          <i className="fa-solid fa-globe"></i>
          Official Website
          <i className="fa-solid fa-arrow-up-right-from-square text-[8px] opacity-50"></i>
        </a>
        
        {event.sources && event.sources.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">Verified:</span>
            <a 
              href={event.sources[0].uri} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] font-bold text-slate-500 hover:text-blue-600 truncate max-w-[140px]"
            >
              {event.sources[0].title}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;
