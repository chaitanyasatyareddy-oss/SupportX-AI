import React, { useEffect, useRef, useState } from 'react';
import { SupportXLogo } from './SupportXLogo';
import { Sparkles, FastForward, Play } from 'lucide-react';

export const CinematicPlanetIntro = ({ onComplete }) => {
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState('space'); // 'space', 'approach', 'collision', 'logo', 'transition'
  const [progress, setProgress] = useState(0); // 0 to 100
  const [showSkip, setShowSkip] = useState(true);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Starfield Generator
    const starCount = 350;
    const stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 2,
        y: (Math.random() - 0.5) * height * 2,
        z: Math.random() * 1000 + 100,
        size: Math.random() * 1.8 + 0.4,
        baseAlpha: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 0.05 + 0.01,
        color: Math.random() > 0.4 ? '#FFFFFF' : (Math.random() > 0.5 ? '#93C5FD' : '#DDD6FE')
      });
    }

    // Explosion Debris Particles
    const particleCount = 220;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 14 + 2;
      particles.push({
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4 + 1.5,
        alpha: 1,
        decay: Math.random() * 0.012 + 0.005,
        color: Math.random() > 0.5 ? '#287BFF' : (Math.random() > 0.3 ? '#8B5CF6' : '#FFFFFF'),
        glow: Math.random() * 15 + 5
      });
    }

    // Expanding Shockwave Rings
    const rings = [
      { radius: 0, maxRadius: Math.max(width, height) * 0.9, speed: 12, alpha: 1, color: '#287BFF', width: 4 },
      { radius: 0, maxRadius: Math.max(width, height) * 0.8, speed: 9, alpha: 0.9, color: '#FFFFFF', width: 6 },
      { radius: 0, maxRadius: Math.max(width, height) * 1.1, speed: 15, alpha: 0.8, color: '#8B5CF6', width: 5 }
    ];

    // Plasma arcs between planets
    let arcPoints = [];

    const TOTAL_DURATION = 12500; // 12.5 seconds total cinematic experience

    const render = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const t = Math.min(elapsed / TOTAL_DURATION, 1);
      setProgress(Math.round(t * 100));

      // Clear Screen with deep cosmic base
      ctx.fillStyle = '#050509';
      ctx.fillRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // Camera Shake calculation
      let shakeX = 0;
      let shakeY = 0;

      // Timeline Scene Segmentation
      // 0.0 - 2.5s : Deep Space & Nebulae (Scene 1)
      // 2.5 - 6.5s : Planets Approach (Scene 2)
      // 6.5 - 9.0s : Impact & Cosmic Supernova (Scene 3)
      // 9.0 - 12.0s: SupportX Logo Reveal (Scene 4)
      // 12.0s+     : Transition to Login (Scene 5)

      if (elapsed < 2500) {
        setPhase('space');
      } else if (elapsed < 6500) {
        setPhase('approach');
        // subtle rumble before impact
        if (elapsed > 5500) {
          const rumble = (elapsed - 5500) / 1000;
          shakeX = (Math.random() - 0.5) * rumble * 6;
          shakeY = (Math.random() - 0.5) * rumble * 6;
        }
      } else if (elapsed < 9000) {
        setPhase('collision');
        // intense collision shock
        const impactElapsed = elapsed - 6500;
        const decay = Math.max(0, 1 - impactElapsed / 2200);
        shakeX = (Math.random() - 0.5) * 22 * decay;
        shakeY = (Math.random() - 0.5) * 22 * decay;
      } else if (elapsed < 12000) {
        setPhase('logo');
      } else {
        setPhase('transition');
        if (elapsed >= TOTAL_DURATION) {
          onComplete && onComplete();
          return;
        }
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // --- 1. Draw Nebula Glows (Background Depth) ---
      const nebulaAlpha = Math.min(elapsed / 1500, 1);
      const bgGrad1 = ctx.createRadialGradient(width * 0.25, height * 0.4, 50, width * 0.25, height * 0.4, width * 0.6);
      bgGrad1.addColorStop(0, `rgba(40, 123, 255, ${0.18 * nebulaAlpha})`);
      bgGrad1.addColorStop(0.6, `rgba(14, 25, 55, ${0.08 * nebulaAlpha})`);
      bgGrad1.addColorStop(1, 'rgba(5, 5, 9, 0)');
      ctx.fillStyle = bgGrad1;
      ctx.fillRect(0, 0, width, height);

      const bgGrad2 = ctx.createRadialGradient(width * 0.75, height * 0.6, 50, width * 0.75, height * 0.6, width * 0.6);
      bgGrad2.addColorStop(0, `rgba(139, 92, 246, ${0.16 * nebulaAlpha})`);
      bgGrad2.addColorStop(0.6, `rgba(20, 15, 45, ${0.08 * nebulaAlpha})`);
      bgGrad2.addColorStop(1, 'rgba(5, 5, 9, 0)');
      ctx.fillStyle = bgGrad2;
      ctx.fillRect(0, 0, width, height);

      // --- 2. Draw 3D Parallax Starfield ---
      const starSpeed = elapsed < 6500 ? 1.5 : (elapsed < 9000 ? 5 : 0.8);
      for (const star of stars) {
        star.z -= starSpeed;
        if (star.z <= 0) {
          star.z = 1000;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = 400 / star.z;
        const px = star.x * k + centerX;
        const py = star.y * k + centerY;

        if (px >= 0 && px < width && py >= 0 && py < height) {
          const depthAlpha = Math.min(1, (1000 - star.z) / 800);
          const twinkle = Math.sin(timestamp * star.twinkleSpeed) * 0.2 + 0.8;
          ctx.fillStyle = star.color;
          ctx.globalAlpha = star.baseAlpha * depthAlpha * twinkle * nebulaAlpha;
          ctx.beginPath();
          ctx.arc(px, py, star.size * k * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1.0;

      // --- 3. Scene 2: Two Planets Approaching ---
      if (elapsed >= 2200 && elapsed < 7000) {
        const approachT = Math.min((elapsed - 2200) / 4400, 1);
        // Easing function for realistic gravitational acceleration
        const easeGrav = Math.pow(approachT, 2.2);

        const planetRadius = Math.min(width, height) * 0.16;

        // Positions: start outside screen and meet at centerX
        const leftStartX = -planetRadius * 1.5;
        const rightStartX = width + planetRadius * 1.5;

        const leftTargetX = centerX - planetRadius * 0.65;
        const rightTargetX = centerX + planetRadius * 0.65;

        const planet1X = leftStartX + (leftTargetX - leftStartX) * easeGrav;
        const planet1Y = centerY - 15;

        const planet2X = rightStartX - (rightStartX - rightTargetX) * easeGrav;
        const planet2Y = centerY + 15;

        // Draw Plasma Bolts when planets are close
        if (approachT > 0.65) {
          const arcIntensity = (approachT - 0.65) / 0.35;
          ctx.save();
          ctx.strokeStyle = Math.random() > 0.5 ? '#60A5FA' : '#C084FC';
          ctx.shadowColor = '#287BFF';
          ctx.shadowBlur = 15;
          ctx.lineWidth = Math.random() * 3 + 1;
          ctx.beginPath();
          ctx.moveTo(planet1X + planetRadius * 0.8, planet1Y);
          
          const midX = (planet1X + planet2X) / 2;
          const midY = (planet1Y + planet2Y) / 2 + (Math.random() - 0.5) * 60;
          ctx.quadraticCurveTo(midX, midY, planet2X - planetRadius * 0.8, planet2Y);
          ctx.stroke();
          ctx.restore();
        }

        // --- DRAW PLANET 1: Electric Blue Gas Giant (Left) ---
        ctx.save();
        // Atmosphere Outer Glow
        const halo1 = ctx.createRadialGradient(planet1X, planet1Y, planetRadius * 0.8, planet1X, planet1Y, planetRadius * 1.45);
        halo1.addColorStop(0, 'rgba(40, 123, 255, 0.45)');
        halo1.addColorStop(0.5, 'rgba(30, 64, 175, 0.25)');
        halo1.addColorStop(1, 'rgba(40, 123, 255, 0)');
        ctx.fillStyle = halo1;
        ctx.beginPath();
        ctx.arc(planet1X, planet1Y, planetRadius * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Planet 1 Body
        ctx.beginPath();
        ctx.arc(planet1X, planet1Y, planetRadius, 0, Math.PI * 2);
        ctx.clip();

        // Base sphere surface
        const surf1 = ctx.createRadialGradient(
          planet1X - planetRadius * 0.35,
          planet1Y - planetRadius * 0.35,
          planetRadius * 0.1,
          planet1X,
          planet1Y,
          planetRadius
        );
        surf1.addColorStop(0, '#93C5FD');
        surf1.addColorStop(0.25, '#3B82F6');
        surf1.addColorStop(0.6, '#1E40AF');
        surf1.addColorStop(0.9, '#0F172A');
        surf1.addColorStop(1, '#020617');
        ctx.fillStyle = surf1;
        ctx.fillRect(planet1X - planetRadius, planet1Y - planetRadius, planetRadius * 2, planetRadius * 2);

        // Planet 1 Surface Bands / Cloud Streaks
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        for (let b = -4; b <= 4; b++) {
          ctx.fillRect(planet1X - planetRadius, planet1Y + b * (planetRadius * 0.2), planetRadius * 2, planetRadius * 0.08);
        }

        // Atmospheric Edge Crescent Light
        const rim1 = ctx.createRadialGradient(
          planet1X + planetRadius * 0.6,
          planet1Y,
          planetRadius * 0.7,
          planet1X,
          planet1Y,
          planetRadius
        );
        rim1.addColorStop(0, 'rgba(0, 0, 0, 0)');
        rim1.addColorStop(0.85, 'rgba(56, 189, 248, 0.4)');
        rim1.addColorStop(1, 'rgba(186, 230, 253, 0.9)');
        ctx.fillStyle = rim1;
        ctx.fillRect(planet1X - planetRadius, planet1Y - planetRadius, planetRadius * 2, planetRadius * 2);
        ctx.restore();

        // --- DRAW PLANET 2: Neon Violet Celestial Titan (Right) ---
        ctx.save();
        // Atmosphere Outer Glow
        const halo2 = ctx.createRadialGradient(planet2X, planet2Y, planetRadius * 0.8, planet2X, planet2Y, planetRadius * 1.5);
        halo2.addColorStop(0, 'rgba(139, 92, 246, 0.5)');
        halo2.addColorStop(0.5, 'rgba(109, 40, 217, 0.25)');
        halo2.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.fillStyle = halo2;
        ctx.beginPath();
        ctx.arc(planet2X, planet2Y, planetRadius * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Planet 2 Body
        ctx.beginPath();
        ctx.arc(planet2X, planet2Y, planetRadius, 0, Math.PI * 2);
        ctx.clip();

        // Base sphere surface
        const surf2 = ctx.createRadialGradient(
          planet2X + planetRadius * 0.35,
          planet2Y - planetRadius * 0.35,
          planetRadius * 0.1,
          planet2X,
          planet2Y,
          planetRadius
        );
        surf2.addColorStop(0, '#E9D5FF');
        surf2.addColorStop(0.25, '#A855F7');
        surf2.addColorStop(0.6, '#6D28D9');
        surf2.addColorStop(0.9, '#1E1B4B');
        surf2.addColorStop(1, '#050509');
        ctx.fillStyle = surf2;
        ctx.fillRect(planet2X - planetRadius, planet2Y - planetRadius, planetRadius * 2, planetRadius * 2);

        // Planet 2 Rings & Auroral Bands
        ctx.fillStyle = 'rgba(216, 180, 254, 0.18)';
        for (let b = -3; b <= 3; b++) {
          ctx.fillRect(planet2X - planetRadius, planet2Y + b * (planetRadius * 0.25), planetRadius * 2, planetRadius * 0.1);
        }

        // Rim highlight on collision face
        const rim2 = ctx.createRadialGradient(
          planet2X - planetRadius * 0.6,
          planet2Y,
          planetRadius * 0.7,
          planet2X,
          planet2Y,
          planetRadius
        );
        rim2.addColorStop(0, 'rgba(0, 0, 0, 0)');
        rim2.addColorStop(0.85, 'rgba(192, 132, 252, 0.4)');
        rim2.addColorStop(1, 'rgba(250, 232, 255, 0.9)');
        ctx.fillStyle = rim2;
        ctx.fillRect(planet2X - planetRadius, planet2Y - planetRadius, planetRadius * 2, planetRadius * 2);
        ctx.restore();
      }

      // --- 4. Scene 3: The Spectacular Planet Collision (6.5s – 9.5s) ---
      if (elapsed >= 6500) {
        const impactTime = (elapsed - 6500) / 1000; // seconds since impact

        // Central Supernova Flash (Whiteout / Chromatic Flare)
        if (impactTime < 1.4) {
          const flashAlpha = Math.max(0, 1 - impactTime / 1.4);
          const flashGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, width * 0.7);
          flashGrad.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
          flashGrad.addColorStop(0.2, `rgba(147, 197, 253, ${flashAlpha * 0.9})`);
          flashGrad.addColorStop(0.4, `rgba(192, 132, 252, ${flashAlpha * 0.7})`);
          flashGrad.addColorStop(0.8, `rgba(40, 123, 255, ${flashAlpha * 0.3})`);
          flashGrad.addColorStop(1, 'rgba(5, 5, 9, 0)');
          ctx.fillStyle = flashGrad;
          ctx.fillRect(0, 0, width, height);

          // Horizontal & Vertical Anamorphic Lens Flares
          ctx.save();
          ctx.fillStyle = `rgba(96, 165, 250, ${flashAlpha * 0.8})`;
          ctx.fillRect(0, centerY - 2, width, 4);
          ctx.fillStyle = `rgba(192, 132, 252, ${flashAlpha * 0.6})`;
          ctx.fillRect(0, centerY - 1, width, 2);
          ctx.restore();
        }

        // Concentric Expanding Energy Shockwaves
        for (const ring of rings) {
          ring.radius += ring.speed;
          if (ring.radius < ring.maxRadius) {
            const ringAlpha = Math.max(0, (1 - ring.radius / ring.maxRadius) * ring.alpha);
            ctx.save();
            ctx.strokeStyle = ring.color;
            ctx.lineWidth = ring.width;
            ctx.shadowColor = ring.color;
            ctx.shadowBlur = 20;
            ctx.globalAlpha = ringAlpha;
            ctx.beginPath();
            ctx.arc(centerX, centerY, ring.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Particle Debris Burst with Physics
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.97; // air/vacuum drag
          p.vy *= 0.97;
          p.alpha = Math.max(0, p.alpha - p.decay);

          if (p.alpha > 0) {
            ctx.save();
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = p.glow;
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(centerX + p.x, centerY + p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      ctx.restore(); // restore shake translation

      // Continue render loop
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#050509] flex flex-col items-center justify-center overflow-hidden select-none">
      {/* 60 FPS Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full z-10" />

      {/* Top Sci-Fi Status Pill & Skip Button */}
      <div className="absolute top-6 left-6 right-6 z-30 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center space-x-2 bg-slate-900/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-800 text-slate-300">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          <span className="text-slate-400">STATUS:</span>
          <span className="text-blue-400 uppercase font-semibold">
            {phase === 'space' && 'SCENE 01 // DEEP SPACE REVEAL'}
            {phase === 'approach' && 'SCENE 02 // CELESTIAL CONVERGENCE'}
            {phase === 'collision' && 'SCENE 03 // COSMIC SINGULARITY'}
            {phase === 'logo' && 'SCENE 04 // SUPPORTX AI GENESIS'}
            {phase === 'transition' && 'SCENE 05 // SYSTEM READY'}
          </span>
        </div>

        {showSkip && (
          <button
            onClick={() => onComplete && onComplete()}
            className="group flex items-center space-x-2 bg-slate-900/80 hover:bg-indigo-950/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-slate-700/80 hover:border-blue-500/80 text-slate-300 hover:text-white transition shadow-lg"
          >
            <span className="font-sans font-medium text-xs">Skip Cinematic</span>
            <FastForward className="w-3.5 h-3.5 text-blue-400 group-hover:translate-x-0.5 transition" />
          </button>
        )}
      </div>

      {/* Centerpiece: Logo Reveal (Scene 4: 8.5s - 12.5s) */}
      {(phase === 'logo' || phase === 'transition') && (
        <div className="relative z-20 flex flex-col items-center justify-center text-center space-y-6 animate-fade-in">
          {/* Glowing Energy Ring with Logo */}
          <div className="relative flex items-center justify-center transform transition-all duration-1000 scale-105 hover:scale-110">
            {/* Outer expanding shockwave light */}
            <div className="absolute w-64 h-64 rounded-full bg-gradient-to-r from-blue-600/30 to-purple-600/30 blur-2xl animate-pulse" />
            
            {/* Logo Icon */}
            <SupportXLogo className="w-24 h-24 sm:w-28 sm:h-28" animated={true} glow={true} />
          </div>

          {/* Typography with Cinematic Specular Sweep */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white flex items-center justify-center space-x-2">
              <span className="tracking-tighter">SupportX</span>
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(40,123,255,0.8)]">
                AI
              </span>
            </h1>

            <p className="text-xs sm:text-sm font-semibold tracking-widest text-slate-300 uppercase letter-spacing-[0.25em] drop-shadow-md">
              Smarter Support. Faster Solutions.
            </p>
          </div>

          {/* Sci-Fi Specular Light Sweep Overlay */}
          <div className="pt-4 flex items-center space-x-2 text-[11px] font-mono text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>AI Neural Multi-Agent Orchestrator Initialized</span>
          </div>
        </div>
      )}

      {/* Bottom Progress Bar */}
      <div className="absolute bottom-4 left-8 right-8 z-30">
        <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
