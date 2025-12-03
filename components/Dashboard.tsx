import React from 'react';
import { Suspect, Ethnicity } from '../types';
import { Search, CheckCircle2, UserX } from 'lucide-react';

interface DashboardProps {
  suspects: Suspect[];
  classifications: Record<string, Ethnicity | null>;
  onSelectSuspect: (id: string) => void;
  onSolve: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ suspects, classifications, onSelectSuspect, onSolve }) => {
  const allClassified = suspects.every(s => classifications[s.id]);

  return (
    <div className="min-h-screen bg-stone-900 relative overflow-hidden flex flex-col items-center">
      {/* Wood Texture Background */}
      <div className="absolute inset-0 opacity-40 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]" style={{backgroundColor: '#3e2723'}}></div>
      
      <div className="z-10 w-full max-w-6xl px-4 py-8">
        <header className="flex justify-between items-center mb-10 text-amber-50 drop-shadow-md">
          <div>
            <h2 className="text-4xl font-typewriter font-bold tracking-widest uppercase">บอร์ดคดี (Case Board)</h2>
            <p className="text-stone-300 font-sarabun mt-2">เลือกแฟ้มคดีเพื่อสอบปากคำ (10 คำถาม/คน) และระบุกลุ่มชาติพันธุ์</p>
          </div>
          <button 
            onClick={onSolve}
            disabled={!allClassified}
            className={`px-8 py-3 text-xl font-bold font-typewriter rounded-sm shadow-2xl border-2 transition-all transform hover:scale-105
              ${allClassified 
                ? 'bg-red-700 border-red-900 text-white hover:bg-red-600 animate-pulse' 
                : 'bg-stone-800 border-stone-600 text-stone-500 cursor-not-allowed'}`}
          >
            {allClassified ? 'สรุปคดี : หาตัวผู้ที่ไม่ใช่ชาวยุโรป' : 'กรุณาระบุชาติพันธุ์ให้ครบ 6 คน'}
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {suspects.map((suspect) => {
            const isDone = !!classifications[suspect.id];
            
            return (
              <div 
                key={suspect.id}
                onClick={() => onSelectSuspect(suspect.id)}
                className={`relative group cursor-pointer transition-transform duration-300 hover:-translate-y-2 hover:rotate-1
                  ${isDone ? 'opacity-90' : 'opacity-100'}
                `}
              >
                {/* Folder Tab */}
                <div className="w-1/3 h-8 bg-amber-200 rounded-t-lg ml-2 border-t border-l border-r border-stone-400 relative top-1"></div>
                
                {/* Folder Body */}
                <div className="bg-[#f0e6d2] p-6 rounded-r-lg rounded-bl-lg shadow-xl border border-stone-400 min-h-[280px] flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-10">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emblem_of_the_Central_Investigation_Bureau.png/260px-Emblem_of_the_Central_Investigation_Bureau.png" className="w-24 h-24 grayscale" />
                  </div>

                  {/* Photo Paperclipped */}
                  <div className="absolute -top-2 -right-2 transform rotate-6 bg-white p-1 shadow-md border border-stone-200 w-24">
                     <div className="w-full h-24 bg-gray-200 overflow-hidden relative">
                        <img src={suspect.sketchUrl} className="w-full h-full object-cover filter grayscale contrast-125 brightness-110 mix-blend-multiply" />
                     </div>
                     <div className="w-8 h-2 bg-gray-400/50 absolute -top-1 left-8 rotate-3 rounded-full shadow-sm"></div>
                  </div>

                  <div className="mt-4">
                    <span className="bg-stone-800 text-white text-xs px-2 py-1 font-typewriter">CASE: {suspect.caseNo}</span>
                    <h3 className="text-2xl font-bold font-typewriter text-stone-900 mt-2">{suspect.thaiName}</h3>
                    <p className="text-stone-600 text-sm font-sarabun">{suspect.occupation}</p>
                    <div className="w-full h-px bg-stone-400 my-4"></div>
                    
                    <div className="space-y-2">
                       {isDone ? (
                         <div className="flex items-center gap-2 text-green-800 font-bold font-typewriter bg-green-100/50 p-2 rounded border border-green-200">
                           <CheckCircle2 size={20} />
                           <span>ระบุแล้ว: {classifications[suspect.id]?.split(' ')[0]}</span>
                         </div>
                       ) : (
                         <div className="flex items-center gap-2 text-red-800 font-bold font-typewriter bg-red-50 p-2 rounded border border-red-200 animate-pulse">
                           <Search size={20} />
                           <span>รอการสอบสวน</span>
                         </div>
                       )}
                    </div>
                  </div>

                  <div className="mt-auto pt-4 flex justify-between items-end">
                     <div className="text-[10px] text-stone-500 font-typewriter">
                        CONFIDENTIAL<br/>DO NOT DISTRIBUTE
                     </div>
                  </div>
                  
                  {isDone && (
                    <div className="absolute bottom-4 right-4 w-16 h-16 border-4 border-red-700 rounded-full flex items-center justify-center opacity-70 transform -rotate-12 pointer-events-none">
                       <span className="text-red-700 font-black text-xs uppercase text-center leading-none">CASE<br/>FILED</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;