import React, { useMemo, useState } from 'react';

export default function VoteShareDonut({ candidates, totalValid, getPartyColor }) {
  const [hoveredCandidate, setHoveredCandidate] = useState(null);

  const { data } = useMemo(() => {
    let processedData = [];
    let othersV = 0;
    let othersC = 0;

    candidates.forEach((c, idx) => {
      const votes = parseInt(c['คะแนน']) || 0;
      if (votes === 0) return;

      const pct = (votes / totalValid) * 100;
      
      // Keep top 6 candidates or anyone with > 1.5% vote share
      if (idx < 6 || pct > 1.5) {
        processedData.push({
          id: c['ชื่อผู้สมัคร'],
          party: c['พรรค'],
          votes: votes,
          pct: pct
        });
      } else {
        othersV += votes;
        othersC += 1;
      }
    });

    if (othersC > 0) {
      processedData.push({
        id: `Others (${othersC})`,
        party: `Others (${othersC})`,
        votes: othersV,
        pct: (othersV / totalValid) * 100,
        isOthers: true
      });
    }

    return { data: processedData };
  }, [candidates, totalValid]);

  if (!data || data.length === 0) return null;

  return (
    <div className="flex flex-col w-full px-4 py-2">
      <div className="flex justify-between items-end mb-6 border-b border-[#333] pb-4">
        <div>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1.5 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2"></span>
            Valid Votes
          </p>
          <p className="text-3xl font-black text-white leading-none tracking-tight">{totalValid.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex flex-col space-y-4">
        {data.map((d) => {
          const isHovered = hoveredCandidate === d.id;
          const fill = d.isOthers ? '#555' : getPartyColor(d.party);
          const barWidth = `${Math.min(d.pct, 100)}%`;

          return (
            <div 
              key={d.id} 
              className="flex flex-col relative group cursor-pointer"
              onMouseEnter={() => setHoveredCandidate(d.id)}
              onMouseLeave={() => setHoveredCandidate(null)}
            >
              <div className="flex justify-between items-end mb-1.5">
                <div className="flex items-center space-x-2.5 truncate pr-2">
                  <div className="w-2.5 h-2.5 rounded-sm shrink-0 shadow-sm" style={{ backgroundColor: fill }}></div>
                  <span className={`text-sm font-bold truncate transition-colors ${isHovered ? 'text-white' : 'text-gray-300'}`}>
                    {d.isOthers ? d.party : d.party}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-sm font-black transition-colors ${isHovered ? 'text-white' : 'text-gray-200'}`}>
                    {d.votes.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-gray-500 font-bold ml-1.5 w-8 inline-block text-right">
                    {d.pct.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-[#1a1a1c] border border-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{ 
                    width: barWidth, 
                    backgroundColor: fill,
                    boxShadow: isHovered ? `0 0 10px ${fill}90` : 'none'
                  }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
