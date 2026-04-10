import React, { useMemo, useState } from 'react';
import { Trophy, Users, TrendingUp, ChevronRight, ChevronDown } from 'lucide-react';

// Custom hook for processing party analysis data
export const usePartyAnalysis = (summaryData, partyListData, selectedAnalysisParty) => {
  const analysisData = useMemo(() => {
    if (!selectedAnalysisParty || partyListData.length === 0 || summaryData.length === 0) return [];

    const partyVotesMap = {};
    partyListData.forEach(d => {
      const p = d['จังหวัด'];
      const c = String(d['เขต'] || '').replace(/\D/g, '');
      const key = `${p}-${c}`;
      if (!partyVotesMap[key]) partyVotesMap[key] = [];
      partyVotesMap[key].push({ party: d['พรรค'], votes: parseInt(d['คะแนน']) || 0 });
    });

    return summaryData.map(s => {
      const prov = s['จังหวัด'];
      const dist = String(s['เขต'] || '').replace(/\D/g, '');
      const key = `${prov}-${dist}`;
      const districtPartyVotes = (partyVotesMap[key] || []).sort((a,b) => b.votes - a.votes);
      
      const targetPartyInfo = districtPartyVotes.find(v => v.party === selectedAnalysisParty);
      const partyVotes = targetPartyInfo ? targetPartyInfo.votes : 0;
      const winnerVotes = parseInt(s['คะแนน']) || 0;
      const totalValid = parseInt(s['คะแนนดี']) || 0;
      const rank = districtPartyVotes.findIndex(v => v.party === selectedAnalysisParty) + 1;
      const isWinner = s['พรรค'] === selectedAnalysisParty;
      
      const margin = totalValid > 0 ? (winnerVotes - partyVotes) / totalValid : 0;

      return {
        province: prov,
        district: dist,
        partyVotes,
        winnerVotes,
        totalValid,
        margin,
        rank: rank || (districtPartyVotes.length + 1),
        isWinner
      };
    });
  }, [selectedAnalysisParty, partyListData, summaryData]);

  const partyStats = useMemo(() => {
    if (!selectedAnalysisParty || analysisData.length === 0) return null;
    const totalVotes = analysisData.reduce((sum, d) => sum + d.partyVotes, 0);
    const wins = analysisData.filter(d => d.isWinner).length;
    const topCloseFights = analysisData
      .filter(d => !d.isWinner)
      .sort((a, b) => a.margin - b.margin)
      .slice(0, 5);
    return { totalVotes, wins, topCloseFights };
  }, [selectedAnalysisParty, analysisData]);

  return { analysisData, partyStats };
};

export const PartySelector = ({ partyListAggregated, selectedAnalysisParty, setSelectedAnalysisParty, getPartyColor }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-4 border-b border-[#333] bg-gradient-to-b from-[#2a2a2d] to-[#222225] relative z-20">
      <h3 className="text-gray-400 text-[10px] uppercase tracking-widest font-bold mb-3 flex items-center">
         <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-2 animate-pulse"></span>
         Analyze Party
      </h3>
      
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg bg-[#1a1a1c] border border-[#444] text-white focus:outline-none focus:border-orange-500 transition-colors shadow-inner group"
        >
          <div className="flex items-center space-x-2.5">
            <div className="w-2.5 h-2.5 rounded-sm shrink-0 shadow-sm transition-transform group-hover:scale-125 duration-300" style={{ backgroundColor: getPartyColor(selectedAnalysisParty) }}></div>
            <span className="text-sm font-bold tracking-tight truncate">{selectedAnalysisParty || 'Select Party'}</span>
          </div>
          <ChevronDown size={16} className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-[#2a2a2d] border border-[#444] rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto custom-scrollbar">
            <div className="flex flex-col p-1">
              {partyListAggregated.map(([party]) => (
                <button
                  key={party}
                  onClick={() => { setSelectedAnalysisParty(party); setIsOpen(false); }}
                  className={`flex items-center space-x-2.5 px-3 py-2 rounded-md transition-all duration-200 border w-full text-left group ${
                    selectedAnalysisParty === party 
                    ? 'bg-white/10 border-white/20 text-white font-bold' 
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5'
                  }`}
                >
                  <div className="w-2.5 h-2.5 rounded-sm shrink-0 shadow-sm transition-transform group-hover:scale-125 duration-300" style={{ backgroundColor: getPartyColor(party) }}></div>
                  <span className="text-xs font-bold tracking-tight truncate flex-1">{party}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

export const PerformanceDashboard = ({ partyStats, selectedAnalysisParty, analysisData, getPartyColor }) => {
  if (!partyStats) return null;
  return (
    <div className="flex-1 overflow-y-auto px-4 py-5">
      <div className="bg-[#2a2a2d] rounded-2xl p-5 border border-[#333] mb-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-3xl transform translate-x-10 -translate-y-10" style={{ backgroundColor: getPartyColor(selectedAnalysisParty) }}></div>
        <h3 className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-4">สรุปผลงานพรรค</h3>
        
        <div className="flex items-center space-x-3 mb-5">
           <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-white/5 border border-white/10 shadow-inner">
              <TrendingUp size={24} style={{ color: getPartyColor(selectedAnalysisParty) }} />
           </div>
           <div className="min-w-0">
              <p className="text-2xl font-black text-white leading-none mb-1 truncate">{partyStats.totalVotes.toLocaleString()}</p>
              <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest truncate">Total Party-List Votes</p>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-white/5">
           <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <div className="flex items-center space-x-1.5 mb-1">
                 <Trophy size={14} className="text-yellow-500 shrink-0" />
                 <span className="text-[9px] text-gray-400 font-bold truncate">ชนะเลือกตั้ง</span>
              </div>
              <p className="text-xl font-black text-white">{partyStats.wins} <span className="text-[10px] font-normal text-gray-500">เขต</span></p>
           </div>
           <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <div className="flex items-center space-x-1.5 mb-1">
                 <Users size={14} className="text-blue-500 shrink-0" />
                 <span className="text-[9px] text-gray-400 font-bold truncate">อันดับเฉลี่ย</span>
              </div>
              <p className="text-xl font-black text-white">
                {(analysisData.reduce((sum, d) => sum + d.rank, 0) / analysisData.length).toFixed(1)}
              </p>
           </div>
        </div>
      </div>

      <div className="mb-8">
        <h4 className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-5 flex items-center">
          <span className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: getPartyColor(selectedAnalysisParty) }}></span>
          Top 5 Close Fight Districts
        </h4>
        <div className="space-y-4">
          {partyStats.topCloseFights.map((d, i) => (
            <div key={i} className="bg-[#1e1e20] rounded-2xl p-5 border border-[#333] hover:border-orange-500/30 hover:bg-[#252528] transition-all group relative overflow-hidden">
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <p className="text-xs text-orange-400 font-black uppercase tracking-widest mb-1 shadow-sm">{d.province}</p>
                  <p className="text-base font-black text-white transition-colors">เขตเลือกตั้งที่ {d.district}</p>
                </div>
                <div className="text-right">
                   <div className="px-2 py-1 rounded bg-red-500/10 border border-red-500/20 mb-1">
                      <p className="text-sm font-black text-red-500 leading-none">-{ (d.margin * 100).toFixed(1) }%</p>
                   </div>
                      <p className="text-[9px] text-gray-500 uppercase font-black">Gap to winner</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5 relative z-10">
                <span className="text-xs text-gray-400 font-bold">ได้ { d.partyVotes.toLocaleString() } คะแนน</span>
                <span className="flex items-center text-xs text-yellow-500 font-black">
                   อันดับที่ { d.rank }
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
