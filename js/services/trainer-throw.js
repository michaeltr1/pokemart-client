let trainerThrow;

class TrainerThrowController {

    spriteUrl = "https://play.pokemonshowdown.com/sprites/trainers/red.png";
    callouts = ["Gotcha! ⚡", "Go! 🔴", "Nice pick! ⚡", "Catch 'em! 🔴"];

    speciesCatchLines = {
        pikachu: [
            "GOTCHA! Wild PIKACHU was caught! ⚡",
            "Critical Catch! Too fast for Pikachu! 🔴"
        ],
        sandile: [
            "GOTCHA! Desert rascal SANDILE was caught! 🕶️",
            "Sandile couldn't dig out of that throw! 🔴"
        ],
        lickilicky: [
            "GOTCHA! Wild LICKILICKY was caught! 👅",
            "Haha, watch the tongue — Lickilicky is in the ball! ✨"
        ]
    };

    retractTimer = null;
    bubbleTimer = null;
    retroTypeTimer = null;
    retroBoxTimer = null;
    retroFadeTimer = null;
    retroCharDelayMs = 36;
    retroDefaultHoldMs = 5500;
    activeThrows = 0;

    fallbackTrainerSvg = `
        <svg viewBox="0 0 96 112" width="88" height="102" aria-hidden="true">
            <path d="M24 36 C24 14 72 14 72 36 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3"/>
            <path d="M16 36 L68 36 C68 41 18 42 16 36 Z" fill="#b91c1c" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M35 28 A10 10 0 0 1 55 28 Z" fill="#ffffff"/>
            <circle cx="48" cy="48" r="15" fill="#fed7aa" stroke="#0f172a" stroke-width="2.8"/>
            <circle cx="42" cy="47" r="2.2" fill="#0f172a"/>
            <circle cx="52" cy="47" r="2.2" fill="#0f172a"/>
            <path d="M43 54 Q47 57 52 54" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M28 64 L68 64 L74 102 L22 102 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
            <path d="M42 64 L54 64 L54 102 L42 102 Z" fill="#ffffff"/>
            <circle cx="20" cy="68" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M11 68 A9 9 0 0 1 29 68 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>
            <line x1="11" y1="68" x2="29" y2="68" stroke="#0f172a" stroke-width="2.4"/>
            <circle cx="20" cy="68" r="3" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
        </svg>
    `;

    pokeballSvg = `
        <svg class="pokeball-svg" viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
            <circle cx="18" cy="18" r="16" fill="#ffffff" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M2 18 A16 16 0 0 1 34 18 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M8 11 A10 10 0 0 1 15 7" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="2" y1="18" x2="34" y2="18" stroke="#0f172a" stroke-width="3"/>
            <circle cx="18" cy="18" r="5.4" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
            <circle class="pokeball-center-btn" cx="18" cy="18" r="2.7" fill="#ffffff"/>
        </svg>
    `;

    buildStarSvg(color, size)
    {
        return `
            <svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
                <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
                      fill="${color}" stroke="#854d0e" stroke-width="0.9" stroke-linejoin="round"/>
            </svg>
        `;
    }

    init()
    {
        if (document.getElementById("peeking-trainer"))
        {
            return;
        }

        // Peeking Trainer (strictly pointer-events: none)
        const container = document.createElement("div");
        container.id = "peeking-trainer";
        container.className = "peeking-trainer";
        container.setAttribute("aria-hidden", "true");

        const bubble = document.createElement("span");
        bubble.id = "trainer-throw-bubble";
        bubble.className = "trainer-callout hidden";

        const retroBox = document.createElement("div");
        retroBox.id = "trainer-retro-box";
        retroBox.className = "trainer-retro-box hidden";
        retroBox.setAttribute("role", "status");
        retroBox.innerHTML = `<span id="trainer-retro-text" class="retro-box-text"></span><span class="retro-box-arrow" aria-hidden="true">&#9660;</span>`;

        const bodyWrap = document.createElement("div");
        bodyWrap.className = "trainer-sprite-wrap";

        const img = document.createElement("img");
        img.className = "trainer-sprite-img";
        img.src = this.spriteUrl;
        img.alt = "";
        img.draggable = false;
        img.onerror = () => {
            bodyWrap.innerHTML = this.fallbackTrainerSvg;
        };

        bodyWrap.appendChild(img);
        container.appendChild(bubble);
        container.appendChild(retroBox);
        container.appendChild(bodyWrap);
        document.body.appendChild(container);

        // Right-Edge Trainer Action Tray (#trainer-action-panel, pointer-events: auto)
        const panel = document.createElement("div");
        panel.id = "trainer-action-panel";
        panel.className = "trainer-action-panel";

        const smartBtn = document.createElement("button");
        smartBtn.type = "button";
        smartBtn.id = "catch-pokemon-btn";
        smartBtn.className = "catch-pikachu-btn";
        smartBtn.textContent = "🔴 Catch Pikachu!";
        smartBtn.addEventListener("click", () => this.handleSmartCatchClick());

        const beltRow = document.createElement("div");
        beltRow.id = "trainer-belt-row";
        beltRow.className = "trainer-belt-row";
        beltRow.setAttribute("aria-label", "Trainer Belt Squad Controls");

        const beltSpecs = [
            { key: "pikachu", emoji: "⚡", label: "Pikachu" },
            { key: "sandile", emoji: "🕶️", label: "Sandile" },
            { key: "lickilicky", emoji: "👅", label: "Lickilicky" }
        ];

        this.beltButtons = {};
        beltSpecs.forEach(item => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = `belt-btn-${item.key}`;
            btn.className = "trainer-belt-dot";
            btn.setAttribute("data-species", item.key);
            btn.title = `Catch ${item.label}`;
            btn.setAttribute("aria-label", `Catch or release ${item.label}`);
            btn.textContent = item.emoji;
            btn.addEventListener("click", () => this.handleBeltDotClick(item.key));
            beltRow.appendChild(btn);
            this.beltButtons[item.key] = btn;
        });

        const battleBtn = document.createElement("button");
        battleBtn.type = "button";
        battleBtn.id = "battle-remsey-btn";
        battleBtn.className = "battle-remsey-btn";
        battleBtn.textContent = "⚔️ Battle Remsey!";
        battleBtn.addEventListener("click", () => this.handleBattleRemseyClick());

        panel.appendChild(smartBtn);
        panel.appendChild(beltRow);
        panel.appendChild(battleBtn);
        document.body.appendChild(panel);

        this.trainerEl = container;
        this.bubbleEl = bubble;
        this.retroBoxEl = retroBox;
        this.retroTextEl = document.getElementById("trainer-retro-text");
        this.catchBtnEl = smartBtn;
        this.battleBtnEl = battleBtn;

        this.syncSquadControls();
    }

    syncSquadControls()
    {
        if (!this.catchBtnEl) return;
        if (typeof pokemonSquad === "undefined" || !pokemonSquad) return;

        const all = pokemonSquad.getAllMembers();
        if (all.length === 0) return;

        const roaming = pokemonSquad.getRoamingMembers();
        const idle = pokemonSquad.getIdleMembers();
        const allCaught = pokemonSquad.areAllCaught();

        this.catchBtnEl.classList.remove("is-active-hunt", "is-send-out");

        if (roaming.length > 0)
        {
            const target = roaming[0];
            this.catchBtnEl.textContent = `🔴 Catch ${target.name}!`;
            this.catchBtnEl.classList.add("is-active-hunt");
            this.catchBtnEl.disabled = false;
        }
        else if (allCaught)
        {
            this.catchBtnEl.textContent = "⚡ Send All Out!";
            this.catchBtnEl.classList.add("is-send-out");
            this.catchBtnEl.disabled = false;
        }
        else if (idle.length > 0)
        {
            const nextIdle = idle[0];
            this.catchBtnEl.textContent = `🔴 Catch ${nextIdle.name}!`;
            this.catchBtnEl.disabled = false;
        }
        else
        {
            // All non-caught Pokémon are currently mid-capture
            this.catchBtnEl.textContent = "🔴 Catching...";
            this.catchBtnEl.disabled = true;
        }

        // Update the 3 Trainer Belt dots
        all.forEach(member => {
            const dot = this.beltButtons && this.beltButtons[member.key];
            if (!dot) return;
            dot.classList.remove("belt-idle", "belt-roaming", "belt-catching", "belt-caught");
            dot.classList.add(`belt-${member.state}`);
            if (member.state === "caught")
            {
                dot.title = `Send out ${member.name}!`;
            }
            else if (member.state === "roaming")
            {
                dot.title = `Catch roaming ${member.name}!`;
            }
            else if (member.state === "catching")
            {
                dot.title = `Catching ${member.name}...`;
            }
            else
            {
                dot.title = `Catch ${member.name}!`;
            }
        });

        if (this.battleBtnEl && typeof pokemonSquad.getCaughtSpecies === "function")
        {
            const caughtCount = pokemonSquad.getCaughtSpecies().length;
            this.battleBtnEl.classList.toggle("has-caught-squad", caughtCount > 0);
        }
    }

    handleBattleRemseyClick()
    {
        const caught = (typeof pokemonSquad !== "undefined" && pokemonSquad && typeof pokemonSquad.getCaughtSpecies === "function")
            ? pokemonSquad.getCaughtSpecies()
            : [];

        if (caught.length === 0)
        {
            if (typeof soundService !== "undefined" && soundService)
            {
                soundService.playError();
            }
            this.leanOutTrainer(false);
            this.showRetroDialogue("Catch Pikachu, Sandile, or Lickilicky first before challenging Store Boss Remsey! 🔴");
            setTimeout(() => this.scheduleRetract(), 600);
            return;
        }

        if (typeof battleService !== "undefined" && battleService)
        {
            battleService.startBattle(caught);
        }
    }

    handleSmartCatchClick()
    {
        if (typeof pokemonSquad === "undefined" || !pokemonSquad) return;

        const roaming = pokemonSquad.getRoamingMembers();
        if (roaming.length > 0)
        {
            this.capturePokemon(roaming[0].key);
            return;
        }

        if (pokemonSquad.areAllCaught())
        {
            this.releaseAllPokemon();
            return;
        }

        const idle = pokemonSquad.getIdleMembers();
        if (idle.length > 0)
        {
            this.boltAndCatch(idle[0].key);
        }
    }

    handleBeltDotClick(speciesKey)
    {
        if (typeof pokemonSquad === "undefined" || !pokemonSquad) return;
        const member = pokemonSquad.getMember(speciesKey);
        if (!member || member.state === "catching") return;

        if (member.state === "caught")
        {
            this.releasePokemon(speciesKey);
        }
        else if (member.state === "roaming")
        {
            this.capturePokemon(speciesKey);
        }
        else
        {
            this.boltAndCatch(speciesKey);
        }
    }

    boltAndCatch(speciesKey)
    {
        const member = pokemonSquad && pokemonSquad.getMember(speciesKey);
        if (!member || member.state !== "idle") return;

        member.startRoaming(`Whoa! Gotta run! ${member.spec.emoji}`);
        setTimeout(() => {
            if (member.state === "roaming")
            {
                this.capturePokemon(speciesKey);
            }
        }, 300);
    }

    releasePokemon(speciesKey)
    {
        if (typeof pokemonSquad === "undefined" || !pokemonSquad) return;
        const member = pokemonSquad.getMember(speciesKey);
        if (!member || member.state !== "caught") return;

        this.leanOutTrainer(false);
        this.showRetroDialogue(`Go, ${member.name}! ${member.spec.emoji}`);
        member.releaseFromBall();

        setTimeout(() => {
            this.scheduleRetract();
        }, 420);
    }

    releaseAllPokemon()
    {
        if (typeof pokemonSquad === "undefined" || !pokemonSquad) return;
        const caughtList = pokemonSquad.getAllMembers().filter(m => m.state === "caught");
        if (caughtList.length === 0) return;

        this.leanOutTrainer(false);
        this.showRetroDialogue("Go, Squad! Pikachu, Sandile & Lickilicky! ⚡");

        caughtList.forEach((member, idx) => {
            setTimeout(() => {
                if (member.state === "caught")
                {
                    member.releaseFromBall();
                }
            }, idx * 140);
        });

        setTimeout(() => {
            this.scheduleRetract();
        }, 620);
    }

    clearRetroDialogueTimers()
    {
        if (this.retroTypeTimer)
        {
            clearInterval(this.retroTypeTimer);
            this.retroTypeTimer = null;
        }
        if (this.retroBoxTimer)
        {
            clearTimeout(this.retroBoxTimer);
            this.retroBoxTimer = null;
        }
        if (this.retroFadeTimer)
        {
            clearTimeout(this.retroFadeTimer);
            this.retroFadeTimer = null;
        }
    }

    showRetroDialogue(message, durationMs = this.retroDefaultHoldMs)
    {
        if (!this.retroBoxEl || !this.retroTextEl) return;

        this.clearRetroDialogueTimers();
        if (this.bubbleEl) this.bubbleEl.classList.add("hidden");

        const fullMsg = String(message || "");
        const chars = Array.from(fullMsg);
        const stayMs = typeof durationMs === "number" && durationMs >= 0 ? durationMs : this.retroDefaultHoldMs;

        this.retroBoxEl.classList.remove("hidden", "is-fading");
        this.retroBoxEl.classList.add("is-typing");
        this.retroTextEl.textContent = "";

        const startStayCountdown = () => {
            if (this.retroTypeTimer)
            {
                clearInterval(this.retroTypeTimer);
                this.retroTypeTimer = null;
            }
            if (this.retroBoxEl) this.retroBoxEl.classList.remove("is-typing");

            this.retroBoxTimer = setTimeout(() => {
                this.retroBoxTimer = null;
                if (!this.retroBoxEl) return;
                this.retroBoxEl.classList.add("is-fading");
                this.retroFadeTimer = setTimeout(() => {
                    if (this.retroBoxEl)
                    {
                        this.retroBoxEl.classList.add("hidden");
                        this.retroBoxEl.classList.remove("is-fading");
                    }
                    this.retroFadeTimer = null;
                }, 400);
            }, stayMs);
        };

        if (chars.length === 0)
        {
            startStayCountdown();
            return;
        }

        let idx = 0;
        this.retroTypeTimer = setInterval(() => {
            idx++;
            if (this.retroTextEl)
            {
                this.retroTextEl.textContent = chars.slice(0, idx).join("");
            }
            if (idx >= chars.length)
            {
                startStayCountdown();
            }
        }, this.retroCharDelayMs);
    }

    spawnCaptureStarBurst(originX, originY)
    {
        const starSpecs = [
            { angleDeg: -148, dist: 46, color: "#facc15", size: 17 },
            { angleDeg: -122, dist: 50, color: "#ffffff", size: 14 },
            { angleDeg: -96,  dist: 44, color: "#facc15", size: 19 },
            { angleDeg: -72,  dist: 52, color: "#ffffff", size: 15 },
            { angleDeg: -46,  dist: 46, color: "#facc15", size: 17 },
            { angleDeg: -22,  dist: 34, color: "#fde047", size: 13 }
        ];

        starSpecs.forEach((spec, idx) => {
            const rad = (spec.angleDeg * Math.PI) / 180;
            const peakX = Math.cos(rad) * spec.dist;
            const peakY = Math.sin(rad) * spec.dist;
            const endX = peakX * 1.15;
            const endY = peakY + 18;

            const star = document.createElement("div");
            star.className = "capture-star-svg";
            star.innerHTML = this.buildStarSvg(spec.color, spec.size);
            star.style.left = `${originX}px`;
            star.style.top = `${originY}px`;
            star.style.setProperty("--star-px", `${peakX.toFixed(1)}px`);
            star.style.setProperty("--star-py", `${peakY.toFixed(1)}px`);
            star.style.setProperty("--star-ex", `${endX.toFixed(1)}px`);
            star.style.setProperty("--star-ey", `${endY.toFixed(1)}px`);
            star.style.animationDelay = `${idx * 18}ms`;
            document.body.appendChild(star);

            setTimeout(() => {
                if (star.parentNode) star.parentNode.removeChild(star);
            }, 640);
        });

        const moteAngles = [-135, -108, -62, -32];
        moteAngles.forEach((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = 30 + (idx % 2) * 14;
            const mx = Math.cos(rad) * dist;
            const my = Math.sin(rad) * dist;

            const mote = document.createElement("span");
            mote.className = "capture-mote";
            mote.style.left = `${originX}px`;
            mote.style.top = `${originY}px`;
            mote.style.setProperty("--mote-x", `${mx.toFixed(1)}px`);
            mote.style.setProperty("--mote-y", `${my.toFixed(1)}px`);
            document.body.appendChild(mote);

            setTimeout(() => {
                if (mote.parentNode) mote.parentNode.removeChild(mote);
            }, 560);
        });
    }

    runWiggleBeat(svgEl, wiggleClass)
    {
        if (!svgEl) return;
        svgEl.classList.remove("pokeball-drop-bounce", "wiggle-left", "wiggle-right", "wiggle-final", "center-red-pulse");
        void svgEl.offsetWidth;
        svgEl.classList.add(wiggleClass, "center-red-pulse");

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playWiggle();
        }

        setTimeout(() => {
            svgEl.classList.remove(wiggleClass, "center-red-pulse");
        }, 240);
    }

    // Backwards-compatible alias
    capturePikachu()
    {
        this.capturePokemon("pikachu");
    }

    capturePokemon(speciesKey)
    {
        if (typeof pokemonSquad === "undefined" || !pokemonSquad) return;
        const member = pokemonSquad.getMember(speciesKey);
        if (!member || member.state === "catching" || member.state === "caught")
        {
            return;
        }

        this.activeThrows++;
        member.beginCapture();
        this.leanOutTrainer(false);

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playThrow();
        }

        const start = this.getHandOrigin();
        const ball = document.createElement("div");
        ball.className = "flying-pokeball capture-pokeball";
        ball.innerHTML = this.pokeballSvg;
        ball.style.transform = `translate3d(${(start.x - 16).toFixed(1)}px, ${(start.y - 16).toFixed(1)}px, 0)`;
        document.body.appendChild(ball);

        // Step A (~350ms): Tracking parabolic arc to target Pokémon's live screen coordinates
        this.animateTrackingArc(ball, start, () => member.getLiveCenter(), 105, 350, 0, 720, (hitPos) => {
            if (typeof soundService !== "undefined" && soundService)
            {
                soundService.playBeamIn();
            }
            member.freezeAndBeamIn();

            const beamFlash = document.createElement("div");
            beamFlash.className = "capture-beam-flash";
            beamFlash.style.left = `${hitPos.x}px`;
            beamFlash.style.top = `${hitPos.y}px`;
            document.body.appendChild(beamFlash);
            setTimeout(() => {
                if (beamFlash.parentNode) beamFlash.parentNode.removeChild(beamFlash);
            }, 340);

            ball.style.transform = `translate3d(${(hitPos.x - 16).toFixed(1)}px, ${(hitPos.y - 16).toFixed(1)}px, 0)`;
            const svgEl = ball.querySelector("svg");
            if (svgEl) svgEl.classList.add("pokeball-drop-bounce");

            // Step B: 3 Distinct Suspenseful Wiggles (~1.6s total)
            const wiggleBaseDelay = 220;
            setTimeout(() => this.runWiggleBeat(svgEl, "wiggle-left"), wiggleBaseDelay);
            setTimeout(() => this.runWiggleBeat(svgEl, "wiggle-right"), wiggleBaseDelay + 500);
            setTimeout(() => this.runWiggleBeat(svgEl, "wiggle-final"), wiggleBaseDelay + 1000);

            // Step C: Lock-In Dim + 4-Point SVG Star Sparkles Fan Burst (~550ms)
            setTimeout(() => {
                if (svgEl)
                {
                    svgEl.classList.remove("wiggle-left", "wiggle-right", "wiggle-final", "center-red-pulse");
                    svgEl.classList.add("pokeball-lock-click");
                }

                if (typeof soundService !== "undefined" && soundService)
                {
                    soundService.playCaught();
                }

                this.spawnCaptureStarBurst(hitPos.x, hitPos.y - 10);

                const clickRing = document.createElement("div");
                clickRing.className = "capture-click-ring";
                clickRing.style.left = `${hitPos.x}px`;
                clickRing.style.top = `${hitPos.y}px`;
                clickRing.textContent = "Click! ✦";
                document.body.appendChild(clickRing);
                setTimeout(() => {
                    if (clickRing.parentNode) clickRing.parentNode.removeChild(clickRing);
                }, 600);

                member.setCaughtState();

                // Step D: Return Pokéball to Trainer & pop species-specific retro dialogue box
                setTimeout(() => {
                    if (svgEl) svgEl.classList.remove("pokeball-lock-click");
                    const returnTarget = this.getHandOrigin();
                    this.animateArc(ball, hitPos, returnTarget, 90, 340, 0, -540, () => {
                        if (ball.parentNode) ball.parentNode.removeChild(ball);

                        const lines = this.speciesCatchLines[member.key] || this.speciesCatchLines.pikachu;
                        const catchLine = lines[Math.floor(Math.random() * lines.length)];
                        this.showRetroDialogue(catchLine);

                        this.activeThrows = Math.max(0, this.activeThrows - 1);
                        this.scheduleRetract();
                    });
                }, 560);
            }, wiggleBaseDelay + 1520);
        });
    }

    getHandOrigin()
    {
        const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;

        if (this.trainerEl && typeof this.trainerEl.getBoundingClientRect === "function")
        {
            const rect = this.trainerEl.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0)
            {
                return {
                    x: rect.left + 16,
                    y: rect.top + rect.height * 0.44
                };
            }
        }
        return { x: vw - 58, y: vh * 0.52 };
    }

    getCartTarget()
    {
        const cartPill = document.querySelector("header .cart") || document.getElementById("cart-items");
        if (cartPill && typeof cartPill.getBoundingClientRect === "function")
        {
            const rect = cartPill.getBoundingClientRect();
            return {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };
        }
        const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
        return { x: vw - 52, y: 36 };
    }

    spawnSparks(x, y, count = 6, colors)
    {
        const palette = colors || ["#facc15", "#ef4444", "#fde047", "#f97316"];
        for (let i = 0; i < count; i++)
        {
            const spark = document.createElement("span");
            spark.className = "capture-spark";
            spark.textContent = i % 2 === 0 ? "✨" : "⚡";
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const dist = 24 + Math.random() * 26;
            const dx = Math.cos(angle) * dist;
            const dy = Math.sin(angle) * dist;
            spark.style.left = `${x}px`;
            spark.style.top = `${y}px`;
            spark.style.color = palette[i % palette.length];
            spark.style.setProperty("--cap-dx", `${dx.toFixed(1)}px`);
            spark.style.setProperty("--cap-dy", `${dy.toFixed(1)}px`);
            document.body.appendChild(spark);

            setTimeout(() => {
                if (spark.parentNode) spark.parentNode.removeChild(spark);
            }, 480);
        }
    }

    animateTrackingArc(ballEl, start, getEndFn, arcHeight, durationMs, startRot, endRot, onDone)
    {
        if (typeof requestAnimationFrame !== "function")
        {
            const finalPos = getEndFn();
            if (onDone) onDone(finalPos);
            return;
        }

        const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();
        const step = (now) => {
            const t = Math.min(1, (now - startTime) / durationMs);
            const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const end = getEndFn();
            const x = start.x + (end.x - start.x) * ease;
            const linearY = start.y + (end.y - start.y) * ease;
            const parabola = -4 * arcHeight * t * (1 - t);
            const y = linearY + parabola;
            const rot = startRot + (endRot - startRot) * t;
            const scale = 1 + 0.16 * Math.sin(Math.PI * t);

            ballEl.style.transform = `translate3d(${(x - 16).toFixed(1)}px, ${(y - 16).toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg) scale(${scale.toFixed(2)})`;

            if (t < 1)
            {
                requestAnimationFrame(step);
            }
            else if (onDone)
            {
                onDone({ x: end.x, y: end.y });
            }
        };
        requestAnimationFrame(step);
    }

    animateArc(ballEl, start, end, arcHeight, durationMs, startRot, endRot, onDone)
    {
        if (typeof requestAnimationFrame !== "function")
        {
            if (onDone) onDone();
            return;
        }

        const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();
        const step = (now) => {
            const t = Math.min(1, (now - startTime) / durationMs);
            const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const x = start.x + (end.x - start.x) * ease;
            const linearY = start.y + (end.y - start.y) * ease;
            const parabola = -4 * arcHeight * t * (1 - t);
            const y = linearY + parabola;
            const rot = startRot + (endRot - startRot) * t;
            const scale = 1 + 0.16 * Math.sin(Math.PI * t);

            ballEl.style.transform = `translate3d(${(x - 15).toFixed(1)}px, ${(y - 15).toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg) scale(${scale.toFixed(2)})`;

            if (t < 1)
            {
                requestAnimationFrame(step);
            }
            else if (onDone)
            {
                onDone();
            }
        };
        requestAnimationFrame(step);
    }

    flashButtonCaught(buttonEl)
    {
        if (!buttonEl) return;

        if (!buttonEl.dataset.origHtml)
        {
            buttonEl.dataset.origHtml = buttonEl.innerHTML;
        }

        buttonEl.classList.remove("btn-catch-flash");
        void buttonEl.offsetWidth;
        buttonEl.classList.add("btn-catch-flash");
        buttonEl.innerHTML = `Caught! &#9889;`;

        if (buttonEl._caughtTimer)
        {
            clearTimeout(buttonEl._caughtTimer);
        }
        buttonEl._caughtTimer = setTimeout(() => {
            if (buttonEl.dataset.origHtml)
            {
                buttonEl.innerHTML = buttonEl.dataset.origHtml;
            }
            buttonEl.classList.remove("btn-catch-flash");
            buttonEl._caughtTimer = null;
        }, 650);
    }

    triggerCartCatchPop()
    {
        const cartPill = document.querySelector("header .cart");
        const cartBadge = document.getElementById("cart-items");

        if (typeof cartService !== "undefined" && cartService)
        {
            cartService.updateCartDisplay();
        }

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playBagCatch();
        }

        const target = this.getCartTarget();
        this.spawnSparks(target.x, target.y, 7, ["#facc15", "#ef4444", "#ffffff", "#fde047"]);

        [cartPill, cartBadge].forEach(el => {
            if (!el) return;
            el.classList.remove("cart-catch-pop");
            void el.offsetWidth;
            el.classList.add("cart-catch-pop");
            if (el._popTimer) clearTimeout(el._popTimer);
            el._popTimer = setTimeout(() => {
                el.classList.remove("cart-catch-pop");
                el._popTimer = null;
            }, 560);
        });
    }

    leanOutTrainer(showMiniCallout = true)
    {
        if (!this.trainerEl) return;
        this.trainerEl.classList.add("is-throwing");

        if (showMiniCallout && this.bubbleEl)
        {
            const text = this.callouts[Math.floor(Math.random() * this.callouts.length)];
            this.bubbleEl.textContent = text;
            this.bubbleEl.classList.remove("hidden");
            if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
            this.bubbleTimer = setTimeout(() => {
                if (this.bubbleEl) this.bubbleEl.classList.add("hidden");
                this.bubbleTimer = null;
            }, 850);
        }

        if (this.retractTimer)
        {
            clearTimeout(this.retractTimer);
            this.retractTimer = null;
        }
    }

    scheduleRetract()
    {
        if (this.retractTimer) clearTimeout(this.retractTimer);
        this.retractTimer = setTimeout(() => {
            if (this.activeThrows <= 0 && this.trainerEl)
            {
                this.trainerEl.classList.remove("is-throwing");
            }
            this.retractTimer = null;
        }, 260);
    }

    trigger(buttonEl)
    {
        const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;

        let btnCenter = { x: vw * 0.5, y: vh * 0.5 };
        if (buttonEl && typeof buttonEl.getBoundingClientRect === "function")
        {
            const rect = buttonEl.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0)
            {
                btnCenter = {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2
                };
            }
        }

        if (vw <= 768)
        {
            this.flashButtonCaught(buttonEl);
            this.triggerCartCatchPop();
            return;
        }

        this.activeThrows++;
        this.leanOutTrainer(true);

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playThrow();
        }

        const start = this.getHandOrigin();
        const ball = document.createElement("div");
        ball.className = "flying-pokeball";
        ball.innerHTML = this.pokeballSvg;
        ball.style.transform = `translate3d(${(start.x - 15).toFixed(1)}px, ${(start.y - 15).toFixed(1)}px, 0)`;
        document.body.appendChild(ball);

        const arcHeightA = Math.min(130, Math.max(55, Math.abs(start.x - btnCenter.x) * 0.16));
        this.animateArc(ball, start, btnCenter, arcHeightA, 320, 0, 720, () => {
            this.spawnSparks(btnCenter.x, btnCenter.y, 6);
            this.flashButtonCaught(buttonEl);

            this.activeThrows = Math.max(0, this.activeThrows - 1);
            this.scheduleRetract();

            const cartTarget = this.getCartTarget();
            const arcHeightB = Math.min(140, Math.max(60, Math.abs(cartTarget.y - btnCenter.y) * 0.24));
            this.animateArc(ball, btnCenter, cartTarget, arcHeightB, 380, 720, 1260, () => {
                if (ball.parentNode) ball.parentNode.removeChild(ball);
                this.triggerCartCatchPop();
            });
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    trainerThrow = new TrainerThrowController();
    trainerThrow.init();
});
