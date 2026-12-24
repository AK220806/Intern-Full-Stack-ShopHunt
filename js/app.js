(function () {
  const h = React.createElement;
  const { useState, useEffect, useMemo, useRef } = React;

  function getPrefsKey() {
    const supa = window.SHOPHUNT_SUPABASE;
    if (supa && supa.isCustomerLoggedIn()) {
      return `shophunt_user_prefs_${supa.getGuestId()}`;
    }
    return null;
  }

  function loadUserPrefs() {
    try {
      const key = getPrefsKey();
      if (!key) return {};
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function App() {
    const {
      Header,
      HeroCarousel,
      BentoDiscovery,
      DealsStrip,
      FilterSidebar,
      ProductCard,
      RecentlyViewedStrip,
      Footer
    } = window.SHOPHUNT_COMPONENTS;

    const {
      ProductDetailModal,
      CartDrawer,
      CheckoutModal,
      OrdersModal,
      MyOrdersDashboard,
      OrderTrackingModal,
      WishlistModal,
      LocationModal,
      AccountModal,
      DepartmentDrawer
    } = window.SHOPHUNT_MODALS;

    const { FilterIcon, CloseIcon, CheckCircleIcon } = window.AMAZORA_ICONS;

    const initialPrefs = useMemo(() => loadUserPrefs(), []);

    const [products, setProducts] = useState(() => window.SHOPHUNT_DATA.PRODUCTS);

    const [cart, setCart] = useState([]);
    const [wishlistIds, setWishlistIds] = useState([]);
    const [orders, setOrders] = useState([]);
    const [recentIds, setRecentIds] = useState(() => initialPrefs.recentIds || []);
    const [location, setLocation] = useState(
      () => initialPrefs.location || window.SHOPHUNT_DATA.DELIVERY_LOCATIONS[0]
    );
    const [userProfile, setUserProfile] = useState(() => {
      const supa = window.SHOPHUNT_SUPABASE;
      const loggedIn = supa && supa.isCustomerLoggedIn();
      const saved = supa && supa.getSavedCustomer();
      if (loggedIn && saved) {
        return {
          name: saved.name || "ShopHunt Customer",
          email: saved.email || "",
          phone: saved.phone || "",
          isPrime: saved.isPrime !== undefined ? saved.isPrime : true,
          isLoggedIn: true
        };
      }
      return {
        name: "",
        email: "",
        phone: "",
        isPrime: true,
        isLoggedIn: false
      };
    });
    const [appliedPromo, setAppliedPromo] = useState(() => initialPrefs.appliedPromo || "");
    const [pageLoading, setPageLoading] = useState(true);
    const [loaderText, setLoaderText] = useState("Loading ShopHunt...");
    const dbReadyRef = useRef(false);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState(() => initialPrefs.selectedCategory || "All");
    const [priceRange, setPriceRange] = useState(() => initialPrefs.priceRange || "all");
    const [minRating, setMinRating] = useState(() => initialPrefs.minRating || 0);
    const [primeOnly, setPrimeOnly] = useState(() => Boolean(initialPrefs.primeOnly));
    const [dealsOnly, setDealsOnly] = useState(() => Boolean(initialPrefs.dealsOnly));
    const [sortBy, setSortBy] = useState(() => initialPrefs.sortBy || "featured");
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const [activeView, setActiveView] = useState("store");
    const [trackingOrder, setTrackingOrder] = useState(null);
    const [activeProductModal, setActiveProductModal] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);
    const [checkoutTotals, setCheckoutTotals] = useState(null);
    const [ordersOpen, setOrdersOpen] = useState(false);
    const [wishlistOpen, setWishlistOpen] = useState(false);
    const [locationOpen, setLocationOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [deptDrawerOpen, setDeptDrawerOpen] = useState(false);
    const [toasts, setToasts] = useState([]);
    const [deliveredPopupOrder, setDeliveredPopupOrder] = useState(null);
    const seenDeliveredIdsRef = useRef(null);
    const [submittedFeedbackOrderIds, setSubmittedFeedbackOrderIds] = useState([]);
    const [catalogPage, setCatalogPage] = useState(1);
    const [pagedProducts, setPagedProducts] = useState([]);
    const [totalCatalogCount, setTotalCatalogCount] = useState(0);
    const CATALOG_PAGE_SIZE = 10;

    useEffect(() => {
      if (!window.SHOPHUNT_SUPABASE || !window.SHOPHUNT_SUPABASE.isConfigured()) {
        setPageLoading(false);
        pushToast("Database is not configured!");
        return;
      }
      let active = true;
      const loggedIn = window.SHOPHUNT_SUPABASE.isCustomerLoggedIn();
      setPageLoading(true);
      setLoaderText(loggedIn ? "Loading your ShopHunt account..." : "Loading ShopHunt catalog...");

      const tasks = [window.SHOPHUNT_SUPABASE.fetchCatalog({ includeHidden: false })];
      if (loggedIn) {
        tasks.push(
          window.SHOPHUNT_SUPABASE.fetchOrders(),
          window.SHOPHUNT_SUPABASE.fetchCart(),
          window.SHOPHUNT_SUPABASE.fetchWishlist(),
          window.SHOPHUNT_SUPABASE.fetchProfile(),
          window.SHOPHUNT_SUPABASE.fetchCustomerFeedbackOrderIds()
        );
      }

      Promise.all(tasks).then(([catRes, ordRes, cartRes, wishRes, profRes, fbRes]) => {
        if (!active) return;
        if (catRes && catRes.ok && catRes.data) {
          setProducts(catRes.data);
        } else if (catRes && catRes.error) {
          pushToast("Products error: " + catRes.error);
        }
        if (loggedIn) {
          if (ordRes && ordRes.ok) {
            setOrders(ordRes.data);
            seenDeliveredIdsRef.current = new Set(
              (ordRes.data || []).filter((o) => o.status === "Delivered").map((o) => o.id)
            );
          }
          if (cartRes && cartRes.ok) setCart(cartRes.data);
          if (wishRes && wishRes.ok) setWishlistIds(wishRes.data);
          if (fbRes && fbRes.ok) setSubmittedFeedbackOrderIds(fbRes.data || []);
          if (profRes && profRes.ok && profRes.data) {
            const nextProfile = {
              name: profRes.data.name || "",
              email: profRes.data.email || "",
              phone: profRes.data.phone || "",
              isPrime: profRes.data.is_prime !== undefined ? profRes.data.is_prime : true,
              isLoggedIn: true
            };
            setUserProfile(nextProfile);
            window.SHOPHUNT_SUPABASE.setSavedCustomer({
              guest_id: profRes.data.guest_id,
              ...nextProfile
            });
            if (profRes.data.location) setLocation(profRes.data.location);
          }
        }
        dbReadyRef.current = true;
        setPageLoading(false);
      });
      return () => {
        active = false;
      };
    }, []);

    useEffect(() => {
      setCatalogPage(1);
    }, [searchQuery, selectedCategory, priceRange, minRating, primeOnly, dealsOnly, sortBy]);

    useEffect(() => {
      if (!window.SHOPHUNT_SUPABASE || !window.SHOPHUNT_SUPABASE.isConfigured()) return;
      let active = true;
      window.SHOPHUNT_SUPABASE
        .fetchCatalogPage({
          page: catalogPage,
          pageSize: CATALOG_PAGE_SIZE,
          category: selectedCategory,
          search: searchQuery,
          priceRange,
          minRating,
          primeOnly,
          dealsOnly,
          sortBy,
          includeHidden: false
        })
        .then((res) => {
          if (!active || !res || !res.ok) return;
          setPagedProducts(res.data || []);
          setTotalCatalogCount(res.total || 0);
        });
      return () => {
        active = false;
      };
    }, [catalogPage, searchQuery, selectedCategory, priceRange, minRating, primeOnly, dealsOnly, sortBy]);

    useEffect(() => {
      if (!dbReadyRef.current || !userProfile || !userProfile.isLoggedIn) return;
      if (window.SHOPHUNT_SUPABASE && window.SHOPHUNT_SUPABASE.isConfigured()) {
        window.SHOPHUNT_SUPABASE.syncCart(cart).then((res) => {
          if (res && !res.ok && res.error) pushToast("Cart sync error: " + res.error);
        });
        window.SHOPHUNT_SUPABASE.syncWishlist(wishlistIds).then((res) => {
          if (res && !res.ok && res.error) pushToast("Wishlist sync error: " + res.error);
        });
        window.SHOPHUNT_SUPABASE.upsertProfile(userProfile, location).then((res) => {
          if (res && !res.ok && res.error) pushToast("Profile sync error: " + res.error);
        });
      }
    }, [cart, wishlistIds, location, userProfile]);

    useEffect(() => {
      try {
        const key = getPrefsKey();
        if (!key) return;
        localStorage.setItem(
          key,
          JSON.stringify({
            selectedCategory,
            priceRange,
            minRating,
            primeOnly,
            dealsOnly,
            sortBy,
            recentIds,
            appliedPromo,
            location
          })
        );
      } catch (e) {
        // Ignore storage quota errors
      }
    }, [selectedCategory, priceRange, minRating, primeOnly, dealsOnly, sortBy, recentIds, appliedPromo, location]);

    useEffect(() => {
      function onKeyDown(e) {
        if (e.key !== "Escape") return;
        if (checkoutTotals) setCheckoutTotals(null);
        else if (activeProductModal) setActiveProductModal(null);
        else if (cartOpen) setCartOpen(false);
        else if (ordersOpen) setOrdersOpen(false);
        else if (wishlistOpen) setWishlistOpen(false);
        else if (locationOpen) setLocationOpen(false);
        else if (accountOpen) setAccountOpen(false);
        else if (deptDrawerOpen) setDeptDrawerOpen(false);
      }
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [checkoutTotals, activeProductModal, cartOpen, ordersOpen, wishlistOpen, locationOpen, accountOpen, deptDrawerOpen]);

    function pushToast(message) {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    }

    const productsMap = useMemo(() => {
      const map = {};
      products.forEach((p) => {
        map[p.id] = p;
      });
      return map;
    }, [products]);

    const filteredProducts = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      const list = products.filter((p) => {
        if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
        if (q) {
          const hay = `${p.title} ${p.brand} ${p.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (priceRange === "under4000" && p.price >= 4000) return false;
        if (priceRange === "under5000" && p.price >= 5000) return false;
        if (priceRange === "under6000" && p.price >= 6000) return false;
        if (priceRange === "5000to10000" && (p.price < 5000 || p.price > 10000)) return false;
        if (priceRange === "10000to20000" && (p.price < 10000 || p.price > 20000)) return false;
        if (priceRange === "20000to35000" && (p.price < 20000 || p.price > 35000)) return false;
        if (priceRange === "35000plus" && p.price < 35000) return false;
        if (priceRange === "4000to12000" && (p.price < 4000 || p.price > 12000)) return false;
        if (priceRange === "12000to25000" && (p.price < 12000 || p.price > 25000)) return false;
        if (priceRange === "25000plus" && p.price < 25000) return false;
        if (typeof priceRange === "string" && priceRange.startsWith("step:")) {
          const minAmt = Number(priceRange.split(":")[1] || 0);
          if (minAmt >= 5000 && minAmt <= 10000) {
            if (p.price < minAmt || p.price > 10000) return false;
          } else if (p.price < minAmt) {
            return false;
          }
        }
        if (minRating > 0 && p.rating < minRating) return false;
        if (primeOnly && !p.prime) return false;
        if (dealsOnly && p.dealClaimed === null) return false;
        return true;
      });

      const sorted = [...list];
      if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
      else if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
      else if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      else if (sortBy === "discount") {
        sorted.sort(
          (a, b) =>
            (b.originalPrice - b.price) / b.originalPrice - (a.originalPrice - a.price) / a.originalPrice
        );
      }
      return sorted;
    }, [products, searchQuery, selectedCategory, priceRange, minRating, primeOnly, dealsOnly, sortBy]);

    function resetAllFilters() {
      setSearchQuery("");
      setSelectedCategory("All");
      setPriceRange("all");
      setMinRating(0);
      setPrimeOnly(false);
      setDealsOnly(false);
      setSortBy("featured");
    }

    function openProduct(product, colorIndex = 0) {
      setActiveProductModal({ productId: product.id, colorIndex });
      setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8));
    }

    function addToCart(product, colorName, qty = 1) {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id && i.colorName === colorName);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
          return next;
        }
        return [...prev, { productId: product.id, colorName, qty }];
      });
      pushToast(`Added "${product.brand}" to your bag`);
    }

    function updateCartQty(productId, colorName, newQty) {
      if (newQty <= 0) {
        removeCartItem(productId, colorName);
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.colorName === colorName ? { ...i, qty: newQty } : i
        )
      );
    }

    function removeCartItem(productId, colorName) {
      setCart((prev) => prev.filter((i) => !(i.productId === productId && i.colorName === colorName)));
    }

    function getCartQtyForColor(productId, colorName) {
      const found = cart.find((i) => i.productId === productId && i.colorName === colorName);
      return found ? found.qty : 0;
    }

    function buyNow(product, colorName, qty = 1) {
      if (!userProfile || !userProfile.isLoggedIn) {
        pushToast("Please sign in to checkout and order.");
        setTimeout(() => {
          window.location.href = "./login.html";
        }, 700);
        return;
      }
      addToCart(product, colorName, qty);
      setActiveProductModal(null);
      const existingSubtotal = cart.reduce((s, item) => {
        const p = productsMap[item.productId];
        return p ? s + p.price * item.qty : s;
      }, 0);
      const subtotal = existingSubtotal + product.price * qty;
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
      setCheckoutTotals({
        subtotal,
        discount,
        shipping,
        estimatedTax,
        total: Math.max(0, subtotal - discount + shipping + estimatedTax)
      });
    }

    function toggleWishlist(productId) {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        pushToast(exists ? "Removed from Saved Finds" : "Saved to your finds");
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    }

    function addReview(productId, reviewObj) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextCount = p.reviewCount + 1;
          const nextRating = Number(((p.rating * p.reviewCount + reviewObj.rating) / nextCount).toFixed(1));
          return {
            ...p,
            reviewCount: nextCount,
            rating: nextRating,
            reviews: [reviewObj, ...p.reviews]
          };
        })
      );
      if (window.SHOPHUNT_SUPABASE) {
        window.SHOPHUNT_SUPABASE.insertReview(productId, reviewObj).then((res) => {
          if (res && !res.ok && res.error) pushToast("Review save error: " + res.error);
        });
      }
      pushToast("Thanks! Your review is live.");
    }

    function placeOrder(orderDetails) {
      const now = new Date();
      // OTP is NOT generated on order placement; generated only when Out for Delivery
      const newOrder = {
        id: "SH-" + Math.floor(100000 + Math.random() * 900000),
        date: now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        createdAt: now.toISOString(),
        status: "Confirmed",
        deliveryOtp: null,
        statusHistory: [
          { stage: "Order Placed", time: now.toISOString(), note: "Order placed" },
          { stage: "Order Confirmed", time: now.toISOString(), note: "Order confirmed" }
        ],
        ...orderDetails
      };
      setOrders((prev) => [newOrder, ...prev]);
      if (window.SHOPHUNT_SUPABASE) {
        window.SHOPHUNT_SUPABASE.insertOrder(newOrder).then((res) => {
          if (res && !res.ok && res.error) {
            pushToast("Order save error: " + res.error);
          } else {
            refreshCustomerOrders();
          }
        });
      }
      setCart([]);
      setAppliedPromo("");
      return newOrder;
    }

    async function refreshCustomerOrders() {
      if (!window.SHOPHUNT_SUPABASE || !window.SHOPHUNT_SUPABASE.isCustomerLoggedIn()) return;
      const ordRes = await window.SHOPHUNT_SUPABASE.fetchOrders();
      if (ordRes && ordRes.ok) {
        const list = ordRes.data || [];
        setOrders(list);
        const nowDelivered = list.filter((o) => o.status === "Delivered");
        if (seenDeliveredIdsRef.current !== null) {
          const newlyDelivered = nowDelivered.find((o) => !seenDeliveredIdsRef.current.has(o.id));
          if (newlyDelivered) {
            setDeliveredPopupOrder(newlyDelivered);
          }
        }
        seenDeliveredIdsRef.current = new Set(nowDelivered.map((o) => o.id));
        if (trackingOrder) {
          const updated = list.find((o) => o.id === trackingOrder.id);
          if (updated) setTrackingOrder(updated);
        }
      }
    }

    useEffect(() => {
      if (!userProfile || !userProfile.isLoggedIn || !window.SHOPHUNT_SUPABASE) return;
      const unsub = window.SHOPHUNT_SUPABASE.subscribeHandoverRealtime(() => {
        refreshCustomerOrders();
      });
      const timer = setInterval(() => refreshCustomerOrders(), 8000);
      return () => {
        unsub();
        clearInterval(timer);
      };
    }, [userProfile && userProfile.isLoggedIn]);

    async function confirmCustomerDeliveryOtp(orderId, enteredOtp) {
      if (!window.SHOPHUNT_SUPABASE) return { ok: false, error: "Database unavailable" };
      const res = await window.SHOPHUNT_SUPABASE.confirmDeliveryByCustomer(orderId, enteredOtp);
      if (res && res.ok) {
        await refreshCustomerOrders();
        pushToast(res.completed ? "Order delivered & OTP invalidated!" : "Customer delivery confirmation saved!");
      }
      return res;
    }

    async function submitCustomerDeliveryFeedback(order, rating, feedback) {
      if (!window.SHOPHUNT_SUPABASE) return { ok: false, error: "Database unavailable" };
      const res = await window.SHOPHUNT_SUPABASE.submitDeliveryFeedback({
        orderId: order.id,
        customerId: window.SHOPHUNT_SUPABASE.getGuestId(),
        customerName: userProfile.name || "Customer",
        deliveryBoyName: order.deliveredBy || "Delivery Partner",
        rating,
        feedback
      });
      if (res && res.ok) {
        setSubmittedFeedbackOrderIds((prev) => (prev.includes(order.id) ? prev : [...prev, order.id]));
        pushToast("Delivery feedback submitted!");
      }
      return res;
    }

    function cancelOrder(orderId) {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status === "Cancelled" || targetOrder.status === "Delivered") return;

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "Cancelled" } : o))
      );

      if (window.SHOPHUNT_SUPABASE) {
        window.SHOPHUNT_SUPABASE.updateOrderStatus(orderId, { status: "Cancelled" });
      }

      const nowIso = new Date().toISOString();
      const newGarageItems = (targetOrder.items || []).map((item, idx) => {
        const prod = productsMap[item.productId] || {};
        const gid = `GRG-${orderId.replace("SH-", "")}-${idx + 1}`;
        return {
          id: gid,
          orderId,
          productId: item.productId,
          title: item.title,
          brand: prod.brand || "ShopHunt",
          colorName: item.colorName || "Default",
          qty: item.qty || 1,
          price: item.price || 0,
          artworkType: prod.artworkType || "headphones",
          imageUrl: prod.imageUrl || null,
          qrCode: `SHOPHUNT-${gid}`,
          status: "IN_GARAGE",
          inTime: nowIso,
          outTime: null,
          history: [
            {
              action: "IN",
              time: nowIso,
              note: `Auto-moved from cancelled order ${orderId}`
            }
          ]
        };
      });

      if (newGarageItems.length > 0) {
        if (window.SHOPHUNT_SUPABASE) {
          window.SHOPHUNT_SUPABASE.insertGarageItems(newGarageItems).then((res) => {
            if (res && !res.ok && res.error) pushToast("Garage save error: " + res.error);
          });
        }
      }

      pushToast(`Order ${orderId} cancelled — items moved to Garage`);
    }

    function jumpToCatalogCategory(cat) {
      setSelectedCategory(cat);
      const el = document.getElementById("catalog-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }

    const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

    const activeChips = [];
    if (selectedCategory !== "All") {
      activeChips.push({ label: `Collection: ${selectedCategory}`, clear: () => setSelectedCategory("All") });
    }
    if (searchQuery.trim()) {
      activeChips.push({ label: `Search: "${searchQuery.trim()}"`, clear: () => setSearchQuery("") });
    }
    if (priceRange !== "all") {
      const labels = {
        under4000: "Under ₹4,000",
        under5000: "Under ₹5,000",
        under6000: "Under ₹6,000",
        "5000to10000": "₹5,000 – ₹10,000",
        "10000to20000": "₹10,000 – ₹20,000",
        "20000to35000": "₹20,000 – ₹35,000",
        "35000plus": "₹35,000+",
        "4000to12000": "₹4,000 – ₹12,000",
        "12000to25000": "₹12,000 – ₹25,000",
        "25000plus": "₹25,000+"
      };
      const stepLabel =
        typeof priceRange === "string" && priceRange.startsWith("step:")
          ? `From ₹${Number(priceRange.split(":")[1]).toLocaleString("en-IN")}`
          : labels[priceRange] || priceRange;
      activeChips.push({ label: `Budget: ${stepLabel}`, clear: () => setPriceRange("all") });
    }
    if (minRating > 0) {
      activeChips.push({ label: `${minRating}★ & Up`, clear: () => setMinRating(0) });
    }
    if (primeOnly) {
      activeChips.push({ label: "ShopHunt+ Express", clear: () => setPrimeOnly(false) });
    }
    if (dealsOnly) {
      activeChips.push({ label: "Flash Drops", clear: () => setDealsOnly(false) });
    }

    return h(
      "div",
      null,
      pageLoading &&
        h(
          "div",
          { className: "sh-loader-overlay", role: "status", "aria-live": "polite" },
          h(
            "div",
            { className: "sh-loader-card" },
            h("img", {
              src: "./assets/logo.png",
              alt: "ShopHunt",
              style: { height: "54px", width: "auto", objectFit: "contain", marginBottom: "4px" },
              onError: (e) => {
                e.currentTarget.style.display = "none";
              }
            }),
            h("div", { className: "sh-spinner" }),
            h("div", { className: "sh-loader-text" }, loaderText)
          )
        ),
      h(Header, {
        searchQuery,
        searchCategory: selectedCategory,
        onSearchQueryChange: setSearchQuery,
        onSearchCategoryChange: setSelectedCategory,
        allProducts: products,
        location,
        userProfile,
        cartCount,
        wishlistCount: wishlistIds.length,
        ordersCount: orders.length,
        onOpenLocation: () => setLocationOpen(true),
        onOpenAccount: () => setAccountOpen(true),
        onOpenOrders: () => {
          setTrackingOrder(null);
          setActiveView("orders");
          refreshCustomerOrders();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onOpenWishlist: () => setWishlistOpen(true),
        onOpenCart: () => setCartOpen(true),
        onOpenProduct: openProduct,
        onResetHome: () => {
          setActiveView("store");
          resetAllFilters();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onOpenDepartments: () => setDeptDrawerOpen(true)
      }),

      trackingOrder
        ? h(
            "main",
            { className: "page-container" },
            h(OrderTrackingModal, {
              order: trackingOrder,
              onRefreshOrder: refreshCustomerOrders,
              onClose: () => {
                setTrackingOrder(null);
                setActiveView("orders");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            })
          )
        : activeView === "orders"
        ? h(
            "main",
            { className: "page-container" },
            h(MyOrdersDashboard, {
              orders,
              productsMap,
              isLoggedIn: Boolean(userProfile && userProfile.isLoggedIn),
              submittedFeedbackOrderIds,
              onSubmitDeliveryFeedback: submitCustomerDeliveryFeedback,
              onRefreshOrders: refreshCustomerOrders,
              onConfirmCustomerOtp: confirmCustomerDeliveryOtp,
              onCancelOrder: cancelOrder,
              onTrackOrder: (ord) => {
                setTrackingOrder(ord);
                window.scrollTo({ top: 0, behavior: "smooth" });
              },
              onBackToStore: () => {
                setActiveView("store");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            })
          )
        : h(
        "main",
        { className: "page-container" },
        h(HeroCarousel, {
          productsMap,
          onFilterCategory: jumpToCatalogCategory,
          onOpenProduct: openProduct,
          onJumpDeals: () => {
            const el = document.getElementById("catalog-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }
        }),

        h(BentoDiscovery, {
          productsMap,
          userProfile,
          onOpenProduct: openProduct,
          onFilterCategory: jumpToCatalogCategory,
          onFilterUnder75: () => {
            setSelectedCategory("All");
            setPriceRange("under5000");
            const el = document.getElementById("catalog-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          },
          onOpenAccount: () => setAccountOpen(true)
        }),

        h(
          "section",
          { id: "catalog-section", className: "catalog-layout" },
          h(FilterSidebar, {
            allProducts: products,
            selectedCategory,
            priceRange,
            minRating,
            primeOnly,
            dealsOnly,
            mobileOpen: mobileFilterOpen,
            onSelectCategory: setSelectedCategory,
            onSelectPriceRange: setPriceRange,
            onSelectMinRating: setMinRating,
            onTogglePrimeOnly: () => setPrimeOnly((v) => !v),
            onToggleDealsOnly: () => setDealsOnly((v) => !v),
            onResetAll: resetAllFilters
          }),

          h(
            "div",
            { className: "catalog-main" },
            h(
              "div",
              { className: "results-toolbar" },
              h(
                "div",
                { className: "results-summary" },
                "Showing ",
                h("strong", null, pagedProducts.length || filteredProducts.length),
                ` of ${totalCatalogCount || filteredProducts.length} curated finds`,
                selectedCategory !== "All" && h("span", null, " in ", h("strong", null, selectedCategory))
              ),
              h(
                "div",
                { className: "toolbar-controls" },
                h(
                  "button",
                  {
                    className: "mobile-filter-btn",
                    onClick: () => setMobileFilterOpen((v) => !v)
                  },
                  h(FilterIcon, { size: 14 }),
                  mobileFilterOpen ? "Hide Filters" : "Filters"
                ),
                h(
                  "select",
                  {
                    className: "sort-select",
                    "aria-label": "Sort products",
                    value: sortBy,
                    onChange: (e) => setSortBy(e.target.value)
                  },
                  h("option", { value: "featured" }, "Sort: Featured"),
                  h("option", { value: "price-asc" }, "Price: Low to High"),
                  h("option", { value: "price-desc" }, "Price: High to Low"),
                  h("option", { value: "rating" }, "Highest Rated"),
                  h("option", { value: "discount" }, "Biggest Savings")
                )
              )
            ),

            activeChips.length > 0 &&
              h(
                "div",
                { className: "active-chips" },
                activeChips.map((chip) =>
                  h(
                    "span",
                    { key: chip.label, className: "filter-chip" },
                    chip.label,
                    h("button", { onClick: chip.clear, "aria-label": `Remove ${chip.label}` }, h(CloseIcon, { size: 13 }))
                  )
                ),
                h(
                  "button",
                  { className: "filter-reset-btn", onClick: resetAllFilters },
                  "Clear all"
                )
              ),

            (pagedProducts.length === 0 && filteredProducts.length === 0)
              ? h(
                  "div",
                  { className: "empty-state" },
                  h("h3", null, "No matching finds"),
                  h("p", null, "Try clearing filters or searching another keyword."),
                  h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: resetAllFilters }, "Reset Filters")
                )
              : h(
                  React.Fragment,
                  null,
                  h(
                    "div",
                    { className: "product-grid" },
                    (pagedProducts.length > 0 ? pagedProducts : filteredProducts.slice((catalogPage - 1) * CATALOG_PAGE_SIZE, catalogPage * CATALOG_PAGE_SIZE)).map((product) =>
                      h(ProductCard, {
                        key: product.id,
                        product,
                        cartQtyForColor: getCartQtyForColor,
                        isWishlisted: wishlistIds.includes(product.id),
                        onToggleWishlist: toggleWishlist,
                        onOpenProduct: openProduct,
                        onAddToCart: addToCart,
                        onUpdateQty: updateCartQty
                      })
                    )
                  ),
                  (() => {
                    const total = totalCatalogCount || filteredProducts.length;
                    const totalPages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
                    if (totalPages <= 1) return null;
                    return h(
                      "div",
                      {
                        style: {
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: "8px",
                          flexWrap: "wrap",
                          marginTop: "22px",
                          padding: "12px",
                          background: "#fff",
                          borderRadius: "14px",
                          border: "1px solid #e6e3ef"
                        }
                      },
                      h(
                        "button",
                        {
                          type: "button",
                          className: "btn-secondary",
                          disabled: catalogPage <= 1,
                          onClick: () => {
                            setCatalogPage((p) => Math.max(1, p - 1));
                            const el = document.getElementById("catalog-section");
                            if (el) el.scrollIntoView({ behavior: "smooth" });
                          }
                        },
                        "← Previous"
                      ),
                      Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) =>
                        h(
                          "button",
                          {
                            key: pageNum,
                            type: "button",
                            className: `cat-pill ${catalogPage === pageNum ? "active" : ""}`,
                            onClick: () => {
                              setCatalogPage(pageNum);
                              const el = document.getElementById("catalog-section");
                              if (el) el.scrollIntoView({ behavior: "smooth" });
                            }
                          },
                          pageNum
                        )
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "btn-secondary",
                          disabled: catalogPage >= totalPages,
                          onClick: () => {
                            setCatalogPage((p) => Math.min(totalPages, p + 1));
                            const el = document.getElementById("catalog-section");
                            if (el) el.scrollIntoView({ behavior: "smooth" });
                          }
                        },
                        "Next →"
                      ),
                      h("span", { style: { fontSize: "0.78rem", color: "#6b677e", marginLeft: "6px" } }, `Page ${catalogPage} of ${totalPages} (${total} products)`)
                    );
                  })()
                )
          )
        ),

        h(RecentlyViewedStrip, {
          recentIds,
          productsMap,
          onOpenProduct: openProduct
        })
      ),

      h(Footer, {
        onFilterCategory: jumpToCatalogCategory,
        onOpenCart: () => setCartOpen(true),
        onOpenOrders: () => setOrdersOpen(true),
        onOpenAccount: () => setAccountOpen(true)
      }),

      activeProductModal &&
        productsMap[activeProductModal.productId] &&
        h(ProductDetailModal, {
          product: productsMap[activeProductModal.productId],
          initialColorIndex: activeProductModal.colorIndex,
          isWishlisted: wishlistIds.includes(activeProductModal.productId),
          onToggleWishlist: toggleWishlist,
          onAddToCart: (p, colorName, qty) => {
            addToCart(p, colorName, qty);
            setActiveProductModal(null);
          },
          onBuyNow: buyNow,
          onAddReview: addReview,
          onClose: () => setActiveProductModal(null)
        }),

      cartOpen &&
        h(CartDrawer, {
          cart,
          productsMap,
          appliedPromo,
          location,
          isLoggedIn: Boolean(userProfile && userProfile.isLoggedIn),
          onUpdateQty: updateCartQty,
          onRemoveItem: removeCartItem,
          onApplyPromo: (code) => {
            setAppliedPromo(code);
            pushToast(`Promo ${code} applied!`);
          },
          onRemovePromo: () => setAppliedPromo(""),
          onProceedCheckout: (totals) => {
            if (!userProfile || !userProfile.isLoggedIn) {
              pushToast("Please sign in to checkout and order.");
              setTimeout(() => {
                window.location.href = "./login.html";
              }, 700);
              return;
            }
            setCartOpen(false);
            setCheckoutTotals(totals);
          },
          onClose: () => setCartOpen(false)
        }),

      checkoutTotals &&
        h(CheckoutModal, {
          cart,
          productsMap,
          totals: checkoutTotals,
          location,
          userProfile,
          onPlaceOrder: placeOrder,
          onViewOrders: () => {
            setCheckoutTotals(null);
            setActiveView("orders");
            refreshCustomerOrders();
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
          onClose: () => setCheckoutTotals(null)
        }),

      ordersOpen &&
        h(OrdersModal, {
          orders,
          onCancelOrder: cancelOrder,
          onClose: () => setOrdersOpen(false)
        }),

      wishlistOpen &&
        h(WishlistModal, {
          wishlistIds,
          productsMap,
          onMoveToCart: (p) => addToCart(p, p.colors[0].name, 1),
          onRemoveWishlist: toggleWishlist,
          onOpenProduct: openProduct,
          onClose: () => setWishlistOpen(false)
        }),

      locationOpen &&
        h(LocationModal, {
          currentLocation: location,
          onSelectLocation: (loc) => {
            setLocation(loc);
            pushToast(`Shipping updated to ${loc.city} ${loc.zip}`);
          },
          onClose: () => setLocationOpen(false)
        }),

      accountOpen &&
        h(AccountModal, {
          userProfile,
          onSaveProfile: (next) => {
            setUserProfile(next);
            if (window.SHOPHUNT_SUPABASE) {
              window.SHOPHUNT_SUPABASE.setSavedCustomer({
                guest_id: window.SHOPHUNT_SUPABASE.getGuestId(),
                ...next
              });
            }
            pushToast("Profile preferences saved");
          },
          onLogout: () => {
            if (window.SHOPHUNT_SUPABASE) {
              window.SHOPHUNT_SUPABASE.setSavedCustomer(null);
            }
            window.location.href = "./login.html";
          },
          onClose: () => setAccountOpen(false)
        }),

      deptDrawerOpen &&
        h(DepartmentDrawer, {
          userProfile,
          selectedCategory,
          onSelectCategory: jumpToCatalogCategory,
          onOpenOrders: () => setOrdersOpen(true),
          onOpenWishlist: () => setWishlistOpen(true),
          onClose: () => setDeptDrawerOpen(false)
        }),

      deliveredPopupOrder &&
        h(
          "div",
          { className: "backdrop", role: "alertdialog", "aria-modal": "true", style: { zIndex: 9999 } },
          h(
            "div",
            { className: "sh-celebrate-card" },
            h(
              "div",
              { className: "sh-celebrate-banner emerald" },
              h("div", { className: "sh-celebrate-badge" }, "✓"),
              h("h2", { style: { margin: "0 0 4px", fontSize: "1.28rem", color: "#fff" } }, "Order Delivered & Received!"),
              h("div", { style: { fontSize: "0.86rem", color: "rgba(255,255,255,0.92)" } }, `Order ${deliveredPopupOrder.id} has been verified & completed.`)
            ),
            h(
              "div",
              { className: "sh-celebrate-body" },
              h("p", { style: { fontSize: "0.86rem", color: "#373052", margin: "0 0 16px" } }, "Your Delivery OTP was matched and erased. Please share a quick rating for your delivery partner!"),
              h(
                "div",
                { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" } },
                h(
                  "button",
                  {
                    type: "button",
                    className: "btn-primary-cta",
                    style: { width: "auto", background: "#059669" },
                    onClick: () => {
                      const targetId = deliveredPopupOrder.id;
                      setDeliveredPopupOrder(null);
                      setTrackingOrder(null);
                      setActiveView("orders");
                      setTimeout(() => {
                        const el = document.getElementById(`fb-card-${targetId}`);
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 180);
                    }
                  },
                  "★ Give Delivery Feedback"
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "btn-secondary",
                    onClick: () => setDeliveredPopupOrder(null)
                  },
                  "Close"
                )
              )
            )
          )
        ),

      toasts.length > 0 &&
        h(
          "div",
          { className: "toast-stack", role: "status", "aria-live": "polite" },
          toasts.map((t) =>
            h("div", { key: t.id, className: "toast-pill" }, h(CheckCircleIcon, { size: 16, color: "#fb7185" }), t.message)
          )
        )
    );
  }

  const rootEl = document.getElementById("root");
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(h(App));
  } else {
    ReactDOM.render(h(App), rootEl);
  }
})();
