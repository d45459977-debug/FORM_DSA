import React, { useState, useRef, useEffect } from 'react';

// ============================================
// COLOR PICKER - HSL to HEX conversion
// ============================================

const hslToHex = (h: number, s: number, l: number): string => {
  // Normalisasi
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

  const toHex = (n: number): string => {
    const val = Math.round(Math.max(0, Math.min(255, (n + m) * 255)));
    const hex = val.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

const hexToHsl = (hex: string): { h: number; s: number; l: number } => {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt('0x' + hex[1] + hex[1]);
    g = parseInt('0x' + hex[2] + hex[2]);
    b = parseInt('0x' + hex[3] + hex[3]);
  } else if (hex.length === 7) {
    r = parseInt('0x' + hex[1] + hex[2]);
    g = parseInt('0x' + hex[3] + hex[4]);
    b = parseInt('0x' + hex[5] + hex[6]);
  }
  r /= 255; g /= 255; b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
};

// ============================================
// SINGLE COLOR PICKER COMPONENT
// ============================================

interface SingleColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  showLabel?: boolean;
}

const SingleColorPicker: React.FC<SingleColorPickerProps> = ({
  label,
  value,
  onChange,
  showLabel = true,
}) => {
  const [hsl, setHsl] = useState(() => hexToHsl(value || '#3B82F6'));
  const [isDragging, setIsDragging] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Sync dengan value dari luar (hanya saat tidak sedang drag)
  const lastValueRef = useRef(value);
  useEffect(() => {
    if (value !== lastValueRef.current && value?.startsWith('#') && !isDragging) {
      lastValueRef.current = value;
      setHsl(hexToHsl(value));
    }
  }, [value, isDragging]);

  const updateColor = (newHsl: { h: number; s: number; l: number }) => {
    setHsl(newHsl);
    onChange(hslToHex(newHsl.h, newHsl.s, newHsl.l));
  };

  const currentColor = hslToHex(hsl.h, hsl.s, hsl.l);

  // Handle drag pada color box
  const handleBoxInteraction = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>
  ) => {
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    let x = (clientX - rect.left) / rect.width;
    let y = (clientY - rect.top) / rect.height;

    x = Math.max(0, Math.min(1, x));
    y = Math.max(0, Math.min(1, y));

    updateColor({
      h: hsl.h,
      s: Math.round(x * 100),
      l: Math.round((1 - y) * 100),
    });
  };

  const startDrag = () => setIsDragging(true);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && boxRef.current) {
        const rect = boxRef.current.getBoundingClientRect();
        let x = (e.clientX - rect.left) / rect.width;
        let y = (e.clientY - rect.top) / rect.height;
        x = Math.max(0, Math.min(1, x));
        y = Math.max(0, Math.min(1, y));
        updateColor({
          h: hsl.h,
          s: Math.round(x * 100),
          l: Math.round((1 - y) * 100),
        });
      }
    };
    const handleMouseUp = () => setIsDragging(false);
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, hsl.h]);

  // Position selector - perbaikan biar tepat di tengah
  const selectorX = hsl.s;
  const selectorY = 100 - hsl.l;

  return (
    <div className="mb-4">
      {showLabel && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      <div className="flex gap-3">
        {/* Color Box + Hue Slider */}
        <div className="flex-1 space-y-2">
          {/* Color Box Canvas */}
          <div
            ref={boxRef}
            className="relative w-full h-40 rounded-lg cursor-crosshair overflow-hidden border-2 border-gray-300 shadow-sm select-none"
            style={{ background: `hsl(${hsl.h}, 100%, 50%)` }}
            onMouseDown={(e) => {
              handleBoxInteraction(e);
              startDrag();
            }}
            onTouchMove={handleBoxInteraction}
            onTouchStart={(e) => {
              handleBoxInteraction(e);
              startDrag();
            }}
            onTouchEnd={() => setIsDragging(false)}
          >
            {/* Overlay gradients untuk saturation & lightness */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `
                  linear-gradient(to right, #fff 0%, transparent 100%),
                  linear-gradient(to top, #000 0%, transparent 100%)
                `
              }}
            />

            {/* Selector circle - posisi diperbaiki */}
            <div
              className="absolute w-4 h-4 rounded-full border-2 border-white shadow-lg pointer-events-none"
              style={{
                left: `calc(${selectorX}% - 8px)`,
                top: `calc(${selectorY}% - 8px)`,
                backgroundColor: currentColor,
              }}
            >
              <div className="absolute inset-0 rounded-full border border-black/20" />
            </div>
          </div>

          {/* Hue Slider */}
          <div className="relative h-5 rounded-full overflow-hidden border border-gray-300">
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to right,
                  #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%,
                  #0000ff 67%, #ff00ff 83%, #ff0000 100%)`
              }}
            />
            <input
              type="range"
              min="0"
              max="360"
              value={hsl.h}
              onChange={(e) => {
                updateColor({ ...hsl, h: parseInt(e.target.value) });
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div
              className="absolute top-0 h-full w-3 bg-white border-2 border-gray-400 shadow-sm pointer-events-none"
              style={{ left: `calc(${(hsl.h / 360) * 100}% - 6px)` }}
            />
          </div>
        </div>

        {/* Preview + Hex Input */}
        <div className="flex flex-col items-center gap-2">
          <div
            className="w-16 h-16 rounded-lg border-2 border-gray-300 shadow-sm"
            style={{ backgroundColor: currentColor }}
          />
          <input
            type="text"
            value={currentColor}
            onChange={(e) => {
              const val = e.target.value;
              if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                const hex = val.padEnd(7, '0').toUpperCase();
                if (hex.length === 7) {
                  updateColor(hexToHsl(hex));
                  onChange(hex);
                }
              }
            }}
            className="w-20 px-2 py-1 text-center border border-gray-300 rounded-lg text-xs font-mono uppercase"
            placeholder="#000000"
            maxLength={7}
          />
          <div className="text-xs text-gray-500 text-center">
            H:{hsl.h}° S:{hsl.s}% L:{hsl.l}%
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// COLOR PICKER SECTION (3 warna)
// ============================================

interface BrandColorsPickerProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  onAccentChange: (color: string) => void;
}

export const BrandColorsPicker: React.FC<BrandColorsPickerProps> = ({
  primaryColor,
  secondaryColor,
  accentColor,
  onPrimaryChange,
  onSecondaryChange,
  onAccentChange,
}) => {
  return (
    <div className="space-y-4">
      {/* Primary Color */}
      <SingleColorPicker
        label="Primary Color (Warna Utama)"
        value={primaryColor}
        onChange={onPrimaryChange}
      />

      {/* Secondary Color */}
      <SingleColorPicker
        label="Secondary Color (Warna Pendukung)"
        value={secondaryColor}
        onChange={onSecondaryChange}
      />

      {/* Accent Color */}
      <SingleColorPicker
        label="Accent Color (Warna Highlight)"
        value={accentColor}
        onChange={onAccentChange}
      />

      {/* Preview 3 warna berdampingan */}
      <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
        <p className="text-xs text-gray-500 mb-3">Preview Kombinasi Warna:</p>
        <div className="flex gap-3">
          <div className="flex flex-col items-center gap-1">
            <div
              className="w-14 h-14 rounded-lg border-2 border-white shadow-sm"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="text-xs text-gray-600">Primary</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div
              className="w-14 h-14 rounded-lg border-2 border-white shadow-sm"
              style={{ backgroundColor: secondaryColor }}
            />
            <span className="text-xs text-gray-600">Secondary</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div
              className="w-14 h-14 rounded-lg border-2 border-white shadow-sm"
              style={{ backgroundColor: accentColor }}
            />
            <span className="text-xs text-gray-600">Accent</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// FONT PICKER - Google Fonts (200+ Fonts)
// ============================================

interface FontOption {
  family: string;
  category: string;
}

// Daftar kategori untuk filter
const FONT_CATEGORIES = [
  { value: 'all', label: 'Semua' },
  { value: 'sans-serif', label: 'Sans Serif' },
  { value: 'serif', label: 'Serif' },
  { value: 'display', label: 'Display' },
  { value: 'handwriting', label: 'Handwriting' },
  { value: 'monospace', label: 'Monospace' },
];

// 200+ Font Populer dari Google Fonts
const FONT_OPTIONS: FontOption[] = [
  // SANS SERIF
  { family: 'Inter', category: 'sans-serif' },
  { family: 'Roboto', category: 'sans-serif' },
  { family: 'Open Sans', category: 'sans-serif' },
  { family: 'Lato', category: 'sans-serif' },
  { family: 'Montserrat', category: 'sans-serif' },
  { family: 'Poppins', category: 'sans-serif' },
  { family: 'Oswald', category: 'sans-serif' },
  { family: 'Raleway', category: 'sans-serif' },
  { family: 'Ubuntu', category: 'sans-serif' },
  { family: 'Nunito', category: 'sans-serif' },
  { family: 'PT Sans', category: 'sans-serif' },
  { family: 'Source Sans Pro', category: 'sans-serif' },
  { family: 'Noto Sans', category: 'sans-serif' },
  { family: 'Roboto Condensed', category: 'sans-serif' },
  { family: 'Work Sans', category: 'sans-serif' },
  { family: 'Karla', category: 'sans-serif' },
  { family: 'Mulish', category: 'sans-serif' },
  { family: 'Barlow', category: 'sans-serif' },
  { family: 'Cabin', category: 'sans-serif' },
  { family: 'Quicksand', category: 'sans-serif' },
  { family: 'Titillium Web', category: 'sans-serif' },
  { family: 'Abel', category: 'sans-serif' },
  { family: 'Hind', category: 'sans-serif' },
  { family: 'Cairo', category: 'sans-serif' },
  { family: 'Rubik', category: 'sans-serif' },
  { family: 'Kanit', category: 'sans-serif' },
  { family: 'Assistant', category: 'sans-serif' },
  { family: 'Saira', category: 'sans-serif' },
  { family: 'Varela Round', category: 'sans-serif' },
  { family: 'Josefin Sans', category: 'sans-serif' },
  { family: 'Libre Franklin', category: 'sans-serif' },
  { family: 'IBM Plex Sans', category: 'sans-serif' },
  { family: 'Arimo', category: 'sans-serif' },
  { family: 'Exo 2', category: 'sans-serif' },
  { family: 'Nunito Sans', category: 'sans-serif' },
  { family: 'Asap', category: 'sans-serif' },
  { family: 'Signika', category: 'sans-serif' },
  { family: 'Muli', category: 'sans-serif' },
  { family: 'Yantramanav', category: 'sans-serif' },
  { family: 'PT Sans Narrow', category: 'sans-serif' },
  { family: 'Teko', category: 'sans-serif' },
  { family: 'Prompt', category: 'sans-serif' },
  { family: 'Chakra Petch', category: 'sans-serif' },
  { family: 'Rajdhani', category: 'sans-serif' },
  { family: 'Kameron', category: 'sans-serif' },
  { family: 'Balsamiq Sans', category: 'sans-serif' },
  { family: 'Carter One', category: 'sans-serif' },
  { family: 'Francois One', category: 'sans-serif' },
  { family: 'Gudea', category: 'sans-serif' },
  { family: 'Heebo', category: 'sans-serif' },
  { family: 'Hind Siliguri', category: 'sans-serif' },
  { family: 'Jomhuria', category: 'sans-serif' },
  { family: 'Jost', category: 'sans-serif' },
  { family: 'Lexend', category: 'sans-serif' },
  { family: 'Manrope', category: 'sans-serif' },
  { family: 'M PLUS 1p', category: 'sans-serif' },
  { family: 'Markazi Text', category: 'sans-serif' },
  { family: 'Mina', category: 'sans-serif' },
  { family: 'Nanum Gothic', category: 'sans-serif' },
  { family: 'Notable', category: 'sans-serif' },
  { family: 'Oxygen', category: 'sans-serif' },
  { family: 'Padauk', category: 'sans-serif' },
  { family: 'Philosopher', category: 'sans-serif' },
  { family: 'Play', category: 'sans-serif' },
  { family: 'Poiret One', category: 'sans-serif' },
  { family: 'Prosto One', category: 'sans-serif' },
  { family: 'Ramaraja', category: 'sans-serif' },
  { family: 'Righteous', category: 'sans-serif' },
  { family: 'Rokkitt', category: 'sans-serif' },
  { family: 'Rosario', category: 'sans-serif' },
  { family: 'Sarabun', category: 'sans-serif' },
  { family: 'Shanti', category: 'sans-serif' },
  { family: 'Solway', category: 'sans-serif' },
  { family: 'Spartan', category: 'sans-serif' },
  { family: 'Suranna', category: 'sans-serif' },
  { family: 'Telex', category: 'sans-serif' },
  { family: 'Tenali Ramakrishna', category: 'sans-serif' },
  { family: 'Thasadith', category: 'sans-serif' },
  { family: 'Tinos', category: 'sans-serif' },
  { family: 'Ultra', category: 'sans-serif' },
  { family: 'Varela', category: 'sans-serif' },
  { family: 'Viga', category: 'sans-serif' },
  { family: 'Yanone Kaffeesatz', category: 'sans-serif' },
  { family: 'Yrsa', category: 'sans-serif' },

  // SERIF
  { family: 'Playfair Display', category: 'serif' },
  { family: 'Merriweather', category: 'serif' },
  { family: 'Lora', category: 'serif' },
  { family: 'Noto Serif', category: 'serif' },
  { family: 'PT Serif', category: 'serif' },
  { family: 'Source Serif Pro', category: 'serif' },
  { family: 'Libre Baskerville', category: 'serif' },
  { family: 'Crimson Text', category: 'serif' },
  { family: 'EB Garamond', category: 'serif' },
  { family: 'Bodoni Moda', category: 'serif' },
  { family: 'Cormorant Garamond', category: 'serif' },
  { family: 'Spectral', category: 'serif' },
  { family: 'IBM Plex Serif', category: 'serif' },
  { family: 'Vollkorn', category: 'serif' },
  { family: 'Zilla Slab', category: 'serif' },
  { family: 'Faustina', category: 'serif' },
  { family: 'Volkhov', category: 'serif' },
  { family: 'Neuton', category: 'serif' },
  { family: 'Alegreya', category: 'serif' },
  { family: 'Cardo', category: 'serif' },
  { family: 'Cormorant', category: 'serif' },
  { family: 'Gelasio', category: 'serif' },
  { family: 'Bitter', category: 'serif' },
  { family: 'Anonymous Pro', category: 'serif' },
  { family: 'Kreon', category: 'serif' },
  { family: 'Sanchez', category: 'serif' },
  { family: 'Arvo', category: 'serif' },
  { family: 'Fira Sans', category: 'serif' },
  { family: 'Old Standard TT', category: 'serif' },
  { family: 'Alegreya Sans', category: 'serif' },
  { family: 'Prata', category: 'serif' },
  { family: 'Philosopher', category: 'serif' },
  { family: 'Rufina', category: 'serif' },
  { family: 'Gotu', category: 'serif' },
  { family: 'Abril Fatface', category: 'serif' },
  { family: 'Adamina', category: 'serif' },
  { family: 'Aleo', category: 'serif' },
  { family: 'Amiri', category: 'serif' },
  { family: 'Annie Use Your Telescope', category: 'serif' },
  { family: 'Arapey', category: 'serif' },
  { family: 'Arizonia', category: 'serif' },
  { family: 'Armata', category: 'serif' },
  { family: 'Athiti', category: 'serif' },
  { family: 'Average', category: 'serif' },
  { family: 'Average Sans', category: 'serif' },
  { family: 'B612', category: 'serif' },
  { family: 'Bebas Neue', category: 'serif' },
  { family: 'BenchNine', category: 'serif' },
  { family: 'Bentham', category: 'serif' },
  { family: 'BioRhyme', category: 'serif' },
  { family: 'Bonbon', category: 'serif' },
  { family: 'Brawler', category: 'serif' },
  { family: 'Bree Serif', category: 'serif' },
  { family: 'Brygada 1918', category: 'serif' },
  { family: 'Cabin', category: 'serif' },
  { family: 'Cagliostro', category: 'serif' },
  { family: 'Caudex', category: 'serif' },
  { family: 'Changa', category: 'serif' },
  { family: 'Charm', category: 'serif' },
  { family: 'Charmonman', category: 'serif' },
  { family: 'Chathura', category: 'serif' },
  { family: 'Chau Philomene One', category: 'serif' },
  { family: 'Chela One', category: 'serif' },
  { family: 'Chenla', category: 'serif' },
  { family: 'Cinzel', category: 'serif' },
  { family: 'Cinzel Decorative', category: 'serif' },
  { family: 'Commissioner', category: 'serif' },
  { family: 'Condiment', category: 'serif' },
  { family: 'Content', category: 'serif' },
  { family: 'Contrail One', category: 'serif' },
  { family: 'Copse', category: 'serif' },
  { family: 'Corben', category: 'serif' },
  { family: 'Cormorant Infant', category: 'serif' },
  { family: 'Cormorant SC', category: 'serif' },
  { family: 'Cormorant Unicase', category: 'serif' },
  { family: 'Courgette', category: 'serif' },
  { family: 'Cousine', category: 'serif' },
  { family: 'Cuprum', category: 'serif' },
  { family: 'Damion', category: 'serif' },
  { family: 'David Libre', category: 'serif' },
  { family: 'Dekko', category: 'serif' },
  { family: 'Delius', category: 'serif' },
  { family: 'Delius Swash Caps', category: 'serif' },
  { family: 'Della Respira', category: 'serif' },
  { family: 'Denk One', category: 'serif' },
  { family: 'Devonshire', category: 'serif' },
  { family: 'Didact Gothic', category: 'serif' },
  { family: 'Diplomata', category: 'serif' },
  { family: 'Diplomata SC', category: 'serif' },
  { family: 'Do Hyeon', category: 'serif' },
  { family: 'Domine', category: 'serif' },
  { family: 'Donegal One', category: 'serif' },
  { family: 'Dorsa', category: 'serif' },
  { family: 'Dosis', category: 'serif' },
  { family: 'DynaPuff', category: 'serif' },
  { family: 'EB Garamond', category: 'serif' },
  { family: 'Economica', category: 'serif' },
  { family: 'Eczar', category: 'serif' },
  { family: 'El Messiri', category: 'serif' },
  { family: 'Electrolize', category: 'serif' },
  { family: 'Emilys Candy', category: 'serif' },
  { family: 'Englebert', category: 'serif' },
  { family: 'Enriqueta', category: 'serif' },
  { family: 'Esteban', category: 'serif' },
  { family: 'Euphoria Script', category: 'serif' },
  { family: 'Ewert', category: 'serif' },
  { family: 'Expletus Sans', category: 'serif' },
  { family: 'Fahkwang', category: 'serif' },
  { family: 'Fanwood Text', category: 'serif' },
  { family: 'Farro', category: 'serif' },
  { family: 'Federant', category: 'serif' },
  { family: 'Federo', category: 'serif' },
  { family: 'Felipa', category: 'serif' },
  { family: 'Fenix', category: 'serif' },
  { family: 'Festive', category: 'serif' },
  { family: 'Finger Paint', category: 'serif' },
  { family: 'Fjalla One', category: 'serif' },
  { family: 'Fjord One', category: 'serif' },
  { family: 'Flamenco', category: 'serif' },
  { family: 'Flavors', category: 'serif' },
  { family: 'Fondamento', category: 'serif' },
  { family: 'Fontdiner Swanky', category: 'serif' },
  { family: 'Forum', category: 'serif' },
  { family: 'Francois One', category: 'serif' },
  { family: 'Frank Ruhl Libre', category: 'serif' },
  { family: 'Fraunces', category: 'serif' },
  { family: 'Fredoka One', category: 'serif' },
  { family: 'Freehand', category: 'serif' },
  { family: 'Fredericka the Great', category: 'serif' },
  { family: 'Fredoka', category: 'serif' },
  { family: 'Fresca', category: 'serif' },
  { family: 'Frijole', category: 'serif' },
  { family: 'Gabriela', category: 'serif' },
  { family: 'Gaegu', category: 'serif' },
  { family: 'Gafata', category: 'serif' },
  { family: 'Galada', category: 'serif' },
  { family: 'Galdeano', category: 'serif' },
  { family: 'Galindo', category: 'serif' },
  { family: 'Gamja Flower', category: 'serif' },
  { family: 'Gayathri', category: 'serif' },
  { family: 'Gelasio', category: 'serif' },

  // DISPLAY
  { family: 'Lobster', category: 'display' },
  { family: 'Bangers', category: 'display' },
  { family: 'Press Start 2P', category: 'display' },
  { family: 'Pacifico', category: 'display' },
  { family: 'Righteous', category: 'display' },
  { family: 'Bebas Neue', category: 'display' },
  { family: 'Shadows Into Light', category: 'display' },
  { family: 'Architects Daughter', category: 'display' },
  { family: 'Indie Flower', category: 'display' },
  { family: 'Luckiest Guy', category: 'display' },
  { family: 'Permanent Marker', category: 'display' },
  { family: 'Satisfy', category: 'display' },
  { family: 'Gloria Hallelujah', category: 'display' },
  { family: 'Fredoka One', category: 'display' },
  { family: 'Creepster', category: 'display' },
  { family: 'Covered By Your Grace', category: 'display' },
  { family: 'Chewy', category: 'display' },
  { family: 'Bree Serif', category: 'display' },
  { family: 'Freckle Face', category: 'display' },
  { family: 'Rock Salt', category: 'display' },
  { family: 'Wendy One', category: 'display' },
  { family: 'Reenie Beanie', category: 'display' },
  { family: 'Shrikhand', category: 'display' },
  { family: 'Abril Fatface', category: 'display' },
  { family: 'Anton', category: 'display' },
  { family: 'Passion One', category: 'display' },
  { family: 'Cherry Cream Soda', category: 'display' },
  { family: 'Kaushan Script', category: 'display' },
  { family: 'Gochi Hand', category: 'display' },
  { family: 'Handlee', category: 'display' },
  { family: 'Coming Soon', category: 'display' },
  { family: 'Kalam', category: 'display' },
  { family: 'Delius', category: 'display' },
  { family: 'Titan One', category: 'display' },
  { family: 'Sacramento', category: 'display' },
  { family: 'Homemade Apple', category: 'display' },
  { family: 'Cedarville Cursive', category: 'display' },
  { family: 'Pangolin', category: 'display' },
  { family: 'Courgette', category: 'display' },
  { family: 'Sancreek', category: 'display' },
  { family: 'Bungee', category: 'display' },
  { family: 'Finger Paint', category: 'display' },
  { family: 'Bubblegum Sans', category: 'display' },
  { family: 'Snowburst One', category: 'display' },
  { family: 'Eater', category: 'display' },
  { family: 'Black Ops One', category: 'display' },
  { family: 'Bungee Shade', category: 'display' },
  { family: 'Graduate', category: 'display' },
  { family: 'Fontdiner Swanky', category: 'display' },
  { family: 'Butcherman', category: 'display' },
  { family: 'Limelight', category: 'display' },
  { family: 'Modak', category: 'display' },
  { family: 'Metal Mania', category: 'display' },
  { family: 'Nosifer', category: 'display' },
  { family: 'Playball', category: 'display' },
  { family: 'Akronim', category: 'display' },
  { family: 'Aladin', category: 'display' },
  { family: 'Aldrich', category: 'display' },
  { family: 'Allan', category: 'display' },
  { family: 'Allerta', category: 'display' },
  { family: 'Allerta Stencil', category: 'display' },
  { family: 'Amarante', category: 'display' },
  { family: 'Amatic SC', category: 'display' },
  { family: 'Amita', category: 'display' },
  { family: 'Anaheim', category: 'display' },
  { family: 'Andika', category: 'display' },
  { family: 'Angkor', category: 'display' },
  { family: 'Annie Use Your Telescope', category: 'display' },
  { family: 'Anonymous Pro', category: 'display' },
  { family: 'Antic', category: 'display' },
  { family: 'Antic Slab', category: 'display' },
  { family: 'Arapey', category: 'display' },
  { family: 'Arbutus', category: 'display' },
  { family: 'Arbutus Slab', category: 'display' },
  { family: 'Architects Daughter', category: 'display' },
  { family: 'Archivo', category: 'display' },
  { family: 'Archivo Black', category: 'display' },
  { family: 'Archivo Narrow', category: 'display' },
  { family: 'Aref Ruqaa', category: 'display' },
  { family: 'Arima Madurai', category: 'display' },
  { family: 'Armata', category: 'display' },
  { family: 'Arsenal', category: 'display' },
  { family: 'Artifika', category: 'display' },
  { family: 'Arvo', category: 'display' },
  { family: 'Arya', category: 'display' },
  { family: 'Asap', category: 'display' },
  { family: 'Asap Condensed', category: 'display' },
  { family: 'Asset', category: 'display' },
  { family: 'Assistant', category: 'display' },
  { family: 'Astloch', category: 'display' },
  { family: 'Asul', category: 'display' },
  { family: 'Athiti', category: 'display' },
  { family: 'Atma', category: 'display' },
  { family: 'Atomic Age', category: 'display' },
  { family: 'Aubrey', category: 'display' },
  { family: 'Audiowide', category: 'display' },
  { family: 'Autour One', category: 'display' },
  { family: 'Average', category: 'display' },
  { family: 'Average Sans', category: 'display' },
  { family: 'B612', category: 'display' },
  { family: 'Bangers', category: 'display' },
  { family: 'Barrio', category: 'display' },
  { family: 'Basic', category: 'display' },
  { family: 'Battambang', category: 'display' },
  { family: 'Baumans', category: 'display' },
  { family: 'Bayon', category: 'display' },
  { family: 'Be Vietnam Pro', category: 'display' },
  { family: 'Belleza', category: 'display' },
  { family: 'BenchNine', category: 'display' },
  { family: 'Bentham', category: 'display' },
  { family: 'Berkshire Swash', category: 'display' },
  { family: 'Beth Ellen', category: 'display' },
  { family: 'Bevan', category: 'display' },
  { family: 'Big Shoulders Display', category: 'display' },
  { family: 'Big Shoulders Text', category: 'display' },
  { family: 'Bigelow Rules', category: 'display' },
  { family: 'Bigshot One', category: 'display' },
  { family: 'Bilbo', category: 'display' },
  { family: 'Bilbo Swash Caps', category: 'display' },
  { family: 'BioRhyme', category: 'display' },
  { family: 'BioRhyme Expanded', category: 'display' },
  { family: 'Bitter', category: 'display' },
  { family: 'Black And White Picture', category: 'display' },
  { family: 'Black Ops One', category: 'display' },
  { family: 'Bokor', category: 'display' },
  { family: 'Bombarama', category: 'display' },
  { family: 'Bowlby One', category: 'display' },
  { family: 'Bowlby One SC', category: 'display' },
  { family: 'Brawler', category: 'display' },
  { family: 'Bree Serif', category: 'display' },
  { family: 'Brygada 1918', category: 'display' },
  { family: 'Buda', category: 'display' },
  { family: 'Buenard', category: 'display' },
  { family: 'Bungee', category: 'display' },
  { family: 'Bungee Hairline', category: 'display' },
  { family: 'Bungee Inline', category: 'display' },
  { family: 'Bungee Outline', category: 'display' },
  { family: 'Bungee Shade', category: 'display' },
  { family: 'Butcherman', category: 'display' },
  { family: 'Butterfly Kids', category: 'display' },
  { family: 'Cabin', category: 'display' },
  { family: 'Cabin Condensed', category: 'display' },
  { family: 'Cabin Sketch', category: 'display' },
  { family: 'Caesar Dressing', category: 'display' },
  { family: 'Cagliostro', category: 'display' },
  { family: 'Cairo', category: 'display' },
  { family: 'Calligraffitti', category: 'display' },
  { family: 'Cambay', category: 'display' },
  { family: 'Cambo', category: 'display' },
  { family: 'Candal', category: 'display' },
  { family: 'Cantarell', category: 'display' },
  { family: 'Cantata One', category: 'display' },
  { family: 'Cantora One', category: 'display' },
  { family: 'Capriola', category: 'display' },
  { family: 'Cardo', category: 'display' },
  { family: 'Carme', category: 'display' },
  { family: 'Carrois Gothic', category: 'display' },
  { family: 'Carrois Gothic SC', category: 'display' },
  { family: 'Carter One', category: 'display' },
  { family: 'Castoro', category: 'display' },
  { family: 'Caudex', category: 'display' },
  { family: 'Caveat', category: 'display' },
  { family: 'Caveat Brush', category: 'display' },
  { family: 'Cedarville Cursive', category: 'display' },
  { family: 'Ceviche One', category: 'display' },
  { family: 'Chakra Petch', category: 'display' },
  { family: 'Changa', category: 'display' },
  { family: 'Chango', category: 'display' },
  { family: 'Charis SIL', category: 'display' },
  { family: 'Charm', category: 'display' },
  { family: 'Charmonman', category: 'display' },
  { family: 'Chathura', category: 'display' },
  { family: 'Chau Philomene One', category: 'display' },
  { family: 'Chela One', category: 'display' },
  { family: 'Chelsea Market', category: 'display' },
  { family: 'Chenla', category: 'display' },
  { family: 'Cherry Cream Soda', category: 'display' },
  { family: 'Cherry Swash', category: 'display' },
  { family: 'Chewy', category: 'display' },
  { family: 'Chicle', category: 'display' },
  { family: 'Chivo', category: 'display' },
  { family: 'Chonburi', category: 'display' },
  { family: 'Cinzel', category: 'display' },
  { family: 'Cinzel Decorative', category: 'display' },
  { family: 'Clicker Script', category: 'display' },
  { family: 'Coda', category: 'display' },
  { family: 'Coda Caption', category: 'display' },
  { family: 'Codystar', category: 'display' },
  { family: 'Combo', category: 'display' },
  { family: 'Comfortaa', category: 'display' },
  { family: 'Comic Neue', category: 'display' },
  { family: 'Condiment', category: 'display' },
  { family: 'Content', category: 'display' },
  { family: 'Contrail One', category: 'display' },
  { family: 'Convergence', category: 'display' },
  { family: 'Cookie', category: 'display' },
  { family: 'Copse', category: 'display' },
  { family: 'Corben', category: 'display' },
  { family: 'Corinthia', category: 'display' },
  { family: 'Cormorant', category: 'display' },
  { family: 'Cormorant Garamond', category: 'display' },
  { family: 'Cormorant Infant', category: 'display' },
  { family: 'Cormorant SC', category: 'display' },
  { family: 'Cormorant Unicase', category: 'display' },
  { family: 'Courgette', category: 'display' },
  { family: 'Courier Prime', category: 'display' },
  { family: 'Cousine', category: 'display' },
  { family: 'Coustard', category: 'display' },
  { family: 'Covered By Your Grace', category: 'display' },
  { family: 'Crafty Girls', category: 'display' },
  { family: 'Creepster', category: 'display' },
  { family: 'Crete Round', category: 'display' },
  { family: 'Crimson Pro', category: 'display' },
  { family: 'Crimson Text', category: 'display' },
  { family: 'Croissant One', category: 'display' },
  { family: 'Crushed', category: 'display' },
  { family: 'Cuprum', category: 'display' },
  { family: 'Cute Font', category: 'display' },
  { family: 'Cutive', category: 'display' },
  { family: 'Cutive Mono', category: 'display' },

  // HANDWRITING
  { family: 'Dancing Script', category: 'handwriting' },
  { family: 'Caveat', category: 'handwriting' },
  { family: 'Great Vibes', category: 'handwriting' },
  { family: 'Sacramento', category: 'handwriting' },
  { family: 'Alex Brush', category: 'handwriting' },
  { family: 'Allura', category: 'handwriting' },
  { family: 'Pinyon Script', category: 'handwriting' },
  { family: 'Tangerine', category: 'handwriting' },
  { family: 'Parisienne', category: 'handwriting' },
  { family: 'La Belle Aurore', category: 'handwriting' },
  { family: 'Monsieur La Doulaise', category: 'handwriting' },
  { family: 'Herr Von Muellerhoff', category: 'handwriting' },
  { family: 'Milonga', category: 'handwriting' },
  { family: 'Pattaya', category: 'handwriting' },
  { family: 'Redressed', category: 'handwriting' },
  { family: 'Marck Script', category: 'handwriting' },
  { family: 'Quintessential', category: 'handwriting' },
  { family: 'Petit Formal Script', category: 'handwriting' },
  { family: 'Mr Dafoe', category: 'handwriting' },
  { family: 'Mrs Saint Delafield', category: 'handwriting' },
  { family: 'Yesteryear', category: 'handwriting' },
  { family: 'Jim Nightshade', category: 'handwriting' },
  { family: 'Kristi', category: 'handwriting' },
  { family: 'Mrs Sheppards', category: 'handwriting' },
  { family: 'Yellowtail', category: 'handwriting' },
  { family: 'Meddon', category: 'handwriting' },
  { family: 'Zeyada', category: 'handwriting' },
  { family: 'Devonshire', category: 'handwriting' },
  { family: 'Italianno', category: 'handwriting' },
  { family: 'Rouge Script', category: 'handwriting' },
  { family: 'Paprika', category: 'handwriting' },
  { family: 'Nanum Pen Script', category: 'handwriting' },
  { family: 'Stalemate', category: 'handwriting' },
  { family: 'Englebert', category: 'handwriting' },
  { family: 'Cedarville Cursive', category: 'handwriting' },
  { family: 'Alice', category: 'handwriting' },
  { family: 'Amatic SC', category: 'handwriting' },
  { family: 'Beth Ellen', category: 'handwriting' },
  { family: 'Bilbo', category: 'handwriting' },
  { family: 'Bilbo Swash Caps', category: 'handwriting' },
  { family: 'Bungalows', category: 'handwriting' },
  { family: 'Calligraffitti', category: 'handwriting' },
  { family: 'Caveat Brush', category: 'handwriting' },
  { family: 'Charmonman', category: 'handwriting' },
  { family: 'Clicker Script', category: 'handwriting' },
  { family: 'Cookie', category: 'handwriting' },
  { family: 'Cormorant Garamond', category: 'handwriting' },
  { family: 'Dekko', category: 'handwriting' },
  { family: 'Dr Sugiyama', category: 'handwriting' },
  { family: 'Euphoria Script', category: 'handwriting' },
  { family: 'Felipa', category: 'handwriting' },
  { family: 'Flamenco', category: 'handwriting' },
  { family: 'Fontdiner Swanky', category: 'handwriting' },
  { family: 'Gochi Hand', category: 'handwriting' },
  { family: 'Gorditas', category: 'handwriting' },
  { family: 'Great Vibes', category: 'handwriting' },
  { family: 'Gwendolyn', category: 'handwriting' },
  { family: 'Herr Von Muellerhoff', category: 'handwriting' },
  { family: 'Hi Melody', category: 'handwriting' },
  { family: 'Hurricane', category: 'handwriting' },
  { family: 'Indie Flower', category: 'handwriting' },
  { family: 'Italianno', category: 'handwriting' },
  { family: 'Jim Nightshade', category: 'handwriting' },
  { family: 'Kalam', category: 'handwriting' },
  { family: 'Kaushan Script', category: 'handwriting' },
  { family: 'Kavivanar', category: 'handwriting' },
  { family: 'Kavoon', category: 'handwriting' },
  { family: 'Kenia', category: 'handwriting' },
  { family: 'Klee One', category: 'handwriting' },
  { family: 'Knewave', category: 'handwriting' },
  { family: 'Lemon', category: 'handwriting' },
  { family: 'Liu Jian Mao Cao', category: 'handwriting' },
  { family: 'Long Cang', category: 'handwriting' },
  { family: 'Lovelo', category: 'handwriting' },
  { family: 'Lovers Quarrel', category: 'handwriting' },
  { family: 'Ma Shan Zheng', category: 'handwriting' },
  { family: 'Mali', category: 'handwriting' },
  { family: 'Marck Script', category: 'handwriting' },
  { family: 'Meadowbrook', category: 'handwriting' },
  { family: 'Meddon', category: 'handwriting' },
  { family: 'MedievalSharp', category: 'handwriting' },
  { family: 'Monsieur La Doulaise', category: 'handwriting' },
  { family: 'Montez', category: 'handwriting' },
  { family: 'Mountains of Christmas', category: 'handwriting' },
  { family: 'Mr Bedfort', category: 'handwriting' },
  { family: 'Mr Dafoe', category: 'handwriting' },
  { family: 'Mrs Saint Delafield', category: 'handwriting' },
  { family: 'Mrs Sheppards', category: 'handwriting' },
  { family: 'Nanum Brush Script', category: 'handwriting' },
  { family: 'Nanum Pen Script', category: 'handwriting' },
  { family: 'Neucha', category: 'handwriting' },
  { family: 'Neuton', category: 'handwriting' },
  { family: 'Nothing You Could Do', category: 'handwriting' },
  { family: 'Over the Rainbow', category: 'handwriting' },
  { family: 'Pangolin', category: 'handwriting' },
  { family: 'Patrick Hand', category: 'handwriting' },
  { family: 'Peace Sans', category: 'handwriting' },
  { family: 'Permanent Marker', category: 'handwriting' },
  { family: 'Petit Formal Script', category: 'handwriting' },
  { family: 'Pinyon Script', category: 'handwriting' },
  { family: 'Praise', category: 'handwriting' },
  { family: 'Press Start 2P', category: 'handwriting' },
  { family: 'Princess Sofia', category: 'handwriting' },
  { family: 'Quintessential', category: 'handwriting' },
  { family: 'Qwigley', category: 'handwriting' },
  { family: 'Redressed', category: 'handwriting' },
  { family: 'Reenie Beanie', category: 'handwriting' },
  { family: 'Rochester', category: 'handwriting' },
  { family: 'Rokkitt', category: 'handwriting' },
  { family: 'Rouge Script', category: 'handwriting' },
  { family: 'Ruthie', category: 'handwriting' },
  { family: 'Sacramento', category: 'handwriting' },
  { family: 'Sail', category: 'handwriting' },
  { family: 'Salsa', category: 'handwriting' },
  { family: 'Scheherazade New', category: 'handwriting' },
  { family: 'Schoolbell', category: 'handwriting' },
  { family: 'Sedgwick Ave', category: 'handwriting' },
  { family: 'Sedgwick Ave Display', category: 'handwriting' },
  { family: 'Shadows Into Light', category: 'handwriting' },
  { family: 'Shadows Into Light Two', category: 'handwriting' },
  { family: 'Shanti', category: 'handwriting' },
  { family: 'Short Stack', category: 'handwriting' },
  { family: 'Shrikhand', category: 'handwriting' },
  { family: 'Smythe', category: 'handwriting' },
  { family: 'Sniglet', category: 'handwriting' },
  { family: 'Snippet', category: 'handwriting' },
  { family: 'Snowburst One', category: 'handwriting' },
  { family: 'Sofia', category: 'handwriting' },
  { family: 'Sofia Sans Condensed', category: 'handwriting' },
  { family: 'Sonsie One', category: 'handwriting' },
  { family: 'Sorts Mill Goudy', category: 'handwriting' },
  { family: 'Stalemate', category: 'handwriting' },
  { family: 'Stint Ultra Condensed', category: 'handwriting' },
  { family: 'Stint Ultra Expanded', category: 'handwriting' },
  { family: 'Sue Ellen Francisco', category: 'handwriting' },
  { family: 'Sunshiney', category: 'handwriting' },
  { family: 'Supermercado One', category: 'handwriting' },
  { family: 'Swanky and Moo Moo', category: 'handwriting' },
  { family: 'Tangerine', category: 'handwriting' },
  { family: 'Tiempo', category: 'handwriting' },
  { family: 'Tillana', category: 'handwriting' },
  { family: 'Tulpen One', category: 'handwriting' },
  { family: 'Uncial Antiqua', category: 'handwriting' },
  { family: 'Waiting for the Sunrise', category: 'handwriting' },
  { family: 'Waterfall', category: 'handwriting' },
  { family: 'Water Brush', category: 'handwriting' },
  { family: 'Yeon Sung', category: 'handwriting' },
  { family: 'Yesteryear', category: 'handwriting' },
  { family: 'Yuji Hentaigana Akari', category: 'handwriting' },
  { family: 'Yuji Syuku', category: 'handwriting' },
  { family: 'Zeyada', category: 'handwriting' },
  { family: 'Zhi Mang Xing', category: 'handwriting' },

  // MONOSPACE
  { family: 'Roboto Mono', category: 'monospace' },
  { family: 'Fira Code', category: 'monospace' },
  { family: 'Source Code Pro', category: 'monospace' },
  { family: 'IBM Plex Mono', category: 'monospace' },
  { family: 'JetBrains Mono', category: 'monospace' },
  { family: 'Ubuntu Mono', category: 'monospace' },
  { family: 'Inconsolata', category: 'monospace' },
  { family: 'Cousine', category: 'monospace' },
  { family: 'VT323', category: 'monospace' },
  { family: 'Anonymous Pro', category: 'monospace' },
  { family: 'Space Mono', category: 'monospace' },
  { family: 'Overpass Mono', category: 'monospace' },
  { family: 'Nanum Gothic Coding', category: 'monospace' },
  { family: 'Fira Mono', category: 'monospace' },
  { family: 'Nova Mono', category: 'monospace' },
  { family: 'Major Mono Display', category: 'monospace' },
  { family: 'Mukta', category: 'monospace' },
  { family: 'B612 Mono', category: 'monospace' },
  { family: 'Sarina Mono', category: 'monospace' },
  { family: 'Lekton', category: 'monospace' },
  { family: 'Share Tech Mono', category: 'monospace' },
  { family: 'Nova Square', category: 'monospace' },
  { family: 'Aldrich', category: 'monospace' },
  { family: 'Orbitron', category: 'monospace' },
  { family: 'Electrolize', category: 'monospace' },
  { family: 'Saira Condensed', category: 'monospace' },
  { family: 'Michroma', category: 'monospace' },
  { family: 'Teko', category: 'monospace' },
  { family: 'Cutive Mono', category: 'monospace' },
  { family: 'Homenaje', category: 'monospace' },
  { family: 'DM Mono', category: 'monospace' },
  { family: 'Noto Sans Mono', category: 'monospace' },
  { family: 'Enriqueta', category: 'monospace' },
  { family: 'Gorditas', category: 'monospace' },
  { family: 'Imbue', category: 'monospace' },
  { family: 'Kdam Thmor Pro', category: 'monospace' },
  { family: 'Maitree', category: 'monospace' },
  { family: 'Manuale', category: 'monospace' },
  { family: 'Martel', category: 'monospace' },
  { family: 'Martian Mono', category: 'monospace' },
  { family: 'Monofett', category: 'monospace' },
  { family: 'Monoton', category: 'monospace' },
  { family: 'Mukta Mahee', category: 'monospace' },
  { family: 'Nanum Myeongjo', category: 'monospace' },
  { family: 'Nerko One', category: 'monospace' },
  { family: 'Newsreader', category: 'monospace' },
  { family: 'Nixie One', category: 'monospace' },
  { family: 'Noisetown', category: 'monospace' },
  { family: 'Nokora', category: 'monospace' },
  { family: 'Noto Sans Arabic', category: 'monospace' },
  { family: 'Noto Sans Armenian', category: 'monospace' },
  { family: 'Noto Sans Bengali', category: 'monospace' },
  { family: 'Noto Sans Georgian', category: 'monospace' },
  { family: 'Noto Sans Hebrew', category: 'monospace' },
  { family: 'Noto Sans Kannada', category: 'monospace' },
  { family: 'Noto Sans Khmer', category: 'monospace' },
  { family: 'Noto Sans Lao', category: 'monospace' },
  { family: 'Noto Sans Malayalam', category: 'monospace' },
  { family: 'Noto Sans Myanmar', category: 'monospace' },
  { family: 'Noto Sans Oriya', category: 'monospace' },
  { family: 'Noto Sans Tamil', category: 'monospace' },
  { family: 'Noto Sans Telugu', category: 'monospace' },
  { family: 'Noto Sans Thai', category: 'monospace' },
  { family: 'Noto Serif', category: 'monospace' },
  { family: 'Noto Serif Display', category: 'monospace' },
  { family: 'Nova Cut', category: 'monospace' },
  { family: 'Nova Flat', category: 'monospace' },
  { family: 'Nova Oval', category: 'monospace' },
  { family: 'Nova Round', category: 'monospace' },
  { family: 'Nova Script', category: 'monospace' },
  { family: 'Nova Slim', category: 'monospace' },
  { family: 'Numans', category: 'monospace' },
  { family: 'Nunito', category: 'monospace' },
  { family: 'Odor Mean Chey', category: 'monospace' },
  { family: 'Offside', category: 'monospace' },
  { family: 'Old Standard TT', category: 'monospace' },
  { family: 'Oldenburg', category: 'monospace' },
  { family: 'Oleo Script', category: 'monospace' },
  { family: 'Oleo Script Swash Caps', category: 'monospace' },
  { family: 'Open Sans', category: 'monospace' },
  { family: 'Oranienbaum', category: 'monospace' },
  { family: 'Orbitron', category: 'monospace' },
  { family: 'Oregano', category: 'monospace' },
  { family: 'Orienta', category: 'monospace' },
  { family: 'Original Surfer', category: 'monospace' },
  { family: 'Oswald', category: 'monospace' },
  { family: 'Overlock', category: 'monospace' },
  { family: 'Overlock SC', category: 'monospace' },
  { family: 'Overpass', category: 'monospace' },
  { family: 'Overpass Mono', category: 'monospace' },
  { family: 'Ovo', category: 'monospace' },
  { family: 'Oxygen Mono', category: 'monospace' },
  { family: 'Pacifico', category: 'monospace' },
  { family: 'Padauk', category: 'monospace' },
  { family: 'Palanquin', category: 'monospace' },
  { family: 'Palanquin Dark', category: 'monospace' },
  { family: 'Pangolin', category: 'monospace' },
  { family: 'Paprika', category: 'monospace' },
  { family: 'Parisienne', category: 'monospace' },
  { family: 'Passero One', category: 'monospace' },
  { family: 'Passion One', category: 'monospace' },
  { family: 'Pathway Gothic One', category: 'monospace' },
  { family: 'Patrick Hand', category: 'monospace' },
  { family: 'Patua One', category: 'monospace' },
  { family: 'Pavanam', category: 'monospace' },
  { family: 'Paytone One', category: 'monospace' },
  { family: 'Peddana', category: 'monospace' },
  { family: 'Peralta', category: 'monospace' },
  { family: 'Permanent Marker', category: 'monospace' },
  { family: 'Petit Formal Script', category: 'monospace' },
  { family: 'Petrona', category: 'monospace' },
  { family: 'Philosopher', category: 'monospace' },
  { family: 'Piedra', category: 'monospace' },
  { family: 'Pinyon Script', category: 'monospace' },
  { family: 'Pirata One', category: 'monospace' },
  { family: 'Plaster', category: 'monospace' },
  { family: 'Play', category: 'monospace' },
  { family: 'Playball', category: 'monospace' },
  { family: 'Playfair Display', category: 'monospace' },
  { family: 'Playfair Display SC', category: 'monospace' },
  { family: 'Podkova', category: 'monospace' },
  { family: 'Poets One', category: 'monospace' },
  { family: 'Poiret One', category: 'monospace' },
  { family: 'Poller One', category: 'monospace' },
  { family: 'Poly', category: 'monospace' },
  { family: 'Pompiere', category: 'monospace' },
  { family: 'Pontano Sans', category: 'monospace' },
  { family: 'Poor Story', category: 'monospace' },
  { family: 'Poppins', category: 'monospace' },
  { family: 'Port Lligat Sans', category: 'monospace' },
  { family: 'Port Lligat Slab', category: 'monospace' },
  { family: 'Pragati Narrow', category: 'monospace' },
  { family: 'Prata', category: 'monospace' },
  { family: 'Preahvihear', category: 'monospace' },
  { family: 'Press Start 2P', category: 'monospace' },
  { family: 'Pridi', category: 'monospace' },
  { family: 'Princess Sofia', category: 'monospace' },
  { family: 'Prociono', category: 'monospace' },
  { family: 'Prompt', category: 'monospace' },
  { family: 'Prosto One', category: 'monospace' },
  { family: 'Proza Libre', category: 'monospace' },
  { family: 'Pt Sans', category: 'monospace' },
  { family: 'Pt Sans Narrow', category: 'monospace' },
  { family: 'Public Sans', category: 'monospace' },
  { family: 'Puritan', category: 'monospace' },
  { family: 'Purple Purse', category: 'monospace' },
  { family: 'Quando', category: 'monospace' },
  { family: 'Quantico', category: 'monospace' },
  { family: 'Quattrocento', category: 'monospace' },
  { family: 'Quattrocento Sans', category: 'monospace' },
  { family: 'Questrial', category: 'monospace' },
  { family: 'Quicksand', category: 'monospace' },
  { family: 'Quintessential', category: 'monospace' },
  { family: 'Qwigley', category: 'monospace' },
  { family: 'Racing Sans One', category: 'monospace' },
  { family: 'Radley', category: 'monospace' },
  { family: 'Rajdhani', category: 'monospace' },
  { family: 'Rakkas', category: 'monospace' },
  { family: 'Raleway', category: 'monospace' },
  { family: 'Raleway Dots', category: 'monospace' },
  { family: 'Ramabhadra', category: 'monospace' },
  { family: 'Ramaraja', category: 'monospace' },
  { family: 'Rambla', category: 'monospace' },
  { family: 'Rammetto One', category: 'monospace' },
  { family: 'Ranchers', category: 'monospace' },
  { family: 'Rancho', category: 'monospace' },
  { family: 'Ranga', category: 'monospace' },
  { family: 'Rasa', category: 'monospace' },
  { family: 'Rationale', category: 'monospace' },
  { family: 'Ravi Prakash', category: 'monospace' },
  { family: 'Red Hat Display', category: 'monospace' },
  { family: 'Red Hat Mono', category: 'monospace' },
  { family: 'Red Rose', category: 'monospace' },
  { family: 'Redressed', category: 'monospace' },
  { family: 'Reem Kufi', category: 'monospace' },
  { family: 'Reenie Beanie', category: 'monospace' },
  { family: 'Reenie Beanie', category: 'monospace' },
  { family: 'Revalia', category: 'monospace' },
  { family: 'Rhodium Libre', category: 'monospace' },
  { family: 'Ribeye', category: 'monospace' },
  { family: 'Ribeye Marrow', category: 'monospace' },
  { family: 'Righteous', category: 'monospace' },
  { family: 'Risque', category: 'monospace' },
  { family: 'Roboto', category: 'monospace' },
  { family: 'Roboto Condensed', category: 'monospace' },
  { family: 'Roboto Mono', category: 'monospace' },
  { family: 'Roboto Slab', category: 'monospace' },
  { family: 'Rochester', category: 'monospace' },
  { family: 'Rock Salt', category: 'monospace' },
  { family: 'Rokkitt', category: 'monospace' },
  { family: 'Romanesco', category: 'monospace' },
  { family: 'Ropa Sans', category: 'monospace' },
  { family: 'Rosario', category: 'monospace' },
  { family: 'Rosarivo', category: 'monospace' },
  { family: 'Rouge Script', category: 'monospace' },
  { family: 'Rowdies', category: 'monospace' },
  { family: 'Rozha One', category: 'monospace' },
  { family: 'Rubik', category: 'monospace' },
  { family: 'Rubik Beastly', category: 'monospace' },
  { family: 'Rubik Mono One', category: 'monospace' },
  { family: 'Ruda', category: 'monospace' },
  { family: 'Rufina', category: 'monospace' },
  { family: 'Ruge Boogie', category: 'monospace' },
  { family: 'Ruluko', category: 'monospace' },
  { family: 'Rum Raisin', category: 'monospace' },
  { family: 'Ruslan Display', category: 'monospace' },
  { family: 'Russo One', category: 'monospace' },
  { family: 'Ruthie', category: 'monospace' },
  { family: 'Rye', category: 'monospace' },
  { family: 'Sacramento', category: 'monospace' },
  { family: 'Sahitya', category: 'monospace' },
  { family: 'Sail', category: 'monospace' },
  { family: 'Saira', category: 'monospace' },
  { family: 'Saira Condensed', category: 'monospace' },
  { family: 'Saira Extra Condensed', category: 'monospace' },
  { family: 'Saira Semi Condensed', category: 'monospace' },
  { family: 'Saira Stencil One', category: 'monospace' },
  { family: 'Salsa', category: 'monospace' },
  { family: 'Satisfy', category: 'monospace' },
  { family: 'Sawarabi Gothic', category: 'monospace' },
  { family: 'Sawarabi Mincho', category: 'monospace' },
  { family: 'Scada', category: 'monospace' },
  { family: 'Scheherazade New', category: 'monospace' },
  { family: 'Schoolbell', category: 'monospace' },
  { family: 'Scope One', category: 'monospace' },
  { family: 'Seaweed Script', category: 'monospace' },
  { family: 'Secular One', category: 'monospace' },
  { family: 'Sedgwick Ave', category: 'monospace' },
  { family: 'Sedgwick Ave Display', category: 'monospace' },
  { family: 'Sevillana', category: 'monospace' },
  { family: 'Seymour One', category: 'monospace' },
  { family: 'Shadows Into Light', category: 'monospace' },
  { family: 'Shadows Into Light Two', category: 'monospace' },
  { family: 'Shanti', category: 'monospace' },
  { family: 'Share', category: 'monospace' },
  { family: 'Share Tech', category: 'monospace' },
  { family: 'Share Tech Mono', category: 'monospace' },
  { family: 'Shojumaru', category: 'monospace' },
  { family: 'Short Stack', category: 'monospace' },
  { family: 'Shrikhand', category: 'monospace' },
  { family: 'Siemreap', category: 'monospace' },
  { family: 'Sigmar One', category: 'monospace' },
  { family: 'Signika', category: 'monospace' },
  { family: 'Signika Negative', category: 'monospace' },
  { family: 'Silkscreen', category: 'monospace' },
  { family: 'Simonetta', category: 'monospace' },
  { family: 'Single Day', category: 'monospace' },
  { family: 'Sintony', category: 'monospace' },
  { family: 'Sirin Stencil', category: 'monospace' },
  { family: 'Six Caps', category: 'monospace' },
  { family: 'Skranji', category: 'monospace' },
  { family: 'Slabo 13px', category: 'monospace' },
  { family: 'Slabo 27px', category: 'monospace' },
  { family: 'Slackey', category: 'monospace' },
  { family: 'Smokum', category: 'monospace' },
  { family: 'Smythe', category: 'monospace' },
  { family: 'Sniglet', category: 'monospace' },
  { family: 'Snippet', category: 'monospace' },
  { family: 'Snowburst One', category: 'monospace' },
  { family: 'Sofadi One', category: 'monospace' },
  { family: 'Sofia', category: 'monospace' },
  { family: 'Solway', category: 'monospace' },
  { family: 'Song Myung', category: 'monospace' },
  { family: 'Sonsie One', category: 'monospace' },
  { family: 'Sora', category: 'monospace' },
  { family: 'Sorts Mill Goudy', category: 'monospace' },
  { family: 'Source Code Pro', category: 'monospace' },
  { family: 'Source Sans Pro', category: 'monospace' },
  { family: 'Source Serif Pro', category: 'monospace' },
  { family: 'Space Mono', category: 'monospace' },
  { family: 'Space Grotesk', category: 'monospace' },
  { family: 'Special Elite', category: 'monospace' },
  { family: 'Spectral', category: 'monospace' },
  { family: 'Spectral SC', category: 'monospace' },
  { family: 'Spicy Rice', category: 'monospace' },
  { family: 'Spinnaker', category: 'monospace' },
  { family: 'Spirax', category: 'monospace' },
  { family: 'Splendly', category: 'monospace' },
  { family: 'Squada One', category: 'monospace' },
  { family: 'Sree Krushnadevaraya', category: 'monospace' },
  { family: 'Sriracha', category: 'monospace' },
  { family: 'Srisakdi', category: 'monospace' },
  { family: 'Staatliches', category: 'monospace' },
  { family: 'Stalemate', category: 'monospace' },
  { family: 'Stalinist One', category: 'monospace' },
  { family: 'Stardos Stencil', category: 'monospace' },
  { family: 'Stint Ultra Condensed', category: 'monospace' },
  { family: 'Stint Ultra Expanded', category: 'monospace' },
  { family: 'Stoke', category: 'monospace' },
  { family: 'Strait', category: 'monospace' },
  { family: 'Stylish', category: 'monospace' },
  { family: 'Sue Ellen Francisco', category: 'monospace' },
  { family: 'Suez One', category: 'monospace' },
  { family: 'Sumana', category: 'monospace' },
  { family: 'Sunburst', category: 'monospace' },
  { family: 'Sunflower', category: 'monospace' },
  { family: 'Supermercado One', category: 'monospace' },
  { family: 'Sura', category: 'monospace' },
  { family: 'Suranna', category: 'monospace' },
  { family: 'Suravaram', category: 'monospace' },
  { family: 'Swanky and Moo Moo', category: 'monospace' },
  { family: 'Syncopate', category: 'monospace' },
  { family: 'Sura', category: 'monospace' },
  { family: 'Tangerine', category: 'monospace' },
  { family: 'Tapestry', category: 'monospace' },
  { family: 'Taprom', category: 'monospace' },
  { family: 'Tauri', category: 'monospace' },
  { family: 'Taviraj', category: 'monospace' },
  { family: 'Teko', category: 'monospace' },
  { family: 'Telex', category: 'monospace' },
  { family: 'Tenali Ramakrishna', category: 'monospace' },
  { family: 'Tenor Sans', category: 'monospace' },
  { family: 'Text Me One', category: 'monospace' },
  { family: 'Texturina', category: 'monospace' },
  { family: 'Thasadith', category: 'monospace' },
  { family: 'The Girl Next Door', category: 'monospace' },
  { family: 'Tienne', category: 'monospace' },
  { family: 'Tillana', category: 'monospace' },
  { family: 'Timmana', category: 'monospace' },
  { family: 'Tinos', category: 'monospace' },
  { family: 'Tintos', category: 'monospace' },
  { family: 'Titan One', category: 'monospace' },
  { family: 'Titillium Web', category: 'monospace' },
  { family: 'Tomorrow', category: 'monospace' },
  { family: 'Trade Winds', category: 'monospace' },
  { family: 'Train One', category: 'monospace' },
  { family: 'Trirong', category: 'monospace' },
  { family: 'Trocchi', category: 'monospace' },
  { family: 'Trochut', category: 'monospace' },
  { family: 'Trykker', category: 'monospace' },
  { family: 'Tulpen One', category: 'monospace' },
  { family: 'Turret Road', category: 'monospace' },
  { family: 'Twinkle Star', category: 'monospace' },
  { family: 'Ubuntu Condensed', category: 'monospace' },
  { family: 'Ubuntu Mono', category: 'monospace' },
  { family: 'Ultra', category: 'monospace' },
  { family: 'Uncial Antiqua', category: 'monospace' },
  { family: 'Underdog', category: 'monospace' },
  { family: 'Unica One', category: 'monospace' },
  { family: 'UnifrakturCook', category: 'monospace' },
  { family: 'UnifrakturMaguntia', category: 'monospace' },
  { family: 'Unkempt', category: 'monospace' },
  { family: 'Unlock', category: 'monospace' },
  { family: 'Unbounded', category: 'monospace' },
  { family: 'Uncut Sans', category: 'monospace' },
  { family: 'Urbanist', category: 'monospace' },
  { family: 'Vampiro One', category: 'monospace' },
  { family: 'Varela', category: 'monospace' },
  { family: 'Varela Round', category: 'monospace' },
  { family: 'Varta', category: 'monospace' },
  { family: 'Vast Shadow', category: 'monospace' },
  { family: 'Vazirmatn', category: 'monospace' },
  { family: 'Vesper Libre', category: 'monospace' },
  { family: 'Viaoda Libre', category: 'monospace' },
  { family: 'Vibes', category: 'monospace' },
  { family: 'Vibur', category: 'monospace' },
  { family: 'Vidaloka', category: 'monospace' },
  { family: 'Viga', category: 'monospace' },
  { family: 'Voces', category: 'monospace' },
  { family: 'Volkhov', category: 'monospace' },
  { family: 'Vollkorn', category: 'monospace' },
  { family: 'Vollkorn SC', category: 'monospace' },
  { family: 'Voltaire', category: 'monospace' },
  { family: 'Vujahday', category: 'monospace' },
  { family: 'Waiting for the Sunrise', category: 'monospace' },
  { family: 'Wallpoet', category: 'monospace' },
  { family: 'Walter Turncoat', category: 'monospace' },
  { family: 'Warnes', category: 'monospace' },
  { family: 'Water Brush', category: 'monospace' },
  { family: 'Waterfall', category: 'monospace' },
  { family: 'Wavefont', category: 'monospace' },
  { family: 'Wayfarer', category: 'monospace' },
  { family: 'Wellfleet', category: 'monospace' },
  { family: 'Wendy One', category: 'monospace' },
  { family: 'Whisper', category: 'monospace' },
  { family: 'Wix Madefor Display', category: 'monospace' },
  { family: 'Wix Madefor Text', category: 'monospace' },
  { family: 'Woodleigh', category: 'monospace' },
  { family: 'Wooff', category: 'monospace' },
  { family: 'Work Sans', category: 'monospace' },
  { family: 'Xanh Mono', category: 'monospace' },
  { family: 'Yaldevi', category: 'monospace' },
  { family: 'Yanone Kaffeesatz', category: 'monospace' },
  { family: 'Yantramanav', category: 'monospace' },
  { family: 'Yarndings 20', category: 'monospace' },
  { family: 'Yatra One', category: 'monospace' },
  { family: 'Yellowtail', category: 'monospace' },
  { family: 'Yeon Sung', category: 'monospace' },
  { family: 'Yeseva One', category: 'monospace' },
  { family: 'Yesteryear', category: 'monospace' },
  { family: 'Yomogi', category: 'monospace' },
  { family: 'Youong', category: 'monospace' },
  { family: 'Yrsa', category: 'monospace' },
  { family: 'Yuji Hentaigana Akari', category: 'monospace' },
  { family: 'Yuji Syuku', category: 'monospace' },
  { family: 'Yusei Magic', category: 'monospace' },
  { family: 'ZCOOL QingKe HuangYou', category: 'monospace' },
  { family: 'ZCOOL XiaoWei', category: 'monospace' },
  { family: 'Zen Antique', category: 'monospace' },
  { family: 'Zen Dots', category: 'monospace' },
  { family: 'Zen Loop', category: 'monospace' },
  { family: 'Zen Tokyo Zoo', category: 'monospace' },
  { family: 'Zeyada', category: 'monospace' },
  { family: 'Zhi Mang Xing', category: 'monospace' },
  { family: 'Zilla Slab', category: 'monospace' },
  { family: 'Zilla Slab Highlight', category: 'monospace' },
];

// Hapus duplikat
const UNIQUE_FONT_OPTIONS = Array.from(
  new Map(FONT_OPTIONS.map(font => [font.family, font])).values()
);

// Load Google Font ke head
const loadGoogleFont = (fontFamily: string) => {
  const linkId = `google-font-${fontFamily.replace(/\s+/g, '-').toLowerCase()}`;
  if (document.getElementById(linkId)) return;

  const link = document.createElement('link');
  link.id = linkId;
  link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/\s+/g, '+')}&display=swap`;
  link.rel = 'stylesheet';
  document.head.appendChild(link);
};

interface FontPickerProps {
  label: string;
  value: string;
  onChange: (font: string) => void;
  previewText?: string;
}

const FontPicker: React.FC<FontPickerProps> = ({
  label,
  value,
  onChange,
  previewText = 'Aa Bb Cc 123',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());
  const [allFonts, setAllFonts] = useState<FontOption[]>(UNIQUE_FONT_OPTIONS);
  const [loadingGoogleFonts, setLoadingGoogleFonts] = useState(false);
  const [showAllFonts, setShowAllFonts] = useState(false);

  // Load font yang dipilih
  useEffect(() => {
    if (value) {
      const fontName = value.replace(/['"]/g, '');
      if (!loadedFonts.has(fontName)) {
        loadGoogleFont(fontName);
        setLoadedFonts(prev => new Set(prev).add(fontName));
      }
    }
  }, [value]);

  // Load font yang terlihat di dropdown (hanya yang di-view)
  useEffect(() => {
    if (isOpen) {
      // Load 50 font pertama untuk performance
      allFonts.slice(0, 50).forEach(font => {
        if (!loadedFonts.has(font.family)) {
          loadGoogleFont(font.family);
          setLoadedFonts(prev => new Set(prev).add(font.family));
        }
      });
    }
  }, [isOpen, showAllFonts]);

  // Load ribuan font dari Google Fonts API
  const loadAllGoogleFonts = async () => {
    if (loadingGoogleFonts || showAllFonts) return;
    setLoadingGoogleFonts(true);

    try {
      const response = await fetch('https://webfonts.googleapis.com/v1/webfonts?key=AIzaSyB_bMgPYpfHO5N3GW8rYNHwuUaFLyfKTAo&sort=popularity');
      const data = await response.json();
      if (data.items) {
        const fontList = data.items.map((item: any) => ({
          family: item.family,
          category: item.category,
        }));
        setAllFonts(fontList);
        setShowAllFonts(true);
      }
    } catch (error) {
      console.error('Gagal load Google Fonts:', error);
      // Tetap pakai yang sudah ada
    } finally {
      setLoadingGoogleFonts(false);
    }
  };

  const selectedFont = allFonts.find((f) => `'${f.family}'` === value);

  // Filter fonts berdasarkan search dan kategori
  const filteredFonts = allFonts.filter(font => {
    const matchesSearch = font.family.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || font.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-left flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
        >
          <span style={{ fontFamily: value || 'Inter' }} className="text-gray-800 text-sm truncate">
            {selectedFont?.family || 'Pilih font...'}
          </span>
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ml-2 ${
              isOpen ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
            {/* Search & Filter */}
            <div className="p-3 border-b border-gray-200 space-y-2">
              <input
                type="text"
                placeholder="Cari font..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
              <div className="flex gap-1 flex-wrap">
                {FONT_CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`px-2 py-1 text-xs rounded-full transition-colors ${
                      selectedCategory === cat.value
                        ? 'bg-sky-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Font List */}
            <div className="max-h-64 overflow-y-auto">
              {filteredFonts.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-sm">
                  Font tidak ditemukan
                </div>
              ) : (
                filteredFonts.map((font) => {
                  const fontValue = `'${font.family}'`;
                  const isSelected = value === fontValue;
                  return (
                    <button
                      key={font.family}
                      type="button"
                      onClick={() => {
                        onChange(fontValue);
                        setIsOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 ${
                        isSelected ? 'bg-sky-50' : ''
                      }`}
                    >
                      <span
                        style={{ fontFamily: fontValue }}
                        className={isSelected ? 'text-sky-600 font-medium' : 'text-gray-800'}
                      >
                        {font.family}
                      </span>
                      <span className="text-xs text-gray-400 ml-2 capitalize">
                        {font.category}
                      </span>
                      {isSelected && (
                        <span className="ml-2 text-sky-500">✓</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Result count & Load All Fonts Button */}
            <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {filteredFonts.length} font
                {showAllFonts && ` (dari ${allFonts.length} total)`}
              </span>
              {!showAllFonts && (
                <button
                  type="button"
                  onClick={loadAllGoogleFonts}
                  disabled={loadingGoogleFonts}
                  className="text-xs text-sky-600 hover:text-sky-700 disabled:text-gray-400 disabled:cursor-not-allowed font-medium"
                >
                  {loadingGoogleFonts ? 'Memuat...' : 'Load 1000+ Font'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Preview teks */}
      {value && (
        <div className="mt-2 p-3 border border-gray-200 rounded-lg bg-white">
          <p style={{ fontFamily: value }} className="text-gray-800 text-sm">
            {previewText}
          </p>
        </div>
      )}
    </div>
  );
};

// ============================================
// BRAND FONTS PICKER (2 font)
// ============================================

interface BrandFontsPickerProps {
  headingFont: string;
  bodyFont: string;
  onHeadingChange: (font: string) => void;
  onBodyChange: (font: string) => void;
}

export const BrandFontsPicker: React.FC<BrandFontsPickerProps> = ({
  headingFont,
  bodyFont,
  onHeadingChange,
  onBodyChange,
}) => {
  return (
    <div className="space-y-4">
      {/* Heading Font */}
      <FontPicker
        label="Heading Font (Judul)"
        value={headingFont}
        onChange={onHeadingChange}
        previewText="Aa Bb Cc 123 Heading"
      />

      {/* Body Font */}
      <FontPicker
        label="Body Font (Teks Isi)"
        value={bodyFont}
        onChange={onBodyChange}
        previewText="Aa Bb Cc 123 Paragraf teks biasa"
      />

      {/* Preview kombinasi */}
      <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-white">
        <p className="text-xs text-gray-500 mb-3">Preview Kombinasi Font:</p>
        <h3
          style={{ fontFamily: headingFont || 'Inter' }}
          className="text-xl font-bold text-gray-800 mb-2"
        >
          Judul Berita Ini Menggunakan Heading Font
        </h3>
        <p
          style={{ fontFamily: bodyFont || 'Inter' }}
          className="text-sm text-gray-600"
        >
          Ini adalah contoh paragraf menggunakan body font. Aa Bb Cc 123 dan
          seterusnya. Lorem ipsum dolor sit amet.
        </p>
      </div>
    </div>
  );
};
