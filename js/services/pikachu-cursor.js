let pikachuBuddy;

class PikachuDockBuddy {

    spriteUrl = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/25.gif";
    phrases = ["Pika Pika! ⚡", "Zoomies! ⚡", "Volt Tackle! ⚡", "Gotta shop 'em all! ⚡"];

    isRoaming = false;
    rafId = null;
    bubbleTimer = null;
    lastSparkTime = 0;

    currentX = 0;
    currentY = 0;
    waypoints = [];
    waypointIndex = 0;
    speedMultiplier = 1;
    bonusJump = 0;
    hopPhase = 0;
    facingRight = true;
    lastFrameTime = 0;

    fallbackSvg = `
        <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
            <path d="M18 24 L10 6 L25 17 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M10 6 L16 14 L13 15 Z" fill="#0f172a"/>
            <path d="M46 24 L54 6 L39 17 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M54 6 L48 14 L51 15 Z" fill="#0f172a"/>
            <ellipse cx="32" cy="36" rx="18" ry="16" fill="#facc15" stroke="#0f172a" stroke-width="2.4"/>
            <circle cx="25" cy="33" r="2.6" fill="#0f172a"/>
            <circle cx="24.2" cy="32.2" r="0.9" fill="#ffffff"/>
            <circle cx="39" cy="33" r="2.6" fill="#0f172a"/>
            <circle cx="38.2" cy="32.2" r="0.9" fill="#ffffff"/>
            <circle cx="19" cy="39" r="3.6" fill="#ef4444"/>
            <circle cx="45" cy="39" r="3.6" fill="#ef4444"/>
            <path d="M29 38 Q32 41 35 38" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
        </svg>
    `;

    init()
    {
        if (document.getElementById("pokemart-bottom-dock"))
        {
            return;
        }

        const linkedinHref = (typeof config !== "undefined" && config && config.linkedinUrl)
            ? config.linkedinUrl
            : (typeof LINKEDIN_URL !== "undefined" ? LINKEDIN_URL : "https://www.linkedin.com/in/michael-trevino-9b8838437/");

        const dock = document.createElement("div");
        dock.id = "pokemart-bottom-dock";
        dock.className = "bottom-left-dock";

        // 1. Official LinkedIn Blue Pill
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

        // 2. Pikachu Perch Slot (holds space beside LinkedIn while roaming)
        const perchSlot = document.createElement("div");
        perchSlot.id = "pikachu-perch-slot";
        perchSlot.className = "pikachu-perch-slot";

        const buddyBtn = document.createElement("button");
        buddyBtn.type = "button";
        buddyBtn.id = "pikachu-buddy";
        buddyBtn.className = "pikachu-buddy is-idle";
        buddyBtn.setAttribute("aria-label", "Click Pikachu to make him roam!");

        const hoverTip = document.createElement("span");
        hoverTip.className = "pikachu-speech-bubble pikachu-hover-tip";
        hoverTip.textContent = "Click me! ⚡";

        const activeBubble = document.createElement("span");
        activeBubble.id = "pikachu-active-bubble";
        activeBubble.className = "pikachu-speech-bubble pikachu-active-bubble hidden";

        const spriteWrap = document.createElement("span");
        spriteWrap.className = "pikachu-sprite-wrap";

        const img = document.createElement("img");
        img.className = "pikachu-sprite-img";
        img.src = this.spriteUrl;
        img.alt = "Interactive Pikachu";
        img.draggable = false;
        img.onerror = () => {
            spriteWrap.innerHTML = this.fallbackSvg;
        };

        spriteWrap.appendChild(img);
        buddyBtn.appendChild(hoverTip);
        buddyBtn.appendChild(activeBubble);
        buddyBtn.appendChild(spriteWrap);
        perchSlot.appendChild(buddyBtn);

        dock.appendChild(linkedinLink);
        dock.appendChild(perchSlot);
        document.body.appendChild(dock);

        this.perchSlot = perchSlot;
        this.buddyEl = buddyBtn;
        this.spriteWrap = spriteWrap;
        this.activeBubble = activeBubble;

        buddyBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.handlePikachuClick();
        });
    }

    showSpeechBubble(text, durationMs = 1500)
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

    spawnSparks(x, y, count = 4)
    {
        const now = Date.now();
        if (count <= 2 && now - this.lastSparkTime < 85) return;
        this.lastSparkTime = now;

        for (let i = 0; i < count; i++)
        {
            const spark = document.createElement("span");
            spark.className = "pikachu-spark";
            spark.textContent = i % 2 === 0 ? "⚡" : "✦";
            const dx = (Math.random() - 0.5) * (count > 2 ? 54 : 24);
            const dy = (Math.random() - 0.5) * (count > 2 ? 44 : 20) - 10;
            spark.style.left = `${x + (Math.random() - 0.5) * 16}px`;
            spark.style.top = `${y + (Math.random() - 0.5) * 14}px`;
            spark.style.setProperty("--spark-dx", `${dx.toFixed(1)}px`);
            spark.style.setProperty("--spark-dy", `${dy.toFixed(1)}px`);
            document.body.appendChild(spark);

            setTimeout(() => {
                if (spark.parentNode) spark.parentNode.removeChild(spark);
            }, 520);
        }
    }

    getPerchCoords()
    {
        if (!this.perchSlot || typeof this.perchSlot.getBoundingClientRect !== "function")
        {
            return { x: 180, y: (typeof window !== "undefined" ? window.innerHeight - 80 : 600) };
        }
        const rect = this.perchSlot.getBoundingClientRect();
        return { x: rect.left, y: rect.top };
    }

    buildWaypoints(home)
    {
        const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        const minX = 40;
        const maxX = Math.max(minX + 80, vw - 110);
        const minY = 96;
        const maxY = Math.max(minY + 80, vh - 110);

        const count = 4 + (Math.random() > 0.5 ? 1 : 0);
        const pts = [];
        for (let i = 0; i < count; i++)
        {
            // Spread waypoints cleanly across viewport regions for a lively ~4-5s run
            const regionX = ((i + 0.5) / count) * (maxX - minX) + minX;
            const jitterX = (Math.random() - 0.5) * ((maxX - minX) * 0.35);
            const x = Math.max(minX, Math.min(maxX, regionX + jitterX));
            const y = minY + Math.random() * (maxY - minY);
            pts.push({ x, y });
        }

        // Shuffle intermediate waypoints so every run feels spontaneous
        for (let i = pts.length - 1; i > 0; i--)
        {
            const j = Math.floor(Math.random() * (i + 1));
            [pts[i], pts[j]] = [pts[j], pts[i]];
        }

        pts.push({ x: home.x, y: home.y, isHome: true });
        return pts;
    }

    handlePikachuClick()
    {
        if (this.isRoaming)
        {
            // Bonus thunderbolt jump & speed burst mid-run!
            this.speedMultiplier = 1.85;
            this.bonusJump = 26;
            this.showSpeechBubble("Thunderbolt Boost! ⚡", 1300);
            this.spawnSparks(this.currentX + 28, this.currentY + 24, 7);
            return;
        }

        const home = this.getPerchCoords();
        this.currentX = home.x;
        this.currentY = home.y;
        this.waypoints = this.buildWaypoints(home);
        this.waypointIndex = 0;
        this.speedMultiplier = 1;
        this.bonusJump = 16;
        this.hopPhase = 0;
        this.isRoaming = true;
        this.lastFrameTime = 0;

        const phrase = this.phrases[Math.floor(Math.random() * this.phrases.length)];
        this.showSpeechBubble(phrase, 1600);
        this.spawnSparks(home.x + 28, home.y + 24, 7);

        // Detach into fixed viewport coordinates for roaming
        this.buddyEl.classList.remove("is-idle");
        this.buddyEl.classList.add("is-roaming");
        this.buddyEl.style.left = "0px";
        this.buddyEl.style.top = "0px";
        this.buddyEl.style.transform = `translate3d(${this.currentX.toFixed(1)}px, ${this.currentY.toFixed(1)}px, 0)`;

        if (this.buddyEl.parentNode !== document.body)
        {
            document.body.appendChild(this.buddyEl);
        }

        this.startLoop();
    }

    startLoop()
    {
        if (this.rafId !== null) return;
        const step = (timestamp) => {
            if (!this.isRoaming)
            {
                this.rafId = null;
                return;
            }
            this.tickRoam(timestamp);
            if (this.isRoaming)
            {
                this.rafId = requestAnimationFrame(step);
            }
            else
            {
                this.rafId = null;
            }
        };
        this.rafId = requestAnimationFrame(step);
    }

    tickRoam(timestamp)
    {
        const dt = this.lastFrameTime ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05) : 0.016;
        this.lastFrameTime = timestamp;

        const target = this.waypoints[this.waypointIndex];
        if (!target)
        {
            this.finishRoam();
            return;
        }

        // Refresh home coordinates on final leg in case window resized
        if (target.isHome)
        {
            const home = this.getPerchCoords();
            target.x = home.x;
            target.y = home.y;
        }

        const dx = target.x - this.currentX;
        const dy = target.y - this.currentY;
        const dist = Math.hypot(dx, dy);

        // ~480px/sec base speed -> ~4-5s across 4-5 viewport waypoints
        const baseSpeed = 480 * this.speedMultiplier;
        this.speedMultiplier = Math.max(1, this.speedMultiplier - dt * 0.9);
        this.bonusJump = Math.max(0, this.bonusJump - dt * 65);

        if (dist <= baseSpeed * dt + 6)
        {
            this.currentX = target.x;
            this.currentY = target.y;
            this.waypointIndex++;

            if (this.waypointIndex >= this.waypoints.length)
            {
                this.finishRoam();
                return;
            }
            this.spawnSparks(this.currentX + 28, this.currentY + 26, 3);
        }
        else
        {
            const vx = (dx / dist) * baseSpeed * dt;
            const vy = (dy / dist) * baseSpeed * dt;
            this.currentX += vx;
            this.currentY += vy;

            if (Math.abs(dx) > 2)
            {
                this.facingRight = dx > 0;
            }

            this.hopPhase += dt * 16 * this.speedMultiplier;
            this.spawnSparks(this.currentX + 26, this.currentY + 34, 1);
        }

        const hopY = -(Math.abs(Math.sin(this.hopPhase)) * 10 + this.bonusJump);
        const tilt = this.facingRight ? 6 : -6;
        const scaleX = this.facingRight ? -1 : 1;

        this.buddyEl.style.transform = `translate3d(${this.currentX.toFixed(1)}px, ${this.currentY.toFixed(1)}px, 0)`;
        if (this.spriteWrap)
        {
            this.spriteWrap.style.transform = `translateY(${hopY.toFixed(1)}px) rotate(${tilt}deg) scaleX(${scaleX})`;
        }
    }

    finishRoam()
    {
        this.isRoaming = false;
        this.waypoints = [];
        this.waypointIndex = 0;
        this.speedMultiplier = 1;
        this.bonusJump = 0;

        if (this.rafId !== null)
        {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }

        if (this.buddyEl)
        {
            this.buddyEl.classList.remove("is-roaming");
            this.buddyEl.classList.add("is-idle");
            this.buddyEl.style.transform = "";
            this.buddyEl.style.left = "";
            this.buddyEl.style.top = "";
        }
        if (this.spriteWrap)
        {
            this.spriteWrap.style.transform = "";
        }
        if (this.perchSlot && this.buddyEl && this.buddyEl.parentNode !== this.perchSlot)
        {
            this.perchSlot.appendChild(this.buddyEl);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    pikachuBuddy = new PikachuDockBuddy();
    pikachuBuddy.init();
});
