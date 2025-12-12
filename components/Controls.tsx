import React, { useState } from 'react';
import { DeviceType, PosterState, FontFamily, Sticker, CustomText, ElementStyle } from '../types';
import { generateCopywriting } from '../services/geminiService';
import { Wand2, Upload, Layout, Smartphone, Monitor, X, Type, Palette, Image as ImageIcon, QrCode, Link, Tag, Move, Trash2, Plus, Smile, Layers, AlignCenterHorizontal, AlignCenterVertical, Copy, ChevronUp, ChevronDown, RotateCw, Scaling, Minus } from 'lucide-react';

interface ControlsProps {
  state: PosterState;
  updateState: (updates: Partial<PosterState>) => void;
  onExport: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ state, updateState, onExport }) => {
  const [appName, setAppName] = useState('');
  const [appDesc, setAppDesc] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAI = async () => {
    if (!appName || !appDesc) return;
    setIsGenerating(true);
    try {
      const result = await generateCopywriting(appName, appDesc);
      updateState({ headline: result.headline, subheadline: result.subheadline });
    } catch (e) {
      alert("Failed to generate text. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageUpload = (key: 'screenshotUrl' | 'appIconUrl' | 'qrCodeUrl' | 'bgImage') => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      updateState({ [key]: url });
    }
  };

  // --- Add Elements ---
  const handleAddSticker = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const url = URL.createObjectURL(e.target.files[0]);
        const newSticker: Sticker = {
            id: `sticker-${Date.now()}`,
            url,
            x: state.canvasWidth / 2,
            y: state.canvasHeight / 2,
            scale: 1,
            rotation: 0,
            zIndex: 20,
            opacity: 1
        };
        updateState({ stickers: [...state.stickers, newSticker], selectedElementId: newSticker.id });
    }
  };

  const handleAddText = () => {
      const newText: CustomText = {
          id: `text-${Date.now()}`,
          text: "Double click to edit",
          x: state.canvasWidth / 2,
          y: state.canvasHeight / 2,
          fontSize: 32,
          color: '#ffffff',
          fontFamily: FontFamily.SANS,
          zIndex: 20,
          opacity: 1,
          rotation: 0
      };
      updateState({ customTexts: [...state.customTexts, newText], selectedElementId: newText.id });
  };

  // --- Element Manipulation Helpers ---
  
  const getSelectedType = () => {
      if (!state.selectedElementId) return null;
      if (state.selectedElementId.startsWith('sticker-')) return 'sticker';
      if (state.selectedElementId.startsWith('text-')) return 'text';
      return 'fixed';
  };

  const deleteElement = (id: string) => {
      if (id.startsWith('sticker-')) {
          updateState({ 
              stickers: state.stickers.filter(s => s.id !== id),
              selectedElementId: null 
            });
      } else if (id.startsWith('text-')) {
          updateState({ 
              customTexts: state.customTexts.filter(t => t.id !== id),
              selectedElementId: null
            });
      } else {
          const map: Record<string, string> = {
              'headline': 'showHeadline',
              'subheadline': 'showSubheadline',
              'tagline': 'showTagline',
              'badge': 'showBadge',
              'qr': 'showQrCode',
              'device': 'showDevice'
          };
          if (map[id]) {
              updateState({ [map[id]]: false, selectedElementId: null });
          }
      }
  };

  const duplicateElement = () => {
      if (!state.selectedElementId) return;
      
      const selectedSticker = state.stickers.find(s => s.id === state.selectedElementId);
      if (selectedSticker) {
          const newSticker = { ...selectedSticker, id: `sticker-${Date.now()}`, x: selectedSticker.x + 20, y: selectedSticker.y + 20 };
          updateState({ stickers: [...state.stickers, newSticker], selectedElementId: newSticker.id });
          return;
      }

      const selectedCustomText = state.customTexts.find(t => t.id === state.selectedElementId);
      if (selectedCustomText) {
          const newText = { ...selectedCustomText, id: `text-${Date.now()}`, x: selectedCustomText.x + 20, y: selectedCustomText.y + 20 };
          updateState({ customTexts: [...state.customTexts, newText], selectedElementId: newText.id });
          return;
      }
  };

  // Generic Update Helper
  const updateSelectedProperty = (prop: 'zIndex' | 'opacity' | 'scale' | 'rotation' | 'fontSize', value: number) => {
    if (!state.selectedElementId) return;
    const id = state.selectedElementId;

    if (id.startsWith('sticker-')) {
        updateState({ stickers: state.stickers.map(s => s.id === id ? { ...s, [prop]: value } : s) });
    } else if (id.startsWith('text-')) {
        updateState({ customTexts: state.customTexts.map(t => t.id === id ? { ...t, [prop]: value } : t) });
    } else {
        // Fixed elements
        const currentStyle = state.elementStyles[id] || { zIndex: 10, opacity: 1, scale: 1, rotation: 0 };
        // Don't support fontSize for fixed elements via this helper (they don't have it in elementStyles)
        if (prop !== 'fontSize') {
             updateState({ 
                elementStyles: { 
                    ...state.elementStyles, 
                    [id]: { ...currentStyle, [prop]: value } 
                } 
            });
        }
    }
  };

  const updateZIndex = (delta: number) => {
      if (!state.selectedElementId) return;
      const id = state.selectedElementId;
      const currentZ = getComputedProperty('zIndex') || 0;
      updateSelectedProperty('zIndex', Math.max(0, currentZ + delta));
  };

  const centerElement = (axis: 'x' | 'y') => {
      if (!state.selectedElementId) return;
      const id = state.selectedElementId;
      const val = axis === 'x' ? state.canvasWidth / 2 : state.canvasHeight / 2;

      const updatePos = (posKey: string) => {
        const currentPos = (state as any)[posKey];
        updateState({ [posKey]: { ...currentPos, [axis]: val } });
      };

      if (id.startsWith('sticker-')) {
          updateState({ stickers: state.stickers.map(s => s.id === id ? { ...s, [axis]: val } : s) });
      } else if (id.startsWith('text-')) {
          updateState({ customTexts: state.customTexts.map(t => t.id === id ? { ...t, [axis]: val } : t) });
      } else {
          const map: Record<string, string> = {
              'headline': 'posHeadline', 'subheadline': 'posSubheadline', 'tagline': 'posTagline',
              'badge': 'posBadge', 'qr': 'posQr', 'device': 'posDevice'
          };
          if (map[id]) updatePos(map[id]);
      }
  };

  // Get current property value for sliders
  const getComputedProperty = (prop: 'scale' | 'rotation' | 'opacity' | 'zIndex' | 'fontSize'): number => {
    if (!state.selectedElementId) return prop === 'scale' || prop === 'opacity' ? 1 : 0;
    
    const id = state.selectedElementId;
    const sticker = state.stickers.find(s => s.id === id);
    const text = state.customTexts.find(t => t.id === id);
    const fixedStyle = state.elementStyles[id];

    if (sticker) return (sticker as any)[prop];
    if (text) return (text as any)[prop];
    if (fixedStyle && prop !== 'fontSize') return (fixedStyle as any)[prop];
    
    // Defaults
    if (prop === 'scale') return 1;
    if (prop === 'opacity') return 1;
    return 0;
  };

  const updateSelectedTextContent = (val: string) => {
      if (!state.selectedElementId) return;
      updateState({ customTexts: state.customTexts.map(t => t.id === state.selectedElementId ? { ...t, text: val } : t) });
  };
  
  const updateSelectedTextColor = (val: string) => {
    if (!state.selectedElementId) return;
    updateState({ customTexts: state.customTexts.map(t => t.id === state.selectedElementId ? { ...t, color: val } : t) });
  };
  
  const updateSelectedTextFont = (val: FontFamily) => {
    if (!state.selectedElementId) return;
    updateState({ customTexts: state.customTexts.map(t => t.id === state.selectedElementId ? { ...t, fontFamily: val } : t) });
  };

  // Preset Layouts logic
  const applyLayout = (type: 'split' | 'centered') => {
    const cx = state.canvasWidth / 2;
    const cy = state.canvasHeight / 2;
    
    // Ensure fixed elements are visible when resetting layout
    const resetVisibility = {
        showHeadline: true, showSubheadline: true, showTagline: true, showBadge: true, showQrCode: true, showDevice: true
    };
    
    // Reset transforms for fixed elements to default
    const defaultStyles = { zIndex: 10, opacity: 1, scale: 1, rotation: 0 };
    const resetStyles: Record<string, ElementStyle> = {
        headline: defaultStyles, subheadline: defaultStyles, tagline: defaultStyles, badge: defaultStyles, qr: defaultStyles,
        device: { ...defaultStyles, scale: 1, rotation: type === 'split' ? -5 : 0 }
    };

    const commonUpdates = {
        ...resetVisibility,
        elementStyles: { ...state.elementStyles, ...resetStyles }
    };

    if (type === 'centered') {
        updateState({
            ...commonUpdates,
            posHeadline: { x: cx, y: 150 },
            posSubheadline: { x: cx, y: 240 },
            posTagline: { x: cx, y: 300 },
            posBadge: { x: cx, y: 380 },
            posDevice: { x: cx, y: cy + 100 },
            posQr: { x: 100, y: state.canvasHeight - 100 },
        });
    } else {
        // Split Left
        updateState({
            ...commonUpdates,
            posHeadline: { x: state.canvasWidth * 0.25, y: cy - 100 },
            posTagline: { x: state.canvasWidth * 0.25, y: cy },
            posBadge: { x: state.canvasWidth * 0.25, y: cy - 40 },
            posSubheadline: { x: state.canvasWidth * 0.25, y: cy + 60 },
            posQr: { x: state.canvasWidth * 0.25, y: cy + 180 },
            posDevice: { x: state.canvasWidth * 0.7, y: cy },
        });
    }
  };

  return (
    <div className="w-full h-full bg-zinc-900 border-l border-zinc-800 flex flex-col overflow-y-auto no-scrollbar">
      <div className="p-6 border-b border-zinc-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-outfit">
          <Layout className="w-5 h-5 text-indigo-500" />
          Free Canvas
        </h2>
      </div>

      <div className="flex-1 p-6 space-y-8">
        
        {/* New: Add Elements */}
        <section className="space-y-4">
             <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Plus className="w-3 h-3" /> Add Elements
            </h3>
            <div className="grid grid-cols-2 gap-3">
                <button 
                    onClick={handleAddText}
                    className="flex flex-col items-center justify-center p-4 bg-zinc-800 border border-zinc-700 rounded-xl hover:bg-zinc-750 transition-all hover:border-zinc-500 group"
                >
                    <Type className="w-6 h-6 text-zinc-400 group-hover:text-white mb-2" />
                    <span className="text-xs font-medium text-zinc-300">Add Text</span>
                </button>
                <label className="flex flex-col items-center justify-center p-4 bg-zinc-800 border border-zinc-700 rounded-xl hover:bg-zinc-750 transition-all hover:border-zinc-500 group cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleAddSticker} />
                    <Smile className="w-6 h-6 text-zinc-400 group-hover:text-white mb-2" />
                    <span className="text-xs font-medium text-zinc-300">Add Sticker</span>
                </label>
            </div>
        </section>

        {/* Selected Element Contextual Controls */}
        {state.selectedElementId && (
             <section className="bg-indigo-900/20 border border-indigo-500/30 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2">
                    <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2">
                        <Layers className="w-3 h-3" /> Edit Layer
                    </h3>
                    <div className="flex items-center gap-1">
                         <button onClick={duplicateElement} title="Duplicate" className="text-indigo-300 hover:text-white p-1.5 hover:bg-indigo-500/30 rounded transition-colors">
                            <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => deleteElement(state.selectedElementId!)} title="Delete" className="text-red-400 hover:text-white p-1.5 hover:bg-red-500 rounded transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>

                {/* --- Unified Transform Controls --- */}
                
                {/* Scale & Rotation */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2 text-zinc-400">
                             <Scaling className="w-3 h-3" />
                             <label className="text-xs">Scale</label>
                         </div>
                         <div className="flex items-center gap-2">
                             <button onClick={() => updateSelectedProperty('scale', parseFloat((getComputedProperty('scale') - 0.05).toFixed(2)))} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors">
                                <Minus className="w-3 h-3" />
                             </button>
                             <input type="range" min="0.1" max="3" step="0.05" value={getComputedProperty('scale')} onChange={(e) => updateSelectedProperty('scale', parseFloat(e.target.value))} className="w-16 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                             <button onClick={() => updateSelectedProperty('scale', parseFloat((getComputedProperty('scale') + 0.05).toFixed(2)))} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors">
                                <Plus className="w-3 h-3" />
                             </button>
                             <span className="text-[10px] text-zinc-500 w-8 text-right font-mono">{getComputedProperty('scale').toFixed(2)}x</span>
                         </div>
                    </div>
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2 text-zinc-400">
                             <RotateCw className="w-3 h-3" />
                             <label className="text-xs">Rotate</label>
                         </div>
                         <div className="flex items-center gap-2">
                            <button onClick={() => updateSelectedProperty('rotation', getComputedProperty('rotation') - 1)} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors">
                                <Minus className="w-3 h-3" />
                            </button>
                            <input type="range" min="-180" max="180" step="1" value={getComputedProperty('rotation')} onChange={(e) => updateSelectedProperty('rotation', parseInt(e.target.value))} className="w-16 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                            <button onClick={() => updateSelectedProperty('rotation', getComputedProperty('rotation') + 1)} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors">
                                <Plus className="w-3 h-3" />
                            </button>
                            <span className="text-[10px] text-zinc-500 w-8 text-right font-mono">{Math.round(getComputedProperty('rotation'))}°</span>
                         </div>
                    </div>
                </div>

                {/* Arrange & Opacity */}
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-indigo-500/10">
                     <button onClick={() => updateZIndex(1)} className="p-2 bg-zinc-800 rounded border border-zinc-700 flex flex-col items-center justify-center gap-1 hover:bg-zinc-700" title="Bring Forward">
                        <ChevronUp className="w-3 h-3" />
                        <span className="text-[9px] text-zinc-400">Fwd</span>
                     </button>
                     <button onClick={() => updateZIndex(-1)} className="p-2 bg-zinc-800 rounded border border-zinc-700 flex flex-col items-center justify-center gap-1 hover:bg-zinc-700" title="Send Backward">
                        <ChevronDown className="w-3 h-3" />
                        <span className="text-[9px] text-zinc-400">Bwd</span>
                     </button>
                     <button onClick={() => centerElement('x')} className="p-2 bg-zinc-800 rounded border border-zinc-700 flex flex-col items-center justify-center gap-1 hover:bg-zinc-700" title="Center Horizontal">
                        <AlignCenterHorizontal className="w-3 h-3" />
                        <span className="text-[9px] text-zinc-400">Center X</span>
                     </button>
                     <button onClick={() => centerElement('y')} className="p-2 bg-zinc-800 rounded border border-zinc-700 flex flex-col items-center justify-center gap-1 hover:bg-zinc-700" title="Center Vertical">
                        <AlignCenterVertical className="w-3 h-3" />
                        <span className="text-[9px] text-zinc-400">Center Y</span>
                     </button>
                </div>
                 <div className="flex items-center justify-between pt-2">
                     <label className="text-xs text-zinc-400">Opacity</label>
                     <div className="flex items-center gap-3">
                         <span className="text-[10px] text-zinc-500 w-8 text-right font-mono">{Math.round(getComputedProperty('opacity') * 100)}%</span>
                         <input type="range" min="0" max="1" step="0.05" value={getComputedProperty('opacity')} onChange={(e) => updateSelectedProperty('opacity', parseFloat(e.target.value))} className="w-24 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                     </div>
                </div>


                {/* Specific Tools: Text Editing */}
                {state.selectedElementId.startsWith('text-') && (
                    <div className="space-y-3 pt-2 border-t border-indigo-500/20">
                        <textarea 
                            value={(state.customTexts.find(t => t.id === state.selectedElementId)?.text || '')}
                            onChange={(e) => updateSelectedTextContent(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 text-sm text-white resize-y"
                            rows={2}
                        />
                         <div className="flex items-center justify-between">
                             <label className="text-xs text-zinc-400">Font Size</label>
                             <div className="flex items-center gap-3">
                                 <span className="text-[10px] text-zinc-500 w-8 text-right font-mono">{getComputedProperty('fontSize')}px</span>
                                 <input type="range" min="12" max="200" step="1" value={getComputedProperty('fontSize')} onChange={(e) => updateSelectedProperty('fontSize', parseInt(e.target.value))} className="w-24 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                             </div>
                        </div>
                        <div className="flex items-center justify-between">
                             <label className="text-xs text-zinc-400">Color</label>
                             <input type="color" value={(state.customTexts.find(t => t.id === state.selectedElementId)?.color || '#ffffff')} onChange={(e) => updateSelectedTextColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent" />
                        </div>
                         <div className="grid grid-cols-4 gap-1">
                             {[FontFamily.SANS, FontFamily.MODERN, FontFamily.SERIF, FontFamily.DISPLAY].map(f => (
                                 <button 
                                    key={f}
                                    onClick={() => updateSelectedTextFont(f)}
                                    className={`text-[10px] p-1 rounded border ${(state.customTexts.find(t => t.id === state.selectedElementId)?.fontFamily === f) ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}
                                 >
                                     Aa
                                 </button>
                             ))}
                        </div>
                    </div>
                )}

                {/* Badge Specific Upload (When Badge Selected) */}
                {state.selectedElementId === 'badge' && (
                    <div className="space-y-3 pt-2 border-t border-indigo-500/20">
                        <label className="block text-[10px] uppercase font-bold text-zinc-500">Badge Settings</label>
                         <input type="text" value={state.websiteText} onChange={(e) => updateState({ websiteText: e.target.value })} className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 text-xs text-white mb-2" />
                        <label className="flex items-center justify-center w-full py-2 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-700 cursor-pointer text-xs text-zinc-300 gap-2">
                             <Upload className="w-3 h-3" /> Change Icon
                             <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload('appIconUrl')} />
                        </label>
                    </div>
                )}
             </section>
        )}

        {/* Device Configuration (Switch Type Only) */}
        <section className="space-y-4 pt-4 border-t border-zinc-800">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Smartphone className="w-3 h-3" /> Device Type
            </h3>
            <div className="grid grid-cols-4 gap-2">
                 {[
                    { type: DeviceType.IPHONE, icon: Smartphone, label: 'iPhone' },
                    { type: DeviceType.ANDROID, icon: Smartphone, label: 'Android' },
                    { type: DeviceType.BROWSER, icon: Monitor, label: 'Web' },
                    { type: DeviceType.NONE, icon: X, label: 'None' },
                 ].map((device) => (
                    <button 
                        key={device.type}
                        onClick={() => updateState({ deviceType: device.type })}
                        className={`p-2 rounded-lg border flex flex-col items-center gap-1 transition-all ${state.deviceType === device.type ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750'}`}
                    >
                        <device.icon className="w-4 h-4" />
                        <span className="text-[10px] font-medium">{device.label}</span>
                    </button>
                 ))}
            </div>
            
            <div className="space-y-4 pt-2">
                 <div>
                    <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer group">
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload('screenshotUrl')} />
                        <div className="flex items-center justify-center w-full py-3 border border-dashed border-zinc-600 rounded-lg group-hover:border-indigo-500 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-all gap-2 text-zinc-400">
                            <Upload className="w-4 h-4" />
                            <span className="text-xs font-medium">Upload Screenshot</span>
                        </div>
                    </label>
                 </div>
            </div>
        </section>

        {/* Canvas Settings */}
        <section className="space-y-4 pt-4 border-t border-zinc-800">
             <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <ImageIcon className="w-3 h-3" /> Canvas Setup
            </h3>
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-[10px] text-zinc-500 mb-1 block">Width (px)</label>
                    <input 
                        type="number" 
                        value={state.canvasWidth}
                        onChange={(e) => updateState({ canvasWidth: parseInt(e.target.value) || 800 })}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                    />
                </div>
                <div>
                    <label className="text-[10px] text-zinc-500 mb-1 block">Height (px)</label>
                    <input 
                        type="number" 
                        value={state.canvasHeight}
                        onChange={(e) => updateState({ canvasHeight: parseInt(e.target.value) || 600 })}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                    />
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
                <button onClick={() => applyLayout('split')} className="p-2 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 rounded border border-zinc-700">Reset: Split</button>
                <button onClick={() => applyLayout('centered')} className="p-2 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 rounded border border-zinc-700">Reset: Center</button>
            </div>
        </section>

         {/* Background */}
         <section className="space-y-4 pt-4 border-t border-zinc-800">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Palette className="w-3 h-3" /> Background
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
                 <div>
                     <label className="text-[10px] text-zinc-500 mb-1.5 block">Color 1</label>
                     <div className="flex items-center gap-2 bg-zinc-800 p-1.5 rounded border border-zinc-700">
                        <input type="color" value={state.bgColor1} onChange={(e) => updateState({ bgColor1: e.target.value })} className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0" />
                     </div>
                </div>
                 <div>
                     <label className="text-[10px] text-zinc-500 mb-1.5 block">Color 2</label>
                     <div className="flex items-center gap-2 bg-zinc-800 p-1.5 rounded border border-zinc-700">
                        <input type="color" value={state.bgColor2} onChange={(e) => updateState({ bgColor2: e.target.value })} className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0" />
                     </div>
                </div>
            </div>
        </section>
      </div>

      <div className="p-6 border-t border-zinc-800 bg-zinc-900 sticky bottom-0 z-10">
        <button onClick={onExport} className="w-full bg-white hover:bg-indigo-50 text-zinc-900 font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
            Download Poster
        </button>
      </div>
    </div>
  );
};
