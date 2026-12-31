let supportChatService;

class SupportChatService {

    isOpen = false;
    typingTimer = null;

    welcomeMessage = "Welcome to PokéMart! Tap any topic below for instant answers about accounts, checkout, shipping, games, or warranty.";

    faqs = [
        {
            label: "How do I create an account?",
            answer: "Click the yellow 'Sign Up' button in the top-right navbar (or 'Create an account' inside the Login modal), pick a Trainer username and password, and hit Create Account. Your login is saved right away and unlocks your shopping bag, Checkout, and Profile Order History!"
        },
        {
            label: "How do I checkout?",
            answer: "Log in from the top bar, click 'Add to bag' on any item you want, then open the yellow Cart button in the top-right corner and click 'Checkout'. We'll process your order right away and display your confirmation Order ID!"
        },
        {
            label: "Update shipping address?",
            answer: "Click 'Profile' in the top navigation bar while logged in to view or update your saved name, street address, city, state, and ZIP code. PokéMart uses your saved Profile address when placing orders."
        },
        {
            label: "Shipping & delivery?",
            answer: "Standard shipping is fast and affordable across all orders! Digital & PC titles are fulfilled instantly after checkout, while physical Video Games, Controllers, Audio & PC Gear, and Collectibles ship in 2–4 business days."
        },
        {
            label: "Free-to-play games?",
            answer: "Yes! We carry free $0.00 titles including Counter-Strike 2, Fortnite, Apex Legends, League of Legends, Overwatch 2, and Fall Guys. Tip: open the Free-to-Play Vault on Home or sort by 'Price: Low to High' in the Shop!"
        },
        {
            label: "Returns & warranty?",
            answer: "PokéMart offers a 30-day return window on unopened games, plus 1-year hardware coverage on all Controllers, Audio & PC Gear, and Collectibles. Just have your Order ID handy!"
        }
    ];

    init()
    {
        if (document.getElementById("pokemart-support-widget"))
        {
            return;
        }

        const root = document.createElement("div");
        root.id = "pokemart-support-widget";
        root.className = "support-widget";
        root.innerHTML = `
            <div id="support-chat-window" class="support-window hidden" role="dialog" aria-label="PokéMart Trainer Support FAQ">
                <div class="support-header">
                    <div class="support-header-left">
                        <span class="clerk-avatar" aria-hidden="true">
                            <svg viewBox="0 0 40 40" width="34" height="34">
                                <circle cx="20" cy="20" r="18" fill="#ffffff" stroke="#0f4c5c" stroke-width="2.6"/>
                                <path d="M2 20 A18 18 0 0 1 38 20 Z" fill="#ef4444" stroke="#0f4c5c" stroke-width="2.6"/>
                                <line x1="2" y1="20" x2="38" y2="20" stroke="#0f4c5c" stroke-width="3"/>
                                <circle cx="20" cy="20" r="6" fill="#ffffff" stroke="#0f4c5c" stroke-width="2.6"/>
                                <circle cx="20" cy="20" r="2.5" fill="#facc15"/>
                            </svg>
                        </span>
                        <div>
                            <div class="support-title">PokéMart Clerk</div>
                            <div class="support-subtitle"><span class="online-dot"></span> Online &bull; Instant FAQ</div>
                        </div>
                    </div>
                    <div class="support-header-actions">
                        <button type="button" id="support-clear-btn" class="support-clear-btn" title="Clear chat">Clear</button>
                        <button type="button" id="support-close-btn" class="support-close-btn" aria-label="Close support chat">&times;</button>
                    </div>
                </div>

                <div id="support-messages" class="support-messages" aria-live="polite"></div>

                <div class="support-topic-tray" aria-label="Select a Support Topic">
                    <div class="support-topic-heading">Select a Topic</div>
                    <div id="support-faq-chips" class="support-faq-chips"></div>
                </div>
            </div>

            <button type="button" id="support-launcher-btn" class="support-launcher" aria-expanded="false" aria-controls="support-chat-window">
                <span class="launcher-icon-wrap" aria-hidden="true">
                    <svg viewBox="0 0 40 40" width="24" height="24">
                        <circle cx="20" cy="20" r="18" fill="#ffffff" stroke="#0f4c5c" stroke-width="3"/>
                        <path d="M2 20 A18 18 0 0 1 38 20 Z" fill="#facc15" stroke="#0f4c5c" stroke-width="3"/>
                        <line x1="2" y1="20" x2="38" y2="20" stroke="#0f4c5c" stroke-width="3.2"/>
                        <circle cx="20" cy="20" r="6" fill="#ffffff" stroke="#0f4c5c" stroke-width="2.8"/>
                    </svg>
                    <span class="launcher-online-dot"></span>
                </span>
                <span class="launcher-label">Trainer Support</span>
            </button>
        `;

        document.body.appendChild(root);

        this.renderFaqChips();
        this.resetMessages();

        document.getElementById("support-launcher-btn").addEventListener("click", () => this.toggle());
        document.getElementById("support-close-btn").addEventListener("click", () => this.close());
        document.getElementById("support-clear-btn").addEventListener("click", () => this.resetMessages());
    }

    renderFaqChips()
    {
        const container = document.getElementById("support-faq-chips");
        if (!container) return;
        container.innerHTML = "";

        this.faqs.forEach(faq => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "faq-chip";
            chip.textContent = faq.label;
            chip.addEventListener("click", () => {
                this.selectFaq(faq);
            });
            container.appendChild(chip);
        });
    }

    toggle()
    {
        if (this.isOpen) this.close();
        else this.open();
    }

    open()
    {
        this.isOpen = true;
        const win = document.getElementById("support-chat-window");
        const launcher = document.getElementById("support-launcher-btn");
        if (win) win.classList.remove("hidden");
        if (launcher) launcher.setAttribute("aria-expanded", "true");
        this.scrollToBottom();
    }

    close()
    {
        this.isOpen = false;
        const win = document.getElementById("support-chat-window");
        const launcher = document.getElementById("support-launcher-btn");
        if (win) win.classList.add("hidden");
        if (launcher) launcher.setAttribute("aria-expanded", "false");
    }

    resetMessages()
    {
        if (this.typingTimer)
        {
            clearTimeout(this.typingTimer);
            this.typingTimer = null;
        }
        const feed = document.getElementById("support-messages");
        if (!feed) return;
        feed.innerHTML = "";
        this.appendMessage("clerk", this.welcomeMessage);
    }

    appendMessage(sender, text)
    {
        const feed = document.getElementById("support-messages");
        if (!feed) return;

        const row = document.createElement("div");
        row.className = `support-msg support-msg-${sender}`;

        const bubble = document.createElement("div");
        bubble.className = "support-bubble";
        bubble.textContent = text;

        row.appendChild(bubble);
        feed.appendChild(row);
        this.scrollToBottom();
    }

    showReplyingIndicator()
    {
        this.removeReplyingIndicator();
        const feed = document.getElementById("support-messages");
        if (!feed) return;

        const typingRow = document.createElement("div");
        typingRow.id = "support-typing-indicator";
        typingRow.className = "support-msg support-msg-clerk support-typing";
        typingRow.innerHTML = `<div class="support-bubble typing-bubble">Clerk is replying<span class="typing-dots">...</span></div>`;
        feed.appendChild(typingRow);
        this.scrollToBottom();
    }

    removeReplyingIndicator()
    {
        const existing = document.getElementById("support-typing-indicator");
        if (existing && existing.parentNode)
        {
            existing.parentNode.removeChild(existing);
        }
    }

    scrollToBottom()
    {
        const feed = document.getElementById("support-messages");
        if (feed)
        {
            feed.scrollTop = feed.scrollHeight;
        }
    }

    selectFaq(faq)
    {
        if (!faq) return;

        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playBlip();
        }

        this.appendMessage("user", faq.label);

        if (this.typingTimer)
        {
            clearTimeout(this.typingTimer);
        }

        this.showReplyingIndicator();
        this.typingTimer = setTimeout(() => {
            this.removeReplyingIndicator();
            this.appendMessage("clerk", faq.answer);
            this.typingTimer = null;
        }, 250);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    supportChatService = new SupportChatService();
    supportChatService.init();
});
