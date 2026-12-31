let soundService;

class SoundService {

    storageKey = "pokemart_sound_muted";
    ctx = null;
    muted = false;
    masterGainValue = 0.11;

    constructor()
    {
        this.muted = this.loadMutedState();
        this.setupAudioUnlock();
    }

    loadMutedState()
    {
        try
        {
            return localStorage.getItem(this.storageKey) === "true";
        }
        catch (e)
        {
            return false;
        }
    }

    saveMutedState(val)
    {
        try
        {
            localStorage.setItem(this.storageKey, String(Boolean(val)));
        }
        catch (e)
        {
            // ignore storage errors
        }
    }

    isMuted()
    {
        return this.muted;
    }

    setupAudioUnlock()
    {
        try
        {
            if (typeof document === "undefined") return;
            const unlock = () => {
                this.ensureContext();
            };
            document.addEventListener("pointerdown", unlock, { passive: true, once: true });
            document.addEventListener("keydown", unlock, { passive: true, once: true });
        }
        catch (e)
        {
            // ignore
        }
    }

    ensureContext()
    {
        try
        {
            if (typeof window === "undefined") return null;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;

            if (!this.ctx)
            {
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === "suspended" && typeof this.ctx.resume === "function")
            {
                this.ctx.resume().catch(() => {});
            }
            return this.ctx;
        }
        catch (e)
        {
            return null;
        }
    }

    playTone({ type = "square", startFreq = 440, endFreq = null, startOffset = 0, duration = 0.08, gain = null })
    {
        try
        {
            if (this.muted) return;
            const ctx = this.ensureContext();
            if (!ctx) return;

            const now = ctx.currentTime + startOffset;
            const osc = ctx.createOscillator();
            const amp = ctx.createGain();
            const peak = gain !== null ? gain : this.masterGainValue;

            osc.type = type;
            osc.frequency.setValueAtTime(Math.max(40, startFreq), now);
            if (endFreq !== null && endFreq !== startFreq)
            {
                osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
            }

            amp.gain.setValueAtTime(0.0008, now);
            amp.gain.linearRampToValueAtTime(peak, now + Math.min(0.012, duration * 0.25));
            amp.gain.exponentialRampToValueAtTime(0.0008, now + duration);

            osc.connect(amp);
            amp.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + duration + 0.015);
        }
        catch (e)
        {
            // Never let audio issues interrupt UI or API flows
        }
    }

    // 1. Crisp 2-step Game Boy A-button dialogue blip (880Hz -> 1175Hz, ~70ms)
    playBlip()
    {
        this.playTone({ type: "square", startFreq: 880, startOffset: 0, duration: 0.032, gain: 0.09 });
        this.playTone({ type: "square", startFreq: 1175, startOffset: 0.032, duration: 0.04, gain: 0.095 });
    }

    // 1b. Subtle handheld typewriter micro-tick (soft & non-intrusive)
    playTextTick()
    {
        this.playTone({ type: "triangle", startFreq: 640, endFreq: 720, startOffset: 0, duration: 0.016, gain: 0.025 });
    }

    // 2. Rising pitch Pokéball throw whoosh (320Hz -> 920Hz, ~180ms)
    playThrow()
    {
        this.playTone({ type: "triangle", startFreq: 320, endFreq: 920, startOffset: 0, duration: 0.18, gain: 0.13 });
        this.playTone({ type: "square", startFreq: 380, endFreq: 860, startOffset: 0.02, duration: 0.14, gain: 0.05 });
    }

    // 3. Quick descending red-beam energy-recall sweep (980Hz -> 360Hz, ~160ms)
    playBeamIn()
    {
        this.playTone({ type: "square", startFreq: 980, endFreq: 360, startOffset: 0, duration: 0.16, gain: 0.10 });
        this.playTone({ type: "triangle", startFreq: 1240, endFreq: 480, startOffset: 0.02, duration: 0.13, gain: 0.07 });
    }

    // 4. Upbeat 2-note cart item catch chime (E5 -> B5, ~160ms)
    playBagCatch()
    {
        this.playTone({ type: "square", startFreq: 659.25, startOffset: 0, duration: 0.075, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 987.77, startOffset: 0.072, duration: 0.11, gain: 0.11 });
    }

    // 5. Authentic Pokéball rock sound (240Hz -> 350Hz dual-pulse thud/tick, ~110ms)
    playWiggle()
    {
        this.playTone({ type: "triangle", startFreq: 240, endFreq: 185, startOffset: 0, duration: 0.055, gain: 0.13 });
        this.playTone({ type: "square", startFreq: 350, endFreq: 310, startOffset: 0.05, duration: 0.06, gain: 0.085 });
    }

    playPikachuWiggle()
    {
        this.playWiggle();
    }

    // 6. Crisp lock-click pop + classic 4-note "Gotcha!" capture victory fanfare (G5-G5-G5-E6) + sparkle shimmer
    playCaught()
    {
        // Lock click pop
        this.playTone({ type: "triangle", startFreq: 620, endFreq: 260, startOffset: 0, duration: 0.05, gain: 0.13 });
        // 4-note fanfare: G5 (783.99) - G5 - G5 - E6 (1318.51)
        this.playTone({ type: "square", startFreq: 783.99, startOffset: 0.07, duration: 0.09, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 783.99, startOffset: 0.175, duration: 0.09, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 783.99, startOffset: 0.28, duration: 0.09, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 1318.51, startOffset: 0.39, duration: 0.28, gain: 0.12 });
        // Subtle sparkle shimmer overtone
        this.playTone({ type: "triangle", startFreq: 1567.98, endFreq: 2093.0, startOffset: 0.41, duration: 0.22, gain: 0.065 });
    }

    playPikachuCaught()
    {
        this.playCaught();
    }

    // 7. Distinct species release / start-roam cries
    playPokemonCry(species)
    {
        const key = (species || "pikachu").toLowerCase();
        if (key === "sandile")
        {
            // Snappy low desert crunch/growl riff (210Hz -> 290Hz -> 180Hz sawtooth/triangle)
            this.playTone({ type: "sawtooth", startFreq: 210, endFreq: 290, startOffset: 0, duration: 0.085, gain: 0.095 });
            this.playTone({ type: "triangle", startFreq: 290, endFreq: 180, startOffset: 0.075, duration: 0.12, gain: 0.125 });
            this.playTone({ type: "sawtooth", startFreq: 195, endFreq: 150, startOffset: 0.14, duration: 0.08, gain: 0.08 });
            return;
        }
        if (key === "lickilicky")
        {
            // Playful bouncy comical slurp-boing (320Hz -> 620Hz -> 440Hz sine/triangle bend)
            this.playTone({ type: "sine", startFreq: 320, endFreq: 620, startOffset: 0, duration: 0.11, gain: 0.13 });
            this.playTone({ type: "triangle", startFreq: 620, endFreq: 440, startOffset: 0.10, duration: 0.12, gain: 0.12 });
            this.playTone({ type: "sine", startFreq: 440, endFreq: 560, startOffset: 0.19, duration: 0.09, gain: 0.10 });
            return;
        }
        // Default: 'pikachu' bright high dual electric chirp (1100Hz -> 1650Hz -> 1320Hz)
        this.playTone({ type: "square", startFreq: 1100, endFreq: 1650, startOffset: 0, duration: 0.08, gain: 0.09 });
        this.playTone({ type: "triangle", startFreq: 1650, endFreq: 1320, startOffset: 0.075, duration: 0.09, gain: 0.11 });
        this.playTone({ type: "square", startFreq: 1320, endFreq: 1760, startOffset: 0.15, duration: 0.08, gain: 0.085 });
    }

    playPikachuSendOut()
    {
        this.playPokemonCry("pikachu");
    }

    // 8. 5-note PokéMart / Pokémon Center success melody (B4 - B4 - B4 - G#4 - E5)
    playCheckoutJingle()
    {
        this.playTone({ type: "square", startFreq: 493.88, startOffset: 0.00, duration: 0.10, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 493.88, startOffset: 0.12, duration: 0.10, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 493.88, startOffset: 0.24, duration: 0.10, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 415.30, startOffset: 0.36, duration: 0.12, gain: 0.10 });
        this.playTone({ type: "square", startFreq: 659.25, startOffset: 0.50, duration: 0.30, gain: 0.12 });
        this.playTone({ type: "triangle", startFreq: 329.63, startOffset: 0.50, duration: 0.28, gain: 0.08 });
    }

    // 9. Soft low error/guard bump (220Hz -> 165Hz, ~140ms)
    playError()
    {
        this.playTone({ type: "triangle", startFreq: 220, endFreq: 165, startOffset: 0, duration: 0.14, gain: 0.12 });
        this.playTone({ type: "square", startFreq: 196, endFreq: 146.83, startOffset: 0.02, duration: 0.11, gain: 0.06 });
    }

    // 10. Gen-5 Boss Battle encounter intro riff
    playBattleStart()
    {
        const notes = [330, 392, 494, 587, 659, 587, 659, 784];
        notes.forEach((freq, idx) => {
            this.playTone({
                type: idx % 2 === 0 ? "square" : "triangle",
                startFreq: freq,
                startOffset: idx * 0.055,
                duration: idx === notes.length - 1 ? 0.22 : 0.055,
                gain: idx === notes.length - 1 ? 0.12 : 0.09
            });
        });
    }

    // 11. Attack impact SFX scaled by type effectiveness
    playAttackHit(effectiveness = 1)
    {
        if (effectiveness > 1)
        {
            // Super Effective: heavy double punch + bright crisp accent
            this.playTone({ type: "sawtooth", startFreq: 220, endFreq: 75, startOffset: 0, duration: 0.13, gain: 0.13 });
            this.playTone({ type: "square", startFreq: 520, endFreq: 960, startOffset: 0.04, duration: 0.12, gain: 0.10 });
            this.playTone({ type: "square", startFreq: 784, endFreq: 1175, startOffset: 0.11, duration: 0.10, gain: 0.09 });
            return;
        }
        if (effectiveness < 1)
        {
            // Not Very Effective: muted low thud
            this.playTone({ type: "triangle", startFreq: 165, endFreq: 95, startOffset: 0, duration: 0.12, gain: 0.11 });
            return;
        }
        // Neutral classic hit smack
        this.playTone({ type: "sawtooth", startFreq: 290, endFreq: 110, startOffset: 0, duration: 0.11, gain: 0.11 });
        this.playTone({ type: "square", startFreq: 420, endFreq: 210, startOffset: 0.02, duration: 0.08, gain: 0.07 });
    }

    // 12. Sparkling Pokémon heal / recovery arpeggio
    playHeal()
    {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
            this.playTone({
                type: "triangle",
                startFreq: freq,
                startOffset: idx * 0.065,
                duration: idx === notes.length - 1 ? 0.22 : 0.08,
                gain: 0.11
            });
        });
    }

    // 13. Triumphant Boss Victory fanfare
    playBattleWin()
    {
        const melody = [
            { f: 523.25, t: 0.00, d: 0.10 },
            { f: 659.25, t: 0.11, d: 0.10 },
            { f: 783.99, t: 0.22, d: 0.10 },
            { f: 1046.5, t: 0.34, d: 0.22 },
            { f: 783.99, t: 0.58, d: 0.11 },
            { f: 1046.5, t: 0.71, d: 0.36 }
        ];
        melody.forEach(n => {
            this.playTone({ type: "square", startFreq: n.f, startOffset: n.t, duration: n.d, gain: 0.105 });
            this.playTone({ type: "triangle", startFreq: n.f / 2, startOffset: n.t, duration: n.d, gain: 0.08 });
        });
    }

    toggleMute()
    {
        this.muted = !this.muted;
        this.saveMutedState(this.muted);
        this.updateToggleButton();

        if (!this.muted)
        {
            this.playBlip();
        }
    }

    updateToggleButton()
    {
        try
        {
            if (typeof document === "undefined") return;
            const btn = document.getElementById("sound-toggle-btn");
            if (!btn) return;

            btn.textContent = this.muted ? "🔇" : "🔊";
            btn.setAttribute("aria-pressed", this.muted ? "true" : "false");
            btn.setAttribute("aria-label", this.muted ? "Unmute sound effects" : "Mute sound effects");
            btn.title = this.muted ? "Sound: Muted (Click to unmute)" : "Sound: ON (Click to mute)";
            btn.classList.toggle("is-muted", this.muted);
        }
        catch (e)
        {
            // ignore
        }
    }
}

soundService = new SoundService();

if (typeof document !== "undefined")
{
    document.addEventListener("DOMContentLoaded", () => {
        soundService.updateToggleButton();
    });
}
