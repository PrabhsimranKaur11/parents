"use client"

import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { ParticleSphere } from "@/components/ui/3d-orbit-gallery"
import { Great_Vibes } from "next/font/google"
import { useState, useRef, useEffect, useCallback } from "react"

const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" })

const TRANSLATIONS = [
  "eres meu tudo",                 // Portuguese
"ты для меня всё",               // Russian
"jij bent mijn alles",           // Dutch
"du er alt for mig",             // Danish
 "तुम मेरा सब कुछ हो",
"du är allt för mig",            // Swedish
"du er alt for meg",             // Norwegian
"sinä olet minulle kaikki",      // Finnish
"ty jsi pro mě vším",            // Czech
"είσαι τα πάντα για μένα"    ,    // Greek
"jesteś dla mnie wszystkim",     // Polish
"sen benim her şeyimsin",        // Turkish
"أنت كل شيء بالنسبة لي",          // Arabic
"אתה הכל בשבילי"       ,          // Hebrew
 "ਤੂੰ ਮੇਰਾ ਸਭ ਕੁਝ ਹੈਂ",
  "eres mi todo",
  "tu es tout pour moi",
  "sei il mio tutto",
  "du bist mein alles",
  "あなたは私のすべてです",
  "넌 나의 전부야",
  "you are my everything"
  
]

function CameraTracker({ 
  onZoomOut, 
  onZoomInNormal,
  onMaxZoomIn 
}: { 
  onZoomOut: () => void, 
  onZoomInNormal: () => void,
  onMaxZoomIn: () => void
}) {
  const stateRef = useRef<'out' | 'normal' | 'max_in'>('normal')
  
  useFrame((state) => {
    const distance = state.camera.position.length()
    let newState: 'out' | 'normal' | 'max_in' = 'normal'
    
    if (distance > 18) {
      newState = 'out'
    } else if (distance < 5) {
      newState = 'max_in'
    } else {
      newState = 'normal'
    }

    if (newState !== stateRef.current) {
      stateRef.current = newState
      if (newState === 'out') onZoomOut()
      else if (newState === 'max_in') onMaxZoomIn()
      else onZoomInNormal()
    }
  })
  return null
}

import { Volume2, VolumeX } from "lucide-react"

import { useThree } from "@react-three/fiber"
import * as THREE from "three"

function ResponsiveCamera() {
  const { camera, size } = useThree()
  
  useEffect(() => {
    const isMobile = size.width < 768
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = isMobile ? 85 : 50
      camera.updateProjectionMatrix()
    }
  }, [size, camera])

  return null
}

export default function DemoOne() {
  const [visible, setVisible] = useState(false)
  const [maxZoomVisible, setMaxZoomVisible] = useState(false)
  const [displayText, setDisplayText] = useState("")
  const [isPlaying, setIsPlaying] = useState(false) // Start false, auto-updates to true
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const triggerLanguageCycle = useCallback(() => {
    setVisible(true)
    setMaxZoomVisible(false)
    let index = 0;
    
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      if (index < TRANSLATIONS.length) {
        setDisplayText(TRANSLATIONS[index]);
        index++;
      } else {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    }, 180);
  }, []);

  const triggerFadeOut = useCallback(() => {
    setVisible(false)
    setMaxZoomVisible(false)
  }, [])

  const triggerMaxZoomIn = useCallback(() => {
    setVisible(false)
    setMaxZoomVisible(true)
  }, [])

  useEffect(() => {
    let hasStarted = false
    const tryPlayAudio = () => {
      if (hasStarted || !audioRef.current) return
      
      const playPromise = audioRef.current.play()
      if (playPromise !== undefined) {
        playPromise.then(() => {
          hasStarted = true
          setIsPlaying(true)
          document.removeEventListener("click", tryPlayAudio)
          document.removeEventListener("wheel", tryPlayAudio)
          document.removeEventListener("touchstart", tryPlayAudio)
        }).catch(() => {})
      }
    }

    tryPlayAudio()

    document.addEventListener("click", tryPlayAudio)
    document.addEventListener("wheel", tryPlayAudio)
    document.addEventListener("touchstart", tryPlayAudio)

    return () => {
      document.removeEventListener("click", tryPlayAudio)
      document.removeEventListener("wheel", tryPlayAudio)
      document.removeEventListener("touchstart", tryPlayAudio)
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }, [])

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      {/* Background Audio */}
      <audio ref={audioRef} src="/bg-music.mp3" loop muted={false} />
      
      {/* Music Toggle Button */}
      <button 
        onClick={toggleMusic} 
        className="absolute bottom-6 right-6 md:bottom-8 md:right-8 z-50 text-white/50 hover:text-white transition-colors cursor-pointer drop-shadow-md"
        aria-label="Toggle Background Music"
      >
        {isPlaying ? <Volume2 size={32} /> : <VolumeX size={32} />}
      </button>

      <Canvas camera={{ position: [-10, 1.5, 10], fov: 50 }}>
        <ResponsiveCamera />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <ParticleSphere />
        <CameraTracker 
          onZoomOut={triggerLanguageCycle} 
          onZoomInNormal={triggerFadeOut} 
          onMaxZoomIn={triggerMaxZoomIn}
        />
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          enableRotate={true} 
          minPolarAngle={Math.PI / 2} 
          maxPolarAngle={Math.PI / 2} 
        />
      </Canvas>

      {/* Zoom Out Text Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none flex items-center justify-center transition-opacity duration-1000 ease-in-out"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <div 
          className={`${greatVibes.className} text-white/90 text-center w-full px-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] leading-tight`} 
          style={{ fontSize: "clamp(3rem, 12vw, 15rem)" }}
        >
          {displayText}
        </div>
      </div>

      {/* Max Zoom In Birthday Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center transition-opacity duration-1000 ease-in-out translate-y-24 md:translate-y-40 px-2"
        style={{ opacity: maxZoomVisible ? 1 : 0 }}
      >
        <div 
          className={`${greatVibes.className} text-white text-center drop-shadow-[0_0_25px_rgba(255,255,255,0.5)] leading-tight`} 
          style={{ fontSize: "clamp(2.5rem, 12vw, 8rem)" }}
        >
          Happy 21st Anniversary
        </div>
        <div className="text-white/80 mt-2 text-[0.65rem] sm:text-sm md:text-2xl tracking-[0.2em] md:tracking-[0.3em] uppercase font-light drop-shadow-md text-center w-full">
          Love you to the moon and back
        </div>
      </div>
    </div>
  )
}
