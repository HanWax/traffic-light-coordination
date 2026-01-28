import React, { useCallback, useState } from 'react';

interface ImageUploadProps {
  onImageLoad: (image: string, width: number, height: number) => void;
}

export function ImageUpload({ onImageLoad }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback((file: File) => {
    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('יש להעלות קובץ תמונה בלבד');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;

      // Get image dimensions
      const img = new Image();
      img.onload = () => {
        onImageLoad(base64, img.width, img.height);
      };
      img.onerror = () => {
        setError('שגיאה בטעינת התמונה');
      };
      img.src = base64;
    };
    reader.onerror = () => {
      setError('שגיאה בקריאת הקובץ');
    };
    reader.readAsDataURL(file);
  }, [onImageLoad]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-8 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-radial from-accent/10 to-transparent rounded-full blur-3xl pointer-events-none animate-pulse-soft" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-radial from-purple/10 to-transparent rounded-full blur-3xl pointer-events-none animate-pulse-soft" style={{ animationDelay: '1s' }} />

      <div
        className={`
          w-full max-w-2xl h-80 relative rounded-3xl
          flex flex-col items-center justify-center cursor-pointer
          transition-all duration-500 ease-smooth group
          ${isDragging
            ? 'scale-[1.02]'
            : ''
          }
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        {/* Animated gradient border */}
        <div className={`
          absolute inset-0 rounded-3xl p-[2px] overflow-hidden
          ${isDragging ? 'opacity-100' : 'opacity-50 group-hover:opacity-100'}
          transition-opacity duration-300
        `}>
          <div className="absolute inset-0 animated-gradient rounded-3xl" />
        </div>

        {/* Inner content area */}
        <div className={`
          absolute inset-[2px] rounded-[22px] bg-ink-light/90 backdrop-blur-xl
          flex flex-col items-center justify-center
          ${isDragging ? 'bg-accent/5' : ''}
          transition-colors duration-300
        `}>
          {/* Shimmer overlay on hover */}
          <div className="absolute inset-0 bg-gradient-shine bg-[length:200%_100%] opacity-0 group-hover:opacity-100 group-hover:animate-shimmer rounded-[22px] transition-opacity duration-300" />

          <div className={`
            w-24 h-24 rounded-3xl flex items-center justify-center mb-6 relative
            transition-all duration-500 ease-smooth
            ${isDragging ? 'scale-110 animate-float' : 'group-hover:scale-105'}
          `}>
            {/* Icon background with glow */}
            <div className={`
              absolute inset-0 rounded-3xl
              ${isDragging
                ? 'animated-gradient shadow-glow-lg'
                : 'bg-gradient-to-br from-accent/20 to-purple/20 group-hover:from-accent/30 group-hover:to-purple/30'
              }
              transition-all duration-300
            `} />
            <svg
              className={`w-12 h-12 relative z-10 transition-all duration-300 ${isDragging ? 'text-white' : 'text-accent group-hover:text-accent-bright'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <p className={`
            text-2xl font-display font-semibold mb-2 relative z-10 transition-all duration-300
            ${isDragging ? 'text-gradient-vibrant scale-105' : 'text-paper'}
          `}>
            גרור תמונה של צומת לכאן
          </p>
          <p className="text-sm text-paper-muted mb-5 relative z-10">
            או לחץ לבחירת קובץ
          </p>
          <div className="flex items-center gap-3 relative z-10">
            {['PNG', 'JPG', 'WEBP'].map((format) => (
              <span
                key={format}
                className="format-badge px-4 py-1.5 rounded-full bg-ink-medium/80 text-xs font-medium text-paper-muted border border-paper/5 hover:border-accent/30 hover:text-accent transition-all duration-300"
              >
                {format}
              </span>
            ))}
            <span className="text-xs text-paper-muted/50 mr-2">עד 10MB</span>
          </div>
        </div>

        <input
          id="file-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileInput}
        />
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-sm flex items-center gap-3 animate-scale-in backdrop-blur-sm">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          {error}
        </div>
      )}

      <div className="mt-14 max-w-xl relative z-10">
        <h3 className="text-2xl font-display font-semibold text-gradient mb-8 text-center">
          איך להתחיל?
        </h3>
        <div className="grid gap-4" dir="rtl">
          {[
            { step: 1, text: 'העלה צילום אווירי או מפה של הצומת', color: 'from-accent to-accent-bright' },
            { step: 2, text: 'סמן את הנתיבים, הרמזורים ומעברי החצייה', color: 'from-purple to-purple-light' },
            { step: 3, text: 'הגדר את הפאזות של הרמזורים', color: 'from-fuchsia to-fuchsia-light' },
            { step: 4, text: 'בחר מצב אופטימיזציה והפעל סימולציה', color: 'from-emerald to-emerald-light' },
            { step: 5, text: 'צור מכתב לעירייה עם ההמלצות', color: 'from-amber to-amber-light' },
          ].map(({ step, text, color }) => (
            <div
              key={step}
              className="stagger-item flex items-center gap-4 p-5 rounded-2xl bg-ink-light/80 backdrop-blur-sm border border-paper/5 hover:border-paper/15 transition-all duration-300 ease-smooth group hover:-translate-y-1 hover:shadow-lg hover:shadow-black/20"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 group-hover:shadow-glow-sm transition-all duration-300`}>
                <span className="text-white font-bold text-lg">{step}</span>
              </div>
              <p className="text-paper-dark text-sm group-hover:text-paper transition-colors duration-300">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
