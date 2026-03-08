import React, { useMemo } from 'react';

export type WeatherCondition = 'clear' | 'rain' | 'snow' | 'wind' | 'storm' | 'fog';

interface WeatherEffectsProps {
  condition: WeatherCondition;
  isDay: boolean;
}

export const WeatherEffects: React.FC<WeatherEffectsProps> = ({ condition, isDay }) => {
  const elements = useMemo(() => {
    switch (condition) {
      case 'rain':
      case 'storm':
        return Array.from({ length: 150 }).map(() => ({
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * -100}%`,
          animationDuration: `${Math.random() * 0.5 + 0.5}s`,
          animationDelay: `${Math.random() * 2}s`,
          opacity: Math.random() * 0.5 + 0.3,
          size: '0px', // fallback
        }));
      case 'snow':
        return Array.from({ length: 100 }).map(() => ({
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * -100}%`,
          size: `${Math.random() * 4 + 2}px`,
          animationDuration: `${Math.random() * 3 + 3}s`,
          animationDelay: `${Math.random() * 5}s`,
          opacity: Math.random() * 0.6 + 0.4,
        }));
      case 'wind':
        return Array.from({ length: 50 }).map(() => ({
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * -20}%`,
          animationDuration: `${Math.random() * 2 + 1}s`,
          animationDelay: `${Math.random() * 3}s`,
          opacity: Math.random() * 0.4 + 0.1,
          size: `${Math.random() * 30 + 10}px`,
        }));
      default:
        return [];
    }
  }, [condition]);

  if (condition === 'clear') return null;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden mix-blend-screen">
      {/* Fog Overlay */}
      {condition === 'fog' && (
        <div className="absolute inset-0 bg-white/20 sm:bg-white/30 backdrop-blur-[2px] animate-pulse transition-opacity duration-1000" />
      )}

      {/* Storm Flashes */}
      {condition === 'storm' && (
        <div className="absolute inset-0 bg-white/40 opacity-0 animate-[lightning_5s_infinite]" />
      )}

      {/* Rain Drops */}
      {(condition === 'rain' || condition === 'storm') && elements.map((el, i) => (
        <div
          key={`rain-${i}`}
          className={`absolute w-[1.5px] h-4 sm:h-6 ${isDay ? 'bg-blue-300' : 'bg-slate-500'} animate-[rain-fall_linear_infinite] rounded-full`}
          style={{
            left: el.left,
            top: el.top,
            animationDuration: el.animationDuration,
            animationDelay: el.animationDelay,
            opacity: el.opacity,
            transform: 'rotate(10deg)'
          }}
        />
      ))}

      {/* Snowflakes */}
      {condition === 'snow' && elements.map((el, i) => (
        <div
          key={`snow-${i}`}
          className={`absolute rounded-full ${isDay ? 'bg-white' : 'bg-slate-200'} animate-[snow-fall_linear_infinite] shadow-sm`}
          style={{
            left: el.left,
            top: el.top,
            width: el.size,
            height: el.size,
            animationDuration: el.animationDuration,
            animationDelay: el.animationDelay,
            opacity: el.opacity,
          }}
        />
      ))}

      {/* Wind Particles (Leaves or Dust) */}
      {condition === 'wind' && elements.map((el, i) => (
        <div
          key={`wind-${i}`}
          className={`absolute ${isDay ? 'bg-orange-800' : 'bg-green-900'} animate-[wind-blow_linear_infinite] opacity-50`}
          style={{
            left: el.left,
            top: el.top,
            width: el.size,
            height: '2px', // simulating streaks of dust/leaves
            animationDuration: el.animationDuration,
            animationDelay: el.animationDelay,
            borderRadius: '50%',
            opacity: el.opacity,
            filter: 'blur(1px)'
          }}
        />
      ))}
    </div>
  );
};
