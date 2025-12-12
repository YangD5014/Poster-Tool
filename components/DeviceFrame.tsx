import React from 'react';
import { DeviceType } from '../types';

interface DeviceFrameProps {
  type: DeviceType;
  imageSrc: string | null;
  shadowIntensity: number;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ type, imageSrc, shadowIntensity }) => {
  const defaultImage = "https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1000&auto=format&fit=crop"; 
  const src = imageSrc || defaultImage;

  // Shadow only
  const shadowStyle = {
    boxShadow: `0 ${20 * shadowIntensity}px ${50 * shadowIntensity}px -12px rgba(0, 0, 0, ${0.5 + (shadowIntensity * 0.1)})`
  };

  if (type === DeviceType.NONE) {
    return (
      <div className="relative rounded-2xl overflow-hidden transition-all duration-300 bg-zinc-800" style={shadowStyle}>
         <img src={src} alt="App Screenshot" className="max-w-[320px] h-auto object-cover" />
      </div>
    );
  }

  if (type === DeviceType.IPHONE) {
    return (
      <div className="relative mx-auto transition-all duration-300">
        <div 
            className="relative h-[640px] w-[310px] bg-black rounded-[3.5rem] border-[10px] border-zinc-800 overflow-hidden ring-1 ring-white/20"
            style={shadowStyle}
        >
            {/* Notch */}
            <div className="absolute top-0 inset-x-0 h-7 w-36 mx-auto bg-zinc-800 rounded-b-2xl z-20"></div>
            {/* Buttons */}
            <div className="absolute -left-[12px] top-24 w-[4px] h-8 bg-zinc-700 rounded-l-md"></div>
            <div className="absolute -left-[12px] top-36 w-[4px] h-14 bg-zinc-700 rounded-l-md"></div>
            <div className="absolute -right-[12px] top-28 w-[4px] h-20 bg-zinc-700 rounded-r-md"></div>
            {/* Screen */}
            <img src={src} alt="App Screenshot" className="w-full h-full object-cover bg-zinc-900" />
            {/* Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none z-30 mix-blend-overlay"></div>
        </div>
      </div>
    );
  }

  if (type === DeviceType.ANDROID) {
    return (
      <div className="relative mx-auto transition-all duration-300">
        <div 
            className="relative h-[640px] w-[300px] bg-black rounded-[2.5rem] border-[6px] border-zinc-800 overflow-hidden ring-1 ring-white/10"
            style={shadowStyle}
        >
            {/* Camera Dot */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-20 border border-zinc-800"></div>
             {/* Screen */}
            <img src={src} alt="App Screenshot" className="w-full h-full object-cover bg-zinc-900" />
        </div>
      </div>
    );
  }

  if (type === DeviceType.BROWSER) {
    return (
      <div className="relative mx-auto transition-all duration-300">
        <div 
            className="relative w-[600px] h-auto bg-white rounded-xl overflow-hidden ring-1 ring-black/5"
            style={shadowStyle}
        >
             {/* Browser Bar */}
            <div className="h-10 bg-zinc-100 flex items-center px-4 space-x-2 border-b border-zinc-200">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <div className="ml-4 flex-1 h-6 bg-white rounded-md border border-zinc-200 text-[10px] text-zinc-400 flex items-center px-3 shadow-sm">
                    your-awesome-app.com
                </div>
            </div>
             {/* Screen */}
            <div className="aspect-video bg-zinc-50 overflow-hidden relative">
                 <img src={src} alt="App Screenshot" className="w-full h-full object-cover" />
            </div>
        </div>
      </div>
    );
  }

  return null;
};
