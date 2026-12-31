let pokemonSquad;
let pikachuBuddy;

const SQUAD_SPECIES = [
    {
        key: "pikachu",
        id: "mascot-pikachu",
        dex: 25,
        name: "Pikachu",
        shortLabel: "Pika",
        emoji: "⚡",
        idleTip: "⚡ Pikachu — Click to roam!",
        roamTip: "🔴 Click to Catch Pikachu!",
        restLabel: "🔴 Pika",
        phrases: ["Pika Pika! ⚡", "Zoomies! ⚡", "Volt Tackle! ⚡"],
        animatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/25.gif",
        staticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
        size: 54,
        speed: 410,
        hopAmp: 11,
        hopFreq: 17,
        tiltDeg: 7,
        sparkGlyphs: ["⚡", "✦"],
        sparkColor: "#facc15",
        fallbackSvg: `
            <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
                <path d="M18 24 L10 6 L25 17 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M10 6 L16 14 L13 15 Z" fill="#0f172a"/>
                <path d="M46 24 L54 6 L39 17 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M54 6 L48 14 L51 15 Z" fill="#0f172a"/>
                <ellipse cx="32" cy="36" rx="18" ry="16" fill="#facc15" stroke="#0f172a" stroke-width="2.4"/>
                <circle cx="25" cy="33" r="2.6" fill="#0f172a"/>
                <circle cx="39" cy="33" r="2.6" fill="#0f172a"/>
                <circle cx="19" cy="39" r="3.6" fill="#ef4444"/>
                <circle cx="45" cy="39" r="3.6" fill="#ef4444"/>
                <path d="M29 38 Q32 41 35 38" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
            </svg>
        `
    },
    {
        key: "sandile",
        id: "mascot-sandile",
        dex: 551,
        name: "Sandile",
        shortLabel: "Sandile",
        emoji: "🕶️",
        idleTip: "🕶️ Sandile — Click to roam!",
        roamTip: "🔴 Click to Catch Sandile!",
        restLabel: "🔴 Sandile",
        phrases: ["Sandile scurry! 🕶️", "Desert dash! 🏜️", "Dig mode! 🕶️"],
        animatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/551.gif",
        staticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/551.png",
        size: 58,
        speed: 340,
        hopAmp: 5,
        hopFreq: 21,
        tiltDeg: 4,
        sparkGlyphs: ["•", "✦"],
        sparkColor: "#d97706",
        fallbackSvg: `
            <svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">
                <ellipse cx="34" cy="40" rx="22" ry="11" fill="#d6b48c" stroke="#0f172a" stroke-width="2.4"/>
                <path d="M10 38 L22 34 L22 45 L10 42 Z" fill="#d6b48c" stroke="#0f172a" stroke-width="2.2"/>
                <rect x="26" y="30" width="6" height="19" rx="2" fill="#1e293b"/>
                <rect x="38" y="31" width="6" height="18" rx="2" fill="#1e293b"/>
                <rect x="17" y="25" width="18" height="9" rx="4" fill="#0f172a"/>
                <circle cx="22" cy="29.5" r="2.5" fill="#ffffff"/>
                <circle cx="30" cy="29.5" r="2.5" fill="#ffffff"/>
                <circle cx="22" cy="29.5" r="1.2" fill="#0f172a"/>
                <circle cx="30" cy="29.5" r="1.2" fill="#0f172a"/>
            </svg>
        `
    },
    {
        key: "lickilicky",
        id: "mascot-lickilicky",
        dex: 463,
        name: "Lickilicky",
        shortLabel: "Lickilicky",
        emoji: "👅",
        idleTip: "👅 Lickilicky — Click to roam!",
        roamTip: "🔴 Click to Catch Lickilicky!",
        restLabel: "🔴 Lickilicky",
        phrases: ["Lickilicky waddle! 👅", "Boing boing! ✨", "Snack time! 👅"],
        animatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/463.gif",
        staticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/463.png",
        size: 64,
        speed: 255,
        hopAmp: 14,
        hopFreq: 11,
        tiltDeg: 10,
        sparkGlyphs: ["✨", "•"],
        sparkColor: "#f472b6",
        fallbackSvg: `
            <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">
                <circle cx="32" cy="36" r="21" fill="#f9a8d4" stroke="#0f172a" stroke-width="2.4"/>
                <path d="M27 16 Q32 6 38 15" fill="none" stroke="#f9a8d4" stroke-width="5" stroke-linecap="round"/>
                <path d="M20 38 Q32 45 44 38 L41 48 Q32 52 23 48 Z" fill="#fef08a" stroke="#0f172a" stroke-width="1.8"/>
                <circle cx="25" cy="29" r="2.6" fill="#0f172a"/>
                <circle cx="39" cy="29" r="2.6" fill="#0f172a"/>
                <ellipse cx="32" cy="36" rx="6" ry="7" fill="#ec4899" stroke="#0f172a" stroke-width="1.8"/>
            </svg>
        `
    }
];

const RESTING_POKEBALL_SVG = `
    <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#ffffff" stroke="#0f172a" stroke-width="2.8"/>
        <path d="M2 20 A18 18 0 0 1 38 20 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.8"/>
        <path d="M9 12 A12 12 0 0 1 16 8" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="2" y1="20" x2="38" y2="20" stroke="#0f172a" stroke-width="3.2"/>
        <circle cx="20" cy="20" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.6"/>
        <circle cx="20" cy="20" r="2.5" fill="#facc15"/>
    </svg>
`;

class MascotMember {

    constructor(spec, manager)
    {
        this.spec = spec;
        this.key = spec.key;
        this.name = spec.name;
        this.manager = manager;

        // Independent state: 'idle' | 'roaming' | 'catching' | 'caught'
        this.state = "idle";
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.hopPhase = Math.random() * Math.PI * 2;
        this.facingRight = true;
        this.nextTurnAt = 0;
        this.lastSparkTime = 0;
        this.bubbleTimer = null;
    }

    mount(perchSlot)
    {
        this.perchSlot = perchSlot;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = this.spec.id;
        btn.className = `mascot-buddy mascot-${this.key} is-idle`;
        btn.setAttribute("data-species", this.key);
        btn.setAttribute("aria-label", this.spec.idleTip);

        const hoverTip = document.createElement("span");
        hoverTip.className = "pikachu-speech-bubble pikachu-hover-tip";
        hoverTip.textContent = this.spec.idleTip;

        const activeBubble = document.createElement("span");
        activeBubble.className = "pikachu-speech-bubble pikachu-active-bubble hidden";

        const spriteWrap = document.createElement("span");
        spriteWrap.className = "mascot-sprite-wrap";

        const img = document.createElement("img");
        img.className = "mascot-sprite-img";
        img.style.width = `${this.spec.size}px`;
        img.style.height = `${this.spec.size}px`;
        img.src = this.spec.animatedUrl;
        img.alt = this.name;
        img.draggable = false;
        img.onerror = () => {
            if (!img.dataset.fallbackStep)
            {
                img.dataset.fallbackStep = "static";
                img.src = this.spec.staticUrl;
            }
            else
            {
                spriteWrap.innerHTML = this.spec.fallbackSvg;
            }
        };

        spriteWrap.appendChild(img);
        btn.appendChild(hoverTip);
        btn.appendChild(activeBubble);
        btn.appendChild(spriteWrap);

        // Resting labeled mini Pokéball when caught
        const restBall = document.createElement("button");
        restBall.type = "button";
        restBall.id = `rest-ball-${this.key}`;
        restBall.className = "mascot-rest-ball hidden";
        restBall.setAttribute("aria-label", `Send out ${this.name}`);
        restBall.innerHTML = `
            <span class="pikachu-speech-bubble pikachu-hover-tip">Send out ${this.name}!</span>
            <span class="rest-ball-inner">${RESTING_POKEBALL_SVG}</span>
            <span class="rest-ball-label">${this.spec.restLabel}</span>
        `;

        perchSlot.appendChild(btn);
        perchSlot.appendChild(restBall);

        this.el = btn;
        this.spriteWrap = spriteWrap;
        this.hoverTip = hoverTip;
        this.activeBubble = activeBubble;
        this.restBallEl = restBall;

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.handleClick();
        });

        restBall.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof trainerThrow !== "undefined" && trainerThrow)
            {
                trainerThrow.releasePokemon(this.key);
            }
            else
            {
                this.releaseFromBall();
            }
        });
    }

    getPerchCoords()
    {
        if (this.perchSlot && typeof this.perchSlot.getBoundingClientRect === "function")
        {
            const rect = this.perchSlot.getBoundingClientRect();
            if (rect.width > 0 || rect.height > 0)
            {
                return { x: rect.left, y: rect.top };
            }
        }
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        const offsets = { pikachu: 260, sandile: 326, lickilicky: 396 };
        return { x: offsets[this.key] || 280, y: vh - 76 };
    }

    getLiveCenter()
    {
        if (this.el && typeof this.el.getBoundingClientRect === "function")
        {
            const rect = this.el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0)
            {
                return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
            }
        }
        const half = this.spec.size / 2;
        return { x: this.x + half, y: this.y + half };
    }

    showBubble(text, durationMs = 1500)
    {
        if (!this.activeBubble) return;
        this.activeBubble.textContent = text;
        this.activeBubble.classList.remove("hidden");
        if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
        this.bubbleTimer = setTimeout(() => {
            if (this.activeBubble) this.activeBubble.classList.add("hidden");
            this.bubbleTimer = null;
        }, durationMs);
    }

    spawnTrail(count = 1)
    {
        const now = Date.now();
        if (count <= 2 && now - this.lastSparkTime < 110) return;
        this.lastSparkTime = now;

        const half = this.spec.size / 2;
        for (let i = 0; i < count; i++)
        {
            const spark = document.createElement("span");
            spark.className = "pikachu-spark";
            spark.textContent = this.spec.sparkGlyphs[i % this.spec.sparkGlyphs.length];
            spark.style.color = this.spec.sparkColor;
            const dx = (Math.random() - 0.5) * (count > 2 ? 48 : 20);
            const dy = (Math.random() - 0.5) * (count > 2 ? 38 : 16) - 8;
            spark.style.left = `${this.x + half + (Math.random() - 0.5) * 14}px`;
            spark.style.top = `${this.y + half + (Math.random() - 0.5) * 10}px`;
            spark.style.setProperty("--spark-dx", `${dx.toFixed(1)}px`);
            spark.style.setProperty("--spark-dy", `${dy.toFixed(1)}px`);
            document.body.appendChild(spark);

            setTimeout(() => {
                if (spark.parentNode) spark.parentNode.removeChild(spark);
            }, 480);
        }
    }

    pickRandomVelocity(nowMs)
    {
        // Bias initial angle upward/outward into viewport when launching from bottom dock
        const angle = (Math.random() * Math.PI * 2);
        const speed = this.spec.speed * (0.88 + Math.random() * 0.24);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        if (Math.abs(this.vx) < speed * 0.35)
        {
            this.vx = (Math.random() > 0.5 ? 1 : -1) * speed * 0.65;
        }
        this.nextTurnAt = nowMs + 1400 + Math.random() * 1400;
    }

    handleClick()
    {
        if (this.state === "catching" || this.state === "caught")
        {
            return;
        }

        if (this.state === "roaming")
        {
            if (typeof trainerThrow !== "undefined" && trainerThrow && typeof trainerThrow.capturePokemon === "function")
            {
                trainerThrow.capturePokemon(this.key);
                return;
            }
        }

        this.startRoaming();
    }

    startRoaming(customPhrase)
    {
        if (this.state === "catching") return;

        const home = this.getPerchCoords();
        this.x = home.x;
        this.y = home.y;
        this.hopPhase = 0;

        // Launch briskly upward and across the screen
        const launchAngle = -(Math.PI * 0.18 + Math.random() * Math.PI * 0.45);
        this.vx = Math.cos(launchAngle) * this.spec.speed * (Math.random() > 0.25 ? 1 : -1);
        this.vy = Math.sin(launchAngle) * this.spec.speed;
        this.facingRight = this.vx >= 0;
        this.nextTurnAt = (typeof performance !== "undefined" ? performance.now() : Date.now()) + 1200 + Math.random() * 1000;

        this.state = "roaming";

        if (this.restBallEl) this.restBallEl.classList.add("hidden");
        if (this.el)
        {
            this.el.classList.remove("hidden", "is-idle", "is-beaming");
            this.el.classList.add("is-roaming");
            this.el.style.left = "0px";
            this.el.style.top = "0px";
            this.el.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0)`;
            if (this.el.parentNode !== document.body)
            {
                document.body.appendChild(this.el);
            }
        }

        if (this.hoverTip)
        {
            this.hoverTip.textContent = this.spec.roamTip;
        }

        const phrase = typeof customPhrase === "string"
            ? customPhrase
            : this.spec.phrases[Math.floor(Math.random() * this.spec.phrases.length)];
        this.showBubble(phrase, 1450);
        this.spawnTrail(5);

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playPokemonCry(this.key);
        }

        this.manager.notifyStateChange();
        this.manager.ensureLoop();
    }

    beginCapture()
    {
        this.state = "catching";
        this.manager.notifyStateChange();
    }

    freezeAndBeamIn()
    {
        this.vx = 0;
        this.vy = 0;
        if (this.el)
        {
            this.el.classList.add("is-beaming");
        }
    }

    setCaughtState()
    {
        this.state = "caught";
        this.vx = 0;
        this.vy = 0;

        if (this.el)
        {
            this.el.classList.remove("is-roaming", "is-beaming", "is-idle");
            this.el.classList.add("hidden");
            this.el.style.transform = "";
            this.el.style.left = "";
            this.el.style.top = "";
            if (this.perchSlot && this.el.parentNode !== this.perchSlot)
            {
                this.perchSlot.appendChild(this.el);
            }
        }
        if (this.spriteWrap)
        {
            this.spriteWrap.style.transform = "";
        }
        if (this.restBallEl)
        {
            this.restBallEl.classList.remove("hidden");
        }

        this.manager.notifyStateChange();
    }

    releaseFromBall()
    {
        const home = this.getPerchCoords();
        if (this.restBallEl)
        {
            this.restBallEl.classList.add("hidden");
        }

        const flash = document.createElement("div");
        flash.className = "release-light-flash";
        flash.style.left = `${home.x + 28}px`;
        flash.style.top = `${home.y + 28}px`;
        document.body.appendChild(flash);
        setTimeout(() => {
            if (flash.parentNode) flash.parentNode.removeChild(flash);
        }, 420);

        this.state = "idle";
        this.startRoaming(`Go, ${this.name}! ${this.spec.emoji}`);
    }

    tick(dt, nowMs)
    {
        if (this.state !== "roaming" && this.state !== "catching") return;
        if (this.vx === 0 && this.vy === 0) return;

        const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        const minX = 44;
        const maxX = Math.max(minX + 100, vw - 135);
        const minY = 92;
        const maxY = Math.max(minY + 100, vh - 110);

        if (this.state === "roaming" && nowMs >= this.nextTurnAt)
        {
            this.pickRandomVelocity(nowMs);
        }

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Smooth bounce off viewport boundaries
        if (this.x <= minX)
        {
            this.x = minX;
            this.vx = Math.abs(this.vx);
        }
        else if (this.x >= maxX)
        {
            this.x = maxX;
            this.vx = -Math.abs(this.vx);
        }

        if (this.y <= minY)
        {
            this.y = minY;
            this.vy = Math.abs(this.vy);
        }
        else if (this.y >= maxY)
        {
            this.y = maxY;
            this.vy = -Math.abs(this.vy);
        }

        if (Math.abs(this.vx) > 4)
        {
            this.facingRight = this.vx > 0;
        }

        this.hopPhase += dt * this.spec.hopFreq;
        const hopY = -Math.abs(Math.sin(this.hopPhase)) * this.spec.hopAmp;
        const tilt = this.key === "lickilicky"
            ? Math.sin(this.hopPhase) * this.spec.tiltDeg
            : (this.facingRight ? this.spec.tiltDeg : -this.spec.tiltDeg);
        const scaleX = this.facingRight ? -1 : 1;

        if (this.el)
        {
            this.el.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0)`;
        }
        if (this.spriteWrap)
        {
            this.spriteWrap.style.transform = `translateY(${hopY.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scaleX(${scaleX})`;
        }

        if (this.state === "roaming")
        {
            this.spawnTrail(1);
        }
    }
}

class PokemonSquadManager {

    members = {};
    order = ["pikachu", "sandile", "lickilicky"];
    rafId = null;
    lastFrameTime = 0;

    init()
    {
        if (document.getElementById("pokemart-bottom-dock"))
        {
            return;
        }

        const linkedinHref = (typeof config !== "undefined" && config && config.linkedinUrl)
            ? config.linkedinUrl
            : (typeof LINKEDIN_URL !== "undefined" ? LINKEDIN_URL : "https://www.linkedin.com/in/michael-trevino-9b8838437/");

        const githubHref = (typeof config !== "undefined" && config && config.githubUrl)
            ? config.githubUrl
            : (typeof GITHUB_URL !== "undefined" ? GITHUB_URL : "https://github.com/michaeltr1");

        const dock = document.createElement("div");
        dock.id = "pokemart-bottom-dock";
        dock.className = "bottom-left-dock";

        // Social Pills Row (LinkedIn + GitHub)
        const socialGroup = document.createElement("div");
        socialGroup.className = "dock-social-group";

        const linkedinLink = document.createElement("a");
        linkedinLink.id = "dock-linkedin-pill";
        linkedinLink.className = "linkedin-dock-pill";
        linkedinLink.href = linkedinHref;
        linkedinLink.target = "_blank";
        linkedinLink.rel = "noopener noreferrer";
        linkedinLink.innerHTML = `
            <span class="linkedin-in-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V23h-4V8zm7.5 0h3.8v2.05h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V23h-4v-7.85c0-1.87-.03-4.28-2.61-4.28-2.61 0-3.01 2.04-3.01 4.14V23h-4V8z"/>
                </svg>
            </span>
            <span>Michael Trevino</span>
        `;

        const githubLink = document.createElement("a");
        githubLink.id = "dock-github-pill";
        githubLink.className = "github-dock-pill";
        githubLink.href = githubHref;
        githubLink.target = "_blank";
        githubLink.rel = "noopener noreferrer";
        githubLink.innerHTML = `
            <span class="github-icon-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/>
                </svg>
            </span>
            <span>GitHub</span>
        `;

        socialGroup.appendChild(linkedinLink);
        socialGroup.appendChild(githubLink);
        dock.appendChild(socialGroup);

        // 3-Pokémon Squad Perches (Pikachu -> Sandile -> Lickilicky)
        const squadRow = document.createElement("div");
        squadRow.id = "pokemon-squad-dock";
        squadRow.className = "pokemon-squad-dock";

        SQUAD_SPECIES.forEach(spec => {
            const slot = document.createElement("div");
            slot.id = `perch-${spec.key}`;
            slot.className = `mascot-perch-slot perch-${spec.key}`;

            const member = new MascotMember(spec, this);
            member.mount(slot);
            this.members[spec.key] = member;

            squadRow.appendChild(slot);
        });

        dock.appendChild(squadRow);
        document.body.appendChild(dock);

        pikachuBuddy = this.members.pikachu;
        this.notifyStateChange();
    }

    getMember(key)
    {
        return this.members[key] || null;
    }

    getAllMembers()
    {
        return this.order.map(k => this.members[k]).filter(Boolean);
    }

    getRoamingMembers()
    {
        return this.getAllMembers().filter(m => m.state === "roaming");
    }

    getIdleMembers()
    {
        return this.getAllMembers().filter(m => m.state === "idle");
    }

    getCaughtSpecies()
    {
        return this.getAllMembers()
            .filter(m => m.state === "caught")
            .map(m => m.key);
    }

    areAllCaught()
    {
        const all = this.getAllMembers();
        return all.length > 0 && all.every(m => m.state === "caught");
    }

    notifyStateChange()
    {
        if (typeof trainerThrow !== "undefined" && trainerThrow && typeof trainerThrow.syncSquadControls === "function")
        {
            trainerThrow.syncSquadControls();
        }
    }

    ensureLoop()
    {
        if (this.rafId !== null) return;
        this.lastFrameTime = 0;

        const step = (timestamp) => {
            const dt = this.lastFrameTime ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05) : 0.016;
            this.lastFrameTime = timestamp;

            const active = this.getAllMembers().filter(m => m.state === "roaming" || m.state === "catching");
            if (active.length === 0)
            {
                this.rafId = null;
                return;
            }

            active.forEach(m => m.tick(dt, timestamp));
            this.rafId = requestAnimationFrame(step);
        };

        this.rafId = requestAnimationFrame(step);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    pokemonSquad = new PokemonSquadManager();
    pokemonSquad.init();
});
