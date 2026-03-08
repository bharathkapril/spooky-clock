import { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Sun, Moon, CloudRain, CloudLightning, Wind, Snowflake, CloudFog } from "lucide-react";
import { WeatherEffects, type WeatherCondition } from "./WeatherEffects";

// Zombie SVG Component
const Zombie = ({ className, style }: { className?: string; style?: any }) => (
  <svg
    className={`w-12 h-12 sm:w-16 sm:h-16 ${className}`}
    style={style}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M14.5 9c0-1.4-1.1-2.5-2.5-2.5S9.5 7.6 9.5 9c0 1.1.7 2 1.7 2.4l-1.4 3.1-4.1-1.4c-.5-.2-1.1.1-1.3.6-.2.5.1 1.1.6 1.3l5 1.7.9-2 1.1 2.5v4.3c0 .6.4 1 1 1s1-.4 1-1v-4.5l1.6-3.5 3.1.8c.5.1 1.1-.1 1.2-.7s-.1-1.1-.7-1.2l-4-1c.6-.4 1.3-1.3 1.3-2.4z" />
    <circle cx="12" cy="4" r="2.5" />
  </svg>
);

function App() {
  const [time, setTime] = useState(new Date());
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [ batsKey, setBatsKey ] = useState(0);
  const [ weatherCondition, setWeatherCondition ] = useState<WeatherCondition>("clear");
  const [ location, setLocation ] = useState<string>("");
  const [ temp, setTemp ] = useState<number | null>(null);

  const playSpookySound = useCallback(() => {
    try {
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const audioCtx = new AudioContextClass();
      
      // Determine time-based base tone
      const isDayContext = new Date().getHours() >= 6 && new Date().getHours() < 18;
      const baseFreq = isDayContext ? 120 : 200;
      const endFreq = isDayContext ? 60 : 40;
      const waveType = isDayContext ? "sine" : "sawtooth";

      // 1. Base Spooky Tone
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = waveType;
      oscillator.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        endFreq,
        audioCtx.currentTime + 0.6,
      );

      gainNode.gain.setValueAtTime(isDayContext ? 0.3 : 0.4, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.6,
      );

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.6);

      // 2. Weather Context Modifiers
      if (weatherCondition === "wind") {
        // Wind Howl (High resonance filter sweep)
        const windOsc = audioCtx.createOscillator();
        const windGain = audioCtx.createGain();
        const windFilter = audioCtx.createBiquadFilter();

        windOsc.type = "triangle";
        windOsc.frequency.setValueAtTime(400, audioCtx.currentTime);
        windOsc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.3);
        windOsc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.8);

        windFilter.type = "bandpass";
        windFilter.Q.value = 10;
        windFilter.frequency.setValueAtTime(200, audioCtx.currentTime);
        windFilter.frequency.linearRampToValueAtTime(1000, audioCtx.currentTime + 0.4);
        windFilter.frequency.linearRampToValueAtTime(300, audioCtx.currentTime + 0.8);

        windGain.gain.setValueAtTime(0, audioCtx.currentTime);
        windGain.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.4);
        windGain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);

        windOsc.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(audioCtx.destination);

        windOsc.start();
        windOsc.stop(audioCtx.currentTime + 0.8);

      } else if (weatherCondition === "rain" || weatherCondition === "storm" || weatherCondition === "fog") {
        // Rain/Thunder Rumble (Filtered White Noise)
        const bufferSize = audioCtx.sampleRate * 0.5; // 0.5 seconds of noise
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = audioCtx.createBufferSource();
        noiseNode.buffer = buffer;

        const noiseFilter = audioCtx.createBiquadFilter();
        noiseFilter.type = weatherCondition === "storm" ? "lowpass" : "highpass";
        noiseFilter.frequency.value = weatherCondition === "storm" ? 400 : 1000;

        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(weatherCondition === "storm" ? 0.8 : 0.2, audioCtx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

        noiseNode.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);

        noiseNode.start();
        
      } else if (weatherCondition === "snow") {
        // Snow Shimmer (High pitched short twinkle)
        const snowOsc = audioCtx.createOscillator();
        const snowGain = audioCtx.createGain();

        snowOsc.type = "sine";
        snowOsc.frequency.setValueAtTime(2000, audioCtx.currentTime);
        snowOsc.frequency.exponentialRampToValueAtTime(3000, audioCtx.currentTime + 0.2);

        snowGain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        snowGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

        snowOsc.connect(snowGain);
        snowGain.connect(audioCtx.destination);

        snowOsc.start();
        snowOsc.stop(audioCtx.currentTime + 0.2);
      }

    } catch (e) {
      // Ignore audio errors gracefully
    }
  }, [weatherCondition]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // 1. Get location via IP (no prompt)
        const geoRes = await fetch("https://get.geojs.io/v1/ip/geo.json");
        if (!geoRes.ok) return;
        const geoData = await geoRes.json();
        const lat = geoData.latitude;
        const lon = geoData.longitude;
        
        if (geoData.city && geoData.region) {
          setLocation(`${geoData.city}, ${geoData.region}`);
        } else if (geoData.city || geoData.region) {
          setLocation(geoData.city || geoData.region);
        }

        // 2. Fetch weather from Open-Meteo
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
        );
        if (!weatherRes.ok) return;
        const weatherData = await weatherRes.json();
        const code = weatherData.current_weather.weathercode;
        setTemp(weatherData.current_weather.temperature);

        // 3. Map WMO Weather codes to our conditions
        // WMO codes: https://open-meteo.com/en/docs
        if (code === 0 || code === 1 || code === 2 || code === 3) {
          setWeatherCondition("clear");
        } else if (code >= 45 && code <= 48) {
          setWeatherCondition("fog");
        } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
          setWeatherCondition("rain");
        } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
          setWeatherCondition("snow");
        } else if (code >= 95 && code <= 99) {
          setWeatherCondition("storm");
        } else {
          setWeatherCondition("clear"); // fallback
        }

        // Just arbitrarily assigning wind if windspeed is high > 30km/h
        if (weatherData.current_weather.windspeed > 30 && code < 50) {
           setWeatherCondition("wind");
        }
      } catch (err) {
        console.error("Failed to fetch weather", err);
      }
    };

    fetchWeather();
    // Refresh weather every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex((prev) => {
      const next = emblaApi.selectedScrollSnap();
      if (prev !== next) setBatsKey((k) => k + 1);
      return next;
    });
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
    playSpookySound();
  }, [emblaApi, playSpookySound]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
    playSpookySound();
  }, [emblaApi, playSpookySound]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const secondsDegrees = (time.getSeconds() / 60) * 360;
  const minutesDegrees =
    ((time.getMinutes() + time.getSeconds() / 60) / 60) * 360;
  const hoursDegrees =
    (((time.getHours() % 12) + time.getMinutes() / 60) / 12) * 360;

  // Day check logic (6 AM to 6 PM is Day)
  const isDay = time.getHours() >= 6 && time.getHours() < 18;

  const isGloom = weatherCondition === 'rain' || weatherCondition === 'storm' || weatherCondition === 'fog';

  const themeClasses = isDay
    ? {
        bgFrom: isGloom ? "from-slate-500" : "from-sky-300",
        bgVia: isGloom ? "via-gray-400" : "via-blue-200",
        bgTo: isGloom ? "to-slate-500" : "to-sky-300",
        glowLeft: isGloom ? "bg-slate-300/40" : "bg-yellow-400/40",
        glowRight: isGloom ? "bg-gray-400/30" : "bg-blue-400/30",
        cardBg: "bg-white/40",
        cardBorder: "border-white/50",
        cardHoverBg: "hover:bg-white/50",
        cardHoverShadow: "hover:shadow-[0_0_40px_rgba(255,255,255,0.8)]",
        cardShadow: "shadow-[0_0_30px_rgba(255,255,255,0.5)]",
        primaryText:
          "text-emerald-800 font-sans font-bold tracking-[0.2em] drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]",
        timeText:
          "font-sans font-bold text-slate-800 tracking-tight drop-shadow-[0_0_20px_rgba(255,255,255,1)]",
        handHour: "bg-emerald-900 shadow-[0_0_8px_rgba(255,255,255,0.8)]",
        handMin: "bg-emerald-700 shadow-[0_0_8px_rgba(255,255,255,0.8)]",
        handSec: "bg-yellow-500 shadow-[0_0_10px_rgba(250,204,21,0.8)]",
        syncText: isGloom ? "Gloomy Time" : "Peaceful Time",
        syncTextStyle: "text-emerald-800 font-sans tracking-widest uppercase",
        syncDot: "bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,1)]",
        syncBg: "bg-white/50 border-white/50",
        navBtn:
          "bg-white/40 border-white/50 text-emerald-800 hover:bg-white/60 hover:text-emerald-900",
        pagDotActive:
          "bg-emerald-600 w-8 shadow-[0_0_10px_rgba(5,150,105,0.8)]",
        pagDotInactive: "bg-emerald-900/40 hover:bg-emerald-800/60",
        analogBorder: "border-white/60 bg-white/30",
        dripStart: "from-yellow-100",
        graveHillFront: isGloom ? "bg-emerald-900" : "bg-emerald-800",
        graveHillBack: isGloom ? "bg-slate-800" : "bg-emerald-900/80",
        graveTomb: isGloom ? "bg-stone-600" : "bg-stone-500",
        graveTree: isGloom ? "bg-slate-700" : "bg-yellow-900",
        graveShadow: "drop-shadow-[0_-5px_15px_rgba(255,255,255,0.3)]",
      }
    : {
        bgFrom: "from-black",
        bgVia: isGloom ? "via-neutral-900" : "via-red-950",
        bgTo: "to-black",
        glowLeft: isGloom ? "bg-gray-600/20" : "bg-red-600/20",
        glowRight: isGloom ? "bg-slate-600/10" : "bg-orange-600/10",
        cardBg: "bg-black/40",
        cardBorder: "border-red-900/40",
        cardHoverBg: "hover:bg-black/60",
        cardHoverShadow: "hover:shadow-[0_0_40px_rgba(220,38,38,0.3)]",
        cardShadow: "shadow-[0_0_30px_rgba(220,38,38,0.15)]",
        primaryText:
          "text-red-500 font-blood tracking-[0.2em] drop-shadow-[0_0_8px_rgba(220,38,38,0.8)] group-hover:animate-glitch",
        timeText:
          "font-spooky text-red-100 tracking-wider drop-shadow-[0_0_20px_rgba(220,38,38,0.6)] group-hover:animate-glitch",
        handHour: "bg-red-200 shadow-[0_0_8px_rgba(254,226,226,0.5)]",
        handMin: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]",
        handSec: "bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.8)]",
        syncText: isGloom ? "Stormy Sync" : "Cursed Sync",
        syncTextStyle: "text-red-500/80 font-blood tracking-widest uppercase",
        syncDot: "bg-red-600 shadow-[0_0_10px_rgba(220,38,38,1)]",
        syncBg: "bg-black/40 border-red-900/40",
        navBtn:
          "bg-black/40 border-red-500/20 text-red-500/50 hover:bg-black/60 hover:text-red-500",
        pagDotActive: "bg-red-600 w-8 shadow-[0_0_10px_rgba(220,38,38,0.8)]",
        pagDotInactive: "bg-red-900/40 hover:bg-red-800/60",
        analogBorder: "border-red-900/50 bg-black/50",
        dripStart: "from-red-600",
        graveHillFront: "bg-neutral-950",
        graveHillBack: "bg-black/80",
        graveTomb: "bg-slate-800",
        graveTree: "bg-neutral-900",
        graveShadow: "drop-shadow-[0_-5px_15px_rgba(0,0,0,0.8)]",
      };

  return (
    <div
      className={`min-h-screen relative bg-gradient-to-br ${themeClasses.bgFrom} ${themeClasses.bgVia} ${themeClasses.bgTo} flex flex-col items-center justify-center p-4 overflow-hidden transition-colors duration-1000`}
    >
      <WeatherEffects condition={weatherCondition} isDay={isDay} />

      {/* Weather Icon Indicator - To show API is working */}
      <div className="absolute top-4 left-4 z-50 flex flex-col gap-1">
        <div className="flex items-center gap-2 p-2 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white/70">
          {weatherCondition === 'rain' && <CloudRain className="w-5 h-5" />}
          {weatherCondition === 'storm' && <CloudLightning className="w-5 h-5" />}
          {weatherCondition === 'snow' && <Snowflake className="w-5 h-5" />}
          {weatherCondition === 'wind' && <Wind className="w-5 h-5" />}
          {weatherCondition === 'fog' && <CloudFog className="w-5 h-5" />}
          {weatherCondition === 'clear' && (isDay ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />)}
          <span className="text-xs uppercase tracking-widest font-bold pr-2">
            {weatherCondition} {temp !== null && `• ${temp}°C`}
          </span>
        </div>
        {location && (
          <div className="px-3 py-1 rounded-full bg-black/10 backdrop-blur-sm text-[10px] text-white/50 uppercase tracking-[0.2em] font-medium border border-white/5 self-start">
            {location}
          </div>
        )}
      </div>

      {/* Sun or Moon */}
      {isDay ? (
        <div className="absolute top-10 right-10 z-0 animate-[float_10s_ease-in-out_infinite]">
          <Sun
            className="w-32 h-32 text-yellow-300 drop-shadow-[0_0_50px_rgba(253,224,71,1)]"
            fill="currentColor"
          />
        </div>
      ) : (
        <div className="absolute top-10 right-10 z-0 animate-[float_10s_ease-in-out_infinite]">
          <Moon
            className="w-32 h-32 text-slate-300 drop-shadow-[0_0_50px_rgba(203,213,225,0.5)]"
            fill="currentColor"
          />
        </div>
      )}

      {/* Background glow effects */}
      <div
        className={`absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 ${themeClasses.glowLeft} rounded-full blur-[100px] pointer-events-none transition-colors duration-1000`}
      ></div>
      <div
        className={`absolute top-1/2 right-1/4 translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] ${themeClasses.glowRight} rounded-full blur-[120px] pointer-events-none transition-colors duration-1000`}
      ></div>

      {/* Graveyard Background Elements at the bottom */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-48 pointer-events-none overflow-hidden z-10 flex items-end ${themeClasses.graveShadow} transition-colors duration-1000`}
      >
        {/* Background Hills */}
        <div
          className={`absolute bottom-0 w-full h-32 rounded-t-[100%] scale-150 ${themeClasses.graveHillBack} transition-colors duration-1000`}
        ></div>

        {/* Tombstones */}
        <div
          className={`absolute bottom-16 left-[20%] w-12 h-16 ${themeClasses.graveTomb} rounded-t-xl rotate-[-5deg] transition-colors duration-1000`}
        ></div>
        <div
          className={`absolute bottom-12 left-[35%] w-16 h-20 ${themeClasses.graveTomb} rounded-t-[2rem] transition-colors duration-1000`}
        ></div>
        <div
          className={`absolute bottom-20 right-[25%] w-10 h-14 ${themeClasses.graveTomb} rounded-t-lg rotate-[8deg] transition-colors duration-1000`}
        ></div>
        <div
          className={`absolute bottom-14 right-[40%] w-14 h-18 ${themeClasses.graveTomb} rounded-t-xl transition-colors duration-1000`}
        ></div>

        {/* Trees */}
        <div
          className={`absolute bottom-16 left-[10%] w-2 h-24 ${themeClasses.graveTree} transition-colors duration-1000`}
        >
          <div
            className={`absolute bottom-16 -left-4 w-12 h-1 ${themeClasses.graveTree} -rotate-45 transition-colors duration-1000`}
          ></div>
          <div
            className={`absolute bottom-12 -right-6 w-10 h-1 ${themeClasses.graveTree} rotate-45 transition-colors duration-1000`}
          ></div>
        </div>

        <div
          className={`absolute bottom-14 right-[15%] w-3 h-32 ${themeClasses.graveTree} transition-colors duration-1000`}
        >
          <div
            className={`absolute bottom-20 -left-6 w-16 h-1 ${themeClasses.graveTree} -rotate-[30deg] transition-colors duration-1000`}
          ></div>
          <div
            className={`absolute bottom-14 -right-8 w-14 h-1 ${themeClasses.graveTree} rotate-[40deg] transition-colors duration-1000`}
          ></div>
        </div>

        {/* Zombies coming out at night */}
        {!isDay && (
          <>
            <div className="absolute left-[25%] bottom-[75px] text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.8)] z-10" style={{ animation: 'zombiedance 6s linear infinite' }}>
              <Zombie />
            </div>
            <div className="absolute right-[30%] bottom-[65px] text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.8)] z-10" style={{ animation: 'zombiedance 8s linear infinite 1s' }}>
              <Zombie />
            </div>
            <div className="absolute left-[45%] bottom-[85px] text-emerald-600 drop-shadow-[0_0_15px_rgba(5,150,105,0.8)] z-10" style={{ animation: 'zombiedance 7s linear infinite 3s' }}>
              <Zombie />
            </div>
          </>
        )}

        {/* Foreground Hills */}
        <div
          className={`absolute -bottom-10 left-[-10%] w-[60%] h-40 rounded-t-[100%] ${themeClasses.graveHillFront} transition-colors duration-1000 z-20`}
        ></div>
        <div
          className={`absolute -bottom-10 right-[-10%] w-[60%] h-40 rounded-t-[100%] ${themeClasses.graveHillFront} transition-colors duration-1000 z-20`}
        ></div>
      </div>

      <div className="w-full max-w-2xl relative z-20">
        {/* Navigation Buttons */}
        <button
          onClick={scrollPrev}
          disabled={selectedIndex === 0}
          className={`absolute left-0 lg:-left-16 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full border transition-all disabled:opacity-30 disabled:cursor-not-allowed group backdrop-blur-md hidden sm:block ${themeClasses.navBtn}`}
        >
          <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        <button
          onClick={scrollNext}
          disabled={selectedIndex === 1}
          className={`absolute right-0 lg:-right-16 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full border transition-all disabled:opacity-30 disabled:cursor-not-allowed group backdrop-blur-md hidden sm:block ${themeClasses.navBtn}`}
        >
          <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Carousel Container */}
        <div
          className="overflow-hidden w-full cursor-grab active:cursor-grabbing rounded-[2rem] p-4 relative"
          ref={emblaRef}
        >
          <div className="flex touch-pan-y">
            {/* Slide 1: Analog Clock */}
            <div
              className={`flex-[0_0_100%] min-w-0 flex justify-center items-center px-2 sm:px-4 animate-float transition-all duration-500 ${selectedIndex === 0 ? "scale-100 opacity-100" : "scale-75 opacity-40"}`}
            >
              <div
                className={`relative w-full max-w-xs sm:max-w-md backdrop-blur-md ${themeClasses.cardBg} border ${themeClasses.cardBorder} p-8 sm:p-12 rounded-[2rem] ${themeClasses.cardShadow} flex flex-col items-center group overflow-hidden transition-all duration-1000 ${themeClasses.cardHoverBg} ${themeClasses.cardHoverShadow}`}
              >
                <div
                  className={`absolute top-0 left-0 right-0 h-4 bg-gradient-to-b ${themeClasses.dripStart} to-transparent opacity-50 pointer-events-none transition-colors duration-1000`}
                ></div>

                <div
                  className={`text-sm sm:text-base mb-6 sm:mb-8 transition-colors duration-1000 ${themeClasses.primaryText}`}
                >
                  Analog
                </div>

                <div
                  className={`relative w-48 h-48 sm:w-64 sm:h-64 rounded-full border-4 ${themeClasses.analogBorder} shadow-inner flex items-center justify-center transition-colors duration-1000`}
                >
                  <div
                    className={`absolute w-3 h-3 sm:w-4 sm:h-4 rounded-full z-10 transition-colors duration-1000 ${themeClasses.handSec}`}
                  ></div>

                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className={`absolute w-1 h-3 sm:h-5 rounded-full transition-colors duration-1000 ${themeClasses.cardBorder}`}
                      style={{
                        transform: `rotate(${i * 30}deg) translateY(-85px)`,
                        backgroundColor: isDay
                          ? "rgba(255,255,255,0.5)"
                          : "rgba(127,29,29,0.6)",
                      }}
                    />
                  ))}

                  <div
                    className={`absolute w-1.5 rounded-full origin-bottom bottom-1/2 transition-colors duration-200 ${themeClasses.handHour}`}
                    style={{
                      height: "25%",
                      transform: `rotate(${hoursDegrees}deg)`,
                    }}
                  ></div>

                  <div
                    className={`absolute w-1 rounded-full origin-bottom bottom-1/2 transition-colors duration-200 ${themeClasses.handMin}`}
                    style={{
                      height: "35%",
                      transform: `rotate(${minutesDegrees}deg)`,
                    }}
                  ></div>

                  <div
                    className={`absolute w-0.5 rounded-full origin-bottom bottom-1/2 transition-colors duration-100 ${themeClasses.handSec}`}
                    style={{
                      height: "40%",
                      transform: `rotate(${secondsDegrees}deg)`,
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Slide 2: Digital Clock */}
            <div
              className={`flex-[0_0_100%] min-w-0 flex justify-center items-center px-2 sm:px-4 animate-[float_8s_ease-in-out_infinite] transition-all duration-500 ${selectedIndex === 1 ? "scale-100 opacity-100" : "scale-75 opacity-40"}`}
            >
              <div
                className={`relative w-full max-w-xs sm:max-w-xl backdrop-blur-md ${themeClasses.cardBg} border ${themeClasses.cardBorder} p-8 sm:p-12 rounded-[2rem] ${themeClasses.cardShadow} flex flex-col items-center group overflow-hidden transition-all duration-1000 ${themeClasses.cardHoverBg} ${themeClasses.cardHoverShadow}`}
              >
                <div
                  className={`absolute top-0 left-0 right-0 h-4 bg-gradient-to-b ${themeClasses.dripStart} to-transparent opacity-50 pointer-events-none transition-colors duration-1000`}
                ></div>

                <div
                  className={`text-xs sm:text-sm mb-4 sm:mb-6 transition-colors duration-1000 ${themeClasses.primaryText}`}
                >
                  {formatDate(time)}
                </div>

                <div className="relative">
                  <div
                    className={`text-6xl sm:text-7xl md:text-8xl lg:text-[8rem] select-none text-center transition-colors duration-1000 ${themeClasses.timeText}`}
                  >
                    {formatTime(time)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination indicators and Sync Status */}
      <div className="mt-8 flex flex-col items-center gap-6 z-20 relative">
        <div className="flex gap-3">
          <button
            onClick={() => {
              emblaApi?.scrollTo(0);
              playSpookySound();
            }}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${selectedIndex === 0 ? themeClasses.pagDotActive : themeClasses.pagDotInactive}`}
            aria-label="Go to Analog Clock"
          />
          <button
            onClick={() => {
              emblaApi?.scrollTo(1);
              playSpookySound();
            }}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${selectedIndex === 1 ? themeClasses.pagDotActive : themeClasses.pagDotInactive}`}
            aria-label="Go to Digital Clock"
          />
        </div>

        <div
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-colors duration-1000 ${themeClasses.syncBg}`}
        >
          <div
            className={`w-2 h-2 rounded-full animate-pulse transition-colors duration-1000 ${themeClasses.syncDot}`}
          ></div>
          <span className={`text-xs ${themeClasses.syncTextStyle}`}>
            {themeClasses.syncText}
          </span>
        </div>
      </div>

      {/* Flying Bats Animation Layer - Only at Night */}
      {!isDay && batsKey > 0 && (
        <div
          key={batsKey}
          className="absolute inset-0 z-50 pointer-events-none overflow-hidden"
        >
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute left-0 bottom-0 text-black drop-shadow-[0_0_15px_rgba(220,38,38,1)]"
              style={{
                animationName: "fly",
                animationDuration: `${1.5 + Math.random()}s`,
                animationTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                animationDelay: `${Math.random() * 0.4}s`,
                animationFillMode: "forwards",
                transform: "translate(-10vw, 110vh) scale(0.5)",
                opacity: 0,
                marginLeft: `${Math.random() * 60 - 10}vw`,
                marginBottom: `${Math.random() * 40 - 20}vh`,
              }}
            >
              <div
                style={{
                  animationName: "flap",
                  animationDuration: `${0.1 + Math.random() * 0.1}s`,
                  animationTimingFunction: "linear",
                  animationIterationCount: "infinite",
                }}
              >
                <svg
                  width={30 + Math.random() * 30}
                  height={30 + Math.random() * 30}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 9c-1.6 0-3.1.4-4.5 1.1l-5.6-5.8c-.4-.4-1.1-.3-1.4.1C.1 5 0 5.8 0 6.6c0 1.9.9 3.6 2.4 4.7L6 14.1c-1.3 1.3-2 3.1-2 4.9 0 1.2.3 2.3.8 3.3.3.6 1.1.7 1.6.2l3.4-3.4c.7.4 1.4.6 2.2.6s1.5-.2 2.2-.6l3.4 3.4c.5.5 1.3.4 1.6-.2.5-1 .8-2.1.8-3.3 0-1.8-.7-3.6-2-4.9l3.6-2.8c1.5-1.1 2.4-2.8 2.4-4.7 0-.8-.1-1.6-.5-2.2-.3-.4-1-.5-1.4-.1l-5.6 5.8c-1.4-.7-2.9-1.1-4.5-1.1z" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
