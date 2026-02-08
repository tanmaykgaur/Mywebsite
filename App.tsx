
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Users, Stars, Sparkles, Smile, PartyPopper, Coffee, Sun, HeartOff, Mail, Heart, Undo2 } from 'lucide-react';
import HeartCanvas from './components/HeartCanvas';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.PROPOSING);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  const [noCount, setNoCount] = useState(0);
  const [yesPressCount, setYesPressCount] = useState(0);
  const [hasGivenUp, setHasGivenUp] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCrying, setIsCrying] = useState(false);
  const [isBroken, setIsBroken] = useState(false);
  const [heartPhase, setHeartPhase] = useState<'fast' | 'slow' | 'still'>('fast');
  const [showFinalThanks, setShowFinalThanks] = useState(false);
  const [isBlackout, setIsBlackout] = useState(false);
  const [isLetterOpening, setIsLetterOpening] = useState(false);
  
  const [targetName] = useState('Ayushi');
  const [isNoMoving, setIsNoMoving] = useState(false);
  
  const giveUpTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (gameState === GameState.PROPOSING) {
      const isMobile = window.innerWidth < 768;
      setNoPosition({ x: isMobile ? 0 : 250, y: isMobile ? 180 : 0 });
    }
  }, [gameState]);

  // Removed the timer useEffect for hasGivenUp to allow immediate transition at count 7

  useEffect(() => {
    if (isBroken) {
      const slowTimer = setTimeout(() => setHeartPhase('slow'), 2000);
      const stillTimer = setTimeout(() => setHeartPhase('still'), 4500);
      const thanksTimer = setTimeout(() => setShowFinalThanks(true), 6500);
      
      return () => {
        clearTimeout(slowTimer);
        clearTimeout(stillTimer);
        clearTimeout(thanksTimer);
      };
    }
  }, [isBroken]);

  const handleNoInteraction = useCallback(() => {
    if (gameState !== GameState.PROPOSING || hasGivenUp || isConfirming || isCrying || isBroken || isLetterOpening) return;

    if (giveUpTimerRef.current) window.clearTimeout(giveUpTimerRef.current);

    const currentCount = noCount + 1;
    setNoCount(currentCount);

    // If the user has chased the "Wait..." button enough times (total 7 hits)
    if (currentCount >= 7) {
      setHasGivenUp(true);
      return; // Stop moving
    }

    const isMobile = window.innerWidth < 768;
    const btnWidth = isMobile ? 120 : 160;
    const btnHeight = isMobile ? 50 : 70;
    const padding = isMobile ? 40 : 80;

    const maxX = (window.innerWidth / 2) - (btnWidth / 2) - padding;
    const minX = -maxX;
    const maxY = (window.innerHeight / 2) - (btnHeight / 2) - padding;
    const minY = -maxY;

    let newX, newY;

    // Normal movement logic for counts < 7
    let attempts = 0;
    do {
      newX = Math.random() * (maxX - minX) + minX;
      newY = Math.random() * (maxY - minY) + minY;
      attempts++;
    } while (
      attempts < 15 &&
      Math.abs(newX - noPosition.x) < 150 && 
      Math.abs(newY - noPosition.y) < 150
    );

    setNoPosition({ x: newX, y: newY });
    setIsNoMoving(true);
    setTimeout(() => setIsNoMoving(false), 500);
  }, [gameState, noPosition, noCount, hasGivenUp, isConfirming, isCrying, isBroken, isLetterOpening]);

  const handleActualYes = () => {
    setIsLetterOpening(true);
    setTimeout(() => {
      setGameState(GameState.CELEBRATING);
    }, 1500);
  };

  const onYesButtonClick = () => {
    if (yesPressCount === 0) {
      setYesPressCount(1);
    } else {
      handleActualYes();
    }
  };

  const handleOkClick = () => {
    if (isCrying) {
      setIsBroken(true);
      setIsCrying(false);
    } else if (isConfirming) {
      setIsCrying(true);
      setIsConfirming(false);
    } else {
      setIsBlackout(true);
      setIsConfirming(true);
    }
  };

  const handleGoBackToYes = () => {
    setHasGivenUp(false);
    setIsConfirming(false);
    setIsCrying(false);
    setIsBlackout(false);
    setNoCount(0);
    // Reset position
    const isMobile = window.innerWidth < 768;
    setNoPosition({ x: isMobile ? 0 : 250, y: isMobile ? 180 : 0 });
  };

  const getNoButtonContent = () => {
    if (isCrying) return <span className="text-4xl animate-bounce">😭</span>;
    if (isConfirming) return <span>Are you sure? 🥺</span>;
    if (hasGivenUp) return <span>OK 😭</span>;
    // noCount >= 7 is handled by hasGivenUp now
    if (noCount >= 4) return <span className="animate-bounce">Wait... 😢</span>;
    return "Nah...";
  };

  const resetGame = () => {
    setGameState(GameState.PROPOSING);
    setNoCount(0);
    setYesPressCount(0);
    setHasGivenUp(false);
    setIsConfirming(false);
    setIsCrying(false);
    setIsBroken(false);
    setIsLetterOpening(false);
    setHeartPhase('fast');
    setShowFinalThanks(false);
    setIsBlackout(false);
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden select-none touch-none transition-colors duration-[1500ms] ${isBlackout ? 'bg-black' : 'bg-red-50'}`}>
      {!isBroken && <HeartCanvas />}
      
      <div className={`relative z-10 w-full max-w-5xl min-h-[700px] flex flex-col items-center justify-center text-center py-10 transition-opacity duration-1000`}>
        
        <div className="relative flex flex-col items-center w-full">
          
          {!isBroken && (
            <div className={`relative transition-all duration-1000 ease-in-out ${isLetterOpening ? 'scale-110 -translate-y-64' : 'scale-100'}`}>
              
              <div className="relative group perspective-[1500px]">
                <div className={`relative w-80 h-56 md:w-[500px] md:h-[320px] bg-red-600 rounded-xl shadow-2xl transition-all duration-1000 border-b-8 border-red-700 ${isLetterOpening ? '' : 'group-hover:rotate-y-5'}`}>
                  
                  {/* ENVELOPE FLAP */}
                  <div className={`absolute top-0 left-0 w-full h-1/2 bg-red-500 rounded-t-xl origin-top transition-transform duration-700 z-40 ${isLetterOpening ? 'rotate-x-180' : ''}`} 
                    style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                  />

                  {/* ENVELOPE BODY FRONTS */}
                  <div className="absolute inset-0 bg-red-600 rounded-xl z-30 shadow-inner" style={{ clipPath: 'polygon(0 0, 50% 50%, 0 100%)' }} />
                  <div className="absolute inset-0 bg-red-600 rounded-xl z-30 shadow-inner" style={{ clipPath: 'polygon(100% 0, 50% 50%, 100% 100%)' }} />
                  <div className="absolute inset-0 bg-red-700 rounded-xl z-30" style={{ clipPath: 'polygon(0 100%, 100% 100%, 50% 50%)' }} />
                  
                  {/* THE PAGE SLIDING DOWN */}
                  <div className={`absolute left-4 right-4 bg-white shadow-2xl rounded-sm transition-all duration-[1500ms] cubic-bezier(0.34, 1.56, 0.64, 1) z-20 overflow-hidden flex flex-col p-6 md:p-12 text-left ${isLetterOpening ? 'h-[450px] md:h-[600px] translate-y-[280px] md:translate-y-[350px] opacity-100' : 'h-0 translate-y-0 opacity-0'}`}>
                    <div className="w-full h-full flex flex-col items-center text-center">
                      <div className="mb-4 flex justify-center">
                        <Smile className="text-red-500 w-12 h-12 md:w-16 md:h-16 animate-pulse" />
                      </div>
                      <h1 className="text-2xl md:text-5xl font-fancy text-red-600 mb-6 leading-tight">
                        Best Friends Forever!
                      </h1>
                      
                      <div className="flex-grow flex items-center justify-center">
                        <div className="p-4 md:p-8 bg-red-50 border-2 border-dashed border-red-200 rounded-2xl italic text-red-900 text-lg md:text-2xl font-romantic leading-relaxed shadow-sm">
                          Aaj drama nahi, bas friendship ka appreciation post 😎 with you . And by the way one of the coolest person I have met..... Just a proposal of friendship
                        </div>
                      </div>

                      <div className="mt-6 flex gap-4">
                        <Sparkles className="text-red-400 w-8 h-8 animate-bounce" />
                        <Heart className="text-red-400 w-8 h-8 animate-pulse" />
                        <Stars className="text-red-400 w-8 h-8 animate-bounce [animation-delay:0.2s]" />
                      </div>

                      <button 
                        onClick={resetGame}
                        className="mt-8 text-red-500 hover:text-red-700 font-semibold transition-colors underline underline-offset-4 text-sm"
                      >
                        Read again?
                      </button>
                    </div>
                  </div>

                  {/* INITIAL ICON IN CLOSED ENVELOPE */}
                  <div className={`absolute inset-0 flex items-center justify-center z-50 pointer-events-none transition-opacity duration-500 ${isLetterOpening ? 'opacity-0' : 'opacity-100'}`}>
                    <div className="flex flex-col items-center">
                      <Mail className="text-white/90 w-16 h-16 md:w-24 md:h-24 drop-shadow-lg" />
                      <p className="text-white/80 font-romantic text-xl mt-2">For You</p>
                    </div>
                  </div>
                </div>
                
                <Sun className={`absolute -top-16 -right-16 text-red-400 w-16 h-16 md:w-24 md:h-24 fill-red-400 animate-spin-slow transition-opacity ${isLetterOpening ? 'opacity-0' : 'opacity-100'}`} />
                <Coffee className={`absolute -bottom-8 -left-8 text-red-400 w-10 h-10 md:w-16 md:h-16 animate-bounce transition-opacity ${isLetterOpening ? 'opacity-0' : 'opacity-100'}`} />
              </div>

              <div className={`px-4 mt-12 md:mt-20 transition-all duration-700 ${isLetterOpening ? 'opacity-0 scale-90 translate-y-10' : 'opacity-100'}`}>
                <h1 className={`text-2xl md:text-5xl font-fancy drop-shadow-sm leading-tight ${isBlackout ? 'text-red-500' : 'text-red-600'}`}>
                  Hey {targetName},
                </h1>
                <h2 className={`text-3xl md:text-7xl font-romantic mt-2 font-bold italic ${isBlackout ? 'text-red-400' : 'text-red-500'}`}>
                  BFFs Forever?
                </h2>
              </div>
            </div>
          )}

          <div className={`flex flex-col md:flex-row items-center justify-center gap-8 md:gap-24 min-h-[160px] mt-12 relative w-full transition-all duration-700 ${isLetterOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            
            {!isConfirming && !isCrying && !isBroken && (
              <div className="relative group scale-100 hover:scale-105 transition-all duration-500 animate-in fade-in zoom-in slide-in-from-top-4">
                <div className="pulse-halo"></div>
                <button
                  onClick={onYesButtonClick}
                  className={`relative bg-gradient-to-br from-red-400 via-red-500 to-red-600 text-white text-xl md:text-4xl font-black py-5 px-14 md:py-6 md:px-24 rounded-full shadow-[0_15px_60px_-10px_rgba(239,68,68,0.8)] transform active:scale-90 transition-all duration-200 flex items-center gap-4 overflow-hidden z-[60] ring-4 ring-white/20`}
                >
                  <div className="shimmer-effect"></div>
                  <PartyPopper className={`w-8 h-8 md:w-12 md:h-12 transition-transform ${yesPressCount > 0 ? 'scale-125 rotate-12' : 'group-hover:rotate-12'}`} />
                  <span className="relative drop-shadow-md tracking-tight uppercase">
                    {yesPressCount === 0 ? "YES!" : "CONFIRM!"}
                  </span>
                  <Stars className="w-6 h-6 md:w-8 md:h-8 animate-pulse" />
                </button>
                {yesPressCount === 1 && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-red-600 font-bold px-6 py-2 rounded-full shadow-xl text-md whitespace-nowrap animate-bounce border-2 border-red-100">
                    One more click to open! ✨
                  </div>
                )}
              </div>
            )}

            {isBlackout && !isBroken && (
              <button
                onClick={handleGoBackToYes}
                className="fixed bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-full border border-white/20 transition-all animate-in slide-in-from-bottom-10 backdrop-blur-md z-[110]"
              >
                <Undo2 className="w-6 h-6" />
                <span className="font-semibold text-lg">Wait! I changed my mind ❤️</span>
              </button>
            )}

            {!isBroken ? (
              <button
                onMouseEnter={!('ontouchstart' in window) ? handleNoInteraction : undefined}
                onTouchStart={(e) => { 
                  if(!hasGivenUp && !isConfirming && !isCrying){ 
                    e.preventDefault(); 
                    handleNoInteraction(); 
                  } 
                }}
                onClick={hasGivenUp || isConfirming || isCrying ? handleOkClick : undefined}
                style={{
                  position: 'fixed',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) translate(${noPosition.x}px, ${noPosition.y}px)`,
                  transition: isNoMoving 
                    ? 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.5s, color 0.5s' 
                    : 'background-color 0.5s, color 0.5s, transform 0.5s ease-out',
                }}
                className={`text-xl md:text-3xl font-bold py-4 px-10 md:py-5 md:px-16 rounded-full shadow-2xl flex items-center gap-2 whitespace-nowrap z-[100] border-2 select-none touch-manipulation transition-all ${
                  isCrying ? 'bg-white border-transparent shadow-none scale-150' :
                  isConfirming ? 'bg-red-900 text-white border-red-700 scale-125 shadow-red-900' :
                  hasGivenUp ? 'bg-red-600 text-white border-red-400 animate-pulse scale-110 shadow-red-200' :
                  noCount >= 4 ? 'bg-red-100 text-red-600 border-red-100' : 'bg-white text-gray-400 border-gray-100'
                }`}
              >
                {getNoButtonContent()}
              </button>
            ) : (
              <div className="flex flex-col items-center justify-center animate-in fade-in zoom-in duration-1000">
                 <div className={`relative transition-all duration-1000 ${
                   heartPhase === 'fast' ? 'scale-150 animate-pulse' : 
                   heartPhase === 'slow' ? 'scale-125 [animation:pulse_3s_infinite]' : 'scale-100'
                 }`}>
                    <HeartOff className={`w-48 h-48 md:w-64 md:h-64 text-red-500 transition-all duration-[3000ms] ${heartPhase === 'still' ? 'opacity-40 grayscale blur-sm' : 'opacity-100'}`} />
                 </div>
                 
                 <div className="min-h-[100px] flex flex-col items-center justify-center">
                  {!showFinalThanks ? (
                    <p className={`mt-8 font-romantic text-3xl italic animate-pulse ${isBlackout ? 'text-red-700' : 'text-red-400'}`}>
                      {heartPhase === 'fast' ? "Is this really it?" : 
                       heartPhase === 'slow' ? "The heartbeat fades..." : "Stillness."}
                    </p>
                  ) : (
                    <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 flex flex-col items-center gap-4">
                      <p className="text-gray-500 font-fancy text-2xl md:text-4xl">
                        Thanks for being friend too 😊
                      </p>
                      <button 
                        onClick={resetGame}
                        className="mt-4 text-red-400 hover:text-red-600 font-semibold underline transition-colors"
                      >
                        Reset friendship?
                      </button>
                    </div>
                  )}
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`fixed bottom-6 left-6 text-red-200 opacity-20 hidden md:block pointer-events-none transition-opacity duration-[3000ms]`}>
        <Users className="w-20 h-20 fill-current" />
      </div>
      <div className={`fixed top-6 right-6 text-red-200 opacity-20 hidden md:block pointer-events-none transition-opacity duration-[3000ms]`}>
        <Stars className="w-20 h-20 fill-current" />
      </div>
    </div>
  );
};

export default App;
