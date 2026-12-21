window.SHOPHUNT_DATA = {
  CATEGORIES: [
    "All",
    "Electronics",
    "Audio",
    "Home & Kitchen",
    "Fashion",
    "Fitness",
    "Books"
  ],

  DELIVERY_LOCATIONS: [
    { city: "Chennai", region: "TN", state: "Tamil Nadu", zip: "600001", country: "India" },
    { city: "Coimbatore", region: "TN", state: "Tamil Nadu", zip: "641001", country: "India" },
    { city: "Madurai", region: "TN", state: "Tamil Nadu", zip: "625001", country: "India" },
    { city: "Tiruchirappalli", region: "TN", state: "Tamil Nadu", zip: "620001", country: "India" },
    { city: "Salem", region: "TN", state: "Tamil Nadu", zip: "636001", country: "India" },
    { city: "Thoothukudi (Tuticorin)", region: "TN", state: "Tamil Nadu", zip: "628001", country: "India" },
    { city: "Tirunelveli", region: "TN", state: "Tamil Nadu", zip: "627001", country: "India" },
    { city: "Tiruppur", region: "TN", state: "Tamil Nadu", zip: "641601", country: "India" },
    { city: "Erode", region: "TN", state: "Tamil Nadu", zip: "638001", country: "India" },
    { city: "Vellore", region: "TN", state: "Tamil Nadu", zip: "632001", country: "India" },
    { city: "Thanjavur", region: "TN", state: "Tamil Nadu", zip: "613001", country: "India" },
    { city: "Dindigul", region: "TN", state: "Tamil Nadu", zip: "624001", country: "India" },
    { city: "Kanyakumari", region: "TN", state: "Tamil Nadu", zip: "629001", country: "India" },
    { city: "Chengalpattu", region: "TN", state: "Tamil Nadu", zip: "603001", country: "India" },
    { city: "Kancheepuram", region: "TN", state: "Tamil Nadu", zip: "631501", country: "India" },
    { city: "Tiruvallur", region: "TN", state: "Tamil Nadu", zip: "602001", country: "India" },
    { city: "Cuddalore", region: "TN", state: "Tamil Nadu", zip: "607001", country: "India" },
    { city: "Villupuram", region: "TN", state: "Tamil Nadu", zip: "605602", country: "India" },
    { city: "Kallakurichi", region: "TN", state: "Tamil Nadu", zip: "606202", country: "India" },
    { city: "Ranipet", region: "TN", state: "Tamil Nadu", zip: "632401", country: "India" },
    { city: "Tirupathur", region: "TN", state: "Tamil Nadu", zip: "635601", country: "India" },
    { city: "Tiruvannamalai", region: "TN", state: "Tamil Nadu", zip: "606601", country: "India" },
    { city: "Krishnagiri", region: "TN", state: "Tamil Nadu", zip: "635001", country: "India" },
    { city: "Dharmapuri", region: "TN", state: "Tamil Nadu", zip: "636701", country: "India" },
    { city: "Namakkal", region: "TN", state: "Tamil Nadu", zip: "637001", country: "India" },
    { city: "Karur", region: "TN", state: "Tamil Nadu", zip: "639001", country: "India" },
    { city: "Nilgiris", region: "TN", state: "Tamil Nadu", zip: "643001", country: "India" },
    { city: "Ariyalur", region: "TN", state: "Tamil Nadu", zip: "621704", country: "India" },
    { city: "Perambalur", region: "TN", state: "Tamil Nadu", zip: "621212", country: "India" },
    { city: "Pudukkottai", region: "TN", state: "Tamil Nadu", zip: "622001", country: "India" },
    { city: "Nagapattinam", region: "TN", state: "Tamil Nadu", zip: "611001", country: "India" },
    { city: "Mayiladuthurai", region: "TN", state: "Tamil Nadu", zip: "609001", country: "India" },
    { city: "Tiruvarur", region: "TN", state: "Tamil Nadu", zip: "610001", country: "India" },
    { city: "Ramanathapuram", region: "TN", state: "Tamil Nadu", zip: "623501", country: "India" },
    { city: "Sivaganga", region: "TN", state: "Tamil Nadu", zip: "630561", country: "India" },
    { city: "Virudhunagar", region: "TN", state: "Tamil Nadu", zip: "626001", country: "India" },
    { city: "Theni", region: "TN", state: "Tamil Nadu", zip: "625531", country: "India" },
    { city: "Tenkasi", region: "TN", state: "Tamil Nadu", zip: "627811", country: "India" }
  ],

  PROMO_CODES: {
    HUNT10: { type: "percent", value: 10, label: "10% off your entire bag" },
    MEGA8: { type: "percent", value: 8, label: "8% off orders above ₹20,000", minSubtotal: 20001 },
    WELCOME500: { type: "flat", value: 500, label: "₹500 off orders over ₹6,000", minSubtotal: 6000 },
    VIP250: { type: "flat", value: 250, label: "₹250 instant savings" }
  },

  // Delivery charges from Garage Headquarters in Chennai (all strictly below ₹800; FREE above ₹9,999)
  DISTRICT_DELIVERY_FEES: {
    chennai: 79,
    chengalpattu: 129,
    tiruvallur: 129,
    kancheepuram: 149,
    kanchipuram: 149,
    ranipet: 199,
    vellore: 229,
    tiruvannamalai: 229,
    villupuram: 229,
    cuddalore: 249,
    tirupathur: 269,
    kallakurichi: 279,
    krishnagiri: 329,
    dharmapuri: 349,
    salem: 349,
    namakkal: 379,
    ariyalur: 349,
    perambalur: 349,
    mayiladuthurai: 329,
    nagapattinam: 369,
    tiruvarur: 369,
    thanjavur: 359,
    tiruchirappalli: 359,
    trichy: 359,
    pudukkottai: 399,
    karur: 399,
    erode: 429,
    tiruppur: 449,
    coimbatore: 469,
    nilgiris: 529,
    ooty: 529,
    dindigul: 479,
    madurai: 549,
    sivaganga: 549,
    ramanathapuram: 599,
    virudhunagar: 579,
    theni: 579,
    tenkasi: 629,
    tirunelveli: 649,
    thoothukudi: 649,
    tuticorin: 649,
    kanyakumari: 699
  },

  getDeliveryCharge: function (cityOrAddress, subtotal) {
    if (Number(subtotal || 0) > 9999) return 0;
    if (Number(subtotal || 0) <= 0) return 0;
    const text = String(cityOrAddress || "").toLowerCase();
    const fees = window.SHOPHUNT_DATA.DISTRICT_DELIVERY_FEES;
    for (const key in fees) {
      if (text.includes(key)) return fees[key];
    }
    return 399;
  },

  HERO_SLIDES: [
    {
      id: "hero-tech",
      eyebrow: "CURATED TECH DROPS",
      title: "Design-First Audio & Desk Gear",
      subtitle: "Discover up to 40% off flagship ANC headphones, crisp 4K creator displays, and custom-feeling wireless keyboards.",
      ctaLabel: "Hunt Electronics & Audio",
      filterCategory: "Electronics",
      accent: "#fb7185",
      gradient: "linear-gradient(125deg, #18122b 0%, #312e81 52%, #881337 100%)",
      showcaseIds: ["p1", "p2", "p4"]
    },
    {
      id: "hero-home",
      eyebrow: "MORNING RITUALS",
      title: "Calm Spaces. Smarter Living.",
      subtitle: "Precision espresso machines, glare-free architect lamps, and whisper-quiet purifiers handpicked for modern homes.",
      ctaLabel: "Explore Home & Kitchen",
      filterCategory: "Home & Kitchen",
      accent: "#34d399",
      gradient: "linear-gradient(125deg, #0f172a 0%, #1e1b4b 50%, #065f46 100%)",
      showcaseIds: ["p7", "p8", "p9"]
    },
    {
      id: "hero-lifestyle",
      eyebrow: "FRESH SEASON EDIT",
      title: "Everyday Carry & Motion",
      subtitle: "Weather-sealed commuter packs, nitrogen-foam runners, and extra-fine merino layers built to move with you.",
      ctaLabel: "Shop Fashion & Fitness",
      filterCategory: "Fashion",
      accent: "#a5b4fc",
      gradient: "linear-gradient(125deg, #27153b 0%, #4c1d95 55%, #be123c 100%)",
      showcaseIds: ["p11", "p13", "p14"]
    }
  ],

  PRODUCTS: [
    {
      id: "p1",
      title: "SoundPulse Studio Pro Wireless ANC Headphones — 45Hr Battery, Spatial Audio",
      brand: "SoundPulse",
      category: "Audio",
      price: 15999,
      originalPrice: 24999,
      rating: 4.8,
      reviewCount: 3420,
      prime: true,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: 78,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "headphones",
      colors: [
        { name: "Obsidian Matte", hex: "#1f2937", accent: "#ff9900" },
        { name: "Silver Frost", hex: "#cbd5e1", accent: "#3b82f6" },
        { name: "Midnight Navy", hex: "#1e3a5f", accent: "#38bdf8" }
      ],
      specs: {
        Connectivity: "Bluetooth 5.4 + USB-C Lossless",
        "Battery Life": "Up to 45 hours (ANC on)",
        Driver: "40mm Titanium Dynamic",
        Weight: "254g"
      },
      highlights: [
        "Hybrid adaptive noise cancellation blocks up to 98% of ambient office and cabin noise.",
        "Dual-device multipoint pairing lets you switch seamlessly between laptop and phone.",
        "Memory-foam protein leather ear cushions for all-day ergonomic comfort.",
        "10-minute rapid USB-C charge delivers 6 hours of playback."
      ],
      reviews: [
        { author: "Maya R.", rating: 5, date: "Nov 28, 2026", title: "Best ANC under ₹20,000", body: "Travelled across 3 time zones with these. Silences engine drone effortlessly and vocals stay super crisp." },
        { author: "Daniel K.", rating: 5, date: "Dec 04, 2026", title: "Ridiculous battery life", body: "Charged it two weeks ago and still at 40%. Very comfortable over glasses." }
      ]
    },
    {
      id: "p2",
      title: "KeyCraft 75% Hot-Swappable Wireless Mechanical Keyboard — Gasket Mount RGB",
      brand: "KeyCraft",
      category: "Electronics",
      price: 9999,
      originalPrice: 13499,
      rating: 4.7,
      reviewCount: 1285,
      prime: true,
      inStock: true,
      badge: "Editor's Pick",
      dealClaimed: 64,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "keyboard",
      colors: [
        { name: "Carbon & Amber", hex: "#27272a", accent: "#f59e0b" },
        { name: "Chalk Minimal", hex: "#e2e8f0", accent: "#0ea5e9" },
        { name: "Forest Slate", hex: "#1e3a2f", accent: "#34d399" }
      ],
      specs: {
        Layout: "75% (82 Keys + Rotary Knob)",
        Switches: "Pre-lubed Linear Tactile",
        Modes: "2.4GHz / Bluetooth 5.1 / Wired USB-C",
        Keycaps: "Double-shot PBT"
      },
      highlights: [
        "Poron triple-layer sound dampening produces a deep, clean thocky acoustic profile.",
        "CNC-anodized aluminum rotary knob controls volume, zoom, or media scrubbing.",
        "Hot-swappable 5-pin PCB compatible with all standard MX mechanical switches.",
        "4000mAh battery lasts up to 240 hours with backlighting off."
      ],
      reviews: [
        { author: "Lucas T.", rating: 5, date: "Dec 01, 2026", title: "Feels custom out of the box", body: "Zero rattle on the spacebar and the volume knob has crisp detents." },
        { author: "Priya N.", rating: 4, date: "Nov 19, 2026", title: "Great Mac & Windows support", body: "Comes with Mac command keycaps in the box and switches between my desktop and iPad cleanly." }
      ]
    },
    {
      id: "p3",
      title: "ChronoPulse Ultra AMOLED Smartwatch — GPS, ECG, 14-Day Battery, Titanium Bezel",
      brand: "ChronoPulse",
      category: "Electronics",
      price: 18999,
      originalPrice: 27999,
      rating: 4.6,
      reviewCount: 2190,
      prime: true,
      inStock: true,
      badge: "Limited Time Deal",
      dealClaimed: 84,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "smartwatch",
      colors: [
        { name: "Titanium Charcoal", hex: "#334155", accent: "#ff9900" },
        { name: "Alpine Silver", hex: "#94a3b8", accent: "#06b6d4" },
        { name: "Copper Sand", hex: "#78553a", accent: "#fbbf24" }
      ],
      specs: {
        Display: "1.47\" Sapphire LTPO AMOLED (2000 nits)",
        "Water Rating": "5 ATM / 50m",
        Sensors: "Dual-band GPS, SpO2, HR, Skin Temp",
        Battery: "Up to 14 days typical use"
      },
      highlights: [
        "Dual-frequency L1+L5 GPS locks onto urban running routes in under 4 seconds.",
        "2000-nit sapphire glass stays razor-sharp in direct midday sunlight.",
        "Comprehensive sleep stage, HRV recovery score, and 120+ workout modes.",
        "Works seamlessly with both iOS and Android notifications."
      ],
      reviews: [
        { author: "Ethan M.", rating: 5, date: "Dec 07, 2026", title: "Two weeks without a charger", body: "Even with 4 GPS runs a week I still only charge it twice a month." }
      ]
    },
    {
      id: "p4",
      title: "ViewApex 27\" 4K UHD USB-C Creator Monitor — 99% DCI-P3, 90W Power Delivery",
      brand: "ViewApex",
      category: "Electronics",
      price: 28999,
      originalPrice: 38999,
      rating: 4.8,
      reviewCount: 890,
      prime: true,
      inStock: true,
      badge: "Editor's Pick",
      dealClaimed: 55,
      deliveryText: "Wed, Dec 17",
      artworkType: "monitor",
      colors: [
        { name: "Space Graphite", hex: "#1e293b", accent: "#38bdf8" },
        { name: "Studio Silver", hex: "#64748b", accent: "#f59e0b" }
      ],
      specs: {
        Resolution: "3840 x 2160 (60Hz IPS Black)",
        "Color Gamut": "99% DCI-P3, Delta E < 1.5",
        Ports: "USB-C (90W PD), HDMI 2.1, DP 1.4, USB Hub",
        Stand: "Height, Tilt, Pivot & Swivel"
      },
      highlights: [
        "Single USB-C cable transmits 4K video, data, and 90W laptop charging simultaneously.",
        "Factory-calibrated IPS Black panel delivers 2000:1 contrast ratio and deep shadows.",
        "Ultra-thin 3-side bezel ideal for dual-monitor coding and design setups.",
        "Hardware low-blue-light filter reduces eye strain without yellowing colors."
      ],
      reviews: [
        { author: "Sofia V.", rating: 5, date: "Dec 02, 2026", title: "Clean single-cable MacBook setup", body: "Colors are accurate right out of the box and text clarity at 4K 27-inch is phenomenal." }
      ]
    },
    {
      id: "p5",
      title: "PocketStream 360 Portable Bluetooth Speaker — IP67 Waterproof, 24Hr Playtime",
      brand: "SoundPulse",
      category: "Audio",
      price: 4499,
      originalPrice: 6499,
      rating: 4.7,
      reviewCount: 4812,
      prime: true,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: 91,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "speaker",
      colors: [
        { name: "Slate Black", hex: "#18181b", accent: "#fb923c" },
        { name: "Ocean Teal", hex: "#0f766e", accent: "#5eead4" },
        { name: "Coral Red", hex: "#be123c", accent: "#fda4af" }
      ],
      specs: {
        Output: "30W RMS Dual Passive Radiators",
        Protection: "IP67 Dustproof & Waterproof",
        Playtime: "24 Hours",
        Pairing: "Stereo PartyCast (up to 100 speakers)"
      },
      highlights: [
        "360-degree omnidirectional acoustic dispersion fills patios and living rooms evenly.",
        "Floats in water and shrugs off sand, rain, and poolside splashes.",
        "Built-in USB-C power bank mode tops up your phone on weekend camping trips."
      ],
      reviews: [
        { author: "Hannah W.", rating: 5, date: "Nov 30, 2026", title: "Punches way above its size", body: "Took this to the beach all summer and the bass still surprises everyone." }
      ]
    },
    {
      id: "p6",
      title: "VoltCore 20,000mAh 65W Laptop Power Bank — Digital Wattage Display, PD 3.0",
      brand: "VoltCore",
      category: "Electronics",
      price: 3999,
      originalPrice: 5799,
      rating: 4.6,
      reviewCount: 1640,
      prime: true,
      inStock: true,
      badge: null,
      dealClaimed: 42,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "powerbank",
      colors: [
        { name: "Stealth Black", hex: "#111827", accent: "#22d3ee" },
        { name: "Titanium Gray", hex: "#475569", accent: "#facc15" }
      ],
      specs: {
        Capacity: "20,000mAh / 74Wh (Airline Approved)",
        "Max Output": "65W USB-C PD + 22.5W USB-A",
        Display: "Real-time OLED Wattage & ETA",
        "Recharge Time": "1.6 hours via 65W input"
      },
      highlights: [
        "Fast-charges a MacBook Air, Steam Deck, or tablet at full 65W speed.",
        "Smart OLED telemetry readout shows exact input/output watts and remaining minutes.",
        "Triple-port architecture charges phone, earbuds, and laptop at once."
      ],
      reviews: [
        { author: "Omar S.", rating: 5, date: "Dec 09, 2026", title: "Saved me on a 10-hour flight", body: "Gave my laptop an extra 5 hours and still had juice left for my phone." }
      ]
    },
    {
      id: "p7",
      title: "BaristaCraft Precision Espresso Machine — 15-Bar Italian Pump, Steam Wand",
      brand: "BaristaCraft",
      category: "Home & Kitchen",
      price: 22999,
      originalPrice: 32999,
      rating: 4.8,
      reviewCount: 1930,
      prime: true,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: 73,
      deliveryText: "Wed, Dec 17",
      artworkType: "espresso",
      colors: [
        { name: "Brushed Steel", hex: "#64748b", accent: "#f59e0b" },
        { name: "Matte Espresso", hex: "#292524", accent: "#d97706" }
      ],
      specs: {
        Pressure: "15-Bar PID Temperature Control",
        "Warm-Up": "30-Second ThermoJet",
        "Water Tank": "1.8L Removable Reservoir",
        Portafilter: "58mm Commercial Stainless Steel"
      },
      highlights: [
        "Digital PID temperature control keeps extraction water within +/- 1°C for rich crema.",
        "360° commercial-grade steam wand creates silky microfoam for latte art.",
        "Compact 6.5-inch width fits effortlessly under standard kitchen cabinets.",
        "Includes single & double-wall pressurized baskets, tamper, and milk pitcher."
      ],
      reviews: [
        { author: "Claire B.", rating: 5, date: "Dec 06, 2026", title: "Paid for itself in two months", body: "Pulls sweet, balanced shots once you dial in your grind. Heats up in 30 seconds flat." }
      ]
    },
    {
      id: "p8",
      title: "LumiDesk Architect LED Task Lamp — Wireless Charger, Auto-Dimming Color Temp",
      brand: "LumiHome",
      category: "Home & Kitchen",
      price: 5499,
      originalPrice: 7499,
      rating: 4.7,
      reviewCount: 980,
      prime: true,
      inStock: true,
      badge: "Editor's Pick",
      dealClaimed: null,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "lamp",
      colors: [
        { name: "Anodized Black", hex: "#1f2937", accent: "#fde047" },
        { name: "Champagne Gold", hex: "#92784f", accent: "#fef08a" }
      ],
      specs: {
        Brightness: "1100 Lux Asymmetric Glare-Free",
        "Color Temp": "2700K Warm to 6500K Daylight",
        CRI: "95+ True Color Rendering",
        Extras: "15W Qi Wireless Charging Base"
      },
      highlights: [
        "Asymmetric optical lens illuminates your desk without casting glare on monitors.",
        "Ambient light sensor automatically balances brightness throughout the day.",
        "3-axis aerospace aluminum arm folds flat when not in use."
      ],
      reviews: [
        { author: "Nina P.", rating: 5, date: "Nov 22, 2026", title: "Zero screen reflection", body: "Huge upgrade for late-night reading and sketching. Wireless charger pad is super handy." }
      ]
    },
    {
      id: "p9",
      title: "PureAir H13 Smart HEPA Air Purifier — Covers 1,050 sq ft, Whisper Quiet 21dB",
      brand: "LumiHome",
      category: "Home & Kitchen",
      price: 11499,
      originalPrice: 15999,
      rating: 4.7,
      reviewCount: 2650,
      prime: true,
      inStock: true,
      badge: "Limited Time Deal",
      dealClaimed: 69,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "purifier",
      colors: [
        { name: "Pearl White", hex: "#e2e8f0", accent: "#10b981" },
        { name: "Graphite Mist", hex: "#334155", accent: "#38bdf8" }
      ],
      specs: {
        Filtration: "3-Stage True HEPA H13 + Carbon",
        Coverage: "1,050 sq ft (1x/hr)",
        Noise: "21dB Sleep Mode",
        Sensor: "Laser PM2.5 Real-Time Ring"
      },
      highlights: [
        "Captures 99.97% of airborne dust, pollen, pet dander, and smoke down to 0.3 microns.",
        "Laser air-quality ring shifts from blue to amber when cooking smoke is detected.",
        "Auto mode ramps fan speed up and down silently based on room air quality."
      ],
      reviews: [
        { author: "Jason L.", rating: 5, date: "Dec 03, 2026", title: "Allergy relief within 24 hours", body: "Sleep mode is genuinely inaudible and the PM2.5 sensor reacts right away when cooking." }
      ]
    },
    {
      id: "p10",
      title: "NordicCast Enameled Cast Iron Dutch Oven (6-Quart) — Oven Safe to 500°F",
      brand: "NordicCast",
      category: "Home & Kitchen",
      price: 7499,
      originalPrice: 11499,
      rating: 4.9,
      reviewCount: 1410,
      prime: true,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: null,
      deliveryText: "Thu, Dec 18",
      artworkType: "dutchoven",
      colors: [
        { name: "Saffron Flame", hex: "#ea580c", accent: "#fed7aa" },
        { name: "Sage Olive", hex: "#4d7c0f", accent: "#d9f99d" },
        { name: "Deep Cobalt", hex: "#1d4ed8", accent: "#bfdbfe" }
      ],
      specs: {
        Capacity: "6 Quarts (Serves 5-7)",
        Material: "Heavy-Gauge Cast Iron + 3-Layer Enamel",
        Compatibility: "Induction, Gas, Electric, Oven (500°F)",
        Lid: "Self-Basting Condensation Spikes"
      },
      highlights: [
        "Superior heat retention for sourdough bread, slow-braised stews, and Sunday roasts.",
        "Smooth cream interior resists staining and makes fond monitoring effortless.",
        "Oversized ergonomic loop handles give a secure grip even with thick oven mitts."
      ],
      reviews: [
        { author: "Rachel G.", rating: 5, date: "Dec 08, 2026", title: "Bakes bakery-level sourdough", body: "Heats evenly, cleans up easily, and looks gorgeous right on the dining table." }
      ]
    },
    {
      id: "p11",
      title: "AeroPack Pro 24L Weatherproof Laptop Backpack — Fits 16\" MacBook, Luggage Strap",
      brand: "NomadGear",
      category: "Fashion",
      price: 6999,
      originalPrice: 9999,
      rating: 4.8,
      reviewCount: 1875,
      prime: true,
      inStock: true,
      badge: "Editor's Pick",
      dealClaimed: 58,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "backpack",
      colors: [
        { name: "Jet Cordura", hex: "#1f2937", accent: "#ff9900" },
        { name: "Olive Drab", hex: "#3f4e3a", accent: "#a3e635" },
        { name: "Navy Slate", hex: "#1e3a5f", accent: "#60a5fa" }
      ],
      specs: {
        Volume: "24 Liters (Carry-On Compliant)",
        Fabric: "1680D Recycled Ballistic Nylon",
        Zippers: "YKK AquaGuard Weather-Sealed",
        "Laptop Sleeve": "Suspended Micro-Fleece up to 16\""
      },
      highlights: [
        "Suspended false-bottom laptop compartment protects devices from accidental drops.",
        "Clamshell main opening packs flat like a suitcase for 3-day weekend trips.",
        "Hidden RFID passport pocket and dual stretch-mesh water bottle sleeves."
      ],
      reviews: [
        { author: "Trevor H.", rating: 5, date: "Dec 05, 2026", title: "Survived a monsoon commute", body: "Water beaded right off the zippers and my laptop stayed bone dry." }
      ]
    },
    {
      id: "p12",
      title: "MerinoWeave Everyday Crewneck Sweater — 100% Australian Merino Wool, Breathable",
      brand: "AtelierNorth",
      category: "Fashion",
      price: 5699,
      originalPrice: 7999,
      rating: 4.5,
      reviewCount: 642,
      prime: true,
      inStock: true,
      badge: null,
      dealClaimed: null,
      deliveryText: "Wed, Dec 17",
      artworkType: "sweater",
      colors: [
        { name: "Heather Charcoal", hex: "#374151", accent: "#9ca3af" },
        { name: "Camel Oat", hex: "#a17c5b", accent: "#fde68a" },
        { name: "Deep Burgundy", hex: "#7f1d1d", accent: "#fca5a5" }
      ],
      specs: {
        Material: "100% Extra-Fine 19.5 Micron Merino",
        Fit: "Tailored Modern Regular",
        Care: "Machine Washable Cold (Wool Cycle)",
        Weight: "Midweight 12-Gauge Knit"
      },
      highlights: [
        "Naturally thermoregulating fibers keep you warm outdoors without overheating indoors.",
        "Ultra-soft against bare skin with zero traditional wool itchiness.",
        "Reinforced ribbed collar and cuffs hold their shape wash after wash."
      ],
      reviews: [
        { author: "Kevin D.", rating: 5, date: "Nov 27, 2026", title: "Softest knit in my closet", body: "Layers smoothly under a blazer or jacket without feeling bulky." }
      ]
    },
    {
      id: "p13",
      title: "PolarVision Classic Polarized Sunglasses — Lightweight Acetate Frame, UV400",
      brand: "AtelierNorth",
      category: "Fashion",
      price: 3299,
      originalPrice: 4999,
      rating: 4.6,
      reviewCount: 2310,
      prime: true,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: null,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "sunglasses",
      colors: [
        { name: "Tortoise Amber", hex: "#78350f", accent: "#fbbf24" },
        { name: "Matte Onyx", hex: "#18181b", accent: "#38bdf8" }
      ],
      specs: {
        Lenses: "TAC Polarized 100% UV400",
        Frame: "Hand-Finished Plant Cellulose Acetate",
        Hinges: "5-Barrel Stainless Spring Hinges",
        Includes: "Collapsible Hard Case & Microfiber Cloth"
      },
      highlights: [
        "Eliminates harsh road and water glare while boosting natural contrast.",
        "Featherlight 24g frame sits comfortably without pinching nose bridges."
      ],
      reviews: [
        { author: "Megan F.", rating: 5, date: "Dec 01, 2026", title: "Looks like a ₹15,000 pair", body: "Solid hinge feel and super clear polarization while driving." }
      ]
    },
    {
      id: "p14",
      title: "StrideMax CarbonFlow Running Shoes — Nitrogen Foam Midsole, Breathable Knit",
      brand: "StrideMax",
      category: "Fitness",
      price: 9999,
      originalPrice: 13999,
      rating: 4.7,
      reviewCount: 1520,
      prime: true,
      inStock: true,
      badge: "Limited Time Deal",
      dealClaimed: 81,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "shoes",
      colors: [
        { name: "Volt & Slate", hex: "#1e293b", accent: "#a3e635" },
        { name: "Crimson Surge", hex: "#881337", accent: "#fb7185" },
        { name: "Glacier White", hex: "#e2e8f0", accent: "#0ea5e9" }
      ],
      specs: {
        Drop: "8mm Heel-to-Toe",
        Midsole: "Dual-Density Nitrogen-Infused EVA",
        Upper: "Engineered Monofilament Mesh",
        Weight: "238g (Men's 9)"
      },
      highlights: [
        "Responsive rocker geometry propels every stride from daily 5Ks to half-marathons.",
        "High-abrasion continental rubber outsole grips confidently on wet pavement.",
        "Seamless heel collar prevents Achilles hot spots out of the box."
      ],
      reviews: [
        { author: "Alex C.", rating: 5, date: "Dec 09, 2026", title: "Springy yet stable", body: "Put 90 miles on them already and the foam still bounces like day one." }
      ]
    },
    {
      id: "p15",
      title: "FlexIron Adjustable Dumbbell Set (5–52.5 lbs) — 1-Second Dial System, Anti-Roll",
      brand: "IronPeak",
      category: "Fitness",
      price: 16499,
      originalPrice: 22999,
      rating: 4.8,
      reviewCount: 3120,
      prime: false,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: 62,
      deliveryText: "Fri, Dec 19",
      artworkType: "dumbbell",
      colors: [
        { name: "Black & Red Dial", hex: "#18181b", accent: "#ef4444" },
        { name: "Slate & Amber", hex: "#334155", accent: "#f59e0b" }
      ],
      specs: {
        "Weight Range": "5 to 52.5 lbs in 2.5 lb Increments",
        Mechanism: "Dual Safety-Locking Selector Dial",
        Grip: "Knurled Chrome Contoured Handle",
        Footprint: "16.9\" x 8.3\" Storage Tray"
      },
      highlights: [
        "Replaces 15 pairs of traditional dumbbells while saving 80% of floor space.",
        "One-handed weight dial clicks securely into place only when seated in the tray.",
        "Rubber-coated steel plates protect hardwood floors and reduce clanking."
      ],
      reviews: [
        { author: "Samir P.", rating: 5, date: "Nov 29, 2026", title: "Home gym centerpiece", body: "Smooth dial turn between sets makes drop sets actually fun." }
      ]
    },
    {
      id: "p16",
      title: "ZenGrip Pro Cork & Natural Rubber Yoga Mat (6mm) — Non-Slip Alignment Lines",
      brand: "IronPeak",
      category: "Fitness",
      price: 3699,
      originalPrice: 5499,
      rating: 4.6,
      reviewCount: 840,
      prime: true,
      inStock: true,
      badge: null,
      dealClaimed: null,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "yogamat",
      colors: [
        { name: "Natural Cork", hex: "#b48a5a", accent: "#059669" },
        { name: "Midnight Charcoal", hex: "#1f2937", accent: "#38bdf8" }
      ],
      specs: {
        Dimensions: "72\" x 26\" Extra Wide",
        Thickness: "6mm High-Density Cushion",
        Material: "FSC Portuguese Cork + Tree Rubber",
        Includes: "Cotton Carry Strap"
      },
      highlights: [
        "Sweat actually increases cork surface grip — no yoga towel required.",
        "Laser-etched alignment markers assist hand and foot symmetry during flow.",
        "Extra-wide 26-inch deck gives plenty of room for inversions and planks."
      ],
      reviews: [
        { author: "Elena G.", rating: 5, date: "Dec 04, 2026", title: "Zero slipping in hot yoga", body: "My knees love the 6mm cushion and it lays completely flat from day one." }
      ]
    },
    {
      id: "p17",
      title: "Designing Resilient Systems — Hardcover Engineering Architecture Guide (3rd Ed.)",
      brand: "Apex Press",
      category: "Books",
      price: 2999,
      originalPrice: 4499,
      rating: 4.9,
      reviewCount: 2740,
      prime: true,
      inStock: true,
      badge: "#1 in Computing",
      dealClaimed: null,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "book",
      colors: [
        { name: "Hardcover Edition", hex: "#1e3a8a", accent: "#fbbf24" },
        { name: "Collector Slate", hex: "#0f172a", accent: "#38bdf8" }
      ],
      specs: {
        Format: "Hardcover, 560 Pages",
        Publisher: "Apex Technical Press",
        Edition: "3rd Revised & Expanded (2026)",
        ISBN: "978-1-958201-44-2"
      },
      highlights: [
        "Deep dives into distributed consensus, event-driven pipelines, caching, and backpressure.",
        "Includes 40+ real-world production postmortems and architecture diagrams.",
        "Sewn lay-flat binding with heavy 100gsm matte archival paper."
      ],
      reviews: [
        { author: "Devraj S.", rating: 5, date: "Dec 10, 2026", title: "Required reading for senior engineers", body: "Clear mental models without fluff. Chapter 7 on idempotency alone is gold." }
      ]
    },
    {
      id: "p18",
      title: "The Craft of Calm Focus — Practical Habits for Deep Creative Work (Hardcover)",
      brand: "Harbor Books",
      category: "Books",
      price: 1599,
      originalPrice: 2299,
      rating: 4.7,
      reviewCount: 1120,
      prime: true,
      inStock: true,
      badge: "Best Seller",
      dealClaimed: null,
      deliveryText: "Tomorrow, Dec 16",
      artworkType: "book2",
      colors: [
        { name: "Linen Terracotta", hex: "#9a3412", accent: "#fde68a" },
        { name: "Sage Cloth", hex: "#14532d", accent: "#a7f3d0" }
      ],
      specs: {
        Format: "Hardcover, 288 Pages",
        Publisher: "Harbor House",
        Language: "English",
        Dimensions: "5.8 x 8.5 inches"
      },
      highlights: [
        "Actionable frameworks for protecting 90-minute creative blocks in noisy workplaces.",
        "Backed by cognitive science studies on attention residue and digital minimalism."
      ],
      reviews: [
        { author: "Olivia M.", rating: 5, date: "Nov 25, 2026", title: "Finished in one weekend", body: "Practical, warm, and immediately useful without sounding preachy." }
      ]
    }
  ]
};
