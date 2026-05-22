/* Copyright (c) Nerd - All Rights Reserved
 * Author: Nerd <nerd.developer.com@gmail.com> | v1.0.0
 * Unauthorized copying, modification, distribution, or sale is prohibited.
 */

(() => {
    'use strict';

    // ----------------------------------------------------------
    // DOM refs
    // ----------------------------------------------------------
    const root      = document.getElementById('menu-root');
    let   listEl    = document.getElementById('menu-list'); // may swap during slide transitions
    const brandEl   = document.getElementById('menu-brand');
    const subEl     = document.getElementById('menu-sub');
    const footerEl  = document.getElementById('menu-footer-brand');
    const closeBtn  = document.getElementById('menu-close');
    const hoverEl   = document.getElementById('menu-image-hover');
    const hoverImg  = document.getElementById('menu-image-hover-img');

    // ----------------------------------------------------------
    // State
    // ----------------------------------------------------------
    let currentItems = [];     // visible items (after .hidden filter)
    let imageRefs    = [];     // item.image hover-preview refs, keyed by visible index
    let focusedIdx   = -1;
    let isOpen       = false;
    let closeTimer   = null;   // pending close-animation cleanup
    let T            = {};     // timings from Lua Config.Timings (per render)

    // ----------------------------------------------------------
    // Helpers
    // ----------------------------------------------------------
    const escapeHTML = (str) => String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    // ----------------------------------------------------------
    // Icon normalizer - covers every common pattern across the
    // QodaScripts resources: Pro icons (fad/fa-duotone/fa-light/
    // fa-sharp/fa-thin), FA4→FA6 renames, '#sprite' classes from
    // legacy qb-menu themes, Material Icon snake_case names, and
    // bare item names (engine/brakes/turbo/etc.) that scripts
    // pass through expecting an icon.
    // ----------------------------------------------------------

    // Pro-only FA names → free FA6 equivalents
    const PRO_TO_FREE = {
        // documents & forms
        'fa-file-certificate':'fa-file-contract', 'fa-file-signature':'fa-file-pen',
        'fa-file-invoice':'fa-file-lines', 'fa-list-alt':'fa-list',
        'fa-tasks-alt':'fa-list-check', 'fa-clipboard-list-check':'fa-clipboard-check',
        'fa-clipboard-user':'fa-clipboard',
        // shields / police
        'fa-building-shield':'fa-shield-halved', 'fa-shield-keyhole':'fa-shield-halved',
        'fa-shield-alt':'fa-shield-halved', 'fa-siren':'fa-bell', 'fa-siren-on':'fa-bell',
        'fa-light-emergency-on':'fa-triangle-exclamation', 'fa-handcuffs':'fa-link',
        'fa-pistol':'fa-gun', 'fa-walkie-talkie':'fa-radio', 'fa-radio-tuner':'fa-radio',
        'fa-user-police':'fa-user-shield', 'fa-badge-check':'fa-circle-check',
        'fa-cctv':'fa-video',
        // traffic / road / objects  (fa-cone is Pro-only in FA6 - use triangle warning)
        'fa-cone':'fa-triangle-exclamation', 'fa-traffic-cone':'fa-triangle-exclamation',
        'fa-traffic-light-go':'fa-traffic-light',
        'fa-traffic-light-stop':'fa-traffic-light', 'fa-road-barrier':'fa-road',
        'fa-road-circle-xmark':'fa-road', 'fa-block-brick':'fa-border-all',
        'fa-block':'fa-square', 'fa-bricks':'fa-border-all',
        'fa-gauge-max':'fa-gauge-high', 'fa-gauge-circle-bolt':'fa-gauge-high',
        // lighting
        'fa-lamp-street':'fa-lightbulb', 'fa-lamp-floor':'fa-lightbulb',
        'fa-lightbulb-on':'fa-lightbulb', 'fa-light':'fa-lightbulb',
        // trash / removal
        'fa-trash-can-xmark':'fa-trash-can', 'fa-trash-xmark':'fa-trash',
        'fa-trash-undo':'fa-trash-arrow-up',
        // vehicles / transport
        'fa-cars':'fa-car', 'fa-car-mechanic':'fa-screwdriver-wrench',
        'fa-car-garage':'fa-warehouse', 'fa-car-tunnel':'fa-car',
        'fa-truck-tow':'fa-truck', 'fa-truck-plow':'fa-snowplow',
        'fa-truck-fast':'fa-truck', 'fa-truck-container':'fa-truck',
        'fa-truck-container-empty':'fa-truck', 'fa-truck-loading':'fa-truck-ramp-box',
        'fa-engine':'fa-gear', 'fa-engine-warning':'fa-triangle-exclamation',
        'fa-garage-open':'fa-warehouse', 'fa-garage-car':'fa-warehouse',
        // people / clothing
        'fa-person-walking':'fa-person', 'fa-shirt-long-sleeve':'fa-shirt',
        'fa-shirt-running':'fa-shirt', 'fa-tshirt':'fa-shirt',
        'fa-clothes-hanger':'fa-shirt', 'fa-washing-machine':'fa-shirt',
        'fa-male':'fa-person', 'fa-running':'fa-person-running',
        // tools / misc
        'fa-id-card-clip':'fa-id-card', 'fa-id-card-alt':'fa-id-card',
        'fa-screwdriver-wrench':'fa-wrench', 'fa-tools':'fa-screwdriver-wrench',
        'fa-hammer-crash':'fa-hammer', 'fa-axe':'fa-hammer', 'fa-scalpel':'fa-scissors',
        'fa-cut':'fa-scissors', 'fa-cogs':'fa-gears', 'fa-square-sliders':'fa-sliders',
        'fa-bandage':'fa-bandage', 'fa-bed-pulse':'fa-bed-pulse',
        // tents / camping
        'fa-tents':'fa-tent', 'fa-campfire':'fa-fire',
        // money
        'fa-money-bill-1':'fa-money-bill', 'fa-money-bill-1-wave':'fa-money-bill-wave',
        'fa-money-check-alt':'fa-money-check-dollar', 'fa-coin':'fa-coins',
        'fa-box-dollar':'fa-money-bill', 'fa-usd':'fa-dollar-sign',
        // bars / nav / ui
        'fa-bars-staggered':'fa-bars', 'fa-grid-2':'fa-table-cells',
        'fa-circle-x':'fa-circle-xmark', 'fa-times':'fa-xmark',
        'fa-times-circle':'fa-circle-xmark', 'fa-x':'fa-xmark',
        'fa-info-circle':'fa-circle-info', 'fa-info':'fa-circle-info',
        'fa-check-circle':'fa-circle-check', 'fa-circle-left':'fa-circle-arrow-left',
        'fa-chevron-circle-left':'fa-circle-chevron-left',
        'fa-chevron-circle-right':'fa-circle-chevron-right',
        'fa-chevron-circle-up':'fa-circle-chevron-up',
        'fa-arrow-trend-up':'fa-arrow-trend-up', 'fa-level-up-alt':'fa-arrow-up',
        'fa-sign-in-alt':'fa-right-to-bracket', 'fa-shopping-cart':'fa-cart-shopping',
        'fa-search':'fa-magnifying-glass', 'fa-random':'fa-shuffle',
        'fa-retweet':'fa-retweet', 'fa-rotate-left':'fa-rotate-left',
        'fa-undo':'fa-rotate-left', 'fa-turn-down-right':'fa-arrow-turn-down',
        'fa-spinner':'fa-spinner', 'fa-save':'fa-floppy-disk',
        // boxes / packaging
        'fa-box-circle-check':'fa-box', 'fa-box-open-full':'fa-box-open',
        'fa-box-full':'fa-box-open', 'fa-container-storage':'fa-box',
        'fa-cards-blank':'fa-square',
        // buildings
        'fa-buildings':'fa-building', 'fa-building-user':'fa-building',
        'fa-house-damage':'fa-house-crack', 'fa-university':'fa-building-columns',
        'fa-portal-exit':'fa-door-open', 'fa-hotel':'fa-hotel',
        // medical / messages
        'fa-hospitals':'fa-hospital', 'fa-prescription-bottle-pill':'fa-prescription-bottle',
        'fa-hand-paper':'fa-hand', 'fa-hand-holding-hand':'fa-hand-holding',
        'fa-message-middle':'fa-message', 'fa-messages':'fa-comments',
        'fa-messages-question':'fa-question', 'fa-handshake-simple-slash':'fa-handshake-slash',
        // food / drink
        'fa-cup-togo':'fa-mug-hot', 'fa-glass-cheers':'fa-champagne-glasses',
        // emotes
        'fa-laugh-beam':'fa-face-laugh-beam', 'fa-deer-rudolph':'fa-paw',
        // farms / nature
        'fa-farm':'fa-tractor',
        // camera
        'fa-camera-alt':'fa-camera', 'fa-camera-home':'fa-camera',
        'fa-camera-polaroid':'fa-camera',
        // notifications / bells
        'fa-bell-on':'fa-bell', 'fa-bells':'fa-bell',
        // misc
        'fa-fire-flame-simple':'fa-fire', 'fa-people-roof':'fa-people-roof',
    };

    // Legacy qb-menu '#sprite' classes (CSS background sprites used by
    // old themes) → free FA6 equivalents.
    const HASH_SPRITES = {
        '#clothing-glasses':'fa-glasses', '#clothing-gloves':'fa-mitten',
        '#clothing-hat':'fa-hat-cowboy', '#clothing-mask':'fa-masks-theater',
        '#clothing-shirt':'fa-shirt', '#clothing-shoes':'fa-shoe-prints',
        '#clothing-icon':'fa-shirt',
        '#ambulance-action':'fa-truck-medical',
        '#animation-alien':'fa-user-astronaut', '#animation-brave':'fa-shield',
        '#animation-business':'fa-briefcase', '#animation-chichi':'fa-face-grin',
        '#animation-default':'fa-person', '#animation-hobo':'fa-person',
        '#animation-hurry':'fa-person-running', '#animation-injured':'fa-bed-pulse',
        '#animation-maneater':'fa-skull', '#animation-money':'fa-sack-dollar',
        '#animation-nonchalant':'fa-person', '#animation-posh':'fa-user-tie',
        '#animation-sad':'fa-face-sad-tear', '#animation-sassy':'fa-face-smile-wink',
        '#animation-shady':'fa-user-secret', '#animation-swagger':'fa-person-walking',
        '#animation-tipsy':'fa-wine-glass', '#animation-tough':'fa-fist-raised',
        '#bill-icon':'fa-file-invoice-dollar', '#blips':'fa-location-dot',
        '#blips-barbershop':'fa-scissors', '#blips-gasstations':'fa-gas-pump',
        '#blips-tattooshop':'fa-pen-fancy',
        '#car-auction':'fa-gavel', '#citizen-action':'fa-user',
        '#citizen-action-vehicle':'fa-car',
        '#cuffs':'fa-link', '#cuffs-carry':'fa-people-carry-box',
        '#ems-dead':'fa-skull', '#ems-heal':'fa-heart-pulse',
        '#ems-ins':'fa-syringe', '#ems-revive':'fa-bolt',
        '#garages-parking':'fa-square-parking',
        '#general-emotes2':'fa-face-smile', '#general-escort':'fa-people-line',
        '#general-put-in-veh':'fa-person-walking-arrow-right',
        '#general-vote':'fa-thumbs-up',
        '#global-garage':'fa-warehouse',
        '#house':'fa-house', '#house-decorate':'fa-couch',
        '#house-logout':'fa-right-from-bracket', '#house-setoutift':'fa-shirt',
        '#house-setstash':'fa-box-archive',
        '#medic':'fa-suitcase-medical', '#more':'fa-ellipsis',
        '#objects':'fa-box',
        '#person-icon':'fa-user',
        '#police':'fa-shield-halved', '#police-cam':'fa-video',
        '#police-cash':'fa-money-bill', '#police-check-bank':'fa-building-columns',
        '#police-checkplate':'fa-magnifying-glass', '#police-cuffs':'fa-link',
        '#police-dispatch':'fa-walkie-talkie', '#police-jail':'fa-shield',
        '#police-large':'fa-shield-halved', '#police-mdt':'fa-laptop',
        '#police-open':'fa-door-open', '#police-plate':'fa-id-card',
        '#police-radioout':'fa-walkie-talkie', '#police-resize':'fa-arrows-up-down-left-right',
        '#police-search':'fa-magnifying-glass', '#police-wifi':'fa-wifi',
        '#taxi-npcmission':'fa-person-walking-luggage', '#taxi-power':'fa-power-off',
        '#taxi-start':'fa-play', '#taxi-togglemeter':'fa-gauge',
        '#tow-npcmission':'fa-truck-pickup', '#unmask':'fa-masks-theater',
        '#vehicle-givekeys':'fa-key', '#vehicle-options':'fa-sliders',
        '#walking':'fa-person-walking',
    };

    // Bare names (no fa- prefix) commonly used by tuner / weather scripts.
    // Mapped to the closest FA6 equivalent.
    const BARE_NAMES = {
        // vehicle parts / tuning
        'engine':'fa-gear', 'brakes':'fa-disc', 'bumper':'fa-car-burst',
        'turbo':'fa-fan', 'suspension':'fa-car', 'transmission':'fa-gears',
        'exhaust':'fa-wind', 'spoiler':'fa-plane-arrival', 'horn':'fa-bullhorn',
        'roof':'fa-car-side', 'seat':'fa-chair', 'rollcage':'fa-car-burst',
        'livery':'fa-image', 'paintcan':'fa-paint-roller',
        'nos':'fa-bottle-droplet', 'noscolour':'fa-palette',
        'headlights':'fa-lightbulb', 'interiorlight':'fa-lightbulb',
        'underglow_controller':'fa-lightbulb', 'externals':'fa-car-side',
        'internals':'fa-cog', 'customplate':'fa-id-card', 'car_armor':'fa-shield',
        'bprooftires':'fa-shield', 'drifttires':'fa-circle-notch',
        'tint_supplies':'fa-droplet', 'cleaningkit':'fa-spray-can-sparkles',
        'windowl':'fa-square', 'windowr':'fa-square',
        'doorl':'fa-door-closed', 'doorr':'fa-door-closed',
        'hood':'fa-car-side', 'trunk':'fa-box',
        // spray colors
        'sprayblack':'fa-spray-can', 'sprayblue':'fa-spray-can',
        'spraygreen':'fa-spray-can', 'sprayorange':'fa-spray-can',
        'spraypink':'fa-spray-can', 'spraypurble':'fa-spray-can',
        'sprayred':'fa-spray-can', 'spraywhite':'fa-spray-can',
        'sprayyellow':'fa-spray-can', 'sprayremove':'fa-eraser',
        // weather
        'sunny':'fa-sun', 'cloudy':'fa-cloud', 'partly-cloudy':'fa-cloud-sun',
        'rain':'fa-cloud-rain', 'heavy-rain':'fa-cloud-showers-heavy',
        'drizzle':'fa-cloud-rain', 'thunder':'fa-cloud-bolt',
        'snow':'fa-snowflake', 'fog':'fa-smog', 'windy':'fa-wind',
        'tornado':'fa-tornado', 'night':'fa-moon',
        // generic
        'lock':'fa-lock', 'unlock':'fa-unlock', 'plus':'fa-plus',
        'minus':'fa-minus', 'times':'fa-xmark', 'info':'fa-circle-info',
        'trash':'fa-trash', 'wrench':'fa-wrench', 'warehouse':'fa-warehouse',
        'person':'fa-user', 'user':'fa-user', 'user-circle':'fa-circle-user',
        'user-tie':'fa-user-tie', 'message':'fa-message', 'shirt':'fa-shirt',
        'vest':'fa-shield', 'pets':'fa-paw', 'work':'fa-briefcase',
        'book':'fa-book', 'box':'fa-box', 'briefcase':'fa-briefcase',
        'bullhorn':'fa-bullhorn', 'car':'fa-car', 'car-side':'fa-car-side',
        'comment-dots':'fa-comment-dots', 'dollar-sign':'fa-dollar-sign',
        'done':'fa-check', 'dangerous':'fa-triangle-exclamation',
        'floppy-disk':'fa-floppy-disk', 'gas-pump':'fa-gas-pump',
        'hand-holding-medical':'fa-hand-holding-medical', 'icons':'fa-icons',
        'oil-can':'fa-oil-can', 'table-cells':'fa-table-cells',
        'weight-hanging':'fa-weight-hanging', 'wand-magic-sparkles':'fa-wand-magic-sparkles',
        'arrow-right-from-bracket':'fa-arrow-right-from-bracket',
        // material-style snake_case names
        'directions_car':'fa-car', 'directions_boat':'fa-ship',
        'local_police':'fa-shield-halved', 'military_tech':'fa-medal',
        'material-icons':'fa-icons',
        // legacy
        'gavel':'fa-gavel', 'ban':'fa-ban', 'ganglap':'fa-route',
        'dddd':'fa-circle-question', 'example':'fa-circle-question',
    };

    // FA style tokens that need to be stripped from the icon class string.
    // We use exact-token matching (split + Set lookup) instead of regex
    // because word-boundary regex incorrectly chews into 'fa-X' icon names.
    const FA_STYLE_TOKENS = new Set([
        'fa', 'fas', 'far', 'fab', 'fal', 'fat', 'fad',
        'fass', 'fasr', 'fasl',
        'fa-solid', 'fa-regular', 'fa-brands',
        'fa-light', 'fa-thin', 'fa-duotone', 'fa-sharp',
    ]);

    const normalizeIcon = (raw) => {
        if (!raw) return 'fa-solid fa-circle-chevron-right';
        let cls = String(raw).trim().toLowerCase();

        // Empty / garbage placeholders
        if (cls === '' || cls === 'nui://' || cls === '#') {
            return 'fa-solid fa-circle-chevron-right';
        }

        // Legacy '#sprite' class - fully replace
        if (cls.startsWith('#')) {
            const hit = HASH_SPRITES[cls];
            return hit ? `fa-solid ${hit}` : 'fa-solid fa-circle-chevron-right';
        }

        // Tokenize on whitespace and drop every FA style token.
        // What remains is (typically) the icon name token: 'fa-traffic-cone'.
        const tokens = cls.split(/\s+/).filter(t => t && !FA_STYLE_TOKENS.has(t));
        if (tokens.length === 0) return 'fa-solid fa-circle-chevron-right';

        // Prefer the most specific FA token (one that starts with 'fa-' and
        // isn't a style prefix). Fall back to the first remaining token.
        let name = tokens.find(t => t.startsWith('fa-')) || tokens[0];

        // Bare name (no 'fa-' prefix) → check BARE_NAMES first
        if (!name.startsWith('fa-')) {
            if (BARE_NAMES[name]) return `fa-solid ${BARE_NAMES[name]}`;
            name = 'fa-' + name;
        }

        // Pro-only icon → swap for free equivalent
        if (PRO_TO_FREE[name]) name = PRO_TO_FREE[name];

        return `fa-solid ${name}`;
    };

    // Decide whether the icon value is an image path (URL or nui://)
    // or a Font Awesome class string.
    const isImagePath = (s) => {
        if (!s) return false;
        const str = String(s);
        return /^(https?:|nui:|\/|\.\/|data:image)/i.test(str)
            || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(str);
    };

    // Detect emoji or single-character Unicode glyph icons. Scripts
    // commonly use these for weather / status (🚗, 🔥, ☀️, ❄️ …).
    const isEmoji = (s) => {
        if (!s) return false;
        const str = String(s).trim();
        if (str.length > 6) return false; // short string only
        return /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{1F300}-\u{1F9FF}]/u.test(str);
    };

    // Material Icons use snake_case names (directions_car, local_police).
    // We render them with the Material Icons font.
    const isMaterialName = (s) => {
        if (!s) return false;
        const str = String(s);
        return /^[a-z0-9]+(_[a-z0-9]+)+$/.test(str);
    };

    // ----------------------------------------------------------
    // NUI POST
    // ----------------------------------------------------------
    const post = async (endpoint, body) => {
        try {
            const resName = (typeof GetParentResourceName === 'function')
                ? GetParentResourceName()
                : 'qb-menu';
            await fetch(`https://${resName}/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json; charset=UTF-8' },
                body: JSON.stringify(body ?? {}),
            });
        } catch (_) { /* browser preview - ignore */ }
    };

    // Lua tables sometimes serialize as numeric-keyed objects
    const toArray = (raw) => {
        if (Array.isArray(raw)) return raw;
        if (raw && typeof raw === 'object') {
            const keys = Object.keys(raw).filter(k => /^\d+$/.test(k));
            if (keys.length) {
                return keys
                    .sort((a, b) => Number(a) - Number(b))
                    .map(k => raw[k]);
            }
        }
        return [];
    };

    // ----------------------------------------------------------
    // Render
    // ----------------------------------------------------------
    const buildItem = (item, visibleIdx, originalIdx) => {
        const isHeader   = !!item.isMenuHeader;
        const isDisabled = !!item.disabled;
        const title      = escapeHTML(item.header ?? '');
        const subtitle   = escapeHTML(item.txt ?? item.text ?? ''); // .txt OR .text

        // Build the icon slot - handles every common pattern:
        //   1. Image paths / URLs   → <img>
        //   2. Emoji glyphs         → text node
        //   3. Material Icon names  → <i class="material-icons">name</i>
        //   4. Font Awesome classes → <i class="fa-solid fa-...">
        //   5. Missing              → default chevron
        let iconHTML;
        const raw = item.icon;
        if (raw && isImagePath(raw)) {
            iconHTML = `<img src="${escapeHTML(raw)}" alt="" onerror="this.style.display='none'" />`;
        } else if (raw && isEmoji(raw)) {
            iconHTML = `<span class="emoji-icon">${escapeHTML(raw)}</span>`;
        } else if (raw && isMaterialName(raw)) {
            iconHTML = `<i class="material-icons">${escapeHTML(raw)}</i>`;
        } else {
            const cls = raw
                ? normalizeIcon(raw)
                : (isHeader ? 'fa-solid fa-asterisk' : 'fa-solid fa-circle-chevron-right');
            iconHTML = `<i class="${cls}"></i>`;
        }

        const classes = ['menu-item'];
        if (isHeader)   classes.push('is-header');
        if (isDisabled) classes.push('is-disabled');

        // Build right-side meta block (pill + price + kbd hint).
        // Scripts can pass any of: item.pill / item.pillType, item.price,
        // item.kbd, or a full item.meta object (legacy support).
        const meta = item.meta || {};
        const pillLabel = item.pill || meta.pill;
        const pillType  = (item.pillType || meta.pillType || meta.type || 'primary').toString().toLowerCase();
        const priceVal  = item.price || meta.price;
        const kbdVal    = item.kbd   || meta.kbd;
        const metaParts = [];
        if (pillLabel) metaParts.push(`<span class="menu-item__pill is-${escapeHTML(pillType)}">${escapeHTML(pillLabel)}</span>`);
        if (priceVal)  metaParts.push(`<span class="menu-item__price">${escapeHTML(priceVal)}</span>`);
        if (kbdVal)    metaParts.push(`<span class="menu-item__kbd">${escapeHTML(kbdVal)}</span>`);
        const metaHTML = metaParts.length
            ? `<span class="menu-item__meta">${metaParts.join('')}</span>`
            : '';

        return `
            <li class="${classes.join(' ')}" data-idx="${visibleIdx}" data-original="${originalIdx}">
                <span class="menu-item__icon">${iconHTML}</span>
                <span class="menu-item__text">
                    <span class="menu-item__title">${title || '&nbsp;'}</span>
                    ${subtitle ? `<span class="menu-item__subtitle">${subtitle}</span>` : ''}
                </span>
                ${metaHTML}
                <span class="menu-item__chevron"><i class="fa-solid fa-chevron-right"></i></span>
            </li>
        `;
    };

    // Verify every FA icon actually rendered. FA Free's CSS only contains
    // .fa-X { content: "\fXXX" } rules for icons that exist in the free
    // tier. If we apply a class that doesn't exist (Pro-only, typo, etc.),
    // ::before content stays empty - so we swap it for an asterisk.
    const verifyIcons = async () => {
        try { await document.fonts.ready; } catch (_) {}
        const els = listEl.querySelectorAll('.menu-item__icon i.fa-solid, .menu-item__icon i.fa-regular, .menu-item__icon i.fa-brands');
        els.forEach(icon => {
            if (icon.tagName !== 'I') return;
            try {
                const content = window.getComputedStyle(icon, '::before').content;
                if (!content || content === 'none' || content === '""' || content === "''" || content === 'normal') {
                    icon.className = 'fa-solid fa-asterisk';
                }
            } catch (_) { /* ignore */ }
        });
    };

    // ----------------------------------------------------------
    // Magnetic hover + icon morphing
    // The icon nudges 4px towards the cursor and rotates -3°…+1°,
    // giving every hover a tactile, alive feeling.
    // ----------------------------------------------------------
    const attachMagnetic = (scope) => {
        scope.querySelectorAll('.menu-item').forEach((item) => {
            if (item.classList.contains('is-header') || item.classList.contains('is-disabled')) return;
            const icon = item.querySelector('.menu-item__icon');
            if (!icon) return;

            const onMove = (e) => {
                const r = icon.getBoundingClientRect();
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                const dx = (e.clientX - cx) / r.width;
                const dy = (e.clientY - cy) / r.height;
                const tx = Math.max(-1, Math.min(1, dx)) * 4;
                const ty = Math.max(-1, Math.min(1, dy)) * 4;
                icon.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.08) rotate(${-3 + dx * 2}deg)`;
            };
            const onLeave = () => { icon.style.transform = ''; };

            item.addEventListener('mousemove', onMove);
            item.addEventListener('mouseleave', onLeave);
        });
    };

    // ----------------------------------------------------------
    // Ripple click effect - a pink wave radiates from the click point
    // ----------------------------------------------------------
    const spawnRipple = (item, clientX, clientY) => {
        const ripple = document.createElement('span');
        ripple.className = 'menu-ripple';
        const r = item.getBoundingClientRect();
        const size = Math.max(r.width, r.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (clientX - r.left - size / 2) + 'px';
        ripple.style.top  = (clientY - r.top  - size / 2) + 'px';
        item.appendChild(ripple);
        setTimeout(() => ripple.remove(), T.ripple);
    };

    const render = (payload, meta, targetList) => {
        // payload may be the items array OR a wrapper { items: [...] }
        let raw = toArray(payload.items ?? payload);
        if (raw.length === 0) raw = toArray(payload);

        const position = (meta && meta.position) || 'right';
        const brand    = (meta && meta.brand)    || '';
        const footer   = (meta && meta.footer)   || '';
        const subTxt   = (meta && meta.sub)      || '';
        const emptyTxt = (meta && meta.empty)    || '';
        const closeTip = (meta && meta.close_tip)|| '';
        if (meta && meta.timings) T = meta.timings;

        // Filter hidden items but remember the original 1-indexed position
        // so the click callback can address the right entry in Lua.
        currentItems = [];
        imageRefs    = [];
        const rows   = [];
        raw.forEach((item, i) => {
            if (item && item.hidden) return;
            const originalIdx = i + 1; // Lua is 1-indexed
            const visibleIdx  = currentItems.length;
            currentItems.push(item);
            imageRefs.push(item.image || null);
            rows.push(buildItem(item, visibleIdx, originalIdx));
        });

        focusedIdx = -1;
        root.dataset.position = position;

        // brand: prefer first isMenuHeader item if any
        const headerItem = currentItems.find(it => it && it.isMenuHeader);
        if (headerItem) {
            brandEl.textContent = String(headerItem.header || brand);
            subEl.textContent   = String(headerItem.txt || headerItem.text || subTxt);
        } else {
            brandEl.textContent = String(brand);
            subEl.textContent   = subTxt;
        }
        footerEl.textContent = String(footer);
        if (closeBtn) closeBtn.title = closeTip;

        const target = targetList || listEl;
        target.innerHTML = rows.length
            ? rows.join('')
            : `<div class="menu-empty">${escapeHTML(emptyTxt)}</div>`;
    };

    // ----------------------------------------------------------
    // Open / Close
    // ----------------------------------------------------------
    const openMenu = (payload, meta) => {
        // CRITICAL: cancel any pending close-animation cleanup.
        // Otherwise a fresh submenu opened right after a click gets
        // hidden 160ms later by the previous closeMenu's timeout.
        if (closeTimer) {
            clearTimeout(closeTimer);
            closeTimer = null;
        }

        const wasOpen = isOpen && !root.classList.contains('hidden');

        // If the menu is already open, perform a slide transition
        // (old page slides out left, new page slides in from right).
        if (wasOpen && listEl.children.length > 0) {
            const oldList = listEl;
            const newList = document.createElement('ul');
            newList.className = 'menu-list is-entering-from-right';
            newList.id = 'menu-list';

            // Render the new menu into the new list
            render(payload, meta, newList);

            // Mark the old list as leaving
            oldList.classList.add('is-leaving-to-left');
            oldList.removeAttribute('id');

            // Insert the new list after the old (in the body)
            oldList.parentNode.appendChild(newList);

            // Cleanup the old list after the animation
            setTimeout(() => { oldList.remove(); }, T.slide_anim);

            // Swap the active list reference & re-bind interactions
            listEl = newList;
            attachMagnetic(newList);
            requestAnimationFrame(() => requestAnimationFrame(verifyIcons));
            return;
        }

        render(payload, meta);
        root.classList.remove('hidden', 'closing');
        void root.offsetWidth; // restart entrance animation
        isOpen = true;

        attachMagnetic(listEl);
        requestAnimationFrame(() => requestAnimationFrame(verifyIcons));
    };

    const closeMenu = (silent = false) => {
        if (closeTimer) clearTimeout(closeTimer);
        root.classList.add('closing');
        closeTimer = setTimeout(() => {
            root.classList.add('hidden');
            root.classList.remove('closing');
            listEl.innerHTML = '';
            currentItems = [];
            imageRefs    = [];
            if (hoverEl) hoverEl.style.display = 'none';
            closeTimer = null;
        }, T.close_anim);
        isOpen = false;
        if (!silent) post('closeMenu');
    };

    const selectItem = (visibleIdx, clickEvent) => {
        const item = currentItems[visibleIdx];
        if (!item || item.disabled || item.isMenuHeader) return;

        const el = listEl.querySelector(`[data-idx="${visibleIdx}"]`);
        if (el) {
            // Spawn ripple from the click point (or center if keyboard-triggered)
            if (clickEvent) {
                spawnRipple(el, clickEvent.clientX, clickEvent.clientY);
            } else {
                const r = el.getBoundingClientRect();
                spawnRipple(el, r.left + r.width / 2, r.top + r.height / 2);
            }
            // Brief press scale
            el.style.transform = 'translate3d(3px, 0, 0) scale(0.97)';
            setTimeout(() => { el.style.transform = ''; }, T.press);
        }

        // Original Lua expects a 1-indexed id of the visible row,
        // since hidden items are removed BEFORE rendering.
        const originalIdx = Number(el && el.dataset.original) || (visibleIdx + 1);
        post('clickedButton', originalIdx);
        closeMenu(true);
    };

    // ----------------------------------------------------------
    // Keyboard navigation
    // ----------------------------------------------------------
    const setFocus = (idx) => {
        const max = currentItems.length;
        if (max === 0) return;
        let safety = max;
        while (safety-- > 0) {
            if (idx < 0)    idx = max - 1;
            if (idx >= max) idx = 0;
            const it = currentItems[idx];
            if (!it || (!it.isMenuHeader && !it.disabled)) break;
            idx += 1;
        }
        focusedIdx = idx;

        listEl.querySelectorAll('.menu-item').forEach(el => el.classList.remove('is-focused'));
        const target = listEl.querySelector(`[data-idx="${idx}"]`);
        if (target) {
            target.classList.add('is-focused');
            target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    };

    const handleKey = (e) => {
        if (!isOpen) return;
        switch (e.key) {
            case 'Escape':
            case 'Backspace':
                e.preventDefault();
                closeMenu();
                break;
            case 'ArrowDown':
                e.preventDefault();
                setFocus(focusedIdx + 1);
                break;
            case 'ArrowUp':
                e.preventDefault();
                setFocus(focusedIdx - 1);
                break;
            case 'Enter':
                e.preventDefault();
                if (focusedIdx >= 0) selectItem(focusedIdx);
                break;
        }
    };

    // ----------------------------------------------------------
    // Event wiring
    // ----------------------------------------------------------
    // Click handler is delegated on the body (since listEl swaps during transitions)
    const menuBody = document.querySelector('.menu-body');
    if (menuBody) {
        menuBody.addEventListener('click', (e) => {
            const li = e.target.closest('.menu-item');
            if (!li) return;
            const idx = Number(li.dataset.idx);
            if (Number.isNaN(idx)) return;
            selectItem(idx, e);
        });
    }

    closeBtn.addEventListener('click', () => closeMenu());

    document.addEventListener('keydown', handleKey);

    // Hover image preview (item.image) - delegated on the body
    if (hoverEl && hoverImg && menuBody) {
        menuBody.addEventListener('mousemove', (e) => {
            const li = e.target.closest('.menu-item');
            if (!li) { hoverEl.style.display = 'none'; return; }
            const idx = Number(li.dataset.idx);
            const src = imageRefs[idx];
            if (src) {
                hoverImg.src = src;
                hoverEl.style.display = 'block';
            } else {
                hoverEl.style.display = 'none';
            }
        });
        menuBody.addEventListener('mouseleave', () => {
            hoverEl.style.display = 'none';
        });
    }

    // NUI messages from client.lua
    window.addEventListener('message', (event) => {
        const msg = event.data || {};
        switch (msg.action) {
            case 'OPEN_MENU':
            case 'SHOW_HEADER':
                openMenu(msg.data || {}, msg.meta || {});
                break;
            case 'CLOSE_MENU':
                closeMenu(true);
                break;
            default:
                break;
        }
    });
})();
