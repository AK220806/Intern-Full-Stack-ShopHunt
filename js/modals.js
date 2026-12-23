(function () {
  const h = React.createElement;
  const { useState, useEffect } = React;

  function formatMoney(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  function renderStars(rating, size = 14) {
    const { StarIcon } = window.AMAZORA_ICONS;
    const rounded = Math.round(rating);
    return h(
      "span",
      { className: "stars-inline", "aria-label": `${rating} out of 5 stars` },
      [1, 2, 3, 4, 5].map((i) => h(StarIcon, { key: i, size, filled: i <= rounded }))
    );
  }

  /* ==================== PRODUCT DETAIL MODAL ==================== */
  function ProductDetailModal({
    product,
    initialColorIndex = 0,
    isWishlisted,
    onToggleWishlist,
    onAddToCart,
    onBuyNow,
    onAddReview,
    onClose
  }) {
    const { CloseIcon, HeartIcon, CheckCircleIcon, TruckIcon, ShieldIcon } = window.AMAZORA_ICONS;
    const [colorIdx, setColorIdx] = useState(initialColorIndex);
    const [activeImageIdx, setActiveImageIdx] = useState(0);
    const [qty, setQty] = useState(1);
    const [revAuthor, setRevAuthor] = useState("");
    const [revRating, setRevRating] = useState(5);
    const [revTitle, setRevTitle] = useState("");
    const [revBody, setRevBody] = useState("");

    useEffect(() => {
      setColorIdx(initialColorIndex);
      setActiveImageIdx(0);
      setQty(1);
    }, [product.id, initialColorIndex]);

    const galleryImages = [
      ...(product.imageUrl ? [product.imageUrl] : []),
      ...(Array.isArray(product.subImages) ? product.subImages : [])
    ];
    const currentGalleryUrl = galleryImages[activeImageIdx] || product.imageUrl || null;

    const activeColor = product.colors[colorIdx] || product.colors[0];
    const discountPct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

    function handleReviewSubmit(e) {
      e.preventDefault();
      if (!revTitle.trim() || !revBody.trim()) return;
      onAddReview(product.id, {
        author: revAuthor.trim() || "Verified Hunter",
        rating: Number(revRating),
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        title: revTitle.trim(),
        body: revBody.trim()
      });
      setRevAuthor("");
      setRevTitle("");
      setRevBody("");
      setRevRating(5);
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, `${product.brand} • ${product.category}`),
          h(
            "button",
            { className: "icon-close-btn dark", onClick: onClose, "aria-label": "Close modal" },
            h(CloseIcon, { size: 18 })
          )
        ),
        h(
          "div",
          { className: "modal-body" },
          h(
            "div",
            { className: "pdp-grid" },
            h(
              "div",
              null,
              h(
                "div",
                { className: "pdp-gallery-main" },
                h(window.ProductArtwork, { type: product.artworkType, color: activeColor, size: 240, imageUrl: currentGalleryUrl })
              ),
              galleryImages.length > 1 &&
                h(
                  "div",
                  { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" } },
                  galleryImages.map((imgSrc, idx) =>
                    h(
                      "button",
                      {
                        key: idx,
                        type: "button",
                        onClick: () => setActiveImageIdx(idx),
                        style: {
                          width: "54px",
                          height: "54px",
                          padding: "3px",
                          borderRadius: "10px",
                          border: idx === activeImageIdx ? "2px solid #4f46e5" : "1px solid #e6e3ef",
                          background: "#fff",
                          cursor: "pointer"
                        }
                      },
                      h("img", {
                        src: imgSrc,
                        alt: `View ${idx + 1}`,
                        style: { width: "100%", height: "100%", objectFit: "cover", borderRadius: "7px" }
                      })
                    )
                  )
                ),
              h(
                "div",
                { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" } },
                product.colors.map((c, idx) =>
                  h(
                    "button",
                    {
                      key: c.name,
                      className: "btn-secondary",
                      onClick: () => setColorIdx(idx),
                      style: {
                        padding: "5px 11px",
                        fontSize: "0.76rem",
                        borderColor: idx === colorIdx ? "#6366f1" : "#e6e3ef",
                        background: idx === colorIdx ? "#eef2ff" : "#fff"
                      }
                    },
                    h("span", {
                      style: {
                        width: 12,
                        height: 12,
                        borderRadius: "999px",
                        background: c.hex,
                        display: "inline-block"
                      }
                    }),
                    c.name
                  )
                )
              ),
              h(
                "div",
                {
                  style: {
                    background: "#faf9fd",
                    border: "1px solid #efedf6",
                    borderRadius: "12px",
                    padding: "12px",
                    fontSize: "0.8rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "7px"
                  }
                },
                h("div", { style: { display: "flex", alignItems: "center", gap: "7px" } },
                  h(TruckIcon, { size: 16, color: "#059669" }),
                  h("span", null, "FREE Express delivery ", h("strong", null, product.deliveryText))
                ),
                h("div", { style: { display: "flex", alignItems: "center", gap: "7px" } },
                  h(CheckCircleIcon, { size: 16, color: "#059669" }),
                  h("span", { style: { color: "#059669", fontWeight: 700 } }, "In Stock — Dispatches today")
                ),
                h("div", { style: { display: "flex", alignItems: "center", gap: "7px" } },
                  h(ShieldIcon, { size: 16, color: "#4f46e5" }),
                  h("span", null, "30-day ShopHunt easy returns")
                )
              )
            ),

            h(
              "div",
              null,
              h("h3", { style: { margin: "0 0 8px", fontSize: "1.28rem", lineHeight: 1.28 } }, product.title),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" } },
                renderStars(product.rating, 15),
                h("strong", { style: { fontSize: "0.84rem" } }, product.rating.toFixed(1)),
                h("span", { style: { fontSize: "0.8rem", color: "#6b677e" } }, `(${product.reviewCount.toLocaleString()} reviews)`)
              ),
              h(
                "div",
                {
                  style: {
                    borderTop: "1px solid #efedf6",
                    borderBottom: "1px solid #efedf6",
                    padding: "12px 0",
                    marginBottom: "14px"
                  }
                },
                h(
                  "div",
                  { className: "price-block" },
                  h("span", { style: { fontSize: "1.78rem", fontWeight: 800 } }, formatMoney(product.price)),
                  product.originalPrice > product.price &&
                    h("span", { className: "price-original" }, formatMoney(product.originalPrice)),
                  discountPct > 0 && h("span", { className: "price-save" }, `Save ${discountPct}%`)
                ),
                product.prime &&
                  h("span", { className: "plus-badge", style: { marginTop: "4px" } }, "ShopHunt+ Express Eligible")
              ),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" } },
                h(
                  "label",
                  { style: { fontSize: "0.84rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" } },
                  "Qty",
                  h(
                    "select",
                    {
                      className: "sort-select",
                      value: qty,
                      onChange: (e) => setQty(Number(e.target.value))
                    },
                    [1, 2, 3, 4, 5, 6, 7, 8].map((n) => h("option", { key: n, value: n }, n))
                  )
                ),
                h(
                  "button",
                  {
                    className: "btn-primary-cta",
                    style: { flex: 1, minWidth: "135px" },
                    onClick: () => onAddToCart(product, activeColor.name, qty)
                  },
                  "Add to Bag"
                ),
                h(
                  "button",
                  {
                    className: "btn-buy-now",
                    style: { flex: 1, minWidth: "135px" },
                    onClick: () => onBuyNow(product, activeColor.name, qty)
                  },
                  "Express Checkout"
                ),
                h(
                  "button",
                  {
                    className: `wishlist-icon-btn ${isWishlisted ? "saved" : ""}`,
                    style: { width: "38px", height: "38px" },
                    onClick: () => onToggleWishlist(product.id),
                    title: isWishlisted ? "Remove from Saved" : "Save item"
                  },
                  h(HeartIcon, { size: 18, filled: isWishlisted })
                )
              ),
              h("h4", { style: { margin: "12px 0 6px", fontSize: "0.94rem" } }, "Why we picked it"),
              h(
                "ul",
                { className: "pdp-highlights" },
                product.highlights.map((item, idx) => h("li", { key: idx }, item))
              ),
              h(
                "table",
                { className: "specs-table" },
                h(
                  "tbody",
                  null,
                  Object.entries(product.specs).map(([k, v]) =>
                    h("tr", { key: k }, h("th", null, k), h("td", null, v))
                  )
                )
              )
            )
          ),
          h(
            "div",
            { style: { marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #efedf6" } },
            h("h4", { style: { margin: "0 0 12px", fontSize: "1rem" } }, `Community Reviews (${product.reviews.length})`),
            product.reviews.map((rev, idx) =>
              h(
                "div",
                { key: idx, className: "review-card" },
                h(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "0.8rem" } },
                  h("strong", null, rev.author),
                  h("span", { style: { color: "#6b677e" } }, rev.date)
                ),
                h(
                  "div",
                  { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" } },
                  renderStars(rev.rating, 13),
                  h("strong", { style: { fontSize: "0.86rem" } }, rev.title)
                ),
                h("p", { style: { margin: 0, fontSize: "0.84rem", color: "#373052" } }, rev.body)
              )
            ),
            h(
              "form",
              { className: "review-form", onSubmit: handleReviewSubmit },
              h("strong", { style: { fontSize: "0.88rem" } }, "Add your review"),
              h(
                "div",
                { className: "form-grid-2" },
                h("input", {
                  className: "form-input",
                  placeholder: "Your name (optional)",
                  value: revAuthor,
                  onChange: (e) => setRevAuthor(e.target.value)
                }),
                h(
                  "select",
                  {
                    className: "form-input",
                    value: revRating,
                    onChange: (e) => setRevRating(e.target.value)
                  },
                  [5, 4, 3, 2, 1].map((r) => h("option", { key: r, value: r }, `${r} Stars`))
                )
              ),
              h("input", {
                className: "form-input",
                placeholder: "Review headline",
                value: revTitle,
                required: true,
                onChange: (e) => setRevTitle(e.target.value)
              }),
              h("textarea", {
                className: "form-textarea",
                rows: 2,
                placeholder: "What stood out to you?",
                value: revBody,
                required: true,
                onChange: (e) => setRevBody(e.target.value)
              }),
              h("button", { type: "submit", className: "btn-secondary", style: { alignSelf: "flex-start" } }, "Post Review")
            )
          )
        )
      )
    );
  }

  /* ==================== SHOPPING BAG DRAWER ==================== */
  function CartDrawer({
    cart,
    productsMap,
    appliedPromo,
    location,
    isLoggedIn,
    onUpdateQty,
    onRemoveItem,
    onApplyPromo,
    onRemovePromo,
    onProceedCheckout,
    onClose
  }) {
    const { CloseIcon, CartIcon, TrashIcon, PlusIcon, MinusIcon, CheckCircleIcon } = window.AMAZORA_ICONS;
    const [promoInput, setPromoInput] = useState("");
    const [promoError, setPromoError] = useState("");

    const subtotal = cart.reduce((sum, item) => {
      const p = productsMap[item.productId];
      return p ? sum + p.price * item.qty : sum;
    }, 0);

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const freeShippingThreshold = 10000;
    const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
    const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

    let discount = 0;
    if (appliedPromo && window.SHOPHUNT_DATA.PROMO_CODES[appliedPromo]) {
      const promo = window.SHOPHUNT_DATA.PROMO_CODES[appliedPromo];
      if (!promo.minSubtotal || subtotal >= promo.minSubtotal) {
        discount = promo.type === "percent" ? (subtotal * promo.value) / 100 : promo.value;
        discount = Math.min(discount, subtotal);
      }
    }

    const shipping = window.SHOPHUNT_DATA.getDeliveryCharge(location && location.city, subtotal);
    const estimatedTax = Math.max(0, (subtotal - discount) * 0.18);
    const total = Math.max(0, subtotal - discount + shipping + estimatedTax);

    function handlePromoSubmit(e) {
      e.preventDefault();
      const code = promoInput.trim().toUpperCase();
      const promo = window.SHOPHUNT_DATA.PROMO_CODES[code];
      if (!promo) {
        setPromoError("Try MEGA8, HUNT10, WELCOME500, or VIP250");
        return;
      }
      if (promo.minSubtotal && subtotal < promo.minSubtotal) {
        setPromoError(`${code} requires subtotal over ${formatMoney(promo.minSubtotal)}`);
        return;
      }
      setPromoError("");
      onApplyPromo(code);
      setPromoInput("");
    }

    return h(
      "div",
      { className: "backdrop drawer-backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "aside",
        { className: "cart-drawer", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "drawer-header" },
          h("h2", null, h(CartIcon, { size: 20 }), `Your Bag (${totalItems})`),
          h("button", { className: "icon-close-btn", onClick: onClose, "aria-label": "Close bag" }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "drawer-body" },
          cart.length > 0 &&
            h(
              "div",
              { className: "shipping-meter" },
              subtotal > 9999
                ? h(
                    "div",
                    { style: { display: "flex", alignItems: "center", gap: "6px", color: "#059669", fontWeight: 700 } },
                    h(CheckCircleIcon, { size: 16 }),
                    "You unlocked FREE Standard Delivery (Order above ₹9,999)!"
                  )
                : h("div", null, "Add ", h("strong", null, formatMoney(remainingForFree)), " more for FREE Standard Delivery (above ₹9,999)"),
              h("div", { className: "shipping-meter-bar" }, h("div", { className: "shipping-meter-fill", style: { width: `${subtotal > 9999 ? 100 : progress}%` } }))
            ),
          cart.length > 0 &&
            subtotal > 20000 &&
            appliedPromo !== "MEGA8" &&
            h(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  background: "#eef2ff",
                  border: "1px solid #c7d2fe",
                  borderRadius: "10px",
                  padding: "8px 12px",
                  marginBottom: "10px",
                  fontSize: "0.78rem",
                  color: "#312e81",
                  fontWeight: 600
                }
              },
              h("span", null, "Order above ₹20,000! Get 8% OFF with code MEGA8"),
              h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary",
                  style: { padding: "4px 10px", fontSize: "0.74rem", fontWeight: 700, color: "#4f46e5" },
                  onClick: () => onApplyPromo("MEGA8")
                },
                "Apply MEGA8"
              )
            ),
          cart.length === 0
            ? h(
                "div",
                { style: { textAlign: "center", padding: "52px 16px" } },
                h(CartIcon, { size: 42, color: "#a5b4fc" }),
                h("h3", { style: { margin: "12px 0 6px" } }, "Your ShopHunt bag is empty"),
                h("p", { style: { color: "#6b677e", fontSize: "0.86rem", marginBottom: "18px" } }, "Explore today's curated drops to fill your bag."),
                h("button", { className: "btn-primary-cta", onClick: onClose }, "Discover Products")
              )
            : cart.map((item) => {
                const product = productsMap[item.productId];
                if (!product) return null;
                const colorObj = product.colors.find((c) => c.name === item.colorName) || product.colors[0];
                return h(
                  "div",
                  { key: `${item.productId}-${item.colorName}`, className: "cart-item-row" },
                  h(
                    "div",
                    { className: "cart-item-thumb" },
                    h(window.ProductArtwork, { type: product.artworkType, color: colorObj, size: 64, imageUrl: product.imageUrl })
                  ),
                  h(
                    "div",
                    null,
                    h("p", { className: "cart-item-title" }, product.title),
                    h("div", { className: "cart-item-meta" }, `${item.colorName} • ${formatMoney(product.price)}`),
                    h(
                      "div",
                      { className: "cart-item-actions" },
                      h(
                        "div",
                        { className: "qty-stepper", style: { height: "30px", width: "102px" } },
                        h(
                          "button",
                          { onClick: () => onUpdateQty(item.productId, item.colorName, item.qty - 1), "aria-label": "Decrease quantity" },
                          h(MinusIcon, { size: 13 })
                        ),
                        h("span", null, item.qty),
                        h(
                          "button",
                          { onClick: () => onUpdateQty(item.productId, item.colorName, item.qty + 1), "aria-label": "Increase quantity" },
                          h(PlusIcon, { size: 13 })
                        )
                      ),
                      h(
                        "button",
                        {
                          className: "btn-secondary",
                          style: { padding: "4px 10px", fontSize: "0.75rem", color: "#e11d48" },
                          onClick: () => onRemoveItem(item.productId, item.colorName)
                        },
                        h(TrashIcon, { size: 13 }),
                        "Remove"
                      )
                    )
                  )
                );
              })
        ),
        cart.length > 0 &&
          h(
            "div",
            { className: "drawer-footer" },
            h(
              "form",
              { className: "promo-form", onSubmit: handlePromoSubmit },
              h("input", {
                placeholder: "Promo code (try HUNT10)",
                value: promoInput,
                onChange: (e) => setPromoInput(e.target.value)
              }),
              h("button", { type: "submit", className: "btn-secondary" }, "Apply")
            ),
            promoError && h("div", { style: { color: "#e11d48", fontSize: "0.76rem", marginBottom: "8px" } }, promoError),
            appliedPromo &&
              h(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    borderRadius: "999px",
                    padding: "5px 12px",
                    fontSize: "0.76rem",
                    marginBottom: "8px",
                    color: "#065f46"
                  }
                },
                h("span", null, `Promo active: ${appliedPromo}`),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: onRemovePromo,
                    style: { background: "none", border: "none", color: "#065f46", fontWeight: 700 }
                  },
                  "Remove"
                )
              ),
            h("div", { className: "summary-line" }, h("span", null, "Subtotal"), h("span", null, formatMoney(subtotal))),
            discount > 0 &&
              h(
                "div",
                { className: "summary-line", style: { color: "#059669", fontWeight: 700 } },
                h("span", null, `Discount (${appliedPromo})`),
                h("span", null, `-${formatMoney(discount)}`)
              ),
            h("div", { className: "summary-line" }, h("span", null, "Shipping"), h("span", null, shipping === 0 ? "FREE" : formatMoney(shipping))),
            h("div", { className: "summary-line" }, h("span", null, "Estimated GST (18%)"), h("span", null, formatMoney(estimatedTax))),
            h("div", { className: "summary-line total" }, h("span", null, "Bag Total"), h("span", null, formatMoney(total))),
            h(
              "button",
              {
                className: "btn-buy-now",
                onClick: () => onProceedCheckout({ subtotal, discount, shipping, estimatedTax, total })
              },
              isLoggedIn ? `Checkout (${totalItems} items)` : `Sign in to Checkout (${totalItems} items)`
            )
          )
      )
    );
  }

  /* ==================== CHECKOUT MODAL ==================== */
  function CheckoutModal({
    cart,
    productsMap,
    totals,
    location,
    userProfile,
    onPlaceOrder,
    onViewOrders,
    onClose
  }) {
    const { CloseIcon, CheckCircleIcon, ShieldIcon } = window.AMAZORA_ICONS;
    const [step, setStep] = useState(1);
    const fullName = userProfile.name || "ShopHunt Customer";
    const customerEmail = userProfile.email || "";
    const [phone, setPhone] = useState(userProfile.phone || "");
    const [street, setStreet] = useState("");
    const [city, setCity] = useState("");
    const [zip, setZip] = useState("");
    const [gpsCoords, setGpsCoords] = useState(null);
    const [locating, setLocating] = useState(false);
    const [locMsg, setLocMsg] = useState("");
    const [step1Error, setStep1Error] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("card");
    const [cardLast4, setCardLast4] = useState("4242");
    const [placedOrder, setPlacedOrder] = useState(null);

    const districtShipping = window.SHOPHUNT_DATA.getDeliveryCharge(city || street, totals.subtotal);
    const finalTotal = Math.max(0, totals.subtotal - (totals.discount || 0) + districtShipping + totals.estimatedTax);

    function lookupPinForCity(cityText) {
      const q = String(cityText || "").trim().toLowerCase();
      if (!q || !window.SHOPHUNT_DATA || !Array.isArray(window.SHOPHUNT_DATA.DELIVERY_LOCATIONS)) return "";
      const match = window.SHOPHUNT_DATA.DELIVERY_LOCATIONS.find((loc) => {
        const c = loc.city.toLowerCase();
        return c === q || c.startsWith(q) || q.includes(c.split("(")[0].trim());
      });
      return match ? match.zip : "";
    }

    function handleCityChange(val) {
      setCity(val);
      setStep1Error("");
      const autoPin = lookupPinForCity(val);
      if (autoPin) {
        setZip(autoPin);
      }
    }

    function handleEnableLiveLocation() {
      if (locating) return;
      if (gpsCoords) {
        setLocMsg(`Live location already active (${gpsCoords.lat}, ${gpsCoords.lng}).`);
        return;
      }
      if (!navigator.geolocation) {
        setLocMsg("Geolocation is not supported by your browser.");
        return;
      }
      setLocating(true);
      setLocMsg("Getting your current GPS location...");
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          setGpsCoords({ lat, lng });
          try {
            const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            if (resp.ok) {
              const geo = await resp.json();
              const addr = geo.address || {};
              const road = [addr.house_number, addr.road, addr.suburb || addr.neighbourhood || addr.village].filter(Boolean).join(", ");
              const detectedCity = addr.city || addr.town || addr.state_district || addr.county || "";
              const cleanCity = detectedCity.replace(/\s+district$/i, "").trim();
              if (road && !street.trim()) setStreet(road);
              if (cleanCity) setCity(cleanCity);
              const post = addr.postcode ? String(addr.postcode).replace(/\D/g, "").slice(0, 6) : lookupPinForCity(cleanCity);
              if (post) setZip(post);
            }
          } catch (e) {}
          setLocating(false);
          setLocMsg(`Live location captured (${lat}, ${lng}) — will be shared with Delivery & Garage.`);
        },
        () => {
          setLocating(false);
          setLocMsg("Location permission denied or unavailable. You can still enter your address manually.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    }

    function handleConfirmOrder() {
      const items = cart
        .filter((c) => productsMap[c.productId])
        .map((c) => {
          const p = productsMap[c.productId];
          return {
            productId: c.productId,
            title: p.title,
            price: p.price,
            qty: c.qty,
            colorName: c.colorName
          };
        });
      const mapUrl = gpsCoords
        ? `https://www.google.com/maps/search/?api=1&query=${gpsCoords.lat},${gpsCoords.lng}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${street}, ${city}, Tamil Nadu, India - ${zip}`)}`;
      const order = onPlaceOrder({
        items,
        total: finalTotal,
        shippingTo: `${fullName}, ${street}, ${city}, Tamil Nadu, India - ${zip}`,
        district: city.trim() || (location && location.city) || "Chennai",
        customerPhone: phone.trim() || "9876543210",
        customerLat: gpsCoords ? gpsCoords.lat : null,
        customerLng: gpsCoords ? gpsCoords.lng : null,
        mapUrl,
        deliverySpeed: "Standard Delivery (3-5 days)",
        paymentLabel:
          paymentMethod === "card"
            ? `Card ending in ${cardLast4}`
            : paymentMethod === "wallet"
            ? "UPI / ShopHunt Pay Wallet"
            : "Cash on Delivery"
      });
      setPlacedOrder(order);
      setStep(4);
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(620px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, step === 4 ? "Order Confirmed" : "ShopHunt Checkout"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          step < 4 &&
            h(
              "div",
              { className: "checkout-steps" },
              [
                [1, "1. Shipping"],
                [2, "2. Payment"],
                [3, "3. Review"]
              ].map(([num, label]) =>
                h(
                  "div",
                  {
                    key: num,
                    className: `checkout-step-pill ${step === num ? "active" : step > num ? "done" : ""}`
                  },
                  label
                )
              )
            ),

          step === 1 &&
            h(
              "div",
              null,
              h(
                "div",
                {
                  style: {
                    background: "#faf9fd",
                    border: "1px solid #e6e3ef",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    marginBottom: "12px",
                    fontSize: "0.84rem"
                  }
                },
                h("div", { style: { fontWeight: 700, marginBottom: "2px" } }, fullName),
                customerEmail && h("div", { style: { color: "#6b677e" } }, customerEmail)
              ),
              h("label", { className: "field-label" }, "Phone Number (Required for Delivery OTP)"),
              h("input", {
                className: "form-input",
                style: { marginBottom: "10px" },
                placeholder: "Enter 10-digit mobile number",
                value: phone,
                onChange: (e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  setStep1Error("");
                }
              }),
              h(
                "div",
                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "6px" } },
                h("label", { className: "field-label", style: { margin: 0 } }, "Delivery Address"),
                h(
                  "button",
                  {
                    type: "button",
                    className: "btn-secondary",
                    style: { fontSize: "0.76rem", padding: "5px 10px", color: "#4f46e5", borderColor: "#c7d2fe", background: "#eef2ff" },
                    onClick: handleEnableLiveLocation,
                    disabled: locating
                  },
                  locating ? "Detecting GPS..." : gpsCoords ? "✓ Live Location Enabled" : "📍 Enable Live Location"
                )
              ),
              locMsg &&
                h(
                  "div",
                  { style: { fontSize: "0.76rem", color: gpsCoords ? "#059669" : "#6b677e", fontWeight: 600, marginBottom: "8px" } },
                  locMsg,
                  gpsCoords &&
                    h(
                      "a",
                      {
                        href: `https://www.google.com/maps/search/?api=1&query=${gpsCoords.lat},${gpsCoords.lng}`,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        style: { marginLeft: "8px", color: "#4f46e5", textDecoration: "underline" }
                      },
                      "Preview Map"
                    )
                ),
              h("input", {
                className: "form-input",
                style: { marginBottom: "10px" },
                placeholder: "House / Flat No., Street, Area",
                value: street,
                onChange: (e) => {
                  setStreet(e.target.value);
                  setStep1Error("");
                }
              }),
              h(
                "div",
                { className: "form-grid-2", style: { marginBottom: "14px" } },
                h("div", null, h("label", { className: "field-label" }, "City (Tamil Nadu, India)"), h("input", { className: "form-input", placeholder: "Enter City / District (e.g. Madurai)", value: city, onChange: (e) => handleCityChange(e.target.value) })),
                h("div", null, h("label", { className: "field-label" }, "PIN Code (Auto-filled from City)"), h("input", { className: "form-input", placeholder: "Enter 6-digit PIN Code", value: zip, onChange: (e) => { setZip(e.target.value.replace(/\D/g, "").slice(0, 6)); setStep1Error(""); } }))
              ),
              h("label", { className: "field-label" }, "Delivery Method"),
              h(
                "div",
                { className: "radio-card selected", style: { cursor: "default" } },
                h(
                  "div",
                  null,
                  h("strong", null, "Standard Delivery (3–5 business days)"),
                  h(
                    "div",
                    { style: { fontSize: "0.76rem", color: "#6b677e" } },
                    totals.subtotal > 9999
                      ? "FREE Delivery (Order above ₹9,999)"
                      : `District delivery charge from Chennai Garage HQ: ${formatMoney(districtShipping)}`
                  )
                )
              ),
              step1Error && h("div", { style: { color: "#e11d48", fontSize: "0.8rem", fontWeight: 600, marginBottom: "8px" } }, step1Error),
              h(
                "button",
                {
                  className: "btn-primary-cta",
                  onClick: () => {
                    if (phone.trim().length < 10) {
                      setStep1Error("Please enter a valid 10-digit phone number for Delivery OTP.");
                      return;
                    }
                    if (!street.trim() || !city.trim() || !zip.trim()) {
                      setStep1Error("Please enter your delivery address, city, and PIN code.");
                      return;
                    }
                    setStep1Error("");
                    setStep(2);
                  }
                },
                "Continue to Payment"
              )
            ),

          step === 2 &&
            h(
              "div",
              null,
              h(
                "label",
                { className: `radio-card ${paymentMethod === "card" ? "selected" : ""}` },
                h("div", null, h("strong", null, "Credit or Debit Card"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, `Card ending in ${cardLast4}`)),
                h("input", { type: "radio", checked: paymentMethod === "card", onChange: () => setPaymentMethod("card") })
              ),
              paymentMethod === "card" &&
                h(
                  "div",
                  { style: { marginBottom: "12px", padding: "10px", background: "#faf9fd", borderRadius: "10px" } },
                  h("label", { className: "field-label" }, "Card Last 4 Digits (Demo)"),
                  h("input", {
                    className: "form-input",
                    maxLength: 4,
                    value: cardLast4,
                    onChange: (e) => setCardLast4(e.target.value.replace(/\D/g, ""))
                  })
                ),
              h(
                "label",
                { className: `radio-card ${paymentMethod === "wallet" ? "selected" : ""}` },
                h("div", null, h("strong", null, "UPI / ShopHunt Pay Wallet"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "Instant UPI & 1-tap balance")),
                h("input", { type: "radio", checked: paymentMethod === "wallet", onChange: () => setPaymentMethod("wallet") })
              ),
              h(
                "label",
                { className: `radio-card ${paymentMethod === "cod" ? "selected" : ""}` },
                h("div", null, h("strong", null, "Pay on Delivery"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "Contactless card or cash at door")),
                h("input", { type: "radio", checked: paymentMethod === "cod", onChange: () => setPaymentMethod("cod") })
              ),
              h(
                "div",
                { style: { display: "flex", gap: "10px", marginTop: "10px" } },
                h("button", { className: "btn-secondary", onClick: () => setStep(1) }, "Back"),
                h("button", { className: "btn-primary-cta", onClick: () => setStep(3) }, "Review Order")
              )
            ),

          step === 3 &&
            h(
              "div",
              null,
              h(
                "div",
                { style: { background: "#faf9fd", borderRadius: "12px", padding: "12px", marginBottom: "12px", fontSize: "0.84rem" } },
                h("div", { style: { marginBottom: "6px" } }, h("strong", null, "Ship to: "), `${fullName}, ${street}, ${city}, Tamil Nadu, India - ${zip}`),
                h("div", null, h("strong", null, "Delivery: "), "Standard Delivery (3-5 Business Days)")
              ),
              h(
                "div",
                { style: { maxHeight: "160px", overflowY: "auto", marginBottom: "12px", borderBottom: "1px solid #efedf6" } },
                cart.map((c) => {
                  const p = productsMap[c.productId];
                  if (!p) return null;
                  return h(
                    "div",
                    { key: `${c.productId}-${c.colorName}`, style: { display: "flex", justifyContent: "space-between", fontSize: "0.82rem", padding: "6px 0" } },
                    h("span", null, `${c.qty}x ${p.title.slice(0, 42)}... (${c.colorName})`),
                    h("strong", null, formatMoney(p.price * c.qty))
                  );
                })
              ),
              h("div", { className: "summary-line" }, h("span", null, "Subtotal"), h("span", null, formatMoney(totals.subtotal))),
              totals.discount > 0 && h("div", { className: "summary-line", style: { color: "#059669", fontWeight: 700 } }, h("span", null, "Coupon Discount"), h("span", null, `-${formatMoney(totals.discount)}`)),
              h("div", { className: "summary-line" }, h("span", null, `Standard Delivery (${city || "TN"})`), h("span", null, districtShipping === 0 ? "FREE" : formatMoney(districtShipping))),
              h("div", { className: "summary-line" }, h("span", null, "Estimated GST (18%)"), h("span", null, formatMoney(totals.estimatedTax))),
              h("div", { className: "summary-line total" }, h("span", null, "Total Due"), h("span", { style: { color: "#e11d48" } }, formatMoney(finalTotal))),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "6px", fontSize: "0.76rem", color: "#6b677e", marginBottom: "12px" } },
                h(ShieldIcon, { size: 15, color: "#059669" }),
                "Demo checkout — no real charge is made."
              ),
              h(
                "div",
                { style: { display: "flex", gap: "10px" } },
                h("button", { className: "btn-secondary", onClick: () => setStep(2) }, "Back"),
                h("button", { className: "btn-buy-now", onClick: handleConfirmOrder }, `Place Order • ${formatMoney(finalTotal)}`)
              )
            ),

          step === 4 &&
            placedOrder &&
            h(
              "div",
              { style: { textAlign: "center", padding: "14px 6px" } },
              h(CheckCircleIcon, { size: 52, color: "#059669" }),
              h("h3", { style: { margin: "12px 0 6px", color: "#059669" } }, "You're all set!"),
              h("p", { style: { fontSize: "0.88rem", color: "#373052", margin: "0 0 12px" } },
                "Order ", h("strong", null, placedOrder.id), " is confirmed and queued for dispatch."
              ),
              h(
                "div",
                { style: { background: "#faf9fd", borderRadius: "12px", padding: "12px", textAlign: "left", fontSize: "0.82rem", marginBottom: "16px" } },
                h("div", null, h("strong", null, "Destination: "), placedOrder.shippingTo),
                h("div", null, h("strong", null, "Phone: "), placedOrder.customerPhone),
                h("div", null, h("strong", null, "Shipping: "), placedOrder.deliverySpeed),
                h("div", null, h("strong", null, "Total Paid: "), formatMoney(placedOrder.total)),
                h(
                  "div",
                  {
                    style: {
                      marginTop: "10px",
                      padding: "10px 12px",
                      background: "#eef2ff",
                      border: "1px solid #c7d2fe",
                      borderRadius: "10px",
                      color: "#312e81",
                      fontSize: "0.78rem"
                    }
                  },
                  "Your order has been assigned to your District Garage. Your unique Delivery OTP will be generated and displayed in ",
                  h("strong", null, "My Orders"),
                  " once it is Out for Delivery."
                )
              ),
              h(
                "div",
                { style: { display: "flex", gap: "10px", justifyContent: "center" } },
                h("button", { className: "btn-secondary", onClick: onClose }, "Keep Hunting"),
                h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: onViewOrders }, "Track Order")
              )
            )
        )
      )
    );
  }

  /* ==================== ORDERS MODAL ==================== */
  function OrdersModal({ orders, onCancelOrder, onClose }) {
    const { CloseIcon, PackageIcon } = window.AMAZORA_ICONS;
    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(680px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(PackageIcon, { size: 18 }), " Your Orders"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          orders.length === 0
            ? h("p", { style: { color: "#6b677e", textAlign: "center", padding: "28px 0" } }, "No orders placed yet. Add items to your bag and try checkout!")
            : orders.map((order) =>
                h(
                  "div",
                  {
                    key: order.id,
                    style: {
                      border: "1px solid #e6e3ef",
                      borderRadius: "14px",
                      marginBottom: "14px",
                      overflow: "hidden"
                    }
                  },
                  h(
                    "div",
                    {
                      style: {
                        background: "#faf9fd",
                        padding: "10px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "8px",
                        fontSize: "0.78rem"
                      }
                    },
                    h("div", null, h("strong", null, "ORDER "), order.id, " • ", order.createdAt ? new Date(order.createdAt).toLocaleString("en-IN") : order.date),
                    h("div", null, h("strong", null, "TOTAL "), formatMoney(order.total))
                  ),
                  h(
                    "div",
                    { style: { padding: "12px 14px", fontSize: "0.84rem" } },
                    h("div", { style: { color: order.status === "Cancelled" ? "#e11d48" : "#059669", fontWeight: 700, marginBottom: "6px" } }, `${order.status} • ${order.deliverySpeed}`),
                    order.deliveryOtp &&
                      order.status === "Out for Delivery" &&
                      h(
                        "div",
                        {
                          style: {
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            background: "#fdf2f8",
                            border: "1px solid #fbcfe8",
                            color: "#9d174d",
                            padding: "4px 10px",
                            borderRadius: "8px",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            marginBottom: "8px"
                          }
                        },
                        `Delivery OTP: ${order.deliveryOtp}`,
                        order.customerPhone && h("span", { style: { fontWeight: 500 } }, `• Phone: ${order.customerPhone}`)
                      ),
                    order.items.map((it, idx) =>
                      h(
                        "div",
                        { key: idx, style: { display: "flex", justifyContent: "space-between", padding: "3px 0" } },
                        h("span", null, `${it.qty}x ${it.title.slice(0, 54)} (${it.colorName})`),
                        h("span", null, formatMoney(it.price * it.qty))
                      )
                    ),
                    onCancelOrder &&
                      order.status !== "Cancelled" &&
                      order.status !== "Delivered" &&
                      h(
                        "div",
                        { style: { marginTop: "10px", display: "flex", justifyContent: "flex-end" } },
                        h(
                          "button",
                          {
                            className: "btn-secondary",
                            style: { color: "#e11d48", borderColor: "#fecdd3", fontSize: "0.76rem", padding: "5px 12px" },
                            onClick: () => onCancelOrder(order.id)
                          },
                          "Cancel Order (Send to Garage)"
                        )
                      )
                  )
                )
              )
        )
      )
    );
  }

  /* ==================== SAVED / WISHLIST MODAL ==================== */
  function WishlistModal({ wishlistIds, productsMap, onMoveToCart, onRemoveWishlist, onOpenProduct, onClose }) {
    const { CloseIcon, HeartIcon } = window.AMAZORA_ICONS;
    const items = wishlistIds.map((id) => productsMap[id]).filter(Boolean);
    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(640px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(HeartIcon, { size: 18, filled: true }), ` Saved Finds (${items.length})`),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          items.length === 0
            ? h("p", { style: { color: "#6b677e", textAlign: "center", padding: "28px 0" } }, "Tap the heart icon on any product to save it here.")
            : items.map((p) =>
                h(
                  "div",
                  { key: p.id, className: "cart-item-row" },
                  h(
                    "div",
                    { className: "cart-item-thumb", style: { cursor: "pointer" }, onClick: () => { onClose(); onOpenProduct(p); } },
                    h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 60, imageUrl: p.imageUrl })
                  ),
                  h(
                    "div",
                    null,
                    h("p", { className: "cart-item-title", style: { cursor: "pointer" }, onClick: () => { onClose(); onOpenProduct(p); } }, p.title),
                    h("div", { style: { fontWeight: 800, marginBottom: "8px" } }, formatMoney(p.price)),
                    h(
                      "div",
                      { style: { display: "flex", gap: "8px" } },
                      h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: () => onMoveToCart(p) }, "Add to Bag"),
                      h("button", { className: "btn-secondary", onClick: () => onRemoveWishlist(p.id) }, "Remove")
                    )
                  )
                )
              )
        )
      )
    );
  }

  /* ==================== LOCATION MODAL ==================== */
  function LocationModal({ currentLocation, onSelectLocation, onClose }) {
    const { CloseIcon, MapPinIcon } = window.AMAZORA_ICONS;
    const [customCity, setCustomCity] = useState(currentLocation.city);
    const [customZip, setCustomZip] = useState(currentLocation.zip);

    function handleSubmit(e) {
      e.preventDefault();
      if (!customCity.trim() || !customZip.trim()) return;
      onSelectLocation({ city: customCity.trim(), region: "TN", state: "Tamil Nadu", zip: customZip.trim(), country: "India" });
      onClose();
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(MapPinIcon, { size: 18 }), " Delivery Location"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          h("p", { style: { fontSize: "0.84rem", color: "#6b677e", marginTop: 0 } }, "Select a Tamil Nadu city or enter your PIN code to estimate express dispatch times across India."),
          h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" } },
            window.SHOPHUNT_DATA.DELIVERY_LOCATIONS.map((loc) =>
              h(
                "button",
                {
                  key: loc.zip,
                  className: "radio-card",
                  style: {
                    marginBottom: 0,
                    background: loc.zip === currentLocation.zip ? "#f5f3ff" : "#fff",
                    borderColor: loc.zip === currentLocation.zip ? "#6366f1" : "#e6e3ef"
                  },
                  onClick: () => { onSelectLocation(loc); onClose(); }
                },
                h("strong", null, `${loc.city}, ${loc.state || loc.region} ${loc.zip} (${loc.country})`),
                h("span", { style: { fontSize: "0.76rem", color: "#4f46e5", fontWeight: 700 } }, "Select")
              )
            )
          ),
          h(
            "form",
            { onSubmit: handleSubmit, style: { display: "flex", gap: "8px" } },
            h("input", { className: "form-input", placeholder: "City (Tamil Nadu)", value: customCity, onChange: (e) => setCustomCity(e.target.value) }),
            h("input", { className: "form-input", style: { maxWidth: "120px" }, placeholder: "PIN Code", value: customZip, onChange: (e) => setCustomZip(e.target.value) }),
            h("button", { type: "submit", className: "btn-primary-cta", style: { width: "auto" } }, "Apply")
          )
        )
      )
    );
  }

  /* ==================== CUSTOMER DETAILS MODAL ==================== */
  function AccountModal({ userProfile, onSaveProfile, onLogout, onClose }) {
    const { CloseIcon, UserIcon } = window.AMAZORA_ICONS;
    const [name, setName] = useState(userProfile.name || "");
    const [email, setEmail] = useState(userProfile.email || "");
    const [phone, setPhone] = useState(userProfile.phone || "");
    const [isPrime, setIsPrime] = useState(Boolean(userProfile.isPrime));

    function handleSaveCustomer(e) {
      e.preventDefault();
      onSaveProfile({
        ...userProfile,
        name: name.trim() || "ShopHunt Customer",
        email: email.trim(),
        phone: phone.trim(),
        isPrime,
        isLoggedIn: true
      });
      onClose();
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(480px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(UserIcon, { size: 18 }), " Your Account Details"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          h(
            "div",
            { style: { background: "#faf9fd", border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px 14px", marginBottom: "14px", fontSize: "0.84rem" } },
            h("div", { style: { fontWeight: 700, fontSize: "0.95rem", marginBottom: "4px" } }, userProfile.name || "Guest"),
            h("div", { style: { color: "#373052" } }, "Email: ", h("strong", null, userProfile.email || "—")),
            h("div", { style: { color: "#373052" } }, "Mobile: ", h("strong", null, userProfile.phone || "—"))
          ),
          h(
            "form",
            { onSubmit: handleSaveCustomer },
            h("label", { className: "field-label" }, "Customer Name"),
            h("input", { className: "form-input", style: { marginBottom: "10px" }, value: name, onChange: (e) => setName(e.target.value) }),
            h("label", { className: "field-label" }, "Email"),
            h("input", { className: "form-input", style: { marginBottom: "10px" }, type: "email", value: email, onChange: (e) => setEmail(e.target.value) }),
            h("label", { className: "field-label" }, "Mobile Number (for Delivery OTP)"),
            h("input", { className: "form-input", style: { marginBottom: "12px" }, value: phone, onChange: (e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)) }),
            h(
              "label",
              { className: `radio-card ${isPrime ? "selected" : ""}` },
              h("div", null, h("strong", null, "ShopHunt+ Express Pass"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "Free next-day shipping & early flash drop access")),
              h("input", { type: "checkbox", checked: isPrime, onChange: (e) => setIsPrime(e.target.checked) })
            ),
            h(
              "div",
              { style: { display: "flex", gap: "10px", marginTop: "10px" } },
              h("button", { type: "submit", className: "btn-primary-cta", style: { flex: 1 } }, "Save Details"),
              onLogout &&
                h(
                  "button",
                  {
                    type: "button",
                    className: "btn-secondary",
                    style: { color: "#e11d48", borderColor: "#fecdd3" },
                    onClick: onLogout
                  },
                  "Sign Out"
                )
            )
          )
        )
      )
    );
  }

  /* ==================== COLLECTIONS DRAWER ==================== */
  function DepartmentDrawer({ userProfile, selectedCategory, onSelectCategory, onOpenOrders, onOpenWishlist, onClose }) {
    const { CloseIcon, UserIcon, ChevronRightIcon } = window.AMAZORA_ICONS;
    return h(
      "div",
      { className: "backdrop drawer-backdrop left", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "aside",
        { className: "sidebar-drawer", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "drawer-header" },
          h("h2", null, h(UserIcon, { size: 20 }), `Hi, ${userProfile.name}`),
          h("button", { className: "icon-close-btn", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "drawer-body" },
          h("h4", { style: { margin: "4px 0 10px", fontSize: "0.95rem" } }, "Browse Collections"),
          window.SHOPHUNT_DATA.CATEGORIES.map((cat) =>
            h(
              "button",
              {
                key: cat,
                className: `filter-option-btn ${selectedCategory === cat ? "active" : ""}`,
                style: { width: "100%", padding: "10px", fontSize: "0.9rem" },
                onClick: () => { onSelectCategory(cat); onClose(); }
              },
              h("span", null, cat === "All" ? "All Drops" : cat),
              h(ChevronRightIcon, { size: 16 })
            )
          ),
          h("hr", { style: { border: "none", borderTop: "1px solid #efedf6", margin: "16px 0" } }),
          h("h4", { style: { margin: "0 0 10px", fontSize: "0.95rem" } }, "Your Activity"),
          h(
            "button",
            {
              className: "filter-option-btn",
              style: { width: "100%", padding: "10px" },
              onClick: () => { onClose(); onOpenOrders(); }
            },
            "Orders & Tracking",
            h(ChevronRightIcon, { size: 16 })
          ),
          h(
            "button",
            {
              className: "filter-option-btn",
              style: { width: "100%", padding: "10px" },
              onClick: () => { onClose(); onOpenWishlist(); }
            },
            "Saved Finds",
            h(ChevronRightIcon, { size: 16 })
          )
        )
      )
    );
  }

  function getStatusBadgeStyle(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("cancel")) return { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" };
    if (s.includes("delivered")) return { bg: "#ecfdf5", color: "#059669", border: "#a7f3d0" };
    if (s.includes("out for delivery")) return { bg: "#fdf2f8", color: "#db2777", border: "#fbcfe8" };
    if (s.includes("collected") || s.includes("out")) return { bg: "#f5f3ff", color: "#7c3aed", border: "#ddd6fe" };
    if (s.includes("confirmed") || s.includes("processing")) return { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe" };
    return { bg: "#fff7ed", color: "#ea580c", border: "#fed7aa" };
  }

  /* ==================== MY ORDERS – CUSTOMER DASHBOARD ==================== */
  function MyOrdersDashboard({
    orders,
    productsMap,
    isLoggedIn,
    submittedFeedbackOrderIds = [],
    onSubmitDeliveryFeedback,
    onRefreshOrders,
    onConfirmCustomerOtp,
    onCancelOrder,
    onTrackOrder,
    onBackToStore
  }) {
    const { PackageIcon, CheckCircleIcon, TruckIcon } = window.AMAZORA_ICONS;
    const [statusFilter, setStatusFilter] = useState("All Orders");
    const [otpInputs, setOtpInputs] = useState({});
    const [otpMsgs, setOtpMsgs] = useState({});
    const [fbRatings, setFbRatings] = useState({});
    const [fbTexts, setFbTexts] = useState({});
    const [fbMsgs, setFbMsgs] = useState({});

    useEffect(() => {
      if (!isLoggedIn || !onRefreshOrders) return;
      const timer = setInterval(() => {
        onRefreshOrders();
      }, 12000);
      return () => clearInterval(timer);
    }, [isLoggedIn]);

    const filters = [
      "All Orders",
      "Pending",
      "Confirmed",
      "Processing",
      "Out for Delivery",
      "Delivered",
      "Cancelled"
    ];

    const filteredOrders = orders.filter((o) => {
      if (statusFilter === "All Orders") return true;
      const s = String(o.status || "").toLowerCase();
      if (statusFilter === "Pending") return s.includes("pending");
      if (statusFilter === "Confirmed") return s.includes("confirmed") && !s.includes("collected") && !s.includes("out for delivery") && !s.includes("delivered");
      if (statusFilter === "Processing") return s.includes("processing") || s.includes("collected");
      if (statusFilter === "Out for Delivery") return s.includes("out for delivery");
      if (statusFilter === "Delivered") return s.includes("delivered");
      if (statusFilter === "Cancelled") return s.includes("cancel");
      return true;
    });

    async function handleCustomerConfirm(order) {
      const entered = (otpInputs[order.id] || "").trim();
      if (!entered) {
        setOtpMsgs((prev) => ({ ...prev, [order.id]: { err: true, text: "Enter the OTP shown above to confirm." } }));
        return;
      }
      const res = await onConfirmCustomerOtp(order.id, entered);
      if (!res || !res.ok) {
        setOtpMsgs((prev) => ({ ...prev, [order.id]: { err: true, text: (res && res.error) || "OTP verification failed." } }));
      } else {
        setOtpMsgs((prev) => ({
          ...prev,
          [order.id]: {
            err: false,
            text: res.completed ? "Delivery confirmed! Order is now Delivered." : "Your confirmation is saved. Waiting for delivery partner confirmation."
          }
        }));
      }
    }

    return h(
      "section",
      { className: "section-card", style: { marginTop: "14px" } },
      h(
        "div",
        { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
        h(
          "div",
          null,
          h("h1", { className: "section-title", style: { margin: 0, fontSize: "1.35rem", display: "flex", alignItems: "center", gap: "8px" } }, h(PackageIcon, { size: 20 }), `My Orders (${orders.length})`),
          h("div", { style: { fontSize: "0.82rem", color: "#6b677e", marginTop: "2px" } }, "View order status, district garage assignment, Delivery OTP, and live tracking.")
        ),
        h(
          "div",
          { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
          onRefreshOrders && h("button", { className: "btn-secondary", onClick: onRefreshOrders }, "Refresh Orders"),
          h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: onBackToStore }, "← Continue Shopping")
        )
      ),

      !isLoggedIn
        ? h(
            "div",
            { className: "empty-state", style: { marginTop: "16px" } },
            h("h3", null, "Sign in to view your orders"),
            h("p", null, "Please sign in with your ShopHunt account to view your order history and Delivery OTPs."),
            h("a", { href: "./login.html", className: "btn-primary-cta", style: { width: "auto", textDecoration: "none", display: "inline-block" } }, "Sign In")
          )
        : h(
            React.Fragment,
            null,
            h(
              "div",
              { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "12px 0 16px" } },
              filters.map((f) =>
                h(
                  "button",
                  {
                    key: f,
                    type: "button",
                    className: `cat-pill ${statusFilter === f ? "active" : ""}`,
                    onClick: () => setStatusFilter(f)
                  },
                  f
                )
              )
            ),

            filteredOrders.length === 0
              ? h(
                  "div",
                  { className: "empty-state" },
                  h("h3", null, `No ${statusFilter === "All Orders" ? "" : statusFilter + " "}orders found`),
                  h("p", null, "Orders you place will appear here with full tracking details.")
                )
              : h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: "14px" } },
                  filteredOrders.map((order) => {
                    const badge = getStatusBadgeStyle(order.status);
                    const isOutForDelivery = order.status === "Out for Delivery";
                    const paymentStatus = String(order.paymentLabel || "").toLowerCase().includes("cash") ? "Pay on Delivery" : "Paid";
                    const msg = otpMsgs[order.id];

                    return h(
                      "div",
                      {
                        key: order.id,
                        style: {
                          border: "1px solid #e6e3ef",
                          borderRadius: "16px",
                          overflow: "hidden",
                          background: "#fff"
                        }
                      },
                      h(
                        "div",
                        {
                          style: {
                            background: "#faf9fd",
                            padding: "12px 16px",
                            display: "flex",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "10px",
                            borderBottom: "1px solid #efedf6",
                            fontSize: "0.82rem"
                          }
                        },
                        h(
                          "div",
                          { style: { display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" } },
                          h("span", null, h("strong", null, "Order ID: "), order.id),
                          h("span", null, h("strong", null, "Order Date: "), order.createdAt ? new Date(order.createdAt).toLocaleString("en-IN") : order.date),
                          h("span", null, h("strong", null, "Payment: "), `${paymentStatus} (${order.paymentLabel || "Card"})`),
                          order.district && h("span", null, h("strong", null, "District Garage: "), `${order.district}`)
                        ),
                        h(
                          "div",
                          { style: { display: "flex", gap: "10px", alignItems: "center" } },
                          h(
                            "span",
                            {
                              style: {
                                fontSize: "0.74rem",
                                fontWeight: 800,
                                padding: "3px 10px",
                                borderRadius: "999px",
                                background: badge.bg,
                                color: badge.color,
                                border: `1px solid ${badge.border}`
                              }
                            },
                            order.status
                          ),
                          h("strong", { style: { fontSize: "1rem" } }, formatMoney(order.total))
                        )
                      ),

                      h(
                        "div",
                        { style: { padding: "14px 16px" } },
                        (order.items || []).map((it, idx) => {
                          const prod = productsMap[it.productId] || {};
                          const colorObj = (prod.colors && prod.colors.find((c) => c.name === it.colorName)) || (prod.colors && prod.colors[0]) || {};
                          return h(
                            "div",
                            {
                              key: idx,
                              style: {
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "12px",
                                padding: "8px 0",
                                borderBottom: idx < order.items.length - 1 ? "1px solid #f4f2fa" : "none"
                              }
                            },
                            h(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: "12px", minWidth: 0 } },
                              h(
                                "div",
                                { className: "cart-item-thumb", style: { width: "60px", height: "60px", flexShrink: 0 } },
                                h(window.ProductArtwork, {
                                  type: prod.artworkType || "headphones",
                                  color: colorObj,
                                  size: 54,
                                  imageUrl: prod.imageUrl
                                })
                              ),
                              h(
                                "div",
                                { style: { minWidth: 0 } },
                                h("div", { style: { fontWeight: 700, fontSize: "0.88rem" } }, it.title),
                                h("div", { style: { fontSize: "0.78rem", color: "#6b677e" } }, `Color: ${it.colorName || "Default"} • Qty: ${it.qty}`)
                              )
                            ),
                            h("strong", { style: { fontSize: "0.88rem", flexShrink: 0 } }, formatMoney(it.price * it.qty))
                          );
                        }),

                        // Delivery OTP (ONLY shown when Out for Delivery and OTP exists)
                        isOutForDelivery &&
                          order.deliveryOtp &&
                          h(
                            "div",
                            {
                              style: {
                                marginTop: "12px",
                                padding: "12px 14px",
                                background: "#fdf2f8",
                                border: "1px solid #fbcfe8",
                                borderRadius: "12px"
                              }
                            },
                            h(
                              "div",
                              { style: { display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "8px" } },
                              h("div", { style: { color: "#9d174d", fontWeight: 800, fontSize: "0.92rem" } }, h(TruckIcon, { size: 15 }), ` Delivery OTP: ${order.deliveryOtp}`),
                              order.otpExpiresAt &&
                                h("span", { style: { fontSize: "0.74rem", color: "#831843" } }, `Expires: ${new Date(order.otpExpiresAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`)
                            ),
                            order.otpVerifiedByCustomer
                              ? h("div", { style: { fontSize: "0.8rem", color: "#059669", fontWeight: 700 } }, h(CheckCircleIcon, { size: 14 }), " You confirmed delivery! Waiting for delivery partner verification.")
                              : h(
                                  "div",
                                  { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } },
                                  h("input", {
                                    className: "form-input",
                                    style: { width: "160px" },
                                    placeholder: "Enter OTP to confirm",
                                    value: otpInputs[order.id] || "",
                                    onChange: (e) => setOtpInputs((prev) => ({ ...prev, [order.id]: e.target.value.replace(/\D/g, "").slice(0, 6) }))
                                  }),
                                  h(
                                    "button",
                                    {
                                      type: "button",
                                      className: "btn-primary-cta",
                                      style: { width: "auto", background: "#db2777" },
                                      onClick: () => handleCustomerConfirm(order)
                                    },
                                    "Confirm Delivery (Customer)"
                                  )
                                ),
                            msg &&
                              h(
                                "div",
                                { style: { marginTop: "6px", fontSize: "0.78rem", fontWeight: 600, color: msg.err ? "#dc2626" : "#059669" } },
                                msg.text
                              )
                          ),

                        // Delivery Rating & Feedback (ONLY after Delivered, 1 per order)
                        order.status === "Delivered" &&
                          onSubmitDeliveryFeedback &&
                          h(
                            "div",
                            {
                              style: {
                                marginTop: "12px",
                                padding: "12px 14px",
                                background: "#f0fdf4",
                                border: "1px solid #bbf7d0",
                                borderRadius: "12px"
                              }
                            },
                            submittedFeedbackOrderIds.includes(order.id)
                              ? h(
                                  "div",
                                  { style: { fontSize: "0.82rem", color: "#059669", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px" } },
                                  h(CheckCircleIcon, { size: 15 }),
                                  "Delivery rating & feedback submitted — Thank you!"
                                )
                              : h(
                                  "form",
                                  {
                                    onSubmit: async (e) => {
                                      e.preventDefault();
                                      const rating = Number(fbRatings[order.id] || 5);
                                      const feedback = (fbTexts[order.id] || "").trim();
                                      const res = await onSubmitDeliveryFeedback(order, rating, feedback);
                                      if (!res || !res.ok) {
                                        setFbMsgs((prev) => ({ ...prev, [order.id]: { err: true, text: (res && res.error) || "Could not submit feedback." } }));
                                      } else {
                                        setFbMsgs((prev) => ({ ...prev, [order.id]: { err: false, text: "Thank you! Your delivery feedback has been sent to Admin." } }));
                                      }
                                    },
                                    style: { display: "flex", flexDirection: "column", gap: "8px" }
                                  },
                                  h("div", { style: { fontSize: "0.82rem", fontWeight: 700, color: "#065f46" } }, "Rate Your Delivery Experience"),
                                  h(
                                    "div",
                                    { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } },
                                    h(
                                      "select",
                                      {
                                        className: "sort-select",
                                        value: fbRatings[order.id] || 5,
                                        onChange: (e) => setFbRatings((prev) => ({ ...prev, [order.id]: Number(e.target.value) }))
                                      },
                                      [5, 4, 3, 2, 1].map((r) => h("option", { key: r, value: r }, `${r} ★`))
                                    ),
                                    h("input", {
                                      className: "form-input",
                                      style: { flex: 1, minWidth: "180px" },
                                      placeholder: "Share feedback about your delivery...",
                                      required: true,
                                      value: fbTexts[order.id] || "",
                                      onChange: (e) => setFbTexts((prev) => ({ ...prev, [order.id]: e.target.value }))
                                    }),
                                    h(
                                      "button",
                                      { type: "submit", className: "btn-primary-cta", style: { width: "auto", background: "#059669" } },
                                      "Submit Feedback"
                                    )
                                  ),
                                  fbMsgs[order.id] &&
                                    h(
                                      "div",
                                      { style: { fontSize: "0.78rem", fontWeight: 600, color: fbMsgs[order.id].err ? "#dc2626" : "#059669" } },
                                      fbMsgs[order.id].text
                                    )
                                )
                          ),

                        h(
                          "div",
                          { style: { marginTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
                          h("div", { style: { fontSize: "0.78rem", color: "#6b677e" } }, order.deliveredBy ? `Delivery Partner: ${order.deliveredBy}` : `Ship to: ${order.shippingTo}`),
                          h(
                            "div",
                            { style: { display: "flex", gap: "8px" } },
                            onTrackOrder &&
                              h(
                                "button",
                                { className: "btn-primary-cta", style: { width: "auto", padding: "6px 14px", fontSize: "0.78rem" }, onClick: () => onTrackOrder(order) },
                                "Track Order"
                              ),
                            onCancelOrder &&
                              order.status !== "Cancelled" &&
                              order.status !== "Delivered" &&
                              h(
                                "button",
                                {
                                  className: "btn-secondary",
                                  style: { color: "#e11d48", borderColor: "#fecdd3", fontSize: "0.76rem", padding: "6px 12px" },
                                  onClick: () => onCancelOrder(order.id)
                                },
                                "Cancel Order"
                              )
                          )
                        )
                      )
                    );
                  })
                )
          )
    );
  }

  /* ==================== AMAZON-STYLE ORDER TRACKING MODAL ==================== */
  function OrderTrackingModal({ order, onRefreshOrder, onClose }) {
    const { CloseIcon, CheckCircleIcon, TruckIcon } = window.AMAZORA_ICONS;
    useEffect(() => {
      if (!order || !onRefreshOrder) return;
      const timer = setInterval(() => {
        onRefreshOrder();
      }, 8000);
      return () => clearInterval(timer);
    }, [order && order.id]);

    if (!order) return null;

    const stages = [
      "Order Placed",
      "Order Confirmed",
      "Processing",
      "Assigned to District Garage",
      "Product Collected from Garage",
      "Out for Delivery",
      "Delivered"
    ];

    const historyMap = {};
    (order.statusHistory || []).forEach((item) => {
      historyMap[item.stage] = item;
    });

    const isCancelled = String(order.status || "").toLowerCase().includes("cancel");
    let currentIdx = 1;
    const st = String(order.status || "").toLowerCase();
    if (st.includes("delivered")) currentIdx = 6;
    else if (st.includes("out for delivery")) currentIdx = 5;
    else if (st.includes("collected")) currentIdx = 4;
    else if (historyMap["Assigned to District Garage"] || order.assignedGarageId) currentIdx = 3;
    else if (st.includes("processing")) currentIdx = 2;

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(620px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(TruckIcon, { size: 18 }), ` Track Order • ${order.id}`),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          h(
            "div",
            { style: { background: "#faf9fd", border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px", marginBottom: "16px", fontSize: "0.82rem" } },
            h("div", null, h("strong", null, "Current Status: "), order.status),
            order.district && h("div", null, h("strong", null, "Assigned Garage: "), `${order.district} (${order.assignedGarageId || "Hub"})`),
            order.deliveredBy && h("div", null, h("strong", null, "Delivery Partner: "), order.deliveredBy),
            h("div", null, h("strong", null, "Destination: "), order.shippingTo)
          ),

          isCancelled
            ? h(
                "div",
                { style: { background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", padding: "14px", color: "#dc2626", fontWeight: 700 } },
                "Order Cancelled — If the product was collected from the garage, it is scheduled for return IN to the district garage."
              )
            : h(
                "div",
                { style: { display: "flex", flexDirection: "column", gap: "12px" } },
                stages.map((stage, idx) => {
                  const done = idx <= currentIdx || Boolean(historyMap[stage]);
                  const info = historyMap[stage];
                  return h(
                    "div",
                    {
                      key: stage,
                      style: {
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                        opacity: done ? 1 : 0.45
                      }
                    },
                    h(
                      "div",
                      {
                        style: {
                          width: "24px",
                          height: "24px",
                          borderRadius: "50%",
                          background: done ? "#059669" : "#e5e7eb",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "2px"
                        }
                      },
                      done ? h(CheckCircleIcon, { size: 14 }) : h("span", { style: { fontSize: "0.72rem", fontWeight: 700, color: "#6b7280" } }, idx + 1)
                    ),
                    h(
                      "div",
                      null,
                      h("div", { style: { fontWeight: 700, fontSize: "0.88rem", color: done ? "#111827" : "#6b7280" } }, stage),
                      info && info.time && h("div", { style: { fontSize: "0.75rem", color: "#6b677e" } }, `${new Date(info.time).toLocaleString("en-IN")}${info.note ? ` — ${info.note}` : ""}`)
                    )
                  );
                })
              )
        )
      )
    );
  }

  window.SHOPHUNT_MODALS = {
    ProductDetailModal,
    CartDrawer,
    CheckoutModal,
    OrdersModal,
    MyOrdersDashboard,
    OrderTrackingModal,
    WishlistModal,
    LocationModal,
    AccountModal,
    DepartmentDrawer,
    renderStars,
    formatMoney
  };
})();
