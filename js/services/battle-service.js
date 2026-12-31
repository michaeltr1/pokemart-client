let battleService;

const BATTLE_TYPE_COLORS = {
    Electric: "#eab308",
    Normal: "#64748b",
    Fairy: "#ec4899",
    Dark: "#334155",
    Fighting: "#dc2626",
    Rock: "#b45309",
    Ice: "#0ea5e9",
    Dragon: "#6366f1",
    Fire: "#f97316",
    Flying: "#38bdf8",
    Ground: "#ca8a04"
};

const PLAYER_SPECIES_DATA = {
    pikachu: {
        key: "pikachu",
        dex: 25,
        name: "Pikachu",
        level: 50,
        types: ["Electric"],
        maxHp: 115,
        atk: 85,
        def: 65,
        spd: 120,
        backAnimatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/25.gif",
        backStaticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/25.png",
        fallbackSvg: `<svg viewBox="0 0 80 80" width="96" height="96"><ellipse cx="40" cy="48" rx="22" ry="18" fill="#facc15" stroke="#0f172a" stroke-width="3"/><path d="M22 34 L12 10 L32 26 Z" fill="#facc15" stroke="#0f172a" stroke-width="3"/><path d="M58 34 L68 10 L48 26 Z" fill="#facc15" stroke="#0f172a" stroke-width="3"/><path d="M28 46 H52 M30 55 H50" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>`,
        moves: [
            { name: "Thunderbolt", type: "Electric", power: 90, maxPp: 15, effect: "paralyze10" },
            { name: "Quick Attack", type: "Normal", power: 45, maxPp: 20, priority: 1 },
            { name: "Play Rough", type: "Fairy", power: 90, maxPp: 10 },
            { name: "Thunder Wave", type: "Electric", power: 0, maxPp: 15, statusMove: "paralyze" }
        ]
    },
    sandile: {
        key: "sandile",
        dex: 551,
        name: "Sandile",
        level: 50,
        types: ["Ground", "Dark"],
        maxHp: 130,
        atk: 98,
        def: 70,
        spd: 85,
        backAnimatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/551.gif",
        backStaticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/551.png",
        fallbackSvg: `<svg viewBox="0 0 80 80" width="96" height="96"><ellipse cx="40" cy="50" rx="28" ry="15" fill="#d6b48c" stroke="#0f172a" stroke-width="3"/><rect x="26" y="38" width="8" height="24" rx="3" fill="#1e293b"/><rect x="44" y="38" width="8" height="24" rx="3" fill="#1e293b"/></svg>`,
        moves: [
            { name: "Crunch", type: "Dark", power: 80, maxPp: 15, effect: "defDrop30" },
            { name: "Brick Break", type: "Fighting", power: 75, maxPp: 15 },
            { name: "Rock Tomb", type: "Rock", power: 65, maxPp: 15, effect: "spdDrop100" },
            { name: "Hone Claws", type: "Dark", power: 0, maxPp: 15, statusMove: "atkBoost2" }
        ]
    },
    lickilicky: {
        key: "lickilicky",
        dex: 463,
        name: "Lickilicky",
        level: 50,
        types: ["Normal"],
        maxHp: 175,
        atk: 90,
        def: 95,
        spd: 55,
        backAnimatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/463.gif",
        backStaticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/463.png",
        fallbackSvg: `<svg viewBox="0 0 80 80" width="102" height="102"><circle cx="40" cy="46" r="26" fill="#f9a8d4" stroke="#0f172a" stroke-width="3"/><path d="M34 20 Q40 8 46 20" fill="none" stroke="#f9a8d4" stroke-width="6" stroke-linecap="round"/><path d="M24 52 Q40 60 56 52" fill="none" stroke="#fef08a" stroke-width="6" stroke-linecap="round"/></svg>`,
        moves: [
            { name: "Body Slam", type: "Normal", power: 85, maxPp: 15, effect: "paralyze30" },
            { name: "Ice Beam", type: "Ice", power: 90, maxPp: 10 },
            { name: "Knock Off", type: "Dark", power: 75, maxPp: 15 },
            { name: "Slack Off", type: "Normal", power: 0, maxPp: 5, statusMove: "heal50" }
        ]
    }
};

const BOSS_REMSEY_ACE = {
    dex: 635,
    name: "Hydreigon",
    level: 65,
    types: ["Dark", "Dragon"],
    maxHp: 280,
    atk: 102,
    def: 82,
    spd: 108,
    frontAnimatedUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/635.gif",
    frontStaticUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/635.png",
    fallbackSvg: `<svg viewBox="0 0 96 96" width="112" height="112"><ellipse cx="48" cy="54" rx="26" ry="22" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/><path d="M22 44 L6 24 L26 32 Z M74 44 L90 24 L70 32 Z" fill="#0f172a"/><circle cx="48" cy="30" r="14" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/><circle cx="43" cy="28" r="3" fill="#ec4899"/><circle cx="53" cy="28" r="3" fill="#ec4899"/><path d="M36 44 L48 52 L60 44" fill="none" stroke="#ec4899" stroke-width="4"/></svg>`,
    moves: [
        { name: "Dragon Pulse", type: "Dragon", power: 85 },
        { name: "Dark Pulse", type: "Dark", power: 80 },
        { name: "Flamethrower", type: "Fire", power: 90 },
        { name: "Roost", type: "Flying", power: 0, statusMove: "roost25" }
    ]
};

const REMSEY_BOSS_AVATAR_SVG = `
    <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#1e293b" stroke="#facc15" stroke-width="2.4"/>
        <circle cx="20" cy="16" r="7.5" fill="#fed7aa" stroke="#0f172a" stroke-width="1.6"/>
        <rect x="13" y="13.5" width="14" height="4" rx="1.5" fill="#0f172a"/>
        <path d="M9 35 C10 26 30 26 31 35 Z" fill="#334155" stroke="#0f172a" stroke-width="1.6"/>
        <path d="M18 27 L22 27 L21 35 L19 35 Z" fill="#ef4444"/>
    </svg>
`;

class BattleService {

    isOpen = false;
    busy = false;
    battleOver = false;
    caughtKeys = [];
    party = [];
    activeIndex = 0;
    boss = null;
    bag = null;
    menuMode = "main";
    keyHandler = null;
    battleSessionId = 0;
    dialogueSessionId = 0;
    typewriterTimer = null;
    holdTimer = null;
    dialogueState = "idle";
    currentFinishTyping = null;
    currentSkipHold = null;
    currentCancelDialogue = null;
    charDelayMs = 38;
    defaultHoldMs = 1450;
    bossTalkHoldMs = 1800;

    getActiveUsername()
    {
        if (typeof userService !== "undefined" && userService && typeof userService.getUserName === "function")
        {
            const u = userService.getUserName();
            if (u) return u;
        }
        try
        {
            const stored = localStorage.getItem("user");
            if (stored)
            {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.username) return parsed.username;
            }
        }
        catch (e)
        {
            // ignore
        }
        return "guest";
    }

    getVictoryStorageKey()
    {
        return `pokemart_boss_remsey_beaten_${this.getActiveUsername()}`;
    }

    hasBeatenRemsey()
    {
        try
        {
            return localStorage.getItem(this.getVictoryStorageKey()) === "true";
        }
        catch (e)
        {
            return false;
        }
    }

    markRemseyBeaten()
    {
        try
        {
            localStorage.setItem(this.getVictoryStorageKey(), "true");
        }
        catch (e)
        {
            // ignore
        }
        this.applyVictoryBadgeToHeader();
    }

    applyVictoryBadgeToHeader()
    {
        if (typeof document === "undefined") return;
        const badge = document.getElementById("boss-vip-badge");
        if (!badge) return;
        badge.classList.toggle("hidden", !this.hasBeatenRemsey());
    }

    getTypeMultiplier(moveType, defenderTypes)
    {
        const chart = {
            Fairy: { Dark: 2, Dragon: 2 },
            Fighting: { Dark: 2, Normal: 2 },
            Ice: { Dragon: 2, Ground: 2 },
            Dark: { Dark: 0.5 },
            Electric: { Dragon: 0.5, Ground: 0.5, Electric: 0.5 },
            Dragon: { Dragon: 2 },
            Rock: { Flying: 2 },
            Fire: { Ice: 2 }
        };
        let mult = 1;
        (defenderTypes || []).forEach(dt => {
            if (chart[moveType] && chart[moveType][dt] !== undefined)
            {
                mult *= chart[moveType][dt];
            }
        });
        // Cap quad weakness cleanly at 2x so boss fight feels dramatic and fair
        if (mult > 2) mult = 2;
        return mult;
    }

    getStageMultiplier(stage)
    {
        const clamped = Math.max(-4, Math.min(4, stage || 0));
        return clamped >= 0 ? (2 + clamped) / 2 : 2 / (2 - clamped);
    }

    getEffectiveSpeed(mon)
    {
        const base = mon.spd * this.getStageMultiplier(mon.spdStage);
        return mon.status === "PAR" ? base * 0.5 : base;
    }

    computeDamage(attacker, defender, move)
    {
        const eff = this.getTypeMultiplier(move.type, defender.types);
        const atkStat = attacker.atk * this.getStageMultiplier(attacker.atkStage);
        const defStat = defender.def * this.getStageMultiplier(defender.defStage);
        const stab = attacker.types.includes(move.type) ? 1.15 : 1.0;
        const isCrit = Math.random() < 0.0625;
        const critMult = isCrit ? 1.5 : 1.0;
        const variance = 0.90 + Math.random() * 0.10;

        // Tuned Lv.50 squad vs Lv.65 boss formula
        const levelFactor = attacker.isBoss ? 17 : 22;
        const baseDmg = ((levelFactor * move.power * (atkStat / Math.max(20, defStat))) / 50) + 6;
        const damage = Math.max(1, Math.round(baseDmg * eff * stab * critMult * variance));
        return { damage, eff, isCrit };
    }

    createCombatant(spec, isBoss)
    {
        return {
            key: spec.key || "hydreigon",
            dex: spec.dex,
            name: spec.name,
            level: spec.level,
            types: [...spec.types],
            maxHp: spec.maxHp,
            hp: spec.maxHp,
            atk: spec.atk,
            def: spec.def,
            spd: spec.spd,
            atkStage: 0,
            defStage: 0,
            spdStage: 0,
            status: null,
            isBoss: Boolean(isBoss),
            roostUsed: false,
            halfHpTauntDone: false,
            backAnimatedUrl: spec.backAnimatedUrl || "",
            backStaticUrl: spec.backStaticUrl || "",
            frontAnimatedUrl: spec.frontAnimatedUrl || "",
            frontStaticUrl: spec.frontStaticUrl || "",
            fallbackSvg: spec.fallbackSvg,
            moves: spec.moves.map(m => ({ ...m, pp: m.maxPp || 99 }))
        };
    }

    async startBattle(caughtSpeciesKeys)
    {
        const keys = Array.isArray(caughtSpeciesKeys)
            ? caughtSpeciesKeys.filter(k => PLAYER_SPECIES_DATA[k])
            : [];
        if (keys.length === 0) return;

        this.closeBattle();

        this.battleSessionId++;
        const session = this.battleSessionId;
        this.isOpen = true;
        this.busy = true;
        this.battleOver = false;
        this.caughtKeys = [...keys];
        this.party = keys.map(k => this.createCombatant(PLAYER_SPECIES_DATA[k], false));
        this.activeIndex = 0;
        this.boss = this.createCombatant(BOSS_REMSEY_ACE, true);
        this.bag = { superPotion: 2, fullHeal: 1 };
        this.menuMode = "main";

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playBattleStart();
        }

        this.mountModal();
        this.renderHUDs();
        this.renderSprites();
        this.renderCommandDeck();

        const lead = this.getActiveMon();
        const ok1 = await this.showBattleMessage("💼 Store Boss Remsey wants to battle!", this.bossTalkHoldMs);
        if (!ok1 || !this.isSessionActive(session)) return;

        const ok2 = await this.showBattleMessage("Store Boss Remsey sent out HYDREIGON (Lv. 65)!", this.bossTalkHoldMs);
        if (!ok2 || !this.isSessionActive(session)) return;

        const ok3 = await this.showBattleMessage(`Go! ${lead.name.toUpperCase()}!`, this.defaultHoldMs);
        if (!ok3 || !this.isSessionActive(session)) return;

        this.busy = false;
        this.renderCommandDeck();
    }

    isSessionActive(session)
    {
        return this.isOpen && this.battleSessionId === session;
    }

    delayMs(ms, session)
    {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve(this.isSessionActive(session));
            }, ms);
        });
    }

    getActiveMon()
    {
        return this.party[this.activeIndex] || this.party[0];
    }

    mountModal()
    {
        const overlay = document.createElement("div");
        overlay.id = "pokemon-battle-modal";
        overlay.className = "battle-modal-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Store Boss Remsey Pokémon Battle Arena");

        overlay.innerHTML = `
            <div class="battle-arena-shell">
                <div class="battle-topbar">
                    <div class="battle-boss-tag">
                        <span class="remsey-avatar-wrap">${REMSEY_BOSS_AVATAR_SVG}</span>
                        <div>
                            <div class="battle-boss-name">Store Boss Remsey</div>
                            <div class="battle-boss-sub">PokéMart Flagship Boss Battle</div>
                        </div>
                    </div>
                    <button type="button" id="battle-close-btn" class="battle-exit-x" aria-label="Exit Battle">&times;</button>
                </div>

                <div id="battle-stage" class="battle-stage">
                    <!-- Boss HUD (Top-Left) -->
                    <div class="battle-hud battle-hud-boss">
                        <div class="hud-top-row">
                            <span class="hud-name">HYDREIGON</span>
                            <span class="hud-lvl">Lv.65</span>
                        </div>
                        <div class="hud-sub-row">
                            <span class="boss-ball-icon" title="Boss Ace">&#128308;</span>
                            <span class="hud-type-tag">Dark / Dragon</span>
                            <span id="boss-status-pills" class="hud-status-pills"></span>
                        </div>
                        <div class="hp-bar-track">
                            <span class="hp-label">HP</span>
                            <div class="hp-bar-bg">
                                <div id="boss-hp-fill" class="hp-bar-fill hp-green" style="width: 100%"></div>
                            </div>
                        </div>
                        <div id="boss-hp-text" class="hud-hp-num">280 / 280</div>
                    </div>

                    <!-- Boss Sprite Platform (Top-Right) -->
                    <div class="battle-platform platform-boss">
                        <div id="boss-sprite-slot" class="battle-sprite-slot"></div>
                    </div>

                    <!-- Player Sprite Platform (Bottom-Left) -->
                    <div class="battle-platform platform-player">
                        <div id="player-sprite-slot" class="battle-sprite-slot"></div>
                    </div>

                    <!-- Player HUD (Bottom-Right) -->
                    <div class="battle-hud battle-hud-player">
                        <div class="hud-top-row">
                            <span id="player-hud-name" class="hud-name">PIKACHU</span>
                            <span id="player-hud-lvl" class="hud-lvl">Lv.50</span>
                        </div>
                        <div class="hud-sub-row">
                            <div id="player-party-balls" class="party-balls-row"></div>
                            <span id="player-status-pills" class="hud-status-pills"></span>
                        </div>
                        <div class="hp-bar-track">
                            <span class="hp-label">HP</span>
                            <div class="hp-bar-bg">
                                <div id="player-hp-fill" class="hp-bar-fill hp-green" style="width: 100%"></div>
                            </div>
                        </div>
                        <div id="player-hp-text" class="hud-hp-num">115 / 115</div>
                    </div>
                </div>

                <!-- Split Command Deck (Bottom) -->
                <div class="battle-command-deck">
                    <div id="battle-dialogue-box" class="battle-dialogue-box" role="button" tabindex="0" aria-live="polite" title="Click or press Space / Enter to advance">
                        <div id="battle-dialogue-text" class="battle-dialogue-text"></div>
                        <span id="battle-dialogue-arrow" class="retro-box-arrow hidden" aria-hidden="true">&#9660;</span>
                    </div>
                    <div id="battle-controls-box" class="battle-controls-box"></div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        document.getElementById("battle-close-btn").addEventListener("click", () => this.closeBattle());
        const dialogueBox = document.getElementById("battle-dialogue-box");
        if (dialogueBox)
        {
            dialogueBox.addEventListener("click", () => this.advanceDialogue());
        }

        this.keyHandler = (e) => {
            if (!this.isOpen) return;
            if (e.key === "Escape")
            {
                this.closeBattle();
                return;
            }
            if ((e.key === " " || e.code === "Space" || e.key === "Enter") && this.dialogueState !== "idle")
            {
                e.preventDefault();
                this.advanceDialogue();
            }
        };
        document.addEventListener("keydown", this.keyHandler);
    }

    cancelActiveDialogue()
    {
        this.dialogueSessionId++;
        if (this.typewriterTimer)
        {
            clearInterval(this.typewriterTimer);
            this.typewriterTimer = null;
        }
        if (this.holdTimer)
        {
            clearTimeout(this.holdTimer);
            this.holdTimer = null;
        }
        this.dialogueState = "idle";
        this.currentFinishTyping = null;
        this.currentSkipHold = null;

        const cancelFn = this.currentCancelDialogue;
        this.currentCancelDialogue = null;

        if (typeof document !== "undefined")
        {
            const box = document.getElementById("battle-dialogue-box");
            const arrow = document.getElementById("battle-dialogue-arrow");
            if (box) box.classList.remove("is-typing", "is-holding");
            if (arrow) arrow.classList.add("hidden");
        }

        if (cancelFn) cancelFn();
    }

    advanceDialogue()
    {
        if (!this.isOpen) return;

        if (this.dialogueState === "typing" && typeof this.currentFinishTyping === "function")
        {
            this.currentFinishTyping();
            return;
        }

        if (this.dialogueState === "holding" && typeof this.currentSkipHold === "function")
        {
            this.currentSkipHold();
        }
    }

    closeBattle()
    {
        this.battleSessionId++;
        this.isOpen = false;
        this.busy = false;
        this.cancelActiveDialogue();

        if (typeof document !== "undefined")
        {
            const modal = document.getElementById("pokemon-battle-modal");
            if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
            if (this.keyHandler)
            {
                document.removeEventListener("keydown", this.keyHandler);
                this.keyHandler = null;
            }
        }
    }

    setDialogueInstant(text)
    {
        const el = document.getElementById("battle-dialogue-text");
        if (el) el.textContent = text;
    }

    showBattleMessage(text, holdMs = this.defaultHoldMs)
    {
        this.cancelActiveDialogue();

        const msg = String(text || "");
        const chars = Array.from(msg);
        const token = this.dialogueSessionId;
        const holdDuration = typeof holdMs === "number" && holdMs >= 0 ? holdMs : this.defaultHoldMs;

        return new Promise((resolve) => {
            if (!this.isOpen)
            {
                resolve(false);
                return;
            }

            const el = typeof document !== "undefined" ? document.getElementById("battle-dialogue-text") : null;
            const box = typeof document !== "undefined" ? document.getElementById("battle-dialogue-box") : null;
            const arrow = typeof document !== "undefined" ? document.getElementById("battle-dialogue-arrow") : null;

            if (!el)
            {
                resolve(true);
                return;
            }

            let settled = false;
            const finish = (completed) => {
                if (settled) return;
                settled = true;
                if (this.typewriterTimer)
                {
                    clearInterval(this.typewriterTimer);
                    this.typewriterTimer = null;
                }
                if (this.holdTimer)
                {
                    clearTimeout(this.holdTimer);
                    this.holdTimer = null;
                }
                if (this.dialogueSessionId === token)
                {
                    this.dialogueState = "idle";
                    this.currentFinishTyping = null;
                    this.currentSkipHold = null;
                    this.currentCancelDialogue = null;
                    if (box) box.classList.remove("is-typing", "is-holding");
                    if (arrow) arrow.classList.add("hidden");
                }
                resolve(completed);
            };

            this.currentCancelDialogue = () => finish(false);

            const beginHold = () => {
                if (settled || !this.isOpen || this.dialogueSessionId !== token) return;
                if (this.typewriterTimer)
                {
                    clearInterval(this.typewriterTimer);
                    this.typewriterTimer = null;
                }
                el.textContent = msg;
                this.dialogueState = "holding";
                this.currentFinishTyping = null;
                if (box)
                {
                    box.classList.remove("is-typing");
                    box.classList.add("is-holding");
                }
                if (arrow) arrow.classList.remove("hidden");

                this.currentSkipHold = () => {
                    this.playClick();
                    finish(true);
                };

                this.holdTimer = setTimeout(() => {
                    finish(true);
                }, holdDuration);
            };

            this.dialogueState = "typing";
            this.currentFinishTyping = beginHold;
            this.currentSkipHold = null;

            el.textContent = "";
            if (box)
            {
                box.classList.add("is-typing");
                box.classList.remove("is-holding");
            }
            if (arrow) arrow.classList.add("hidden");

            if (chars.length === 0)
            {
                beginHold();
                return;
            }

            let idx = 0;
            let visibleCount = 0;
            this.typewriterTimer = setInterval(() => {
                if (!this.isOpen || this.dialogueSessionId !== token)
                {
                    finish(false);
                    return;
                }
                const ch = chars[idx];
                idx++;
                el.textContent = chars.slice(0, idx).join("");

                if (ch && ch.trim().length > 0)
                {
                    visibleCount++;
                    if (visibleCount % 4 === 1 && typeof soundService !== "undefined" && soundService && typeof soundService.playTextTick === "function")
                    {
                        soundService.playTextTick();
                    }
                }

                if (idx >= chars.length)
                {
                    beginHold();
                }
            }, this.charDelayMs);
        });
    }

    async queueDialogue(lines, onAllDone)
    {
        const session = this.battleSessionId;
        for (const entry of (lines || []))
        {
            if (!this.isSessionActive(session)) return;
            const text = typeof entry === "string" ? entry : entry.text;
            const holdMs = typeof entry === "object" && entry && entry.holdMs !== undefined
                ? entry.holdMs
                : this.defaultHoldMs;
            const ok = await this.showBattleMessage(text, holdMs);
            if (!ok || !this.isSessionActive(session)) return;
        }
        if (this.isSessionActive(session) && onAllDone) onAllDone();
    }

    renderStatusPills(containerId, mon)
    {
        const el = document.getElementById(containerId);
        if (!el || !mon) return;
        el.innerHTML = "";

        const pills = [];
        if (mon.status === "PAR") pills.push({ label: "PAR", cls: "pill-par" });
        if (mon.atkStage > 0) pills.push({ label: `ATK+${mon.atkStage}`, cls: "pill-buff" });
        if (mon.defStage < 0) pills.push({ label: `DEF${mon.defStage}`, cls: "pill-debuff" });
        if (mon.spdStage < 0) pills.push({ label: `SPD${mon.spdStage}`, cls: "pill-debuff" });

        pills.forEach(p => {
            const span = document.createElement("span");
            span.className = `status-pill ${p.cls}`;
            span.textContent = p.label;
            el.appendChild(span);
        });
    }

    updateHpBar(fillId, textId, mon)
    {
        const fill = document.getElementById(fillId);
        const text = document.getElementById(textId);
        const pct = Math.max(0, Math.min(100, (mon.hp / mon.maxHp) * 100));

        if (fill)
        {
            fill.style.width = `${pct.toFixed(1)}%`;
            fill.classList.remove("hp-green", "hp-yellow", "hp-red");
            if (pct > 50) fill.classList.add("hp-green");
            else if (pct >= 20) fill.classList.add("hp-yellow");
            else fill.classList.add("hp-red");
        }
        if (text)
        {
            text.textContent = `${Math.max(0, mon.hp)} / ${mon.maxHp}`;
        }
    }

    renderHUDs()
    {
        if (!this.boss) return;
        const active = this.getActiveMon();

        this.updateHpBar("boss-hp-fill", "boss-hp-text", this.boss);
        this.renderStatusPills("boss-status-pills", this.boss);

        if (active)
        {
            const nameEl = document.getElementById("player-hud-name");
            const lvlEl = document.getElementById("player-hud-lvl");
            if (nameEl) nameEl.textContent = active.name.toUpperCase();
            if (lvlEl) lvlEl.textContent = `Lv.${active.level}`;
            this.updateHpBar("player-hp-fill", "player-hp-text", active);
            this.renderStatusPills("player-status-pills", active);
        }

        const ballsRow = document.getElementById("player-party-balls");
        if (ballsRow)
        {
            ballsRow.innerHTML = "";
            this.party.forEach(mon => {
                const dot = document.createElement("span");
                dot.className = `party-ball-dot ${mon.hp > 0 ? "is-alive" : "is-fainted"}`;
                dot.title = `${mon.name}: ${mon.hp}/${mon.maxHp} HP`;
                ballsRow.appendChild(dot);
            });
        }
    }

    renderSpriteInto(slotId, mon, isBoss)
    {
        const slot = document.getElementById(slotId);
        if (!slot || !mon) return;
        slot.innerHTML = "";
        slot.classList.remove("anim-faint");

        const img = document.createElement("img");
        img.className = isBoss ? "battle-sprite battle-sprite-boss" : "battle-sprite battle-sprite-player";
        img.src = isBoss ? mon.frontAnimatedUrl : mon.backAnimatedUrl;
        img.alt = mon.name;
        img.draggable = false;
        img.onerror = () => {
            if (!img.dataset.fb)
            {
                img.dataset.fb = "static";
                img.src = isBoss ? mon.frontStaticUrl : mon.backStaticUrl;
            }
            else
            {
                slot.innerHTML = mon.fallbackSvg;
            }
        };
        slot.appendChild(img);
    }

    renderSprites()
    {
        this.renderSpriteInto("boss-sprite-slot", this.boss, true);
        this.renderSpriteInto("player-sprite-slot", this.getActiveMon(), false);
    }

    triggerBattleAnim(slotId, animClass, shakeStage)
    {
        const slot = document.getElementById(slotId);
        if (slot)
        {
            slot.classList.remove("anim-lunge-right", "anim-lunge-left", "anim-hit-flash");
            void slot.offsetWidth;
            slot.classList.add(animClass);
            setTimeout(() => slot.classList.remove(animClass), 380);
        }
        if (shakeStage)
        {
            const stage = document.getElementById("battle-stage");
            if (stage)
            {
                stage.classList.remove("anim-screen-shake");
                void stage.offsetWidth;
                stage.classList.add("anim-screen-shake");
                setTimeout(() => stage.classList.remove("anim-screen-shake"), 360);
            }
        }
    }

    renderCommandDeck()
    {
        const box = document.getElementById("battle-controls-box");
        if (!box) return;
        box.innerHTML = "";

        if (this.battleOver)
        {
            const endWrap = document.createElement("div");
            endWrap.className = "battle-end-actions";

            const rematchBtn = document.createElement("button");
            rematchBtn.type = "button";
            rematchBtn.className = "battle-menu-btn btn-fight";
            rematchBtn.textContent = "⚔️ Rematch Remsey";
            rematchBtn.addEventListener("click", () => this.startBattle(this.caughtKeys));

            const exitBtn = document.createElement("button");
            exitBtn.type = "button";
            exitBtn.className = "battle-menu-btn btn-run";
            exitBtn.textContent = "Back to PokéMart";
            exitBtn.addEventListener("click", () => this.closeBattle());

            endWrap.appendChild(rematchBtn);
            endWrap.appendChild(exitBtn);
            box.appendChild(endWrap);
            return;
        }

        if (this.busy)
        {
            const wait = document.createElement("div");
            wait.className = "battle-wait-note";
            wait.innerHTML = `<div>Battle in progress...</div><div class="battle-wait-hint">Click dialogue or press Space to advance</div>`;
            box.appendChild(wait);
            return;
        }

        if (this.menuMode === "fight")
        {
            this.renderFightMenu(box);
            return;
        }
        if (this.menuMode === "pokemon")
        {
            this.renderPokemonMenu(box, false);
            return;
        }
        if (this.menuMode === "force-switch")
        {
            this.renderPokemonMenu(box, true);
            return;
        }
        if (this.menuMode === "bag")
        {
            this.renderBagMenu(box);
            return;
        }

        // Main 4-button Gen-5 Command Menu
        const grid = document.createElement("div");
        grid.className = "battle-main-grid";

        const btns = [
            { label: "FIGHT", cls: "btn-fight", action: () => { this.playClick(); this.menuMode = "fight"; this.renderCommandDeck(); } },
            { label: "POKÉMON", cls: "btn-pokemon", action: () => { this.playClick(); this.menuMode = "pokemon"; this.renderCommandDeck(); } },
            { label: "BAG", cls: "btn-bag", action: () => { this.playClick(); this.menuMode = "bag"; this.renderCommandDeck(); } },
            { label: "RUN", cls: "btn-run", action: () => this.handleRun() }
        ];

        btns.forEach(b => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `battle-menu-btn ${b.cls}`;
            btn.textContent = b.label;
            btn.addEventListener("click", b.action);
            grid.appendChild(btn);
        });

        box.appendChild(grid);
    }

    playClick()
    {
        if (typeof soundService !== "undefined" && soundService) soundService.playBlip();
    }

    renderFightMenu(box)
    {
        const active = this.getActiveMon();
        const wrap = document.createElement("div");
        wrap.className = "battle-sub-wrap";

        const movesGrid = document.createElement("div");
        movesGrid.className = "battle-moves-grid";

        active.moves.forEach((move, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "battle-move-btn";
            btn.disabled = move.pp <= 0;
            const color = BATTLE_TYPE_COLORS[move.type] || "#475569";
            btn.style.borderLeftColor = color;

            const pwrText = move.power > 0 ? `PWR ${move.power}` : "STATUS";
            btn.innerHTML = `
                <div class="move-top">
                    <span class="move-name">${move.name}</span>
                    <span class="move-type-badge" style="background:${color}">${move.type}</span>
                </div>
                <div class="move-meta">
                    <span>${pwrText}</span>
                    <span>PP ${move.pp}/${move.maxPp}</span>
                </div>
            `;
            btn.addEventListener("click", () => this.executePlayerMove(idx));
            movesGrid.appendChild(btn);
        });

        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "battle-back-small";
        backBtn.textContent = "← Back";
        backBtn.addEventListener("click", () => { this.playClick(); this.menuMode = "main"; this.renderCommandDeck(); });

        wrap.appendChild(movesGrid);
        wrap.appendChild(backBtn);
        box.appendChild(wrap);
    }

    renderPokemonMenu(box, forced)
    {
        const wrap = document.createElement("div");
        wrap.className = "battle-sub-wrap";

        const list = document.createElement("div");
        list.className = "battle-party-grid";

        const allOrder = ["pikachu", "sandile", "lickilicky"];
        allOrder.forEach(key => {
            const partyIdx = this.party.findIndex(m => m.key === key);
            const spec = PLAYER_SPECIES_DATA[key];
            const btn = document.createElement("button");
            btn.type = "button";

            if (partyIdx === -1)
            {
                btn.className = "battle-party-slot is-locked";
                btn.disabled = true;
                btn.innerHTML = `
                    <strong>${spec.name}</strong>
                    <span class="slot-sub">Catch on storefront to unlock!</span>
                `;
            }
            else
            {
                const mon = this.party[partyIdx];
                const isCurrent = partyIdx === this.activeIndex;
                const isFainted = mon.hp <= 0;
                btn.className = `battle-party-slot ${isCurrent ? "is-active" : ""} ${isFainted ? "is-fainted" : ""}`;
                btn.disabled = isCurrent || isFainted;
                btn.innerHTML = `
                    <strong>${mon.name} ${isCurrent ? "(Active)" : ""}</strong>
                    <span class="slot-sub">${isFainted ? "FAINTED" : `HP ${mon.hp}/${mon.maxHp}`}</span>
                `;
                btn.addEventListener("click", () => this.switchPokemon(partyIdx, forced));
            }
            list.appendChild(btn);
        });

        wrap.appendChild(list);

        if (!forced)
        {
            const backBtn = document.createElement("button");
            backBtn.type = "button";
            backBtn.className = "battle-back-small";
            backBtn.textContent = "← Back";
            backBtn.addEventListener("click", () => { this.playClick(); this.menuMode = "main"; this.renderCommandDeck(); });
            wrap.appendChild(backBtn);
        }

        box.appendChild(wrap);
    }

    renderBagMenu(box)
    {
        const wrap = document.createElement("div");
        wrap.className = "battle-sub-wrap";

        const grid = document.createElement("div");
        grid.className = "battle-bag-grid";

        const potionBtn = document.createElement("button");
        potionBtn.type = "button";
        potionBtn.className = "battle-bag-btn";
        potionBtn.disabled = this.bag.superPotion <= 0;
        potionBtn.innerHTML = `<strong>🧪 Super Potion (x${this.bag.superPotion})</strong><span>Restores +70 HP</span>`;
        potionBtn.addEventListener("click", () => this.useBagItem("superPotion"));

        const healBtn = document.createElement("button");
        healBtn.type = "button";
        healBtn.className = "battle-bag-btn";
        healBtn.disabled = this.bag.fullHeal <= 0;
        healBtn.innerHTML = `<strong>✨ Full Heal (x${this.bag.fullHeal})</strong><span>Cures status &amp; refreshes</span>`;
        healBtn.addEventListener("click", () => this.useBagItem("fullHeal"));

        grid.appendChild(potionBtn);
        grid.appendChild(healBtn);

        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "battle-back-small";
        backBtn.textContent = "← Back";
        backBtn.addEventListener("click", () => { this.playClick(); this.menuMode = "main"; this.renderCommandDeck(); });

        wrap.appendChild(grid);
        wrap.appendChild(backBtn);
        box.appendChild(wrap);
    }

    async handleRun()
    {
        if (this.busy || this.battleOver) return;
        const session = this.battleSessionId;
        this.playClick();
        this.busy = true;
        this.renderCommandDeck();

        const ok = await this.showBattleMessage("Remsey: Come back when you've stocked up!", this.bossTalkHoldMs);
        if (!ok || !this.isSessionActive(session)) return;
        this.closeBattle();
    }

    chooseBossMove()
    {
        if (!this.boss.roostUsed && this.boss.hp < this.boss.maxHp * 0.35)
        {
            return this.boss.moves.find(m => m.name === "Roost");
        }
        const attacks = this.boss.moves.filter(m => m.power > 0);
        return attacks[Math.floor(Math.random() * attacks.length)];
    }

    async executePlayerMove(moveIdx)
    {
        if (this.busy || this.battleOver) return;
        const player = this.getActiveMon();
        const move = player.moves[moveIdx];
        if (!move || move.pp <= 0) return;

        const session = this.battleSessionId;
        move.pp--;
        this.busy = true;
        this.menuMode = "main";
        this.renderCommandDeck();

        const bossMove = this.chooseBossMove();
        const playerPriority = move.priority || 0;
        const bossPriority = bossMove.priority || 0;

        let playerFirst = true;
        if (playerPriority !== bossPriority)
        {
            playerFirst = playerPriority > bossPriority;
        }
        else
        {
            playerFirst = this.getEffectiveSpeed(player) >= this.getEffectiveSpeed(this.boss);
        }

        if (playerFirst)
        {
            const cont1 = await this.performAttack(player, this.boss, move, true, session);
            if (!cont1 || !this.isSessionActive(session)) return;
            if (await this.checkBattleResolution(session)) return;

            const cont2 = await this.performAttack(this.boss, this.getActiveMon(), bossMove, false, session);
            if (!cont2 || !this.isSessionActive(session)) return;
            if (await this.checkBattleResolution(session)) return;
        }
        else
        {
            const cont1 = await this.performAttack(this.boss, player, bossMove, false, session);
            if (!cont1 || !this.isSessionActive(session)) return;
            if (await this.checkBattleResolution(session)) return;

            const cont2 = await this.performAttack(this.getActiveMon(), this.boss, move, true, session);
            if (!cont2 || !this.isSessionActive(session)) return;
            if (await this.checkBattleResolution(session)) return;
        }

        if (!this.isSessionActive(session)) return;
        this.busy = false;
        this.renderCommandDeck();
    }

    async switchPokemon(newIdx, forced)
    {
        if (this.busy || this.battleOver) return;
        const target = this.party[newIdx];
        if (!target || target.hp <= 0) return;

        const session = this.battleSessionId;
        this.playClick();
        this.busy = true;
        this.activeIndex = newIdx;
        this.menuMode = "main";
        this.renderHUDs();
        this.renderSprites();
        this.renderCommandDeck();

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playPokemonCry(target.key);
        }

        const ok = await this.showBattleMessage(`Go! ${target.name.toUpperCase()}!`, this.defaultHoldMs);
        if (!ok || !this.isSessionActive(session)) return;

        if (forced)
        {
            this.busy = false;
            this.renderCommandDeck();
            return;
        }

        const bossMove = this.chooseBossMove();
        const cont = await this.performAttack(this.boss, this.getActiveMon(), bossMove, false, session);
        if (!cont || !this.isSessionActive(session)) return;
        if (await this.checkBattleResolution(session)) return;

        if (!this.isSessionActive(session)) return;
        this.busy = false;
        this.renderCommandDeck();
    }

    async useBagItem(itemKey)
    {
        if (this.busy || this.battleOver) return;
        const player = this.getActiveMon();
        const session = this.battleSessionId;

        this.busy = true;
        this.menuMode = "main";
        this.renderCommandDeck();

        let msg = "";
        if (itemKey === "superPotion" && this.bag.superPotion > 0)
        {
            this.bag.superPotion--;
            const before = player.hp;
            player.hp = Math.min(player.maxHp, player.hp + 70);
            msg = `Used Super Potion! ${player.name} recovered +${player.hp - before} HP!`;
        }
        else if (itemKey === "fullHeal" && this.bag.fullHeal > 0)
        {
            this.bag.fullHeal--;
            player.status = null;
            player.hp = Math.min(player.maxHp, player.hp + 20);
            msg = `Used Full Heal! ${player.name} feels refreshed and cleared of status!`;
        }

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playHeal();
        }
        this.renderHUDs();

        const ok = await this.showBattleMessage(msg, this.defaultHoldMs);
        if (!ok || !this.isSessionActive(session)) return;

        const bossMove = this.chooseBossMove();
        const cont = await this.performAttack(this.boss, this.getActiveMon(), bossMove, false, session);
        if (!cont || !this.isSessionActive(session)) return;
        if (await this.checkBattleResolution(session)) return;

        if (!this.isSessionActive(session)) return;
        this.busy = false;
        this.renderCommandDeck();
    }

    async performAttack(attacker, defender, move, isPlayerAttacking, session)
    {
        if (!this.isSessionActive(session)) return false;
        if (attacker.hp <= 0) return true;

        // 25% full paralysis skip
        if (attacker.status === "PAR" && Math.random() < 0.25)
        {
            return await this.showBattleMessage(`${attacker.name.toUpperCase()} is paralyzed! It can't move!`, this.defaultHoldMs);
        }

        const attackerSlot = isPlayerAttacking ? "player-sprite-slot" : "boss-sprite-slot";
        const defenderSlot = isPlayerAttacking ? "boss-sprite-slot" : "player-sprite-slot";
        const lungeClass = isPlayerAttacking ? "anim-lunge-right" : "anim-lunge-left";

        this.triggerBattleAnim(attackerSlot, lungeClass, false);
        const usedOk = await this.showBattleMessage(`${attacker.name.toUpperCase()} used ${move.name}!`, this.defaultHoldMs);
        if (!usedOk || !this.isSessionActive(session)) return false;

        // Status moves
        if (move.statusMove)
        {
            let statusLine = "";
            let statusHold = this.defaultHoldMs;

            if (move.statusMove === "paralyze")
            {
                if (defender.status === "PAR")
                {
                    statusLine = `${defender.name.toUpperCase()} is already paralyzed!`;
                }
                else
                {
                    defender.status = "PAR";
                    if (typeof soundService !== "undefined" && soundService) soundService.playAttackHit(1);
                    statusLine = `${defender.name.toUpperCase()} was paralyzed! Its Speed fell!`;
                }
            }
            else if (move.statusMove === "atkBoost2")
            {
                attacker.atkStage = Math.min(4, attacker.atkStage + 2);
                if (typeof soundService !== "undefined" && soundService) soundService.playHeal();
                statusLine = `${attacker.name.toUpperCase()}'s Attack rose sharply!`;
            }
            else if (move.statusMove === "heal50")
            {
                const healAmt = Math.round(attacker.maxHp * 0.5);
                attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
                if (typeof soundService !== "undefined" && soundService) soundService.playHeal();
                statusLine = `${attacker.name.toUpperCase()} slacked off and restored HP!`;
            }
            else if (move.statusMove === "roost25")
            {
                attacker.roostUsed = true;
                const healAmt = Math.round(attacker.maxHp * 0.25);
                attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
                if (typeof soundService !== "undefined" && soundService) soundService.playHeal();
                statusLine = `Remsey's HYDREIGON landed and restored +${healAmt} HP!`;
                statusHold = 1550;
            }

            this.renderHUDs();
            if (statusLine)
            {
                return await this.showBattleMessage(statusLine, statusHold);
            }
            return true;
        }

        // Damaging moves (apply HP drop & hit feedback cleanly after the move callout finishes)
        const { damage, eff, isCrit } = this.computeDamage(attacker, defender, move);
        defender.hp = Math.max(0, defender.hp - damage);

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playAttackHit(eff);
        }
        this.triggerBattleAnim(defenderSlot, "anim-hit-flash", eff > 1 || isCrit);
        this.renderHUDs();

        const followUps = [];
        if (eff > 1) followUps.push({ text: "It's super effective!", holdMs: this.defaultHoldMs });
        else if (eff < 1) followUps.push({ text: "It's not very effective...", holdMs: this.defaultHoldMs });
        if (isCrit) followUps.push({ text: "A critical hit!", holdMs: this.defaultHoldMs });

        // Secondary effects if defender survived
        if (defender.hp > 0)
        {
            if (move.effect === "paralyze10" && defender.status !== "PAR" && Math.random() < 0.10)
            {
                defender.status = "PAR";
                followUps.push({ text: `${defender.name.toUpperCase()} was paralyzed!`, holdMs: this.defaultHoldMs });
            }
            else if (move.effect === "paralyze30" && defender.status !== "PAR" && Math.random() < 0.30)
            {
                defender.status = "PAR";
                followUps.push({ text: `${defender.name.toUpperCase()} was paralyzed!`, holdMs: this.defaultHoldMs });
            }
            else if (move.effect === "defDrop30" && Math.random() < 0.30)
            {
                defender.defStage = Math.max(-4, defender.defStage - 1);
                followUps.push({ text: `${defender.name.toUpperCase()}'s Defense fell!`, holdMs: this.defaultHoldMs });
            }
            else if (move.effect === "spdDrop100")
            {
                defender.spdStage = Math.max(-4, defender.spdStage - 1);
                followUps.push({ text: `${defender.name.toUpperCase()}'s Speed fell!`, holdMs: this.defaultHoldMs });
            }
        }

        // Boss Remsey mid-battle trash talk below 50% HP
        if (isPlayerAttacking && this.boss.hp > 0 && !this.boss.halfHpTauntDone && this.boss.hp < this.boss.maxHp * 0.5)
        {
            this.boss.halfHpTauntDone = true;
            followUps.push({
                text: "Remsey: Not bad, shopper—let's see you handle full store markup!",
                holdMs: this.bossTalkHoldMs
            });
        }

        this.renderHUDs();

        if (followUps.length === 0)
        {
            // Give the animated HP bar drop a brief readable pause before the next action
            return await this.delayMs(520, session);
        }

        for (const item of followUps)
        {
            const ok = await this.showBattleMessage(item.text, item.holdMs);
            if (!ok || !this.isSessionActive(session)) return false;
        }
        return true;
    }

    async checkBattleResolution(session)
    {
        if (!this.isSessionActive(session)) return true;

        if (this.boss.hp <= 0)
        {
            this.battleOver = true;
            const bossSlot = document.getElementById("boss-sprite-slot");
            if (bossSlot) bossSlot.classList.add("anim-faint");

            if (typeof soundService !== "undefined" && soundService)
            {
                soundService.playBattleWin();
            }
            this.markRemseyBeaten();

            const ok1 = await this.showBattleMessage("Store Boss Remsey's HYDREIGON fainted!", 1550);
            if (!ok1 || !this.isSessionActive(session)) return true;

            const ok2 = await this.showBattleMessage("Remsey: Unreal! You beat the Store Boss—VIP status unlocked!", this.bossTalkHoldMs);
            if (!ok2 || !this.isSessionActive(session)) return true;

            this.busy = false;
            this.renderCommandDeck();
            return true;
        }

        const active = this.getActiveMon();
        if (active.hp <= 0)
        {
            const playerSlot = document.getElementById("player-sprite-slot");
            if (playerSlot) playerSlot.classList.add("anim-faint");

            const aliveIdx = this.party.findIndex(m => m.hp > 0);
            if (aliveIdx === -1)
            {
                this.battleOver = true;
                if (typeof soundService !== "undefined" && soundService)
                {
                    soundService.playError();
                }

                const ok1 = await this.showBattleMessage(`${active.name.toUpperCase()} fainted!`, this.defaultHoldMs);
                if (!ok1 || !this.isSessionActive(session)) return true;

                const ok2 = await this.showBattleMessage("Remsey: Better luck next time, shopper! Catch all 3 mascots for a full squad!", this.bossTalkHoldMs);
                if (!ok2 || !this.isSessionActive(session)) return true;

                this.busy = false;
                this.renderCommandDeck();
                return true;
            }

            const ok = await this.showBattleMessage(`${active.name.toUpperCase()} fainted! Choose your next Pokémon!`, this.defaultHoldMs);
            if (!ok || !this.isSessionActive(session)) return true;

            this.busy = false;
            this.menuMode = "force-switch";
            this.renderCommandDeck();
            return true;
        }

        return false;
    }
}

battleService = new BattleService();

if (typeof document !== "undefined")
{
    document.addEventListener("DOMContentLoaded", () => {
        battleService.applyVictoryBadgeToHeader();
    });
}
