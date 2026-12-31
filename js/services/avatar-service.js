let avatarService;

const CLASSIC_TRAINER_SVG = `
    <svg class="classic-trainer-svg" viewBox="0 0 36 36" width="100%" height="100%" aria-hidden="true">
        <circle cx="18" cy="18" r="17" fill="#fef08a"/>
        <path d="M8 16 C8 9 28 9 28 16 Z" fill="#ef4444" stroke="#0f4c5c" stroke-width="1.8"/>
        <path d="M14 14 A4 4 0 0 1 22 14 Z" fill="#ffffff"/>
        <circle cx="14" cy="21" r="1.6" fill="#0f4c5c"/>
        <circle cx="22" cy="21" r="1.6" fill="#0f4c5c"/>
        <path d="M15 25 Q18 28 21 25" fill="none" stroke="#0f4c5c" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
`;

const POKEMON_AVATARS = [
    { id: "trainer", name: "Classic Trainer", bg: "#fef08a", ring: "#0f4c5c", isClassic: true },
    { id: "25",  dex: 25,  name: "Pikachu",    bg: "#fef08a", ring: "#eab308" },
    { id: "551", dex: 551, name: "Sandile",    bg: "#fde68a", ring: "#b45309" },
    { id: "463", dex: 463, name: "Lickilicky", bg: "#fbcfe8", ring: "#db2777" },
    { id: "108", dex: 108, name: "Lickitung",  bg: "#fce7f3", ring: "#ec4899" },
    { id: "94",  dex: 94,  name: "Gengar",     bg: "#ede9fe", ring: "#7c3aed" },
    { id: "6",   dex: 6,   name: "Charizard",  bg: "#ffedd5", ring: "#ea580c" },
    { id: "500", dex: 500, name: "Emboar",     bg: "#fee2e2", ring: "#dc2626" },
    { id: "644", dex: 644, name: "Zekrom",     bg: "#e0e7ff", ring: "#3730a3" },
    { id: "604", dex: 604, name: "Eelektross", bg: "#fef9c3", ring: "#ca8a04" },
    { id: "625", dex: 625, name: "Bisharp",    bg: "#f1f5f9", ring: "#991b1b" },
    { id: "571", dex: 571, name: "Zoroark",    bg: "#fae8ff", ring: "#86198f" },
    { id: "133", dex: 133, name: "Eevee",      bg: "#fef3c7", ring: "#d97706" },
    { id: "197", dex: 197, name: "Umbreon",    bg: "#e2e8f0", ring: "#1e293b" },
    { id: "448", dex: 448, name: "Lucario",    bg: "#dbeafe", ring: "#2563eb" },
    { id: "150", dex: 150, name: "Mewtwo",     bg: "#f3e8ff", ring: "#9333ea" },
    { id: "143", dex: 143, name: "Snorlax",    bg: "#ccfbf1", ring: "#0f766e" },
    { id: "149", dex: 149, name: "Dragonite",  bg: "#ffedd5", ring: "#d97706" },
    { id: "384", dex: 384, name: "Rayquaza",   bg: "#dcfce7", ring: "#15803d" },
    { id: "658", dex: 658, name: "Greninja",   bg: "#dbeafe", ring: "#1d4ed8" },
    { id: "445", dex: 445, name: "Garchomp",   bg: "#e0e7ff", ring: "#4338ca" },
    { id: "248", dex: 248, name: "Tyranitar",  bg: "#ecfccb", ring: "#4d7c0f" },
    { id: "131", dex: 131, name: "Lapras",     bg: "#e0f2fe", ring: "#0284c7" },
    { id: "59",  dex: 59,  name: "Arcanine",   bg: "#ffedd5", ring: "#c2410c" },
    { id: "151", dex: 151, name: "Mew",        bg: "#fce7f3", ring: "#f472b6" }
];

class AvatarService {

    defaultAvatarId = "25";
    escHandler = null;
    confirmTimer = null;

    getOptions()
    {
        return POKEMON_AVATARS;
    }

    getArtworkUrl(dex)
    {
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dex}.png`;
    }

    getPixelUrl(dex)
    {
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${dex}.png`;
    }

    getActiveUsername()
    {
        if (typeof userService !== "undefined" && userService && typeof userService.getUserName === "function")
        {
            const name = userService.getUserName();
            if (name) return name;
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
            // ignore storage errors
        }
        return "guest";
    }

    getStorageKey()
    {
        return `pokemart_avatar_${this.getActiveUsername()}`;
    }

    getOptionById(id)
    {
        const target = String(id || this.defaultAvatarId);
        return POKEMON_AVATARS.find(opt => opt.id === target) || POKEMON_AVATARS.find(opt => opt.id === this.defaultAvatarId) || POKEMON_AVATARS[0];
    }

    getCurrentAvatar()
    {
        try
        {
            const savedId = localStorage.getItem(this.getStorageKey());
            if (savedId)
            {
                return this.getOptionById(savedId);
            }
        }
        catch (e)
        {
            // ignore storage errors
        }
        return this.getOptionById(this.defaultAvatarId);
    }

    setAvatar(avatarId)
    {
        const chosen = this.getOptionById(avatarId);
        try
        {
            localStorage.setItem(this.getStorageKey(), chosen.id);
        }
        catch (e)
        {
            // ignore storage errors
        }

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playBlip();
        }

        this.applyAvatarToDOM();
        this.highlightActiveOptionInPicker(chosen.id);
        this.showPickerConfirmation(`Avatar updated to ${chosen.name}!`);

        return chosen;
    }

    renderPortraitInto(frameEl, option)
    {
        if (!frameEl || !option) return;

        frameEl.style.backgroundColor = option.bg;
        frameEl.style.borderColor = option.ring;
        frameEl.innerHTML = "";

        if (option.isClassic)
        {
            frameEl.innerHTML = CLASSIC_TRAINER_SVG;
            return;
        }

        const img = document.createElement("img");
        img.className = "avatar-portrait-img";
        img.src = this.getArtworkUrl(option.dex);
        img.alt = option.name;
        img.draggable = false;
        img.onerror = () => {
            if (!img.dataset.fallbackStep)
            {
                img.dataset.fallbackStep = "pixel";
                img.src = this.getPixelUrl(option.dex);
            }
            else
            {
                frameEl.innerHTML = CLASSIC_TRAINER_SVG;
            }
        };
        frameEl.appendChild(img);
    }

    applyAvatarToDOM()
    {
        if (typeof document === "undefined") return;
        const current = this.getCurrentAvatar();

        // 1. Update Navbar Header Avatar
        const headerFrame = document.getElementById("header-avatar-frame");
        if (headerFrame)
        {
            this.renderPortraitInto(headerFrame, current);
        }

        // 2. Update Profile Page 76px Avatar (if Profile is currently open)
        const profileFrame = document.getElementById("profile-avatar-frame");
        if (profileFrame)
        {
            this.renderPortraitInto(profileFrame, current);
        }

        const profileNameEl = document.getElementById("profile-avatar-name");
        if (profileNameEl)
        {
            profileNameEl.textContent = current.name;
        }

        const profileUserEl = document.getElementById("profile-trainer-username");
        if (profileUserEl)
        {
            const uname = this.getActiveUsername();
            profileUserEl.textContent = uname === "guest" ? "Trainer" : uname;
        }
    }

    showPickerConfirmation(message)
    {
        const pill = document.getElementById("avatar-confirm-pill");
        if (pill)
        {
            pill.textContent = message;
            pill.classList.remove("hidden");
            if (this.confirmTimer) clearTimeout(this.confirmTimer);
            this.confirmTimer = setTimeout(() => {
                if (pill) pill.classList.add("hidden");
                this.confirmTimer = null;
            }, 2200);
        }
    }

    highlightActiveOptionInPicker(activeId)
    {
        if (typeof document === "undefined") return;
        const cards = document.querySelectorAll(".avatar-option-card");
        cards.forEach(card => {
            const isMatch = card.getAttribute("data-avatar-id") === String(activeId);
            card.classList.toggle("is-selected", isMatch);
            card.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });
    }

    openPicker()
    {
        if (typeof document === "undefined") return;

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playBlip();
        }

        this.closePicker();

        const current = this.getCurrentAvatar();
        const overlay = document.createElement("div");
        overlay.id = "avatar-picker-overlay";
        overlay.className = "avatar-picker-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Choose Your Pokémon Avatar");

        const modal = document.createElement("div");
        modal.className = "avatar-picker-modal";

        const header = document.createElement("div");
        header.className = "avatar-picker-header";
        header.innerHTML = `
            <div>
                <h3 class="avatar-picker-title">Choose Your Pokémon Avatar</h3>
                <span class="avatar-picker-sub">Pick from 24 Pokémon or Classic Trainer &mdash; saved to your Trainer profile!</span>
            </div>
            <button type="button" id="avatar-picker-close" class="support-close-btn" aria-label="Close avatar picker">&times;</button>
        `;

        const confirmPill = document.createElement("div");
        confirmPill.id = "avatar-confirm-pill";
        confirmPill.className = "avatar-confirm-pill hidden";
        confirmPill.setAttribute("role", "status");

        const grid = document.createElement("div");
        grid.className = "avatar-picker-grid";

        POKEMON_AVATARS.forEach(opt => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = `avatar-option-card ${opt.id === current.id ? "is-selected" : ""}`;
            card.setAttribute("data-avatar-id", opt.id);
            card.setAttribute("aria-pressed", opt.id === current.id ? "true" : "false");

            const circle = document.createElement("div");
            circle.className = "avatar-option-circle";
            this.renderPortraitInto(circle, opt);

            const check = document.createElement("span");
            check.className = "avatar-selected-check";
            check.setAttribute("aria-hidden", "true");
            check.innerHTML = "&#10003;";

            const label = document.createElement("span");
            label.className = "avatar-option-name";
            label.textContent = opt.name;

            card.appendChild(circle);
            card.appendChild(check);
            card.appendChild(label);

            card.addEventListener("click", () => {
                this.setAvatar(opt.id);
            });

            grid.appendChild(card);
        });

        const footer = document.createElement("div");
        footer.className = "avatar-picker-footer";
        const doneBtn = document.createElement("button");
        doneBtn.type = "button";
        doneBtn.id = "avatar-picker-done";
        doneBtn.className = "btn cta-pill btn-poke-red avatar-done-btn";
        doneBtn.textContent = "Done";
        doneBtn.addEventListener("click", () => this.closePicker());
        footer.appendChild(doneBtn);

        modal.appendChild(header);
        modal.appendChild(confirmPill);
        modal.appendChild(grid);
        modal.appendChild(footer);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay)
            {
                this.closePicker();
            }
        });

        const closeBtn = document.getElementById("avatar-picker-close");
        if (closeBtn) closeBtn.addEventListener("click", () => this.closePicker());

        this.escHandler = (e) => {
            if (e.key === "Escape")
            {
                this.closePicker();
            }
        };
        document.addEventListener("keydown", this.escHandler);
    }

    closePicker()
    {
        if (typeof document === "undefined") return;
        const overlay = document.getElementById("avatar-picker-overlay");
        if (overlay && overlay.parentNode)
        {
            overlay.parentNode.removeChild(overlay);
        }
        if (this.escHandler)
        {
            document.removeEventListener("keydown", this.escHandler);
            this.escHandler = null;
        }
    }
}

avatarService = new AvatarService();

if (typeof document !== "undefined")
{
    document.addEventListener("DOMContentLoaded", () => {
        avatarService.applyAvatarToDOM();
    });
}
