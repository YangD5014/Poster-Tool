export enum DeviceType {
  IPHONE = 'IPHONE',
  ANDROID = 'ANDROID',
  BROWSER = 'BROWSER',
  NONE = 'NONE'
}

export enum FontFamily {
  SANS = 'font-sans',
  MODERN = 'font-outfit',
  SERIF = 'font-playfair',
  DISPLAY = 'font-bebas'
}

export interface Position {
  x: number;
  y: number;
}

export interface Sticker {
  id: string;
  url: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
  opacity: number;
}

export interface CustomText {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontFamily: FontFamily;
  zIndex: number;
  opacity: number;
  rotation: number;
}

export interface ElementStyle {
  zIndex: number;
  opacity: number;
  scale: number;
  rotation: number;
}

export interface PosterState {
  // Global Canvas Settings
  canvasWidth: number;
  canvasHeight: number;
  bgImage: string | null;
  bgColor1: string;
  bgColor2: string;
  showTexture: boolean;
  fontFamily: FontFamily;
  textColor: string; // Default text color

  // Fixed Element Content
  headline: string;
  subheadline: string;
  tagline: string;
  websiteText: string;
  
  // Dynamic Elements
  stickers: Sticker[];
  customTexts: CustomText[];
  
  // Element Visibility (New: allows deleting fixed elements)
  showHeadline: boolean;
  showSubheadline: boolean;
  showTagline: boolean;
  showBadge: boolean;
  showQrCode: boolean;
  showDevice: boolean;
  showGlassEffect: boolean;

  // Assets
  screenshotUrl: string | null;
  appIconUrl: string | null;
  qrCodeUrl: string | null;

  // Device Settings
  deviceType: DeviceType;
  shadowIntensity: number;

  // Element Properties Map (For fixed elements: zIndex, opacity, scale, rotation)
  // key = elementId ('headline', 'device', etc.)
  elementStyles: Record<string, ElementStyle>;

  // Fixed Element Positions
  posHeadline: Position;
  posSubheadline: Position;
  posTagline: Position;
  posBadge: Position;
  posQr: Position;
  posDevice: Position;

  // Selection
  selectedElementId: string | null;
}

export interface AIResponse {
  headline: string;
  subheadline: string;
}
