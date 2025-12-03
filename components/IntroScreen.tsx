import React, { useState, useEffect } from 'react';
import { FolderOpen } from 'lucide-react';

interface IntroScreenProps {
  onStart: () => void;
}

const IntroScreen: React.FC<IntroScreenProps> = ({ onStart }) => {
  const [showStamp, setShowStamp] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowStamp(true), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-stone-900 text-stone-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      
      <div className="z-10 max-w-2xl w-full p-8 bg-stone-100 text-stone-900 shadow-2xl rounded-sm transform rotate-1 paper-texture border-4 border-stone-300">
        <div className="flex justify-between items-start border-b-2 border-stone-800 pb-4 mb-8">
          <div className="flex items-center gap-4">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emblem_of_the_Central_Investigation_Bureau.png/260px-Emblem_of_the_Central_Investigation_Bureau.png" 
                 alt="CIB Logo" className="w-16 h-16 opacity-80 grayscale" onError={(e) => e.currentTarget.style.display = 'none'} />
            <div>
              <h1 className="text-3xl font-bold font-typewriter tracking-tighter uppercase">สำนักงานสอบสวน</h1>
              <p className="text-sm font-typewriter">Central Investigation Bureau</p>
            </div>
          </div>
          <div className="text-right font-typewriter text-xs">
            <p>CASE NO: A1-045X2023</p>
            <p>CLASSIFIED</p>
          </div>
        </div>

        <div className="text-center py-12 relative">
          <h2 className="text-4xl font-bold font-typewriter mb-4 uppercase tracking-widest">ไขปริศนาแฟ้มคดีปิดตาย</h2>
          <p className="text-lg font-sarabun text-stone-600 mb-8">
            ภารกิจของคุณคือการสอบปากคำผู้ต้องสงสัย 6 คน เพื่อระบุชาติพันธุ์และค้นหาว่าใครคือ "บุคคลที่ไม่ใช่ชาวยุโรป"
          </p>

          {showStamp && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border-8 border-red-700 text-red-700 px-4 py-2 font-black text-5xl uppercase opacity-80 rotate-[-15deg] stamp-animation pointer-events-none whitespace-nowrap">
              TOP SECRET
            </div>
          )}
        </div>

        <div className="border-t-2 border-stone-800 pt-6 flex justify-center">
          <button 
            onClick={onStart}
            className="group flex items-center gap-2 bg-stone-900 text-stone-50 px-8 py-4 text-xl font-bold font-typewriter hover:bg-red-900 transition-colors shadow-lg"
          >
            <FolderOpen className="w-6 h-6 group-hover:scale-110 transition-transform" />
            เปิดแฟ้มคดี
          </button>
        </div>
      </div>
    </div>
  );
};

export default IntroScreen;