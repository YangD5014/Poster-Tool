import React, { useState, useRef, useCallback, useEffect } from 'react';
import { toPng } from 'html-to-image';
import clsx from 'clsx';
import { DeviceType, PosterState, FontFamily, Position } from './types';
import { Controls } from './components/Controls';
import { DeviceFrame } from './components/DeviceFrame';
import { Sparkles, MousePointer2 } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<PosterState>({
    canvasWidth: 1000,
    canvasHeight: 600,
    headline: "VocalBuddy 词友星球",
    subheadline: "Your content here",
    tagline: "Web3.0 赋能 AI 教育",
    websiteText: "www.chainergy.xyz",
    screenshotUrl: null,
    bgColor1: '#2563eb',
    bgColor2: '#c026d3',
    bgImage: null,
    textColor: '#ffffff',
    deviceType: DeviceType.IPHONE,
    showGlassEffect: false,
    fontFamily: FontFamily.MODERN,
    showTexture: true,
    shadowIntensity: 1.5,
    appIconUrl: null,
    qrCodeUrl: null, 
    
    // Visibility Flags (Defaults)
    showHeadline: true,
    showSubheadline: true,
    showTagline: true,
    showBadge: true,
    showQrCode: true,
    showDevice: true,
    
    // Dynamic Arrays
    stickers: [],
    customTexts: [],

    // Element Styles Map (Initialize with defaults)
    elementStyles: {
        headline: { zIndex: 10, opacity: 1, scale: 1, rotation: 0 },
        subheadline: { zIndex: 10, opacity: 1, scale: 1, rotation: 0 },
        tagline: { zIndex: 10, opacity: 1, scale: 1, rotation: 0 },
        badge: { zIndex: 11, opacity: 1, scale: 1, rotation: 0 },
        qr: { zIndex: 10, opacity: 1, scale: 1, rotation: 0 },
        device: { zIndex: 5, opacity: 1, scale: 1, rotation: -5 },
    },

    // Initial Positions (Split Layout Default)
    posHeadline: { x: 250, y: 150 },
    posBadge: { x: 250, y: 220 },
    posTagline: { x: 250, y: 300 },
    posSubheadline: { x: 250, y: 350 },
    posQr: { x: 150, y: 450 },
    posDevice: { x: 750, y: 300 },
    
    selectedElementId: null,
  });

  const posterRef = useRef<HTMLDivElement>(null);
  
  // Dragging State
  const [isDragging, setIsDragging] = useState(false);
  const [dragTarget, setDragTarget] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const updateState = (updates: Partial<PosterState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (!state.selectedElementId) return;

      // Delete / Backspace
      if (e.key === 'Delete' || e.key === 'Backspace') {
          const id = state.selectedElementId;
          if (id.startsWith('sticker-')) {
             updateState({ stickers: state.stickers.filter(s => s.id !== id), selectedElementId: null });
          } else if (id.startsWith('text-')) {
             updateState({ customTexts: state.customTexts.filter(t => t.id !== id), selectedElementId: null });
          } else {
              // Hide fixed elements
              const map: Record<string, string> = {
                  'headline': 'showHeadline', 'subheadline': 'showSubheadline', 'tagline': 'showTagline',
                  'badge': 'showBadge', 'qr': 'showQrCode', 'device': 'showDevice'
              };
              if (map[id]) updateState({ [map[id]]: false, selectedElementId: null });
          }
      }

      // Arrow Keys Nudging
      const nudge = e.shiftKey ? 10 : 1;
      const id = state.selectedElementId;
      
      const updatePos = (updates: Partial<Position>) => {
         if (id.startsWith('sticker-')) {
             updateState({ stickers: state.stickers.map(s => s.id === id ? { ...s, x: s.x + (updates.x || 0), y: s.y + (updates.y || 0) } : s) });
         } else if (id.startsWith('text-')) {
             updateState({ customTexts: state.customTexts.map(t => t.id === id ? { ...t, x: t.x + (updates.x || 0), y: t.y + (updates.y || 0) } : t) });
         } else {
              const posKey = `pos${id.charAt(0).toUpperCase() + id.slice(1)}` as keyof PosterState;
              if ((state as any)[posKey]) {
                  const current = (state as any)[posKey] as Position;
                  updateState({ [posKey]: { x: current.x + (updates.x || 0), y: current.y + (updates.y || 0) } });
              }
         }
      };

      if (e.key === 'ArrowUp') updatePos({ y: -nudge });
      if (e.key === 'ArrowDown') updatePos({ y: nudge });
      if (e.key === 'ArrowLeft') updatePos({ x: -nudge });
      if (e.key === 'ArrowRight') updatePos({ x: nudge });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state]);

  const handleExport = useCallback(async () => {
    if (posterRef.current) {
      try {
        const dataUrl = await toPng(posterRef.current, { cacheBust: true, pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = 'app-promo-poster.png';
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Failed to export image', err);
        alert('Could not export image. Please try again.');
      }
    }
  }, [posterRef]);

  // --- Drag & Drop Logic ---

  const handleMouseDown = (e: React.MouseEvent, id: string, currentPos: Position) => {
    e.stopPropagation(); // Prevent bubbles
    e.preventDefault();  // Prevent text selection
    setIsDragging(true);
    setDragTarget(id);
    updateState({ selectedElementId: id });
    setDragOffset({
      x: e.clientX - currentPos.x,
      y: e.clientY - currentPos.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragTarget) return;

    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Check if target is a Sticker
    if (dragTarget.startsWith('sticker-')) {
        updateState({
            stickers: state.stickers.map(s => s.id === dragTarget ? { ...s, x: newX, y: newY } : s)
        });
        return;
    }

    // Check if target is Custom Text
    if (dragTarget.startsWith('text-')) {
        updateState({
            customTexts: state.customTexts.map(t => t.id === dragTarget ? { ...t, x: newX, y: newY } : t)
        });
        return;
    }

    // Default to Fixed Elements
    const posKey = `pos${dragTarget.charAt(0).toUpperCase() + dragTarget.slice(1)}` as keyof PosterState;
    if (posKey in state) {
        updateState({
            [posKey]: { x: newX, y: newY }
        });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragTarget(null);
  };

  // --- Helper to Render Draggable Wrappers ---
  const DraggableElement = ({ 
      id, 
      pos, 
      children, 
      className = "",
      // Optional overrides (for stickers/dynamic items)
      zIndex,
      opacity,
      scale,
      rotation
  }: { 
      id: string, 
      pos: Position, 
      children: React.ReactNode, 
      className?: string,
      zIndex?: number,
      opacity?: number,
      scale?: number,
      rotation?: number
  }) => {
      const isSelected = state.selectedElementId === id;
      
      // Determine final properties
      // Priority: Prop override > ElementStyles map > Default
      let finalZIndex = 10;
      let finalOpacity = 1;
      let finalScale = 1;
      let finalRotation = 0;

      if (state.elementStyles[id]) {
          // It's a fixed element
          const style = state.elementStyles[id];
          finalZIndex = style.zIndex;
          finalOpacity = style.opacity;
          finalScale = style.scale;
          finalRotation = style.rotation;
      } else {
          // It's dynamic, use props
          if (zIndex !== undefined) finalZIndex = zIndex;
          if (opacity !== undefined) finalOpacity = opacity;
          if (scale !== undefined) finalScale = scale;
          if (rotation !== undefined) finalRotation = rotation;
      }

      return (
        <div
            onMouseDown={(e) => handleMouseDown(e, id, pos)}
            style={{
                position: 'absolute',
                left: pos.x,
                top: pos.y,
                // Apply transforms here
                // Note: translate must come first to center the element
                transform: `translate(-50%, -50%) rotate(${finalRotation}deg) scale(${finalScale})`,
                zIndex: finalZIndex, 
                opacity: finalOpacity,
                cursor: isDragging && dragTarget === id ? 'grabbing' : 'grab',
            }}
            className={clsx(
                "group transition-none select-none", 
                isSelected ? "ring-2 ring-indigo-500 rounded-lg" : "hover:ring-1 hover:ring-indigo-500/50 hover:rounded-lg",
                className
            )}
        >
            {isSelected && (
                 <>
                    {/* Visual Anchors for Selection */}
                    <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-indigo-500 rounded-full shadow border border-white"></div>
                    <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-indigo-500 rounded-full shadow border border-white"></div>
                 </>
            )}
            {children}
        </div>
      );
  };

  return (
    <div 
        className="flex h-screen bg-zinc-950 text-white overflow-hidden font-sans select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        tabIndex={0} // Allow receiving keyboard events
    >
      {/* Left Sidebar (Controls) */}
      <div className="w-[340px] flex-shrink-0 h-full z-20 shadow-2xl border-r border-zinc-800 bg-zinc-900">
        <Controls state={state} updateState={updateState} onExport={handleExport} />
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 h-full overflow-hidden bg-[#121214] relative flex flex-col">
        {/* Header */}
        <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-900 z-10">
            <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <Sparkles className="text-white w-3.5 h-3.5" />
                </div>
                <h1 className="font-outfit font-bold text-base tracking-tight text-white">AppPoster <span className="text-indigo-400">Canvas</span></h1>
            </div>
            <div className="flex items-center gap-3">
                 <div className="flex items-center gap-2 px-3 py-1 bg-zinc-800 rounded-full text-xs text-zinc-400">
                    <MousePointer2 className="w-3 h-3" />
                    <span>Select & Drag • Delete to Remove • Arrows to Nudge</span>
                 </div>
                 <div className="text-xs text-zinc-600">
                    {state.canvasWidth} x {state.canvasHeight}
                 </div>
            </div>
        </header>

        {/* Canvas Scroll Area */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
          
          {/* The Actual Poster Element */}
          <div 
            ref={posterRef}
            style={{
                width: state.canvasWidth,
                height: state.canvasHeight,
                background: state.bgImage 
                    ? `url(${state.bgImage}) center/cover no-repeat`
                    : `linear-gradient(135deg, ${state.bgColor1}, ${state.bgColor2})`,
            }}
            className={clsx(
              "relative shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-200",
              state.fontFamily
            )}
            onClick={() => updateState({ selectedElementId: null })} // Click background to deselect
          >
            
            {/* Background Texture (Noise) */}
            {state.showTexture && (
                <div className="absolute inset-0 z-0 pointer-events-none opacity-30 mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E")` }}></div>
            )}
            
            {/* Ambient Glows (Fixed decoration, non-interactive) */}
            <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-white/5 blur-[120px] rounded-full pointer-events-none mix-blend-overlay"></div>

            {/* --- Movable Elements --- */}

            {/* 1. Headline */}
            {state.showHeadline && (
                <DraggableElement id="headline" pos={state.posHeadline}>
                    <textarea
                        value={state.headline}
                        onChange={(e) => updateState({ headline: e.target.value })}
                        className={clsx(
                            "bg-transparent resize-none overflow-hidden outline-none border-none p-2 text-center w-[600px]",
                            "font-extrabold leading-[1.1] tracking-tight placeholder:text-white/50",
                            state.fontFamily === FontFamily.DISPLAY ? "uppercase" : "",
                            "text-5xl md:text-6xl"
                        )}
                        style={{ color: state.textColor, textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}
                        spellCheck={false}
                    />
                </DraggableElement>
            )}

            {/* 2. Badge */}
            {state.showBadge && (
                <DraggableElement id="badge" pos={state.posBadge}>
                     <div className="flex items-center bg-white rounded-full px-2 py-2 pr-6 shadow-xl gap-4 cursor-grab whitespace-nowrap">
                         <div className="w-10 h-10 rounded-full bg-zinc-100 flex-shrink-0 overflow-hidden border border-zinc-200 relative group/icon">
                            {state.appIconUrl ? (
                                <img src={state.appIconUrl} alt="App Icon" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-indigo-100 text-indigo-600 font-bold text-[10px]">ICON</div>
                            )}
                         </div>
                         <div className="flex-1 font-outfit font-bold text-zinc-900 text-xl tracking-tight leading-none px-2 select-none pointer-events-none">
                            {state.websiteText}
                         </div>
                         <MousePointer2 className="w-5 h-5 text-zinc-800 fill-zinc-800 rotate-[-15deg] translate-y-1" />
                     </div>
                </DraggableElement>
            )}

            {/* 3. Tagline */}
            {state.showTagline && (
                <DraggableElement id="tagline" pos={state.posTagline}>
                    <textarea 
                        value={state.tagline}
                        onChange={(e) => updateState({ tagline: e.target.value })}
                        className="bg-transparent resize-none overflow-hidden outline-none border-none p-2 text-center w-[600px] text-3xl md:text-4xl font-bold opacity-90 leading-relaxed placeholder:text-white/50 font-sans"
                        style={{ color: state.textColor }}
                        spellCheck={false}
                    />
                </DraggableElement>
            )}

            {/* 4. Subheadline */}
            {state.showSubheadline && (
                <DraggableElement id="subheadline" pos={state.posSubheadline}>
                    <textarea 
                        value={state.subheadline}
                        onChange={(e) => updateState({ subheadline: e.target.value })}
                        className="bg-transparent resize-none overflow-hidden outline-none border-none p-2 text-center w-[500px] text-xl opacity-80"
                        style={{ color: state.textColor }}
                    />
                </DraggableElement>
            )}

            {/* 5. QR Code */}
            {state.showQrCode && (
                <DraggableElement id="qr" pos={state.posQr}>
                     <div className="flex items-center gap-4 cursor-grab">
                        <div className="bg-white p-2 rounded-lg shadow-lg">
                            {state.qrCodeUrl ? (
                                <img src={state.qrCodeUrl} alt="QR Code" className="w-20 h-20 object-contain pointer-events-none" />
                            ) : (
                                <div className="w-20 h-20 bg-zinc-100 flex items-center justify-center text-zinc-400 text-xs text-center p-2 pointer-events-none">
                                    QR
                                </div>
                            )}
                        </div>
                        <div className="font-bold text-xl tracking-wider select-none pointer-events-none whitespace-nowrap" style={{ fontFamily: 'cursive' }}>
                            扫码体验
                        </div>
                    </div>
                </DraggableElement>
            )}

            {/* 6. Device Model */}
            {state.showDevice && (
                <DraggableElement id="device" pos={state.posDevice}>
                    <div className="pointer-events-none"> {/* Disable pointer events on children so drag wrapper handles it */}
                        <DeviceFrame 
                            type={state.deviceType} 
                            imageSrc={state.screenshotUrl}
                            shadowIntensity={state.shadowIntensity}
                        />
                    </div>
                </DraggableElement>
            )}

            {/* 7. Dynamic Stickers */}
            {state.stickers.map(sticker => (
                <DraggableElement 
                    key={sticker.id} 
                    id={sticker.id} 
                    pos={{x: sticker.x, y: sticker.y}} 
                    zIndex={sticker.zIndex}
                    opacity={sticker.opacity}
                    scale={sticker.scale}
                    rotation={sticker.rotation}
                >
                    <div className="pointer-events-none">
                        <img src={sticker.url} alt="Sticker" className="max-w-[200px] h-auto object-contain" />
                    </div>
                </DraggableElement>
            ))}

            {/* 8. Dynamic Custom Texts */}
            {state.customTexts.map(text => (
                <DraggableElement 
                    key={text.id} 
                    id={text.id} 
                    pos={{x: text.x, y: text.y}} 
                    zIndex={text.zIndex}
                    opacity={text.opacity}
                    scale={1} // Text uses fontSize for scale usually, or we can use generic scale. Let's keep 1 and use fontSize.
                    rotation={text.rotation}
                >
                    <textarea
                        value={text.text}
                        onChange={(e) => updateState({
                            customTexts: state.customTexts.map(t => t.id === text.id ? { ...t, text: e.target.value } : t)
                        })}
                        className={clsx(
                            "bg-transparent resize-none overflow-hidden outline-none border-none p-2 text-center w-[400px]",
                            text.fontFamily
                        )}
                        style={{ 
                            fontSize: `${text.fontSize}px`, 
                            color: text.color,
                            lineHeight: 1.2
                        }}
                        spellCheck={false}
                    />
                </DraggableElement>
            ))}

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
