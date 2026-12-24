(function () {
  const h = React.createElement;
  const { useState, useEffect, useMemo } = React;

  function formatDateTime(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    }
    return iso;
  }

  function renderBarcodeVisual(code) {
    const str = String(code || "SH-00-10000");
    const bars = [];
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      const w1 = (ch % 3) + 1;
      const w2 = ((ch >> 2) % 2) + 1;
      bars.push(
        h("span", { key: `${i}-a`, style: { display: "inline-block", width: `${w1}px`, height: "24px", background: "#111827", marginRight: "1px" } }),
        h("span", { key: `${i}-b`, style: { display: "inline-block", width: `${w2}px`, height: "24px", background: "#111827", marginRight: "2px" } })
      );
    }
    return h(
      "div",
      {
        style: {
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "5px 9px",
          background: "#fff",
          border: "1px solid #d1d5db",
          borderRadius: "8px"
        }
      },
      h("div", { style: { display: "flex", alignItems: "center", height: "24px" }, "aria-hidden": "true" }, bars),
      h("span", { style: { fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.06em", color: "#111827", marginTop: "3px" } }, str)
    );
  }

  function GarageInchargeApp() {
    const { ShopHuntMark, PackageIcon, CheckCircleIcon, ShieldIcon, TruckIcon, ClockIcon, MenuIcon } = window.AMAZORA_ICONS;
    const isSupa = Boolean(window.SHOPHUNT_SUPABASE && window.SHOPHUNT_SUPABASE.isConfigured());

    const [incharge, setIncharge] = useState(null);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loginError, setLoginError] = useState("");
    const [authLoading, setAuthLoading] = useState(false);

    const [activeTab, setActiveTab] = useState("out_orders");
    const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 860 : true));
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [orderItemsMap, setOrderItemsMap] = useState({});
    const [units, setUnits] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [handovers, setHandovers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchId, setSearchId] = useState("");
    const [invPage, setInvPage] = useState(1);
    const INV_PAGE_SIZE = 12;

    const [outIdInputs, setOutIdInputs] = useState({});
    const [inIdInputs, setInIdInputs] = useState({});
    const [orderFilter, setOrderFilter] = useState("ALL");
    const [pendingOutSearch, setPendingOutSearch] = useState("");
    const [allOrdersSearch, setAllOrdersSearch] = useState("");
    const [outUnitsSearch, setOutUnitsSearch] = useState("");
    const [takenOutSearch, setTakenOutSearch] = useState("");
    const [cancelledSearch, setCancelledSearch] = useState("");
    const [historySearch, setHistorySearch] = useState("");
    const [quickCodeInput, setQuickCodeInput] = useState("");
    const [quickOrderInput, setQuickOrderInput] = useState("");
    const [popupAlert, setPopupAlert] = useState(null);
    const seenCollectedIdsRef = React.useRef(null);
    const [banner, setBanner] = useState(null);

    function notify(msg, isError = false) {
      setBanner({ msg, isError });
      setTimeout(() => setBanner(null), 4500);
    }

    function matchesInchargeDistrict(order, inc) {
      if (!inc || !inc.district) return false;
      const target = String(inc.district).trim().toLowerCase();
      const aliasMap = {
        thoothukudi: ["thoothukudi", "tuticorin", "628"],
        tiruchirappalli: ["tiruchirappalli", "trichy", "620"],
        tirunelveli: ["tirunelveli", "nellai", "627"],
        kancheepuram: ["kancheepuram", "kanchipuram", "631"],
        nilgiris: ["nilgiris", "ooty", "643"]
      };
      const keys = aliasMap[target] || [target];
      const ordDist = String(order.district || "").trim().toLowerCase();
      if (ordDist && keys.some((k) => ordDist.includes(k) || k.includes(ordDist))) return true;
      const addr = String(order.shippingTo || "").toLowerCase();
      return keys.some((k) => addr.includes(k));
    }

    async function loadGarageData(activeInc = incharge, silent = false) {
      if (!isSupa || !activeInc) return;
      if (!silent) setLoading(true);
      const [ordRes, prodRes, oiRes, uRes, txRes, hndRes] = await Promise.all([
        window.SHOPHUNT_SUPABASE.fetchAllOrders(),
        window.SHOPHUNT_SUPABASE.fetchCatalog({ includeHidden: true }),
        window.SHOPHUNT_SUPABASE.fetchOrderItemsMap(),
        window.SHOPHUNT_SUPABASE.fetchGarageUnits(),
        window.SHOPHUNT_SUPABASE.fetchGarageTransactions(),
        window.SHOPHUNT_SUPABASE.fetchGarageHandovers()
      ]);

      if (ordRes.ok) setOrders(ordRes.data || []);
      if (prodRes.ok && prodRes.data) setProducts(prodRes.data);
      if (oiRes.ok) setOrderItemsMap(oiRes.data || {});
      if (uRes.ok) setUnits(uRes.data || []);
      if (txRes.ok) setTransactions(txRes.data || []);
      if (hndRes.ok) {
        const list = hndRes.data || [];
        setHandovers(list);
        const districtCollected = list.filter(
          (hd) =>
            hd.status === "COLLECTED" &&
            String(hd.district || "").toLowerCase() === String(activeInc.district || "").toLowerCase()
        );
        if (seenCollectedIdsRef.current === null) {
          seenCollectedIdsRef.current = new Set(districtCollected.map((hd) => hd.order_id));
        } else {
          const newly = districtCollected.find((hd) => !seenCollectedIdsRef.current.has(hd.order_id));
          if (newly) {
            setPopupAlert({
              icon: "🎉",
              title: `Order Collected by ${newly.delivery_boy_name}!`,
              message: `Order ${newly.order_id} (${newly.product_unique_id}) was QR-scanned and collected on ${newly.collected_date || ""} at ${newly.collected_time || ""}.`,
              emerald: true
            });
          }
          seenCollectedIdsRef.current = new Set(districtCollected.map((hd) => hd.order_id));
        }
      }
      if (!silent) setLoading(false);
    }

    useEffect(() => {
      if (!incharge) return;
      loadGarageData(incharge, false);
      const unsub = window.SHOPHUNT_SUPABASE.subscribeHandoverRealtime(() => {
        loadGarageData(incharge, true);
      });
      const timer = setInterval(() => loadGarageData(incharge, true), 4000);
      return () => {
        unsub();
        clearInterval(timer);
      };
    }, [incharge]);

    async function handleLogin(e) {
      e.preventDefault();
      setLoginError("");
      if (!isSupa) {
        setLoginError("Database is not configured.");
        return;
      }
      setAuthLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.authenticateGarageIncharge(username, password);
      setAuthLoading(false);
      if (!res.ok || !res.data) {
        setLoginError(res.error || "Invalid Garage Incharge credentials.");
        return;
      }
      setIncharge(res.data);
    }

    const districtUnits = useMemo(() => {
      if (!incharge) return [];
      const target = String(incharge.district || "").trim().toLowerCase();
      return units.filter((u) => {
        const d = String(u.district || "Chennai").trim().toLowerCase();
        return d === target || (incharge.garage_id && u.hub_garage_id === incharge.garage_id);
      });
    }, [units, incharge]);

    const districtOrders = useMemo(() => {
      if (!incharge) return [];
      return orders.filter((o) => matchesInchargeDistrict(o, incharge));
    }, [orders, incharge]);

    const pendingOutOrders = useMemo(
      () =>
        districtOrders.filter((o) => {
          const st = String(o.status || "").toLowerCase();
          return !st.includes("cancel") && !st.includes("delivered") && !st.includes("collected") && !st.includes("out for delivery");
        }),
      [districtOrders]
    );

    const cancelledReturnOrders = useMemo(() => {
      return districtOrders.filter((o) => {
        if (!String(o.status || "").toLowerCase().includes("cancel")) return false;
        const outForOrder = districtUnits.filter((u) => u.assigned_order_id === o.id && u.status === "OUT");
        return outForOrder.length > 0;
      });
    }, [districtOrders, districtUnits]);

    const districtTransactions = useMemo(() => {
      if (!incharge) return [];
      return transactions.filter((t) => String(t.district || "").toLowerCase() === String(incharge.district || "").toLowerCase());
    }, [transactions, incharge]);

    const inventoryByProduct = useMemo(() => {
      const map = {};
      products.forEach((p) => {
        map[p.id] = { productId: p.id, title: p.title, brand: p.brand, category: p.category, price: p.price, inUnits: [], outUnits: [], deliveredUnits: [] };
      });
      districtUnits.forEach((u) => {
        if (!map[u.product_id]) {
          map[u.product_id] = { productId: u.product_id, title: u.product_title, brand: u.brand, category: "", price: 0, inUnits: [], outUnits: [], deliveredUnits: [] };
        }
        if (u.status === "IN") map[u.product_id].inUnits.push(u);
        else if (u.status === "OUT") map[u.product_id].outUnits.push(u);
        else map[u.product_id].deliveredUnits.push(u);
      });
      const q = searchId.trim().toLowerCase();
      return Object.values(map).filter((entry) => {
        if (!q) return true;
        const ids = [...entry.inUnits, ...entry.outUnits].map((u) => u.garage_id).join(" ").toLowerCase();
        return (entry.title || "").toLowerCase().includes(q) || (entry.brand || "").toLowerCase().includes(q) || ids.includes(q);
      });
    }, [products, districtUnits, searchId]);

    const handoversMap = useMemo(() => {
      const m = {};
      (handovers || []).forEach((hd) => {
        m[hd.order_id] = hd;
      });
      return m;
    }, [handovers]);

    const districtHandoversCollected = useMemo(() => {
      if (!incharge) return [];
      const target = String(incharge.district || "").trim().toLowerCase();
      return (handovers || []).filter(
        (hd) =>
          hd.status === "COLLECTED" &&
          String(hd.district || "").trim().toLowerCase() === target
      );
    }, [handovers, incharge]);

    async function handleSubmitHandover(order) {
      const raw = (outIdInputs[order.id] || "")
        .split(/[\s,]+/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (raw.length === 0) {
        notify("Enter or scan the unique product ID(s) before submitting for handover.", true);
        return;
      }
      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.submitHandoverProductIds({
        orderId: order.id,
        garageIds: raw,
        incharge
      });
      setLoading(false);
      if (!res.ok) {
        notify(res.error || "Could not submit Product ID for handover.", true);
        return;
      }
      setOutIdInputs((prev) => ({ ...prev, [order.id]: "" }));
      setPopupAlert({
        icon: "📱",
        title: "Product ID Submitted for QR Scan!",
        message: `Unique ID ${raw.join(", ")} submitted for Order ${order.id}. The Delivery Boy can now scan the physical QR code on their mobile dashboard.`
      });
      await loadGarageData(incharge, true);
    }

    async function handleConfirmIn(order) {
      const raw = (inIdInputs[order.id] || "")
        .split(/[\s,]+/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (raw.length === 0) {
        notify("Enter the original unique product ID(s) to confirm IN return.", true);
        return;
      }
      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.inchargeConfirmIn({
        orderId: order.id,
        garageIds: raw,
        incharge
      });
      setLoading(false);
      if (!res.ok) {
        notify(res.error || "IN confirmation failed.", true);
        return;
      }
      setInIdInputs((prev) => ({ ...prev, [order.id]: "" }));
      setPopupAlert({
        icon: "✅",
        title: "Product Returned IN to Garage!",
        message: `Confirmed IN return for ${res.count} unit(s) using original ID(s). Garage stock has increased.`,
        emerald: true
      });
      await loadGarageData();
    }

    async function handleQuickUnitAction(actionType, unitObj) {
      const code = ((unitObj && unitObj.garage_id) || quickCodeInput || "").trim().toUpperCase();
      if (!code) {
        notify("Enter or scan a Unique Product ID (e.g. SH-NK-10001).", true);
        return;
      }
      const targetOrder = quickOrderInput.trim() || (unitObj && unitObj.assigned_order_id) || "DIRECT";
      setLoading(true);
      const res =
        actionType === "OUT"
          ? await window.SHOPHUNT_SUPABASE.inchargeConfirmOut({
              orderId: targetOrder,
              garageIds: [code],
              incharge,
              deliveryBoyName: `${incharge.district} Delivery Partner`
            })
          : await window.SHOPHUNT_SUPABASE.inchargeConfirmIn({
              orderId: targetOrder,
              garageIds: [code],
              incharge
            });
      setLoading(false);
      if (!res.ok) {
        notify(res.error || `${actionType} failed`, true);
        return;
      }
      if (!unitObj) {
        setQuickCodeInput("");
        setQuickOrderInput("");
      }
      notify(`Confirmed ${actionType} for Unique Code ${code}!`);
      await loadGarageData();
    }

    const totalIn = districtUnits.filter((u) => u.status === "IN").length;
    const totalOut = districtUnits.filter((u) => u.status === "OUT").length;
    const outUnitsList = useMemo(() => districtUnits.filter((u) => u.status === "OUT"), [districtUnits]);
    const quickMatchedUnit = useMemo(() => {
      const q = quickCodeInput.trim().toUpperCase();
      if (!q) return null;
      return districtUnits.find((u) => u.garage_id.toUpperCase() === q) || units.find((u) => u.garage_id.toUpperCase() === q) || null;
    }, [quickCodeInput, districtUnits, units]);

    const filteredAllDistrictOrders = useMemo(() => {
      if (orderFilter === "ALL") return districtOrders;
      return districtOrders.filter((o) => {
        const st = String(o.status || "").toLowerCase();
        if (orderFilter === "PENDING") return !st.includes("cancel") && !st.includes("delivered") && !st.includes("collected") && !st.includes("out for delivery");
        if (orderFilter === "OUT") return st.includes("collected");
        if (orderFilter === "OFD") return st.includes("out for delivery");
        if (orderFilter === "DELIVERED") return st.includes("delivered");
        if (orderFilter === "CANCELLED") return st.includes("cancel");
        return true;
      });
    }, [districtOrders, orderFilter]);

    return h(
      "div",
      { style: { minHeight: "100vh", background: "#f7f5fc", paddingBottom: "48px" } },
      (loading || authLoading) &&
        h(
          "div",
          { className: "sh-loader-overlay", role: "status", "aria-live": "polite" },
          h("div", { className: "sh-loader-card" }, h("div", { className: "sh-spinner" }), h("div", { className: "sh-loader-text" }, authLoading ? "Verifying Garage Incharge..." : "Loading Garage Inventory..."))
        ),

      h(
        "header",
        { className: "site-header", style: { position: "sticky", top: 0, zIndex: 20 } },
        h(
          "div",
          { className: "navbar-main", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "10px" } },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: "10px" } },
            incharge &&
              h(
                "button",
                {
                  type: "button",
                  className: "dash-hamburger-btn",
                  "aria-label": "Toggle garage menu",
                  title: "Toggle Menu",
                  onClick: () => setSidebarOpen((prev) => !prev)
                },
                h(MenuIcon, { size: 18 })
              ),
            h(
              "a",
              { href: "./index.html", className: "brand-logo", style: { textDecoration: "none" } },
              h("img", {
                src: "./assets/logo.png",
                alt: "ShopHunt Garage",
                style: { height: "32px", width: "auto", objectFit: "contain", borderRadius: "6px" },
                onError: (e) => { e.currentTarget.style.display = "none"; }
              }),
              h("span", { className: "brand-wordmark" }, "Shop", h("span", null, "Hunt Garage"))
            )
          ),
          h(
            "div",
            { style: { display: "flex", gap: "8px", alignItems: "center" } },
            incharge && h("button", { className: "btn-secondary", style: { fontSize: "0.78rem" }, onClick: () => loadGarageData() }, "Refresh"),
            incharge && h("button", { className: "btn-secondary", style: { fontSize: "0.78rem" }, onClick: () => setIncharge(null) }, "Logout"),
            h("a", { href: "./index.html", className: "btn-secondary", style: { textDecoration: "none", fontSize: "0.78rem" } }, "← Storefront")
          )
        )
      ),

      !incharge
        ? h(
            "main",
            { className: "page-container", style: { marginTop: "32px", display: "flex", justifyContent: "center" } },
            h(
              "section",
              { className: "section-card", style: { width: "min(440px, 100%)", padding: "26px" } },
              h("h2", { className: "section-title", style: { marginTop: 0 } }, h(ShieldIcon, { size: 18 }), " District Garage Incharge Login"),
              h("p", { style: { fontSize: "0.82rem", color: "#6b677e", marginTop: 0, marginBottom: "16px" } }, "Sign in with your assigned District Garage Incharge email / username and password."),
              h(
                "form",
                { onSubmit: handleLogin },
                h("label", { className: "field-label" }, "Email or Username"),
                h("input", { className: "form-input", required: true, style: { marginBottom: "10px" }, placeholder: "e.g. incharge.chennai@shophunt.in", value: username, onChange: (e) => setUsername(e.target.value) }),
                h("label", { className: "field-label" }, "Password"),
                h("input", { type: "password", className: "form-input", required: true, style: { marginBottom: "14px" }, placeholder: "Enter password", value: password, onChange: (e) => setPassword(e.target.value) }),
                loginError && h("div", { style: { color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", padding: "8px 10px", borderRadius: "8px", fontSize: "0.8rem", fontWeight: 600, marginBottom: "12px" } }, loginError),
                h("button", { type: "submit", className: "btn-primary-cta" }, "Sign In to Garage")
              )
            )
          )
        : h(
            "div",
            { className: `dash-layout ${sidebarOpen ? "" : "sidebar-collapsed"}` },
            h(
              "aside",
              { className: `dash-sidebar ${sidebarOpen ? "mobile-open" : ""}` },
              h(
                "div",
                { className: "dash-sidebar-profile" },
                h("div", { style: { fontWeight: 800, fontSize: "0.9rem", color: "#1e1b4b" } }, incharge.name),
                h("div", { style: { fontSize: "0.76rem", color: "#059669", fontWeight: 700, marginTop: "2px" } }, (incharge.garage && incharge.garage.name) || `${incharge.district} Garage`),
                h("div", { style: { fontSize: "0.73rem", color: "#6b677e", marginTop: "2px" } }, `District: ${incharge.district}`)
              ),
              h("button", { className: `dash-nav-btn ${activeTab === "out_orders" ? "active" : ""}`, onClick: () => { setActiveTab("out_orders"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(TruckIcon, { size: 15 }), "Pending Product OUT"), h("span", { className: "dash-nav-count" }, pendingOutOrders.length)),
              h("button", { className: `dash-nav-btn ${activeTab === "taken_out" ? "active" : ""}`, onClick: () => { setActiveTab("taken_out"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(CheckCircleIcon, { size: 15 }), "Product Taken Out"), h("span", { className: "dash-nav-count" }, districtHandoversCollected.length)),
              h("button", { className: `dash-nav-btn ${activeTab === "all_orders" ? "active" : ""}`, onClick: () => { setActiveTab("all_orders"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(PackageIcon, { size: 15 }), "Customer Orders"), h("span", { className: "dash-nav-count" }, districtOrders.length)),
              h("button", { className: `dash-nav-btn ${activeTab === "quick_scan" ? "active" : ""}`, onClick: () => { setActiveTab("quick_scan"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(ShieldIcon, { size: 15 }), "Code OUT / Return IN"), h("span", { className: "dash-nav-count" }, totalOut)),
              h("button", { className: `dash-nav-btn ${activeTab === "in_returns" ? "active" : ""}`, onClick: () => { setActiveTab("in_returns"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(PackageIcon, { size: 15 }), "Cancelled Returns IN"), h("span", { className: "dash-nav-count" }, cancelledReturnOrders.length)),
              h("button", { className: `dash-nav-btn ${activeTab === "inventory" ? "active" : ""}`, onClick: () => { setActiveTab("inventory"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(ShieldIcon, { size: 15 }), "Total Available Stock"), h("span", { className: "dash-nav-count" }, totalIn)),
              h("button", { className: `dash-nav-btn ${activeTab === "history" ? "active" : ""}`, onClick: () => { setActiveTab("history"); if (window.innerWidth <= 860) setSidebarOpen(false); } }, h("span", { className: "dash-nav-left" }, h(ClockIcon, { size: 15 }), "IN / OUT History"), h("span", { className: "dash-nav-count" }, districtTransactions.length))
            ),

            h(
              "main",
              { className: "dash-content" },
              popupAlert &&
                h(
                  "div",
                  { className: "backdrop", role: "alertdialog", "aria-modal": "true", style: { zIndex: 9999 } },
                  h(
                    "div",
                    { className: "sh-celebrate-card" },
                    h(
                      "div",
                      { className: `sh-celebrate-banner ${popupAlert.emerald ? "emerald" : ""}` },
                      h("div", { className: "sh-celebrate-badge" }, popupAlert.icon || "✓"),
                      h("h2", { style: { margin: "0 0 4px", fontSize: "1.22rem", color: "#fff" } }, popupAlert.title)
                    ),
                    h(
                      "div",
                      { className: "sh-celebrate-body" },
                      h("p", { style: { fontSize: "0.86rem", color: "#373052", margin: "0 0 16px" } }, popupAlert.message),
                      h("button", { type: "button", className: "btn-primary-cta", style: { width: "auto" }, onClick: () => setPopupAlert(null) }, "OK, Got It")
                    )
                  )
                ),
              banner &&
                h(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      background: banner.isError ? "#fef2f2" : "#ecfdf5",
                      border: `1px solid ${banner.isError ? "#fecaca" : "#a7f3d0"}`,
                      color: banner.isError ? "#b91c1c" : "#065f46",
                      padding: "10px 14px",
                      borderRadius: "12px",
                      marginBottom: "16px",
                      fontWeight: 600
                    }
                  },
                  h(CheckCircleIcon, { size: 16 }),
                  banner.msg
                ),

              h(
                "div",
                {
                  style: {
                    background: "linear-gradient(125deg, #18122b 0%, #312e81 55%, #881337 100%)",
                    color: "#fff",
                    borderRadius: "16px",
                    padding: "16px 20px",
                    marginBottom: "16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px"
                  }
                },
                h(
                  "div",
                  null,
                  h("div", { style: { fontSize: "0.72rem", fontWeight: 700, color: "#fda4af", letterSpacing: "0.06em" } }, `${incharge.district.toUpperCase()} DISTRICT GARAGE`),
                  h("div", { style: { fontSize: "1.2rem", fontWeight: 800, marginTop: "2px" } }, (incharge.garage && incharge.garage.name) || `${incharge.district} Garage`)
                ),
                h(
                  "div",
                  { style: { textAlign: "right", fontSize: "0.84rem" } },
                  h("div", { style: { fontWeight: 700 } }, `Incharge: ${incharge.name}`),
                  h("div", { style: { color: "#e0e7ff", fontSize: "0.76rem" } }, `Username: ${incharge.username}${incharge.phone ? ` • ${incharge.phone}` : ""}`)
                )
              ),

              h(
                "div",
                { className: "dash-stat-grid" },
                h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Total Available Products"), h("div", { className: "dash-stat-val", style: { color: "#4f46e5" } }, inventoryByProduct.length)),
                h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Inside Garage (Product IN)"), h("div", { className: "dash-stat-val", style: { color: "#059669" } }, totalIn)),
                h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Taken OUT (Product OUT)"), h("div", { className: "dash-stat-val", style: { color: "#7c3aed" } }, totalOut)),
                h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Waiting for Return"), h("div", { className: "dash-stat-val", style: { color: "#dc2626" } }, cancelledReturnOrders.length)),
                h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Recent IN / OUT"), h("div", { className: "dash-stat-val", style: { color: "#db2777" } }, districtTransactions.length))
              ),

              activeTab === "out_orders" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `Pending Orders — Confirm Product OUT (${pendingOutOrders.length})`),
                    h("input", {
                      className: "form-input",
                      style: { width: "240px" },
                      placeholder: "Search order ID, item, address...",
                      value: pendingOutSearch,
                      onChange: (e) => setPendingOutSearch(e.target.value)
                    })
                  ),
                  pendingOutOrders.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, `No pending orders waiting for collection in ${incharge.district} Garage.`)
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" } },
                        pendingOutOrders
                          .filter((o) => {
                            const q = pendingOutSearch.trim().toLowerCase();
                            if (!q) return true;
                            const itemsTxt = (o.items || []).map((it) => it.title).join(" ").toLowerCase();
                            return String(o.id).toLowerCase().includes(q) || String(o.shippingTo || "").toLowerCase().includes(q) || itemsTxt.includes(q);
                          })
                          .map((order) => {
                          let assignedIds = (orderItemsMap[order.id] || []).flatMap((ri) => (Array.isArray(ri.garage_ids) ? ri.garage_ids : []));
                          if (assignedIds.length === 0) {
                            assignedIds = (order.items || []).flatMap((it) =>
                              districtUnits
                                .filter((u) => u.product_id === it.productId && u.status === "IN")
                                .slice(0, Number(it.qty || 1))
                                .map((u) => u.garage_id)
                            );
                          }
                          const customerName = String(order.shippingTo || "").split(",")[0].trim() || "Customer";
                          const handover = handoversMap[order.id];
                          return h(
                            "div",
                            { key: order.id, style: { border: "1px solid #e6e3ef", borderRadius: "12px", padding: "14px", background: "#fff" } },
                            h(
                              "div",
                              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "6px" } },
                              h(
                                "div",
                                null,
                                h("div", { style: { fontWeight: 800, fontSize: "0.95rem", color: "#18122b" } }, customerName, order.customerPhone ? ` • 📞 ${order.customerPhone}` : ""),
                                h("div", { style: { fontSize: "0.8rem", color: "#4f46e5", fontWeight: 700 } }, `Order ID: ${order.id} • ${formatDateTime(order.createdAt || order.date)}`)
                              ),
                              h("span", { className: `sh-status-badge ${String(order.status || "").toLowerCase().includes("pending") ? "sh-status-pending" : "sh-status-confirmed"}` }, order.status)
                            ),
                            h("div", { style: { fontSize: "0.82rem", marginBottom: "6px" } }, h("strong", null, "Items: "), (order.items || []).map((it) => `${it.qty}x ${it.title}`).join(", ")),
                            assignedIds.length > 0 &&
                              h("div", { style: { fontSize: "0.78rem", fontWeight: 700, color: "#4f46e5", marginBottom: "8px" } }, `Unique ID(s): ${assignedIds.join(", ")}`),
                            handover && handover.status === "COLLECTED"
                              ? h(
                                  "div",
                                  { style: { padding: "10px 12px", borderRadius: "10px", background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontWeight: 800, fontSize: "0.84rem" } },
                                  `✓ Order collected by ${handover.delivery_boy_name} (${handover.collected_date || ""} ${handover.collected_time || ""})`
                                )
                              : handover && handover.status === "PENDING_SCAN"
                              ? h(
                                  "div",
                                  { style: { padding: "10px 12px", borderRadius: "10px", background: "#fdf2f8", border: "1px solid #fbcfe8", color: "#9d174d", fontWeight: 700, fontSize: "0.82rem" } },
                                  `📱 Product ID submitted (${handover.product_unique_id}) — Waiting for Delivery Boy to scan QR code.`
                                )
                              : h(
                                  "div",
                                  { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
                                  h("input", { className: "form-input", style: { flex: 1, minWidth: "200px" }, placeholder: "Enter Unique Product ID (e.g. SH-9014)", value: outIdInputs[order.id] || "", onChange: (e) => setOutIdInputs((prev) => ({ ...prev, [order.id]: e.target.value.toUpperCase() })) }),
                                  assignedIds.length > 0 && h("button", { type: "button", className: "btn-secondary", style: { fontSize: "0.76rem" }, onClick: () => setOutIdInputs((prev) => ({ ...prev, [order.id]: assignedIds[0] })) }, "Use Assigned ID"),
                                  h("button", { type: "button", className: "btn-primary-cta", style: { width: "auto", background: "#7c3aed" }, onClick: () => handleSubmitHandover(order) }, "Submit Product ID")
                                )
                          );
                        })
                      )
                ),

              activeTab === "taken_out" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `Product Taken Out (${districtHandoversCollected.length})`),
                    h("input", {
                      className: "form-input",
                      style: { width: "240px" },
                      placeholder: "Search delivery boy, order, ID...",
                      value: takenOutSearch,
                      onChange: (e) => setTakenOutSearch(e.target.value)
                    })
                  ),
                  districtHandoversCollected.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No products have been collected by delivery partners yet.")
                    : h(
                        "div",
                        { style: { overflowX: "auto", marginTop: "10px" } },
                        h(
                          "table",
                          { className: "specs-table", style: { width: "100%" } },
                          h(
                            "thead",
                            null,
                            h(
                              "tr",
                              null,
                              h("th", null, "Order ID"),
                              h("th", null, "Product Unique ID"),
                              h("th", null, "Delivery Boy Name"),
                              h("th", null, "Garage"),
                              h("th", null, "Collection Date"),
                              h("th", null, "Collection Time")
                            )
                          ),
                          h(
                            "tbody",
                            null,
                            districtHandoversCollected
                              .filter((hd) => {
                                const q = takenOutSearch.trim().toLowerCase();
                                if (!q) return true;
                                return (
                                  String(hd.order_id || "").toLowerCase().includes(q) ||
                                  String(hd.product_unique_id || "").toLowerCase().includes(q) ||
                                  String(hd.delivery_boy_name || "").toLowerCase().includes(q)
                                );
                              })
                              .map((hd) =>
                                h(
                                  "tr",
                                  { key: hd.id },
                                  h("td", { style: { fontWeight: 700 } }, hd.order_id),
                                  h("td", { style: { fontWeight: 800, color: "#4f46e5" } }, hd.product_unique_id),
                                  h("td", { style: { fontWeight: 700, color: "#059669" } }, hd.delivery_boy_name),
                                  h("td", null, hd.garage_name),
                                  h("td", null, hd.collected_date || "—"),
                                  h("td", { style: { fontWeight: 700 } }, hd.collected_time || "—")
                                )
                              )
                          )
                        )
                      )
                ),

              activeTab === "all_orders" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `${incharge.district} Customer Orders (${filteredAllDistrictOrders.length})`),
                    h(
                      "div",
                      { style: { display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" } },
                      [
                        ["ALL", "All"],
                        ["PENDING", "Pending / Confirmed"],
                        ["OUT", "Collected (OUT)"],
                        ["OFD", "Out for Delivery"],
                        ["DELIVERED", "Delivered"],
                        ["CANCELLED", "Cancelled"]
                      ].map(([k, lbl]) =>
                        h("button", { key: k, type: "button", className: `cat-pill ${orderFilter === k ? "active" : ""}`, onClick: () => setOrderFilter(k) }, lbl)
                      ),
                      h("input", {
                        className: "form-input",
                        style: { width: "220px" },
                        placeholder: "Search order, phone, item...",
                        value: allOrdersSearch,
                        onChange: (e) => setAllOrdersSearch(e.target.value)
                      })
                    )
                  ),
                  filteredAllDistrictOrders.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, `No orders found for ${incharge.district} under this filter.`)
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" } },
                        filteredAllDistrictOrders
                          .filter((o) => {
                            const q = allOrdersSearch.trim().toLowerCase();
                            if (!q) return true;
                            const itemsTxt = (o.items || []).map((it) => it.title).join(" ").toLowerCase();
                            return String(o.id).toLowerCase().includes(q) || String(o.shippingTo || "").toLowerCase().includes(q) || String(o.customerPhone || "").includes(q) || itemsTxt.includes(q);
                          })
                          .map((order) => {
                          const assignedIds = (orderItemsMap[order.id] || []).flatMap((ri) => (Array.isArray(ri.garage_ids) ? ri.garage_ids : []));
                          const customerName = String(order.shippingTo || "").split(",")[0].trim() || "Customer";
                          const handover = handoversMap[order.id];
                          return h(
                            "div",
                            { key: order.id, style: { border: "1px solid #e6e3ef", borderRadius: "12px", padding: "14px", background: "#fff" } },
                            h(
                              "div",
                              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "6px" } },
                              h(
                                "div",
                                null,
                                h("div", { style: { fontWeight: 800, fontSize: "0.95rem", color: "#18122b" } }, customerName, order.customerPhone ? ` • 📞 ${order.customerPhone}` : ""),
                                h("div", { style: { fontSize: "0.8rem", color: "#4f46e5", fontWeight: 700 } }, `Order ID: ${order.id} • ${formatDateTime(order.createdAt || order.date)}`)
                              ),
                              h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } }, h("span", { className: "sh-status-badge sh-status-confirmed" }, order.status), h("strong", null, `₹${Number(order.total || 0).toLocaleString("en-IN")}`))
                            ),
                            h("div", { style: { fontSize: "0.82rem", marginBottom: "4px" } }, h("strong", null, "Items: "), (order.items || []).map((it) => `${it.qty}x ${it.title}`).join(", ")),
                            assignedIds.length > 0 &&
                              h("div", { style: { fontSize: "0.78rem", fontWeight: 700, color: "#4f46e5", marginBottom: "6px" } }, `Unique ID(s): ${assignedIds.join(", ")}`),
                            handover && handover.status === "COLLECTED" &&
                              h(
                                "div",
                                { style: { padding: "8px 10px", borderRadius: "8px", background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontWeight: 800, fontSize: "0.8rem", marginBottom: "8px" } },
                                `✓ Order collected by ${handover.delivery_boy_name} (${handover.collected_date || ""} ${handover.collected_time || ""})`
                              ),
                            assignedIds.length > 0 &&
                              h(
                                "div",
                                { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } },
                                assignedIds.map((gid) => renderBarcodeVisual(gid))
                              )
                          );
                        })
                      )
                ),

              activeTab === "quick_scan" &&
                h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: "18px" } },
                  h(
                    "section",
                    { className: "section-card" },
                    h("h2", { className: "section-title", style: { marginTop: 0 } }, "Quick Code Lookup — Product OUT or Return IN"),
                    h("p", { style: { fontSize: "0.82rem", color: "#6b677e", marginTop: 0 } }, "When the delivery partner asks for a product or returns a unit, enter the Unique Code (e.g. SH-NK-10001) to inspect and mark OUT or IN."),
                    h(
                      "div",
                      { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" } },
                      h("input", { className: "form-input", style: { flex: 1, minWidth: "200px" }, placeholder: "Enter Unique Product Code (SH-...)", value: quickCodeInput, onChange: (e) => setQuickCodeInput(e.target.value.toUpperCase()) }),
                      h("input", { className: "form-input", style: { width: "180px" }, placeholder: "Order ID (optional)", value: quickOrderInput, onChange: (e) => setQuickOrderInput(e.target.value) }),
                      h("button", { type: "button", className: "btn-primary-cta", style: { width: "auto", background: "#7c3aed" }, onClick: () => handleQuickUnitAction("OUT") }, "Mark OUT"),
                      h("button", { type: "button", className: "btn-primary-cta", style: { width: "auto", background: "#059669" }, onClick: () => handleQuickUnitAction("IN") }, "Mark IN (Return)")
                    ),
                    quickMatchedUnit &&
                      h(
                        "div",
                        { style: { border: "1px solid #ddd6fe", background: "#f5f3ff", borderRadius: "12px", padding: "12px", fontSize: "0.83rem" } },
                        h("div", { style: { fontWeight: 700, marginBottom: "4px" } }, `${quickMatchedUnit.garage_id} — ${quickMatchedUnit.product_title}`),
                        h("div", null, `Status: `, h("strong", null, quickMatchedUnit.status), ` • District: ${quickMatchedUnit.district || incharge.district}${quickMatchedUnit.assigned_order_id ? ` • Order: ${quickMatchedUnit.assigned_order_id}` : ""}`)
                      )
                  ),
                  h(
                    "section",
                    { className: "section-card" },
                    h(
                      "div",
                      { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                      h("h2", { className: "section-title", style: { margin: 0 } }, `Products Currently OUT (${outUnitsList.length}) — Return Back IN`),
                      h("input", {
                        className: "form-input",
                        style: { width: "240px" },
                        placeholder: "Search code, product, order...",
                        value: outUnitsSearch,
                        onChange: (e) => setOutUnitsSearch(e.target.value)
                      })
                    ),
                    outUnitsList.length === 0
                      ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No products are currently OUT from this garage.")
                      : h(
                          "div",
                          { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" } },
                          outUnitsList
                            .filter((u) => {
                              const q = outUnitsSearch.trim().toLowerCase();
                              if (!q) return true;
                              return String(u.garage_id || "").toLowerCase().includes(q) || String(u.product_title || "").toLowerCase().includes(q) || String(u.assigned_order_id || "").toLowerCase().includes(q);
                            })
                            .map((u) =>
                            h(
                              "div",
                              { key: u.garage_id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", border: "1px solid #e6e3ef", borderRadius: "12px", padding: "10px 14px", background: "#fff" } },
                              h(
                                "div",
                                { style: { display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" } },
                                renderBarcodeVisual(u.garage_id),
                                h(
                                  "div",
                                  null,
                                  h("div", { style: { fontWeight: 700, fontSize: "0.88rem" } }, u.product_title),
                                  h("div", { style: { fontSize: "0.78rem", color: "#6b677e" } }, `Order: ${u.assigned_order_id || "DIRECT"} • Delivery Boy: ${u.delivery_boy_name || "Assigned"}`)
                                )
                              ),
                              h(
                                "button",
                                { type: "button", className: "btn-primary-cta", style: { width: "auto", background: "#059669", padding: "7px 14px", fontSize: "0.78rem" }, onClick: () => handleQuickUnitAction("IN", u) },
                                "Confirm Return IN"
                              )
                            )
                          )
                        )
                  )
                ),

              activeTab === "in_returns" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0, color: "#dc2626" } }, `Cancelled Products – Return Pending (${cancelledReturnOrders.length})`),
                    h("input", {
                      className: "form-input",
                      style: { width: "220px" },
                      placeholder: "Search cancelled order ID...",
                      value: cancelledSearch,
                      onChange: (e) => setCancelledSearch(e.target.value)
                    })
                  ),
                  cancelledReturnOrders.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No cancelled orders pending return to this garage.")
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" } },
                        cancelledReturnOrders
                          .filter((o) => {
                            const q = cancelledSearch.trim().toLowerCase();
                            if (!q) return true;
                            return String(o.id).toLowerCase().includes(q) || String(o.shippingTo || "").toLowerCase().includes(q);
                          })
                          .map((order) => {
                          const outIds = districtUnits.filter((u) => u.assigned_order_id === order.id && u.status === "OUT").map((u) => u.garage_id);
                          return h(
                            "div",
                            { key: order.id, style: { border: "1.5px solid #fecaca", borderRadius: "12px", padding: "14px", background: "#fef2f2" } },
                            h("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" } }, h("strong", null, order.id), h("span", { className: "sh-status-badge sh-status-cancelled" }, "CANCELLED"), h("span", { style: { fontSize: "0.8rem", fontWeight: 700 } }, `Original ID(s): ${outIds.join(", ")}`)),
                            h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" } }, outIds.map((gid) => renderBarcodeVisual(gid))),
                            h(
                              "div",
                              { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
                              h("input", { className: "form-input", style: { flex: 1, minWidth: "200px" }, placeholder: "Enter original Unique ID to verify return", value: inIdInputs[order.id] || "", onChange: (e) => setInIdInputs((prev) => ({ ...prev, [order.id]: e.target.value })) }),
                              h("button", { type: "button", className: "btn-secondary", style: { fontSize: "0.76rem" }, onClick: () => setInIdInputs((prev) => ({ ...prev, [order.id]: outIds.join(", ") })) }, "Fill Original ID"),
                              h("button", { type: "button", className: "btn-primary-cta", style: { width: "auto", background: "#059669" }, onClick: () => handleConfirmIn(order) }, "Confirm IN")
                            )
                          );
                        })
                      )
                ),

              activeTab === "inventory" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `${incharge.district} Garage Inventory (${inventoryByProduct.length} products)`),
                    h("input", { className: "form-input", style: { width: "260px" }, placeholder: "Search product or Barcode ID (SH-...)", value: searchId, onChange: (e) => { setSearchId(e.target.value); setInvPage(1); } })
                  ),
                  h(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" } },
                    inventoryByProduct
                      .slice((invPage - 1) * INV_PAGE_SIZE, invPage * INV_PAGE_SIZE)
                      .map((entry) =>
                        h(
                          "div",
                          { key: entry.productId, style: { border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px", background: "#fff" } },
                          h("div", { style: { fontWeight: 700, fontSize: "0.9rem", marginBottom: "4px" } }, entry.title),
                          h("div", { style: { fontSize: "0.8rem", color: "#6b677e", marginBottom: "8px" } }, h("span", null, "Available (IN): "), h("strong", { style: { color: entry.inUnits.length > 0 ? "#059669" : "#dc2626" } }, entry.inUnits.length), " • ", h("span", null, "Taken OUT: "), h("strong", { style: { color: "#7c3aed" } }, entry.outUnits.length), " • ", h("span", null, "Delivered: "), h("strong", null, entry.deliveredUnits.length)),
                          entry.inUnits.length === 0 && entry.outUnits.length === 0
                            ? h("div", { style: { fontSize: "0.78rem", color: "#9ca3af" } }, `No stock units added for ${incharge.district} Garage yet.`)
                            : h(
                            "div",
                            { style: { display: "flex", gap: "10px", flexWrap: "wrap" } },
                            [...entry.inUnits, ...entry.outUnits].map((u) =>
                              h(
                                "div",
                                { key: u.garage_id, style: { display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" } },
                                renderBarcodeVisual(u.garage_id),
                                h("span", { style: { fontSize: "0.7rem", fontWeight: 800, color: u.status === "IN" ? "#059669" : "#7c3aed" } }, u.status === "IN" ? "Product IN" : "Product OUT")
                              )
                            )
                          )
                        )
                      )
                  ),
                  (() => {
                    const totalPages = Math.max(1, Math.ceil(inventoryByProduct.length / INV_PAGE_SIZE));
                    if (totalPages <= 1) return null;
                    return h(
                      "div",
                      { style: { display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", flexWrap: "wrap", marginTop: "14px" } },
                      h("button", { className: "btn-secondary", disabled: invPage <= 1, onClick: () => setInvPage((p) => Math.max(1, p - 1)) }, "← Previous"),
                      Array.from({ length: totalPages }, (_, i) => i + 1).map((num) =>
                        h("button", { key: num, className: `cat-pill ${invPage === num ? "active" : ""}`, onClick: () => setInvPage(num) }, num)
                      ),
                      h("button", { className: "btn-secondary", disabled: invPage >= totalPages, onClick: () => setInvPage((p) => Math.min(totalPages, p + 1)) }, "Next →")
                    );
                  })()
                ),

              activeTab === "history" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `${incharge.district} Garage IN / OUT History (${districtTransactions.length})`),
                    h("input", {
                      className: "form-input",
                      style: { width: "240px" },
                      placeholder: "Search ID, product, order, action...",
                      value: historySearch,
                      onChange: (e) => setHistorySearch(e.target.value)
                    })
                  ),
                  districtTransactions.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No IN / OUT transactions recorded yet.")
                    : h(
                        "div",
                        { style: { overflowX: "auto", marginTop: "10px" } },
                        h(
                          "table",
                          { className: "specs-table", style: { width: "100%" } },
                          h("thead", null, h("tr", null, h("th", null, "Action"), h("th", null, "Unique ID"), h("th", null, "Product"), h("th", null, "Order ID"), h("th", null, "Incharge"), h("th", null, "Date & Time"))),
                          h(
                            "tbody",
                            null,
                            districtTransactions
                              .filter((tx) => {
                                const q = historySearch.trim().toLowerCase();
                                if (!q) return true;
                                return (
                                  String(tx.garage_id || "").toLowerCase().includes(q) ||
                                  String(tx.product_title || "").toLowerCase().includes(q) ||
                                  String(tx.order_id || "").toLowerCase().includes(q) ||
                                  String(tx.action || "").toLowerCase().includes(q)
                                );
                              })
                              .map((tx) =>
                              h(
                                "tr",
                                { key: tx.id },
                                h("td", { style: { fontWeight: 800, color: tx.action === "IN" ? "#059669" : "#7c3aed" } }, tx.action),
                                h("td", { style: { fontWeight: 700 } }, tx.garage_id),
                                h("td", null, tx.product_title),
                                h("td", null, tx.order_id || "—"),
                                h("td", null, tx.incharge_name || incharge.name),
                                h("td", null, formatDateTime(tx.action_time))
                              )
                            )
                          )
                        )
                      )
                )
            )
          )
    );
  }

  const rootEl = document.getElementById("garage-root");
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(h(GarageInchargeApp));
  } else {
    ReactDOM.render(h(GarageInchargeApp), rootEl);
  }
})();
