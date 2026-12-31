let trainerThrow;

class TrainerThrowController {

    spriteUrl = "https://play.pokemonshowdown.com/sprites/trainers/red.png";
    callouts = ["Gotcha! ⚡", "Go! 🔴", "Nice pick! ⚡", "Catch 'em! 🔴"];

    retractTimer = null;
    bubbleTimer = null;
    activeThrows = 0;

    fallbackTrainerSvg = `
        <svg viewBox="0 0 96 112" width="88" height="102" aria-hidden="true">
            <!-- Red Cap -->
            <path d="M24 36 C24 14 72 14 72 36 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3"/>
            <path d="M16 36 L68 36 C68 41 18 42 16 36 Z" fill="#b91c1c" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M35 28 A10 10 0 0 1 55 28 Z" fill="#ffffff"/>
            <!-- Face -->
            <circle cx="48" cy="48" r="15" fill="#fed7aa" stroke="#0f172a" stroke-width="2.8"/>
            <circle cx="42" cy="47" r="2.2" fill="#0f172a"/>
            <circle cx="52" cy="47" r="2.2" fill="#0f172a"/>
            <path d="M43 54 Q47 57 52 54" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Red Jacket -->
            <path d="M28 64 L68 64 L74 102 L22 102 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
            <path d="M42 64 L54 64 L54 102 L42 102 Z" fill="#ffffff"/>
            <!-- Throwing Hand + Pokeball -->
            <circle cx="20" cy="68" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M11 68 A9 9 0 0 1 29 68 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>
            <line x1="11" y1="68" x2="29" y2="68" stroke="#0f172a" stroke-width="2.4"/>
            <circle cx="20" cy="68" r="3" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
        </svg>
    `;

    pokeballSvg = `
        <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
            <circle cx="18" cy="18" r="16" fill="#ffffff" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M2 18 A16 16 0 0 1 34 18 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>
            <path d="M8 11 A10 10 0 0 1 15 7" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="2" y1="18" x2="34" y2="18" stroke="#0f172a" stroke-width="3"/>
            <circle cx="18" cy="18" r="5.2" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
            <circle cx="18" cy="18" r="2.2" fill="#facc15"/>
        </svg>
    `;

    init()
    {
        if (document.getElementById("peeking-trainer"))
        {
            return;
        }

        const container = document.createElement("div");
        container.id = "peeking-trainer";
        container.className = "peeking-trainer";
        container.setAttribute("aria-hidden", "true");

        const bubble = document.createElement("span");
        bubble.id = "trainer-throw-bubble";
        bubble.className = "trainer-callout hidden";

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
        container.appendChild(bodyWrap);
        document.body.appendChild(container);

        this.trainerEl = container;
        this.bubbleEl = bubble;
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
            spark.textContent = i % 2 === 0 ? "✦" : "⚡";
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const dist = 22 + Math.random() * 24;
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
            // Smooth ease-out-in feel for crisp toss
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

    leanOutTrainer()
    {
        if (!this.trainerEl) return;
        this.trainerEl.classList.add("is-throwing");

        if (this.bubbleEl)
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
        }, 220);
    }

    trigger(buttonEl)
    {
        const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;

        // Determine button target coordinates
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

        // Below 768px where trainer is tucked away, still flash button & pop cart cleanly
        if (vw <= 768)
        {
            this.flashButtonCaught(buttonEl);
            this.triggerCartCatchPop();
            return;
        }

        this.activeThrows++;
        this.leanOutTrainer();

        const start = this.getHandOrigin();
        const ball = document.createElement("div");
        ball.className = "flying-pokeball";
        ball.innerHTML = this.pokeballSvg;
        ball.style.transform = `translate3d(${(start.x - 15).toFixed(1)}px, ${(start.y - 15).toFixed(1)}px, 0)`;
        document.body.appendChild(ball);

        // Stage A (~320ms): Parabolic throw from Trainer hand to clicked Add to Bag button
        const arcHeightA = Math.min(130, Math.max(55, Math.abs(start.x - btnCenter.x) * 0.16));
        this.animateArc(ball, start, btnCenter, arcHeightA, 320, 0, 720, () => {
            // Stage B (~380ms): Impact sparks, button flash, second arc to top-right Cart pill
            this.spawnSparks(btnCenter.x, btnCenter.y, 6);
            this.flashButtonCaught(buttonEl);

            this.activeThrows = Math.max(0, this.activeThrows - 1);
            this.scheduleRetract();

            const cartTarget = this.getCartTarget();
            const arcHeightB = Math.min(140, Math.max(60, Math.abs(cartTarget.y - btnCenter.y) * 0.24));
            this.animateArc(ball, btnCenter, cartTarget, arcHeightB, 380, 720, 1260, () => {
                // Stage C: Remove Pokéball & pop top-right Cart pill + badge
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
