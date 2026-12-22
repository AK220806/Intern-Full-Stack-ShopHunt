(function () {
  const h = React.createElement;
  const { useState, useEffect, useRef } = React;

  function formatInr(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  /* ==================== HEADER & SEARCH ==================== */
  function Header({
    searchQuery,
    searchCategory,
    onSearchQueryChange,
    onSearchCategoryChange,
    allProducts,
    location,
    userProfile,
    cartCount,
    wishlistCount,
    ordersCount,
    onOpenLocation,
    onOpenAccount,
    onOpenOrders,
    onOpenWishlist,
    onOpenCart,
    onOpenProduct,
    onResetHome,
    onOpenDepartments
  }) {
    const {
      SearchIcon,
      MapPinIcon,
      CartIcon,
      CloseIcon,
      HeartIcon,
      ShopHuntMark,
      MenuIcon,
      UserIcon,
      PackageIcon,
      SparklesIcon
    } = window.AMAZORA_ICONS;

    const isLoggedIn = Boolean(userProfile && userProfile.isLoggedIn);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef(null);

    useEffect(() => {
      function handleOutside(e) {
        if (searchRef.current && !searchRef.current.contains(e.target)) {
          setShowSuggestions(false);
        }
      }
      document.addEventListener("mousedown", handleOutside);
      return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const q = searchQuery.trim().toLowerCase();
    const suggestions = q
      ? allProducts
        .filter((p) => {
          const matchesCat = searchCategory === "All" || p.category === searchCategory;
          const matchesText =
            p.title.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q);
          return matchesCat && matchesText;
        })
        .slice(0, 6)
      : [];

    function handleSearchSubmit(e) {
      e.preventDefault();
      setShowSuggestions(false);
      const catalogEl = document.getElementById("catalog-section");
      if (catalogEl) catalogEl.scrollIntoView({ behavior: "smooth" });
    }

    return h(
      React.Fragment,
      null,
      h(
        "div",
        { className: "promo-ribbon" },
        h("span", null, "✨ Fresh Season Drops Live"),
        h("span", null, "•"),
        h("span", null, "Use code ", h("strong", null, "MEGA8"), " for 8% off above ₹20,000 or ", h("strong", null, "HUNT10"), " for 10% off"),
        h("span", { className: "hide-sm" }, "•"),
        h("span", { className: "hide-sm" }, "Free Standard Delivery above ₹9,999 across Tamil Nadu")
      ),
      h(
        "header",
        { className: "site-header" },
        h(
          "div",
          { className: "navbar-main" },
          h(
            "button",
            { className: "brand-logo", onClick: onResetHome, title: "ShopHunt Home" },
            h("img", {
              src: "./assets/logo.png",
              alt: "ShopHunt",
              style: { height: "36px", width: "auto", objectFit: "contain", borderRadius: "6px" },
              onError: (e) => {
                e.currentTarget.style.display = "none";
                const fb = e.currentTarget.nextSibling;
                if (fb) fb.style.display = "inline-flex";
              }
            }),
            h(
              "span",
              { style: { display: "none", alignItems: "center", gap: "8px" } },
              h("span", { className: "brand-mark-badge" }, h(ShopHuntMark, { size: 20 })),
              h("span", { className: "brand-wordmark" }, "Shop", h("span", null, "Hunt"))
            )
          ),

          h(
            "div",
            { className: "search-wrapper", ref: searchRef },
            h(
              "form",
              { className: "search-bar", onSubmit: handleSearchSubmit },
              h(
                "select",
                {
                  className: "search-cat-select",
                  "aria-label": "Search collection",
                  value: searchCategory,
                  onChange: (e) => onSearchCategoryChange(e.target.value)
                },
                window.SHOPHUNT_DATA.CATEGORIES.map((c) => h("option", { key: c, value: c }, c))
              ),
              h("input", {
                className: "search-input",
                type: "text",
                placeholder: "Hunt headphones, espresso makers, creators' monitors...",
                value: searchQuery,
                onFocus: () => setShowSuggestions(true),
                onChange: (e) => {
                  onSearchQueryChange(e.target.value);
                  setShowSuggestions(true);
                }
              }),
              searchQuery &&
              h(
                "button",
                {
                  type: "button",
                  className: "search-clear-btn",
                  onClick: () => onSearchQueryChange(""),
                  "aria-label": "Clear search"
                },
                h(CloseIcon, { size: 15 })
              ),
              h(
                "button",
                { type: "submit", className: "search-submit-btn", "aria-label": "Search" },
                h(SearchIcon, { size: 17 })
              )
            ),
            showSuggestions &&
            suggestions.length > 0 &&
            h(
              "div",
              { className: "search-suggestions" },
              suggestions.map((item) =>
                h(
                  "button",
                  {
                    key: item.id,
                    type: "button",
                    className: "suggestion-item",
                    onClick: () => {
                      setShowSuggestions(false);
                      onOpenProduct(item);
                    }
                  },
                  h(
                    "div",
                    { className: "suggestion-left" },
                    h(SearchIcon, { size: 14, color: "#6b677e" }),
                    h("span", { className: "suggestion-title" }, item.title)
                  ),
                  h("span", { className: "suggestion-cat" }, `${item.category} • ${formatInr(item.price)}`)
                )
              )
            )
          ),

          h(
            "div",
            { className: "nav-actions" },
            isLoggedIn
              ? h(
                "button",
                {
                  type: "button",
                  className: "nav-pill-btn",
                  onClick: onOpenAccount,
                  title: "View Your Account Details"
                },
                h(UserIcon, { size: 15 }),
                h("span", null, `Hi, ${userProfile.name.split(" ")[0]}`)
              )
              : h(
                "a",
                {
                  href: "./login.html",
                  className: "nav-pill-btn",
                  style: { textDecoration: "none" },
                  title: "Sign in or Create Account"
                },
                h(UserIcon, { size: 15 }),
                h("span", null, "Login")
              ),
            h(
              "button",
              { className: "nav-pill-btn", onClick: onOpenWishlist, title: "Saved Finds" },
              h(HeartIcon, { size: 15, filled: wishlistCount > 0 }),
              h("span", { className: "hide-sm" }, "Saved"),
              wishlistCount > 0 && h("span", { className: "wishlist-pill-badge" }, wishlistCount)
            ),
            h(
              "button",
              { className: "nav-pill-btn", onClick: onOpenOrders },
              h(PackageIcon, { size: 15 }),
              h("span", null, "My Orders", isLoggedIn && ordersCount > 0 ? ` (${ordersCount})` : "")
            ),
            h(
              "button",
              { className: "nav-pill-btn bag-cta", onClick: onOpenCart, "aria-label": "Open shopping bag" },
              h(CartIcon, { size: 16 }),
              h("span", null, "Bag"),
              h("span", { className: "bag-count-pill" }, cartCount)
            )
          )
        ),

        h(
          "div",
          { className: "category-strip-wrap" },
          h(
            "nav",
            { className: "category-strip", "aria-label": "Collections" },
            h(
              "div",
              { className: "cat-pills-row" },
              h(
                "button",
                { className: "cat-pill", onClick: onOpenDepartments },
                h(MenuIcon, { size: 15 }),
                "Menu"
              ),
              window.SHOPHUNT_DATA.CATEGORIES.map((cat) =>
                h(
                  "button",
                  {
                    key: cat,
                    className: `cat-pill ${searchCategory === cat ? "active" : ""}`,
                    onClick: () => {
                      onSearchCategoryChange(cat);
                      if (cat !== "All") {
                        const el = document.getElementById("catalog-section");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }
                    }
                  },
                  cat === "All" ? "All Drops" : cat
                )
              )
            )
          )
        )
      )
    );
  }

  /* ==================== HERO CAROUSEL ==================== */
  function HeroCarousel({ productsMap, onFilterCategory, onOpenProduct, onJumpDeals }) {
    const { ChevronLeftIcon, ChevronRightIcon, SparklesIcon } = window.AMAZORA_ICONS;
    const slides = window.SHOPHUNT_DATA.HERO_SLIDES;
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
      if (paused) return;
      const timer = setInterval(() => {
        setIndex((i) => (i + 1) % slides.length);
      }, 6500);
      return () => clearInterval(timer);
    }, [paused, slides.length]);

    const slide = slides[index];

    return h(
      "section",
      {
        className: "hero-card",
        style: { background: slide.gradient },
        onMouseEnter: () => setPaused(true),
        onMouseLeave: () => setPaused(false)
      },
      h("div", { className: "hero-orb one" }),
      h("div", { className: "hero-orb two" }),

      h(
        "div",
        { className: "hero-copy" },
        h("div", { className: "hero-eyebrow" }, h(SparklesIcon, { size: 13, color: slide.accent }), slide.eyebrow),
        h("h1", { className: "hero-title" }, slide.title),
        h("p", { className: "hero-subtitle" }, slide.subtitle),
        h(
          "div",
          { className: "hero-cta-row" },
          h(
            "button",
            { className: "hero-cta-btn", onClick: () => onFilterCategory(slide.filterCategory) },
            slide.ctaLabel,
            h(ChevronRightIcon, { size: 16 })
          ),
          h("button", { className: "hero-secondary-btn", onClick: onJumpDeals }, "Browse Curated Finds")
        )
      ),

      h(
        "div",
        { className: "hero-showcase" },
        slide.showcaseIds.map((pid) => {
          const p = productsMap[pid];
          if (!p) return null;
          return h(
            "button",
            { key: pid, className: "hero-mini-card", onClick: () => onOpenProduct(p) },
            h(
              "div",
              { className: "hero-mini-art" },
              h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 84, imageUrl: p.imageUrl })
            ),
            h("div", { className: "hero-mini-name" }, p.title),
            h("div", { className: "hero-mini-price" }, formatInr(p.price))
          );
        })
      ),

      h(
        "button",
        {
          className: "hero-arrow prev",
          "aria-label": "Previous slide",
          onClick: () => setIndex((i) => (i - 1 + slides.length) % slides.length)
        },
        h(ChevronLeftIcon, { size: 18 })
      ),
      h(
        "button",
        {
          className: "hero-arrow next",
          "aria-label": "Next slide",
          onClick: () => setIndex((i) => (i + 1) % slides.length)
        },
        h(ChevronRightIcon, { size: 18 })
      ),
      h(
        "div",
        { className: "hero-controls" },
        slides.map((s, idx) =>
          h("button", {
            key: s.id,
            className: `hero-dot ${idx === index ? "active" : ""}`,
            "aria-label": `Slide ${idx + 1}`,
            onClick: () => setIndex(idx)
          })
        )
      )
    );
  }

  /* ==================== CURATED SPOTLIGHT ROW ==================== */
  function BentoDiscovery({ productsMap, userProfile, onOpenProduct, onFilterCategory, onFilterUnder75, onOpenAccount }) {
    const { ChevronRightIcon } = window.AMAZORA_ICONS;
    const techPicks = ["p1", "p2", "p3", "p4"].map((id) => productsMap[id]).filter(Boolean);
    const homePicks = ["p7", "p8", "p9", "p10"].map((id) => productsMap[id]).filter(Boolean);
    const activePicks = ["p11", "p13", "p14", "p16"].map((id) => productsMap[id]).filter(Boolean);

    function renderQuadCard(kicker, title, items, linkLabel, onLink) {
      return h(
        "div",
        { className: "spotlight-card" },
        h(
          "div",
          null,
          h("div", { className: "spotlight-kicker" }, kicker),
          h("h2", { className: "spotlight-title" }, title),
          h(
            "div",
            { className: "spotlight-quad" },
            items.map((p) =>
              h(
                "button",
                { key: p.id, className: "spotlight-tile", onClick: () => onOpenProduct(p) },
                h(
                  "div",
                  { className: "spotlight-tile-img" },
                  h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 74, imageUrl: p.imageUrl })
                ),
                h("span", { className: "spotlight-tile-label" }, p.brand + " • " + formatInr(p.price))
              )
            )
          )
        ),
        h("button", { className: "spotlight-cta-link", onClick: onLink }, linkLabel, h(ChevronRightIcon, { size: 14 }))
      );
    }

    return h(
      "section",
      { className: "spotlight-grid", "aria-label": "Curated edits" },
      renderQuadCard("Tech Curation", "Desk & Sound Studio", techPicks, "Browse Electronics", () => onFilterCategory("Electronics")),
      renderQuadCard("Home Edit", "Rituals & Calm Spaces", homePicks, "Explore Living", () => onFilterCategory("Home & Kitchen")),
      renderQuadCard("In Motion", "Carry & Performance", activePicks, "Shop Fashion & Gear", () => onFilterCategory("Fashion")),
      h(
        "div",
        { className: "spotlight-card" },
        h(
          "div",
          null,
          h("div", { className: "spotlight-kicker" }, "Smart Finds"),
          h("h2", { className: "spotlight-title" }, userProfile && userProfile.isLoggedIn ? `Curated for ${userProfile.name.split(" ")[0]}` : "Curated for You"),
          h(
            "div",
            { className: "budget-banner-box" },
            h("div", { style: { fontSize: "0.7rem", fontWeight: 800, color: "#e11d48", marginBottom: "4px" } }, "BEST VALUE"),
            h("div", { style: { fontSize: "0.98rem", fontWeight: 800, marginBottom: "6px" } }, "Top-Rated Finds Under ₹6,000"),
            h("div", { style: { fontSize: "0.78rem", color: "#6b677e", marginBottom: "12px" } }, "Handpicked 4.6★+ essentials ready to ship across Tamil Nadu."),
            h("button", { className: "btn-primary-cta", onClick: onFilterUnder75 }, "Hunt Under ₹6,000")
          )
        ),
        h(
          "button",
          { className: "spotlight-cta-link", onClick: onOpenAccount },
          userProfile.isPrime ? "ShopHunt+ Express Active" : "Unlock ShopHunt+ Express",
          h(ChevronRightIcon, { size: 14 })
        )
      )
    );
  }

  /* ==================== FLASH DROPS STRIP ==================== */
  function DealsStrip({ products, onOpenProduct, onAddToCart }) {
    const { ClockIcon } = window.AMAZORA_ICONS;
    const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 28 * 60 + 42);

    useEffect(() => {
      const id = setInterval(() => {
        setSecondsLeft((s) => (s > 0 ? s - 1 : 4 * 3600 + 28 * 60 + 42));
      }, 1000);
      return () => clearInterval(id);
    }, []);

    const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
    const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
    const secs = String(secondsLeft % 60).padStart(2, "0");

    const dealProducts = products.filter((p) => p.dealClaimed !== null);

    return h(
      "section",
      { id: "deals-section", className: "section-card" },
      h(
        "div",
        { className: "section-header" },
        h(
          "div",
          { className: "section-title-group" },
          h("h2", { className: "section-title" }, "Trending Flash Drops"),
          h("span", { className: "countdown-pill" }, h(ClockIcon, { size: 14 }), `${hrs}h : ${mins}m : ${secs}s left`)
        ),
        h("span", { style: { fontSize: "0.8rem", color: "#6b677e", fontWeight: 600 } }, `${dealProducts.length} limited-time markdowns`)
      ),
      h(
        "div",
        { className: "deals-track" },
        dealProducts.map((p) => {
          const pctOff = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
          return h(
            "div",
            { key: p.id, className: "deal-card" },
            h(
              "div",
              { className: "deal-art", onClick: () => onOpenProduct(p) },
              h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 118, imageUrl: p.imageUrl })
            ),
            h(
              "div",
              null,
              h(
                "div",
                { className: "deal-badge-row" },
                h("span", { className: "deal-pct-badge" }, `-${pctOff}%`),
                h("span", { className: "deal-label-text" }, p.brand)
              ),
              h("div", { className: "product-title", style: { fontSize: "0.84rem", marginBottom: "6px" }, onClick: () => onOpenProduct(p) }, p.title),
              h(
                "div",
                { className: "price-block" },
                h("strong", { style: { fontSize: "1.06rem" } }, formatInr(p.price)),
                h("span", { className: "price-original" }, formatInr(p.originalPrice))
              ),
              h("div", { className: "deal-progress-bar" }, h("div", { className: "deal-progress-fill", style: { width: `${p.dealClaimed}%` } })),
              h("div", { className: "deal-claimed-text" }, `${p.dealClaimed}% claimed`),
              h(
                "button",
                { className: "btn-primary-cta", style: { padding: "7px 10px", fontSize: "0.78rem" }, onClick: () => onAddToCart(p, p.colors[0].name, 1) },
                "Grab Drop"
              )
            )
          );
        })
      )
    );
  }

  /* ==================== FILTER SIDEBAR ==================== */
  function FilterSidebar({
    allProducts,
    selectedCategory,
    priceRange,
    minRating,
    primeOnly,
    dealsOnly,
    mobileOpen,
    onSelectCategory,
    onSelectPriceRange,
    onSelectMinRating,
    onTogglePrimeOnly,
    onToggleDealsOnly,
    onResetAll
  }) {
    const { FilterIcon } = window.AMAZORA_ICONS;

    const categoryCounts = window.SHOPHUNT_DATA.CATEGORIES.reduce((acc, cat) => {
      acc[cat] = cat === "All" ? allProducts.length : allProducts.filter((p) => p.category === cat).length;
      return acc;
    }, {});

    const priceRanges = [
      { id: "all", label: "Any Price" },
      { id: "under5000", label: "Under ₹5,000" },
      { id: "5000to10000", label: "₹5,000 – ₹10,000" },
      { id: "10000to20000", label: "₹10,000 – ₹20,000" },
      { id: "20000to35000", label: "₹20,000 – ₹35,000" },
      { id: "35000plus", label: "₹35,000+" }
    ];

    const stepAmounts = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 12000, 15000, 20000, 25000, 30000, 40000, 50000];
    const show5kTo10k = priceRange === "5000to10000" || (typeof priceRange === "string" && priceRange.startsWith("step:"));
    const visibleAmounts = priceRange === "5000to10000" || (typeof priceRange === "string" && priceRange.startsWith("step:") && Number(priceRange.split(":")[1]) >= 5000 && Number(priceRange.split(":")[1]) <= 10000)
      ? [5000, 6000, 7000, 8000, 9000, 10000]
      : stepAmounts;

    const ratings = [
      { val: 0, label: "All Ratings" },
      { val: 4.7, label: "4.7★ & Up" },
      { val: 4.5, label: "4.5★ & Up" },
      { val: 4.0, label: "4.0★ & Up" }
    ];

    return h(
      "aside",
      { className: `filter-sidebar ${mobileOpen ? "mobile-open" : ""}`, "aria-label": "Filter products" },
      h(
        "div",
        { className: "filter-header" },
        h("h3", null, h(FilterIcon, { size: 15 }), "Refine Hunt"),
        h("button", { className: "filter-reset-btn", onClick: onResetAll }, "Reset")
      ),

      h(
        "div",
        { className: "filter-group" },
        h("h4", { className: "filter-group-title" }, "Collection"),
        h(
          "div",
          { className: "filter-option-list" },
          window.SHOPHUNT_DATA.CATEGORIES.map((cat) =>
            h(
              "button",
              {
                key: cat,
                className: `filter-option-btn ${selectedCategory === cat ? "active" : ""}`,
                onClick: () => onSelectCategory(cat)
              },
              h("span", null, cat === "All" ? "All Drops" : cat),
              h("span", { className: "filter-count" }, categoryCounts[cat])
            )
          )
        )
      ),

      h(
        "div",
        { className: "filter-group" },
        h("h4", { className: "filter-group-title" }, "Budget (Scrollable)"),
        h(
          "div",
          { className: "budget-scroll-strip", role: "group", "aria-label": "Price range filter" },
          priceRanges.map((pr) =>
            h(
              "button",
              {
                key: pr.id,
                type: "button",
                className: `budget-pill ${priceRange === pr.id ? "active" : ""}`,
                onClick: () => onSelectPriceRange(pr.id)
              },
              pr.label
            )
          )
        ),
        h(
          "div",
          { className: "budget-scroll-strip", style: { marginTop: "8px" }, role: "group", "aria-label": "Exact price amounts" },
          visibleAmounts.map((amt) => {
            const stepId = `step:${amt}`;
            return h(
              "button",
              {
                key: stepId,
                type: "button",
                className: `budget-pill ${priceRange === stepId ? "active" : ""}`,
                onClick: () => onSelectPriceRange(stepId)
              },
              `₹${amt.toLocaleString("en-IN")}${show5kTo10k ? "" : "+"}`
            );
          })
        )
      ),

      h(
        "div",
        { className: "filter-group" },
        h("h4", { className: "filter-group-title" }, "Rating"),
        h(
          "div",
          { className: "filter-option-list" },
          ratings.map((r) =>
            h(
              "button",
              {
                key: r.val,
                className: `filter-option-btn ${minRating === r.val ? "active" : ""}`,
                onClick: () => onSelectMinRating(r.val)
              },
              h("span", null, r.label)
            )
          )
        )
      ),

      h(
        "div",
        { className: "filter-group" },
        h("h4", { className: "filter-group-title" }, "Perks"),
        h(
          "label",
          { className: "toggle-row" },
          h("span", null, "ShopHunt+ Express"),
          h("input", { type: "checkbox", checked: primeOnly, onChange: onTogglePrimeOnly })
        ),
        h(
          "label",
          { className: "toggle-row" },
          h("span", null, "Flash Drops Only"),
          h("input", { type: "checkbox", checked: dealsOnly, onChange: onToggleDealsOnly })
        )
      )
    );
  }

  /* ==================== PRODUCT CARD ==================== */
  function ProductCard({
    product,
    cartQtyForColor,
    isWishlisted,
    onToggleWishlist,
    onOpenProduct,
    onAddToCart,
    onUpdateQty
  }) {
    const { HeartIcon, PlusIcon, MinusIcon, StarIcon } = window.AMAZORA_ICONS;
    const [colorIdx, setColorIdx] = useState(0);

    const activeColor = product.colors[colorIdx] || product.colors[0];
    const pctOff = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

    const badgeClass =
      product.badge === "Editor's Pick"
        ? "badge-choice"
        : product.badge === "Limited Time Deal"
          ? "badge-deal"
          : product.badge && product.badge.startsWith("#1")
            ? "badge-rank"
            : "badge-bestseller";

    const currentCartQty = cartQtyForColor(product.id, activeColor.name);

    return h(
      "article",
      { className: "product-card" },
      h(
        "div",
        null,
        h(
          "div",
          { className: "product-top-badges" },
          product.badge
            ? h("span", { className: `hunt-badge ${badgeClass}` }, product.badge)
            : h("span", null),
          h(
            "button",
            {
              className: `wishlist-icon-btn ${isWishlisted ? "saved" : ""}`,
              onClick: () => onToggleWishlist(product.id),
              "aria-label": isWishlisted ? "Remove from saved" : "Save item"
            },
            h(HeartIcon, { size: 15, filled: isWishlisted })
          )
        ),

        h(
          "div",
          { className: "product-art-box", onClick: () => onOpenProduct(product, colorIdx) },
          h(window.ProductArtwork, { type: product.artworkType, color: activeColor, size: 150, imageUrl: product.imageUrl }),
          h("span", { className: "quick-view-pill" }, "Quick View")
        ),

        h(
          "div",
          { className: "product-meta-row" },
          h("span", { className: "product-brand" }, product.brand),
          h(
            "span",
            { className: "rating-pill" },
            h(StarIcon, { size: 12, filled: true }),
            product.rating.toFixed(1),
            h("span", null, `(${product.reviewCount >= 1000 ? (product.reviewCount / 1000).toFixed(1) + "k" : product.reviewCount})`)
          )
        ),

        h("h3", { className: "product-title", onClick: () => onOpenProduct(product, colorIdx) }, product.title),

        product.colors.length > 1 &&
        h(
          "div",
          { className: "swatch-row", role: "group", "aria-label": "Color options" },
          product.colors.map((c, idx) =>
            h("button", {
              key: c.name,
              className: `swatch-dot ${idx === colorIdx ? "active" : ""}`,
              style: { backgroundColor: c.hex },
              title: c.name,
              onClick: () => setColorIdx(idx)
            })
          )
        )
      ),

      h(
        "div",
        null,
        h(
          "div",
          { className: "price-block" },
          h("span", { className: "price-now" }, formatInr(product.price)),
          product.originalPrice > product.price &&
          h("span", { className: "price-original" }, formatInr(product.originalPrice)),
          pctOff > 0 && h("span", { className: "price-save" }, `Save ${pctOff}%`)
        ),

        h(
          "div",
          { className: "delivery-row" },
          product.prime && h("span", { className: "plus-badge" }, "ShopHunt+"),
          h("span", null, "Arrives ", h("strong", null, product.deliveryText))
        ),

        currentCartQty > 0
          ? h(
            "div",
            { className: "qty-stepper" },
            h(
              "button",
              { onClick: () => onUpdateQty(product.id, activeColor.name, currentCartQty - 1), "aria-label": "Decrease quantity" },
              h(MinusIcon, { size: 14 })
            ),
            h("span", null, `${currentCartQty} in bag`),
            h(
              "button",
              { onClick: () => onUpdateQty(product.id, activeColor.name, currentCartQty + 1), "aria-label": "Increase quantity" },
              h(PlusIcon, { size: 14 })
            )
          )
          : h(
            "button",
            { className: "btn-primary-cta", onClick: () => onAddToCart(product, activeColor.name, 1) },
            "Add to Bag"
          )
      )
    );
  }

  /* ==================== RECENTLY VIEWED STRIP ==================== */
  function RecentlyViewedStrip({ recentIds, productsMap, onOpenProduct }) {
    const items = recentIds.map((id) => productsMap[id]).filter(Boolean);
    if (items.length === 0) return null;

    return h(
      "section",
      { className: "section-card" },
      h(
        "div",
        { className: "section-header" },
        h("h2", { className: "section-title" }, "Recently Hunted")
      ),
      h(
        "div",
        { className: "deals-track" },
        items.map((p) =>
          h(
            "div",
            {
              key: p.id,
              className: "deal-card",
              style: { cursor: "pointer" },
              onClick: () => onOpenProduct(p)
            },
            h(
              "div",
              { className: "deal-art", style: { height: "104px" } },
              h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 92, imageUrl: p.imageUrl })
            ),
            h("div", { className: "product-title", style: { fontSize: "0.82rem", marginBottom: "4px" } }, p.title),
            h("strong", null, formatInr(p.price))
          )
        )
      )
    );
  }

  /* ==================== FOOTER ==================== */
  function Footer({ onFilterCategory, onOpenCart, onOpenOrders, onOpenAccount }) {
    const { ShopHuntMark } = window.AMAZORA_ICONS;
    return h(
      "footer",
      { className: "site-footer" },
      h(
        "div",
        { className: "footer-top-bar" },
        h(
          "div",
          { style: { display: "inline-flex", alignItems: "center", gap: "10px" } },
          h("span", { className: "brand-mark-badge" }, h(ShopHuntMark, { size: 18 })),
          h("span", { style: { fontWeight: 800, fontSize: "1.15rem", color: "#fff" } }, "ShopHunt")
        ),
        h(
          "button",
          {
            className: "back-to-top-pill",
            onClick: () => window.scrollTo({ top: 0, behavior: "smooth" })
          },
          "↑ Back to top"
        )
      ),
      h(
        "div",
        { className: "footer-columns" },
        h(
          "div",
          { className: "footer-col" },
          h("h4", null, "Collections"),
          h(
            "ul",
            null,
            ["Electronics", "Audio", "Home & Kitchen", "Fashion", "Fitness", "Books"].map((cat) =>
              h("li", { key: cat }, h("button", { onClick: () => onFilterCategory(cat) }, cat))
            )
          )
        ),
        h(
          "div",
          { className: "footer-col" },
          h("h4", null, "Your Space"),
          h(
            "ul",
            null,
            h("li", null, h("button", { onClick: onOpenAccount }, "Profile & ShopHunt+")),
            h("li", null, h("button", { onClick: onOpenOrders }, "Orders & Tracking")),
            h("li", null, h("button", { onClick: onOpenCart }, "Shopping Bag")),
            h("li", null, h("a", { href: "./admin.html", style: { color: "inherit", textDecoration: "none" } }, "Admin Portal")),
            h("li", null, h("a", { href: "./garage.html", style: { color: "inherit", textDecoration: "none" } }, "Garage Incharge Portal")),
            h("li", null, h("a", { href: "./delivery.html", style: { color: "inherit", textDecoration: "none" } }, "Delivery Partner Portal"))
          )
        ),
        h(
          "div",
          { className: "footer-col" },
          h("h4", null, "ShopHunt Standards"),
          h(
            "ul",
            null,
            h("li", null, h("button", { onClick: () => onFilterCategory("All") }, "30-Day Easy Returns")),
            h("li", null, h("button", { onClick: () => onFilterCategory("All") }, "Free Standard Delivery > ₹9,999")),
            h("li", null, h("button", { onClick: () => onFilterCategory("All") }, "Verified Brand Warranty"))
          )
        ),
        h(
          "div",
          { className: "footer-col" },
          h("h4", null, "Active Promo Codes"),
          h(
            "ul",
            null,
            h("li", null, h("button", { onClick: onOpenCart }, "MEGA8 — 8% Off Above ₹20,000")),
            h("li", null, h("button", { onClick: onOpenCart }, "HUNT10 — 10% Off Any Bag")),
            h("li", null, h("button", { onClick: onOpenCart }, "WELCOME500 — ₹500 Off ₹6,000+")),
            h("li", null, h("button", { onClick: onOpenCart }, "VIP250 — ₹250 Instant Savings"))
          )
        )
      ),
      h("div", { className: "footer-bottom" }, "© 2026 ShopHunt India (Tamil Nadu) • Curated Tech, Home & Lifestyle • Built with React 18")
    );
  }

  window.SHOPHUNT_COMPONENTS = {
    Header,
    HeroCarousel,
    BentoDiscovery,
    DealsStrip,
    FilterSidebar,
    ProductCard,
    RecentlyViewedStrip,
    Footer
  };
})();
