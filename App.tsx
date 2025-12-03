import React, { useState } from 'react';
import { GameState, Ethnicity, Message } from './types';
import { SUSPECTS, MAX_QUESTIONS } from './constants';
import IntroScreen from './components/IntroScreen';
import Dashboard from './components/Dashboard';
import { sendMessageToSuspect } from './services/geminiService';
import { Send, ArrowLeft, FileText, User, HelpCircle, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    currentView: 'INTRO',
    selectedSuspectId: null,
    questionsRemaining: Object.fromEntries(SUSPECTS.map(s => [s.id, MAX_QUESTIONS])),
    suspectClassifications: Object.fromEntries(SUSPECTS.map(s => [s.id, null])),
    chatHistory: Object.fromEntries(SUSPECTS.map(s => [s.id, []])),
    gameResult: null
  });

  const [inputMessage, setInputMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'DESCRIPTION'>('PROFILE');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEthnicity, setSelectedEthnicity] = useState<Ethnicity | null>(null);

  const startInterrogation = (id: string) => {
    setGameState(prev => ({ ...prev, selectedSuspectId: id, currentView: 'INTERROGATION' }));
    setSelectedEthnicity(gameState.suspectClassifications[id]); // Load existing guess if any
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !gameState.selectedSuspectId || isLoading) return;

    const suspectId = gameState.selectedSuspectId;
    const remaining = gameState.questionsRemaining[suspectId];

    if (remaining <= 0) return;

    const newMessage: Message = { role: 'user', text: inputMessage };
    const updatedHistory = [...(gameState.chatHistory[suspectId] || []), newMessage];

    setGameState(prev => ({
      ...prev,
      chatHistory: { ...prev.chatHistory, [suspectId]: updatedHistory },
      questionsRemaining: { ...prev.questionsRemaining, [suspectId]: remaining - 1 }
    }));
    setInputMessage('');
    setIsLoading(true);

    const responseText = await sendMessageToSuspect(suspectId, inputMessage, updatedHistory);
    
    setGameState(prev => ({
      ...prev,
      chatHistory: { 
        ...prev.chatHistory, 
        [suspectId]: [...updatedHistory, { role: 'model', text: responseText }] 
      }
    }));
    setIsLoading(false);
  };

  const handleClassify = (ethnicity: Ethnicity) => {
    setSelectedEthnicity(ethnicity);
  };

  const confirmClassification = () => {
    if (!gameState.selectedSuspectId || !selectedEthnicity) return;
    setGameState(prev => ({
      ...prev,
      suspectClassifications: { ...prev.suspectClassifications, [prev.selectedSuspectId!]: selectedEthnicity },
      currentView: 'DASHBOARD',
      selectedSuspectId: null
    }));
  };

  const handleFinalSolve = (outlierId: string) => {
    const suspect = SUSPECTS.find(s => s.id === outlierId);
    if (suspect?.isTheOutlier) {
      setGameState(prev => ({ ...prev, gameResult: 'WIN', currentView: 'CONCLUSION' }));
    } else {
      setGameState(prev => ({ ...prev, gameResult: 'LOSE', currentView: 'CONCLUSION' }));
    }
  };

  // --- RENDER HELPERS ---
  const currentSuspect = SUSPECTS.find(s => s.id === gameState.selectedSuspectId);

  // Render Interrogation Room
  if (gameState.currentView === 'INTERROGATION' && currentSuspect) {
    const questionsLeft = gameState.questionsRemaining[currentSuspect.id];
    
    return (
      <div className="h-screen bg-stone-900 flex overflow-hidden font-sarabun text-stone-800">
        {/* Left Panel: Visuals & Chat */}
        <div className="w-1/2 flex flex-col border-r border-stone-700 bg-stone-800 relative">
          {/* Header */}
          <div className="bg-stone-900 p-4 flex items-center justify-between text-stone-300 border-b border-stone-700 shadow-md z-10">
            <button onClick={() => setGameState(prev => ({ ...prev, currentView: 'DASHBOARD' }))} className="flex items-center hover:text-white">
              <ArrowLeft className="mr-2" /> กลับไปที่บอร์ด
            </button>
            <div className="text-xl font-bold text-amber-500 font-typewriter">
              ห้องสอบสวน: {currentSuspect.thaiName}
            </div>
            <div className={`px-3 py-1 rounded text-sm font-bold ${questionsLeft === 0 ? 'bg-red-900 text-red-200' : 'bg-stone-700'}`}>
              คำถามคงเหลือ: {questionsLeft}/{MAX_QUESTIONS}
            </div>
          </div>

          {/* Suspect Visual */}
          <div className="h-1/3 bg-stone-900 relative flex items-center justify-center p-4 border-b border-stone-800 shadow-inner">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-30"></div>
             <div className="relative w-32 h-40 bg-white p-2 shadow-lg transform -rotate-2 border border-stone-400">
                <img src={currentSuspect.sketchUrl} className="w-full h-full object-cover filter grayscale contrast-125 brightness-110 mix-blend-multiply" />
                <div className="absolute bottom-0 right-0 bg-stone-800 text-white text-[10px] px-1 font-typewriter">{currentSuspect.caseNo}</div>
             </div>
             {/* Speech bubble placeholder if model is talking */}
             {isLoading && (
               <div className="absolute top-4 right-10 bg-white px-4 py-2 rounded-full rounded-bl-none shadow-lg animate-bounce text-stone-800 text-sm font-typewriter">
                 กำลังพิมพ์...
               </div>
             )}
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-200 shadow-inner" style={{backgroundImage: 'url("https://www.transparenttextures.com/patterns/notebook.png")'}}>
            {gameState.chatHistory[currentSuspect.id].map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded shadow-sm text-sm border font-typewriter
                  ${msg.role === 'user' 
                    ? 'bg-amber-100 text-stone-800 border-amber-200 rounded-br-none' 
                    : 'bg-white text-stone-900 border-stone-300 rounded-bl-none'}`}>
                  <span className="font-bold block text-xs mb-1 text-stone-500">{msg.role === 'user' ? 'นักสืบ' : 'ผู้ต้องสงสัย'}</span>
                  {msg.text}
                </div>
              </div>
            ))}
            {gameState.chatHistory[currentSuspect.id].length === 0 && (
                <div className="text-center text-stone-500 italic mt-10 opacity-70">
                    <p>เริ่มการสอบปากคำโดยการพิมพ์คำถามด้านล่าง</p>
                    <p className="text-xs mt-2">จำไว้: คุณมีเพียง 10 คำถาม</p>
                </div>
            )}
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-4 bg-stone-300 border-t border-stone-400 flex gap-2">
            <input 
              type="text" 
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={questionsLeft === 0 || isLoading}
              placeholder={questionsLeft > 0 ? "พิมพ์คำถามของคุณที่นี่..." : "หมดโควต้าคำถามแล้ว กรุณาระบุชาติพันธุ์"}
              className="flex-1 px-4 py-2 bg-stone-100 border border-stone-400 focus:outline-none focus:border-amber-600 font-typewriter disabled:opacity-50"
            />
            <button 
              type="submit" 
              disabled={questionsLeft === 0 || isLoading}
              className="bg-stone-800 text-amber-500 p-2 rounded hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={20} />
            </button>
          </form>
        </div>

        {/* Right Panel: Dossier */}
        <div className="w-1/2 bg-[#dcdcdc] p-6 overflow-y-auto relative flex flex-col shadow-2xl">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]"></div>
          
          {/* Tabs */}
          <div className="flex gap-2 mb-0 z-10 pl-2">
             <button 
               onClick={() => setActiveTab('PROFILE')}
               className={`px-6 py-2 rounded-t-lg font-bold font-typewriter text-sm border-t border-l border-r border-stone-400 transition-all ${activeTab === 'PROFILE' ? 'bg-[#fdfbf7] text-stone-900 translate-y-px pb-3' : 'bg-stone-300 text-stone-600 hover:bg-stone-200'}`}
             >
               <div className="flex items-center gap-2"><User size={16}/> ข้อมูลบุคคล</div>
             </button>
             <button 
               onClick={() => setActiveTab('DESCRIPTION')}
               className={`px-6 py-2 rounded-t-lg font-bold font-typewriter text-sm border-t border-l border-r border-stone-400 transition-all ${activeTab === 'DESCRIPTION' ? 'bg-[#fdfbf7] text-stone-900 translate-y-px pb-3' : 'bg-stone-300 text-stone-600 hover:bg-stone-200'}`}
             >
               <div className="flex items-center gap-2"><FileText size={16}/> ลักษณะรูปพรรณ</div>
             </button>
          </div>

          {/* Dossier Content */}
          <div className="bg-[#fdfbf7] flex-1 shadow-md border border-stone-400 p-8 relative min-h-0 overflow-y-auto font-sarabun text-stone-900">
             
             {/* Header Logo */}
             <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
                <div className="flex items-center gap-3">
                   <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emblem_of_the_Central_Investigation_Bureau.png/260px-Emblem_of_the_Central_Investigation_Bureau.png" className="w-12 h-12 grayscale" />
                   <div>
                      <h2 className="font-bold text-lg leading-tight">สำนักงานสอบสวน</h2>
                      <p className="text-xs text-stone-500">Central Investigation Bureau</p>
                   </div>
                </div>
                <div className="text-right border border-black px-2 py-1">
                   <h3 className="font-bold text-sm">PERSON OF INTEREST</h3>
                   <p className="text-xs font-typewriter">Case No. {currentSuspect.caseNo}</p>
                </div>
             </div>

             {activeTab === 'PROFILE' ? (
               <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm relative">
                  <div className="col-span-2 border-b border-dotted border-stone-400 pb-2 mb-2">
                    <span className="font-bold">ชื่อ-สกุล:</span> <span className="font-typewriter text-blue-900 ml-2 text-lg">{currentSuspect.thaiName}</span>
                  </div>
                  
                  <div><span className="font-bold">เบอร์โทรศัพท์:</span> <span className="ml-2 font-typewriter">{currentSuspect.phone}</span></div>
                  <div><span className="font-bold">สถานะ:</span> <span className="ml-2">{currentSuspect.status}</span></div>
                  
                  <div className="col-span-2"><span className="font-bold">ที่อยู่:</span> <span className="ml-2">{currentSuspect.address}</span></div>
                  
                  <div><span className="font-bold">ประเทศ:</span> <span className="ml-2">{currentSuspect.country}</span></div>
                  <div><span className="font-bold">สัญชาติ:</span> <span className="ml-2">{currentSuspect.nationality}</span></div>
                  
                  <div><span className="font-bold">วันเกิด:</span> <span className="ml-2 font-typewriter">{currentSuspect.dob}</span></div>
                  <div><span className="font-bold">อายุ:</span> <span className="ml-2">{currentSuspect.age} ปี</span></div>
                  
                  <div><span className="font-bold">น้ำหนัก:</span> <span className="ml-2">{currentSuspect.weight} กก.</span></div>
                  <div><span className="font-bold">ส่วนสูง:</span> <span className="ml-2">{currentSuspect.height} ซม.</span></div>
                  
                  <div><span className="font-bold">เพศ:</span> <span className="ml-2">{currentSuspect.gender}</span></div>
                  <div><span className="font-bold">อาชีพ:</span> <span className="ml-2">{currentSuspect.occupation}</span></div>
                  
                  <div className="col-span-2 mt-4 border-t border-dotted border-stone-400 pt-4">
                     <div className="grid grid-cols-3 gap-2">
                        <div><span className="font-bold block text-xs text-stone-500">สีผิว</span>{currentSuspect.skinColor}</div>
                        <div><span className="font-bold block text-xs text-stone-500">สีตา</span>{currentSuspect.eyeColor}</div>
                        <div><span className="font-bold block text-xs text-stone-500">สีผม</span>{currentSuspect.hairColor}</div>
                     </div>
                  </div>
                  
                  <div className="col-span-2 mt-2">
                     <span className="font-bold">ตำหนิรูปพรรณ:</span> <span className="ml-2">{currentSuspect.distinguishingMarks}</span>
                     <span className="font-bold ml-4">มือข้างที่ถนัด:</span> <span className="ml-2">{currentSuspect.handedness}</span>
                     <span className="font-bold ml-4">รอยสัก:</span> <span className="ml-2">{currentSuspect.tattoo}</span>
                  </div>
               </div>
             ) : (
               <div className="relative">
                 <div className="border border-stone-300 p-6 bg-white shadow-inner min-h-[300px]">
                    <h4 className="font-bold text-lg mb-4 text-center border-b border-stone-200 pb-2">รายละเอียดรูปพรรณสัณฐาน</h4>
                    <p className="font-sarabun leading-loose text-lg text-stone-800" style={{lineHeight: '2rem'}}>
                      {currentSuspect.description}
                    </p>
                 </div>
               </div>
             )}

             {/* Footer Stamp */}
             <div className="absolute bottom-4 right-8 transform -rotate-12 opacity-80 pointer-events-none">
                 <div className="w-24 h-24 border-4 border-red-800 rounded-full flex items-center justify-center p-2">
                    <div className="text-center">
                       <div className="text-[8px] uppercase tracking-widest text-red-800">Office of Investigation</div>
                       <div className="text-2xl font-black text-red-800 uppercase">C.I.B.</div>
                       <div className="text-[8px] uppercase tracking-widest text-red-800">Verified</div>
                    </div>
                 </div>
             </div>
          </div>

          {/* Classification Area */}
          <div className="mt-6 bg-stone-800 p-4 rounded text-stone-100 shadow-lg border border-stone-600">
             <h3 className="font-bold font-typewriter text-amber-500 mb-3 flex items-center gap-2">
               <HelpCircle size={18}/> แบบประเมินรูปพรรณสัณฐาน
             </h3>
             <div className="grid grid-cols-2 gap-2">
               {Object.values(Ethnicity).map((eth) => (
                 <button
                   key={eth}
                   onClick={() => handleClassify(eth)}
                   className={`p-2 text-sm text-left rounded border transition-colors
                     ${selectedEthnicity === eth 
                        ? 'bg-amber-600 border-amber-400 text-white font-bold' 
                        : 'bg-stone-700 border-stone-600 text-stone-300 hover:bg-stone-600'
                     }
                   `}
                 >
                   {selectedEthnicity === eth && <span className="mr-2">✓</span>}
                   {eth}
                 </button>
               ))}
             </div>
             <button 
               onClick={confirmClassification}
               disabled={!selectedEthnicity}
               className="w-full mt-4 py-3 bg-stone-100 text-stone-900 font-bold hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed font-typewriter"
             >
               ยืนยันการระบุตัวตน (Confirm)
             </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState.currentView === 'DASHBOARD' || (gameState.currentView === 'CONCLUSION' && gameState.gameResult === null)) {
    return (
      <>
        <Dashboard 
          suspects={SUSPECTS} 
          classifications={gameState.suspectClassifications}
          onSelectSuspect={(id) => {
             if (gameState.currentView === 'DASHBOARD') startInterrogation(id);
          }}
          onSolve={() => setGameState(prev => ({ ...prev, currentView: 'CONCLUSION' }))} 
        />
        {/* Outlier Selection Modal Overlay */}
        {gameState.currentView === 'CONCLUSION' && gameState.gameResult === null && (
           <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
              <div className="bg-stone-100 max-w-4xl w-full p-8 rounded shadow-2xl border-4 border-stone-800">
                 <h2 className="text-3xl font-bold font-typewriter text-center mb-2 uppercase">สรุปคดี (Final Accusation)</h2>
                 <p className="text-center text-stone-600 mb-8 font-sarabun text-lg">
                   จากการสอบสวนทั้งหมด บุคคลใดคือ <strong>"ผู้ที่ไม่ใช่ชาวยุโรป"</strong> (Outlier)<br/>
                   <span className="text-sm">(ไม่ใช่เชื้อชาตินอร์ดิก, แอลไพน์, หรือเมดิเตอร์เรเนียน)</span>
                 </p>
                 
                 <div className="grid grid-cols-3 gap-4">
                    {SUSPECTS.map(s => (
                       <button 
                         key={s.id}
                         onClick={() => handleFinalSolve(s.id)}
                         className="flex flex-col items-center p-4 border-2 border-transparent hover:border-red-600 hover:bg-red-50 rounded transition-all group"
                       >
                          <div className="w-24 h-24 mb-3 overflow-hidden rounded-full border-2 border-stone-400 group-hover:border-red-600">
                             <img src={s.sketchUrl} className="w-full h-full object-cover grayscale" />
                          </div>
                          <span className="font-bold text-stone-800">{s.thaiName}</span>
                          <span className="text-xs text-stone-500 uppercase">{gameState.suspectClassifications[s.id]?.split(' ')[0]}</span>
                       </button>
                    ))}
                 </div>
              </div>
           </div>
        )}
      </>
    );
  }

  if (gameState.currentView === 'CONCLUSION') {
     return (
        <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center text-stone-100 p-8 relative overflow-hidden">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
           
           <div className={`max-w-2xl w-full p-10 rounded shadow-2xl border-t-8 text-center relative z-10 
              ${gameState.gameResult === 'WIN' ? 'bg-green-900 border-green-500' : 'bg-red-900 border-red-500'}`}>
              
              <div className="mb-6">
                 {gameState.gameResult === 'WIN' ? (
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-800">
                       <CheckCircle2 size={48} />
                    </div>
                 ) : (
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-800">
                       <AlertCircle size={48} />
                    </div>
                 )}
              </div>

              <h2 className="text-4xl font-bold font-typewriter mb-4">
                 {gameState.gameResult === 'WIN' ? 'คดีปิดลงอย่างสมบูรณ์!' : 'ระบุตัวผิดพลาด!'}
              </h2>
              
              <p className="text-xl font-sarabun mb-8 leading-relaxed">
                 {gameState.gameResult === 'WIN' 
                    ? 'ยินดีด้วย! คุณสามารถระบุตัว "โซฟี เทร็มเบลย์" ซึ่งมีลักษณะของชนพื้นเมือง (ไม่ใช่ชาวยุโรป) ได้อย่างถูกต้อง การสืบสวนของคุณยอดเยี่ยมมาก' 
                    : 'เสียใจด้วย คุณระบุตัวบุคคลผิด "โซฟี เทร็มเบลย์" คือคำตอบที่ถูกต้อง เนื่องจากเธอมีลักษณะของชนพื้นเมืองที่ไม่เข้าข่ายกลุ่มชาติพันธุ์หลักของยุโรป'}
              </p>

              <button 
                onClick={() => window.location.reload()}
                className="px-8 py-3 bg-stone-100 text-stone-900 font-bold font-typewriter rounded hover:bg-white transition-colors"
              >
                 เริ่มคดีใหม่ (Restart)
              </button>
           </div>
        </div>
     );
  }

  return <IntroScreen onStart={() => setGameState(prev => ({ ...prev, currentView: 'DASHBOARD' }))} />;
};

function CheckCircle2(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  }

export default App;