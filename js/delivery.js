(function () {
  const h = React.createElement;
  const { useState, useEffect, useMemo } = React;

  function formatInr(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  function getStatusBadgeClass(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("cancel")) return "sh-status-badge sh-status-cancelled";
    if (s.includes("delivered")) return "sh-status-badge sh-status-delivered";
    if (s.includes("out for delivery")) return "sh-status-badge sh-status-ofd";
    if (s.includes("collected") || s.includes("out")) return "sh-status-badge sh-status-out";
    if (s.includes("confirmed") || s.includes("processing")) return "sh-status-badge sh-status-confirmed";
    return "sh-status-badge sh-status-pending";
  }

  function formatDateTime(isoOrStr) {
    if (!isoOrStr) return "—";
    const d = new Date(isoOrStr);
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
    return isoOrStr;
  }

  function QrCameraScannerModal({ order, handover, onVerifiedCode, onClose }) {
    const [camError, setCamError] = useState("");
    const [manualCode, setManualCode] = useState("");
    const [verifying, setVerifying] = useState(false);
    const scannerRef = React.useRef(null);
    const regionId = `sh-qr-reader-${order.id}`;

    useEffect(() => {
      let cancelled = false;
      if (window.Html5Qrcode) {
        const html5Qr = new window.Html5Qrcode(regionId);
        scannerRef.current = html5Qr;
        html5Qr
          .start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 230, height: 230 } },
            async (decodedText) => {
              if (cancelled || verifying) return;
              setVerifying(true);
              try {
                await html5Qr.stop();
              } catch (e) {}
              const errMsg = await onVerifiedCode(order.id, decodedText);
              if (errMsg && !cancelled) {
                setCamError(errMsg);
                setVerifying(false);
              }
            },
            () => {}
          )
          .catch(() => {
            if (!cancelled) {
              setCamError("Mobile camera unavailable or permission denied. You can also enter the scanned QR code below.");
            }
          });
      } else {
        setCamError("QR camera library still loading. Use manual entry below if needed.");
      }
      return () => {
        cancelled = true;
        if (scannerRef.current) {
          try {
            scannerRef.current.stop().catch(() => {});
          } catch (e) {}
        }
      };
    }, [order.id]);

    async function handleManualSubmit(e) {
      e.preventDefault();
      if (!manualCode.trim()) return;
      setVerifying(true);
      setCamError("");
      const errMsg = await onVerifiedCode(order.id, manualCode);
      setVerifying(false);
      if (errMsg) setCamError(errMsg);
    }

    return h(
      "div",
      { className: "backdrop", role: "dialog", "aria-modal": "true", style: { zIndex: 9999 } },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(440px, 100%)", padding: "20px" } },
        h(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" } },
          h("h3", { style: { margin: 0, fontSize: "1.05rem", color: "#18122b" } }, `📷 Scan Product QR • ${order.id}`),
          h("button", { type: "button", className: "btn-secondary", style: { padding: "4px 10px", fontSize: "0.78rem" }, onClick: onClose }, "Close")
        ),
        h("div", { style: { fontSize: "0.8rem", color: "#6b677e", marginBottom: "10px" } }, `Garage: ${handover.garage_name} • Scan the QR code generated on the Garage Incharge's screen using your mobile camera.`),
        h("div", { id: regionId, style: { width: "100%", minHeight: "220px", borderRadius: "12px", overflow: "hidden", background: "#111827", marginBottom: "10px" } }),
        camError && h("div", { style: { color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", padding: "8px 10px", borderRadius: "8px", fontSize: "0.78rem", fontWeight: 700, marginBottom: "10px" } }, camError),
        h(
          "form",
          { onSubmit: handleManualSubmit, style: { display: "flex", gap: "8px" } },
          h("input", { className: "form-input", placeholder: "Or enter scanned QR code...", value: manualCode, onChange: (e) => setManualCode(e.target.value.toUpperCase()) }),
          h("button", { type: "submit", className: "btn-primary-cta", style: { width: "auto" }, disabled: verifying }, verifying ? "Verifying..." : "Verify")
        )
      )
    );
  }

  function DeliveryApp() {
    const { ShopHuntMark, TruckIcon, CheckCircleIcon, PackageIcon, ClockIcon, MenuIcon } = window.AMAZORA_ICONS;
    const isSupa = Boolean(window.SHOPHUNT_SUPABASE && window.SHOPHUNT_SUPABASE.isConfigured());

    const [deliveryUser, setDeliveryUser] = useState(null);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginError, setLoginError] = useState("");

    const [activeTab, setActiveTab] = useState("summary");
    const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
    const [garageSubTab, setGarageSubTab] = useState("ALL");
    const [garageHistFilter, setGarageHistFilter] = useState("ALL");
    const [newOrderAlert, setNewOrderAlert] = useState(null);
    const seenOrderIdsRef = React.useRef(null);
    const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 860 : true));
    const [expandedOrders, setExpandedOrders] = useState({});
    const [orders, setOrders] = useState([]);
    const [orderItemsMap, setOrderItemsMap] = useState({});
    const [garageUnitsMap, setGarageUnitsMap] = useState({});
    const [garageTransactions, setGarageTransactions] = useState([]);
    const [handovers, setHandovers] = useState([]);
    const [qrScanTarget, setQrScanTarget] = useState(null);
    const [loading, setLoading] = useState(false);

    const [directActionOrderId, setDirectActionOrderId] = useState("");
    const [directGarageCode, setDirectGarageCode] = useState("");
    const [directActionType, setDirectActionType] = useState("OUT");

    const [selectedOutIds, setSelectedOutIds] = useState({});
    const [scanOutInputs, setScanOutInputs] = useState({});
    const [scanInInputs, setScanInInputs] = useState({});
    const [verifyInputs, setVerifyInputs] = useState({});
    const [verifyErrors, setVerifyErrors] = useState({});
    const [actionErrors, setActionErrors] = useState({});
    const [popupAlert, setPopupAlert] = useState(null);
    const [toast, setToast] = useState(null);

    function notify(msg, isError = false) {
      setToast({ msg, isError });
      setTimeout(() => setToast(null), 4500);
    }

    function matchesPartnerDistrict(order, partner) {
      if (!partner || !partner.district) return true;
      const addr = String(order.shippingTo || "").toLowerCase();
      const aliases = Array.isArray(partner.aliases) ? partner.aliases : [partner.district.toLowerCase()];
      if (aliases.some((a) => addr.includes(a.toLowerCase()))) return true;
      if (partner.pinPrefix && addr.includes(partner.pinPrefix)) return true;
      return false;
    }

    async function loadOrders(silent = false) {
      if (!isSupa) {
        if (!silent) notify("Database is not configured!", true);
        return;
      }
      if (!silent) setLoading(true);
      const [ordRes, oiRes, guRes, txRes, hndRes] = await Promise.all([
        window.SHOPHUNT_SUPABASE.fetchAllOrders(),
        window.SHOPHUNT_SUPABASE.fetchOrderItemsMap(),
        window.SHOPHUNT_SUPABASE.fetchGarageUnits(),
        window.SHOPHUNT_SUPABASE.fetchGarageTransactions(),
        window.SHOPHUNT_SUPABASE.fetchGarageHandovers()
      ]);

      if (ordRes.ok) setOrders(ordRes.data);
      else if (ordRes.error && !silent) notify("Orders DB Error: " + ordRes.error, true);

      if (oiRes.ok) setOrderItemsMap(oiRes.data || {});
      if (txRes.ok) setGarageTransactions(txRes.data || []);
      if (hndRes.ok) setHandovers(hndRes.data || []);

      if (guRes.ok) {
        const uMap = {};
        (guRes.data || []).forEach((u) => {
          uMap[u.garage_id] = u;
        });
        setGarageUnitsMap(uMap);
      }
      if (!silent) setLoading(false);
    }

    useEffect(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const partnerEmail = params.get("partner");
        if (partnerEmail && isSupa) {
          setLoading(true);
          window.SHOPHUNT_SUPABASE.getDeliveryPartnerByEmail(partnerEmail).then((res) => {
            setLoading(false);
            if (res.ok && res.data) {
              setDeliveryUser(res.data);
            }
          });
        }
      } catch (e) {}
    }, []);

    useEffect(() => {
      if (!deliveryUser) return;
      loadOrders(false);
      const unsub = window.SHOPHUNT_SUPABASE.subscribeHandoverRealtime(() => {
        loadOrders(true);
      });
      const timer = setInterval(() => loadOrders(true), 4000);
      return () => {
        unsub();
        clearInterval(timer);
      };
    }, [deliveryUser]);

    const handoversMap = useMemo(() => {
      const m = {};
      (handovers || []).forEach((hd) => {
        m[hd.order_id] = hd;
      });
      return m;
    }, [handovers]);

    async function handleQrVerifiedCollect(orderId, scannedCode) {
      const res = await window.SHOPHUNT_SUPABASE.verifyQrAndCollectHandover({
        orderId,
        scannedCode,
        deliveryBoy: deliveryUser
      });
      if (!res.ok) {
        notify(res.error || "QR verification failed", true);
        return res.error || "QR verification failed";
      }
      setQrScanTarget(null);
      setPopupAlert({
        icon: "✓",
        title: "Valid QR Code – Product ID Verified",
        message: `Order collected from ${res.garageName} on ${res.collectedDate} at ${res.collectedTime}.`,
        emerald: true
      });
      await loadOrders(true);
      return null;
    }

    // Strictly only this delivery partner's district orders
    const myDistrictOrders = useMemo(() => {
      if (!deliveryUser) return [];
      return orders.filter((o) => matchesPartnerDistrict(o, deliveryUser));
    }, [orders, deliveryUser]);

    useEffect(() => {
      if (!deliveryUser || myDistrictOrders.length === 0) return;
      const currentIds = new Set(myDistrictOrders.map((o) => o.id));
      if (seenOrderIdsRef.current === null) {
        seenOrderIdsRef.current = currentIds;
        return;
      }
      const brandNew = myDistrictOrders.filter((o) => !seenOrderIdsRef.current.has(o.id));
      if (brandNew.length > 0) {
        setNewOrderAlert(brandNew);
      }
      seenOrderIdsRef.current = currentIds;
    }, [myDistrictOrders, deliveryUser]);

    const statusCounts = useMemo(() => {
      const counts = { ALL: myDistrictOrders.length, PENDING: 0, TAKEN: 0, OFD: 0, DELIVERED: 0, CANCELLED: 0 };
      myDistrictOrders.forEach((o) => {
        const s = String(o.status || "").toLowerCase();
        if (s.includes("cancel")) counts.CANCELLED++;
        else if (s.includes("delivered")) counts.DELIVERED++;
        else if (s.includes("out for delivery")) counts.OFD++;
        else if (s.includes("collected")) counts.TAKEN++;
        else counts.PENDING++;
      });
      return counts;
    }, [myDistrictOrders]);

    const visibleDistrictOrders = useMemo(() => {
      if (orderStatusFilter === "ALL") return myDistrictOrders;
      return myDistrictOrders.filter((o) => {
        const s = String(o.status || "").toLowerCase();
        if (orderStatusFilter === "CANCELLED") return s.includes("cancel");
        if (orderStatusFilter === "DELIVERED") return s.includes("delivered");
        if (orderStatusFilter === "OFD") return s.includes("out for delivery");
        if (orderStatusFilter === "TAKEN") return s.includes("collected");
        if (orderStatusFilter === "PENDING") return !s.includes("cancel") && !s.includes("delivered") && !s.includes("out for delivery") && !s.includes("collected");
        return true;
      });
    }, [myDistrictOrders, orderStatusFilter]);

    const myDistrictOrderIdSet = useMemo(
      () => new Set(myDistrictOrders.map((o) => o.id)),
      [myDistrictOrders]
    );

    // Strictly only this delivery partner's own IN/OUT transactions (or his district's orders)
    const myTransactions = useMemo(() => {
      if (!deliveryUser) return [];
      return garageTransactions.filter(
        (tx) =>
          tx.delivery_boy_id === deliveryUser.id ||
          tx.delivery_boy_name === deliveryUser.name ||
          (tx.order_id && myDistrictOrderIdSet.has(tx.order_id))
      );
    }, [garageTransactions, deliveryUser, myDistrictOrderIdSet]);

    // Recent deliveries completed by this delivery guy
    const myRecentDeliveries = useMemo(() => {
      if (!deliveryUser) return [];
      return myDistrictOrders.filter(
        (o) =>
          o.status === "Delivered" &&
          (!o.deliveredBy || o.deliveredBy === deliveryUser.name)
      );
    }, [myDistrictOrders, deliveryUser]);

    const myInCount = useMemo(
      () => myTransactions.filter((t) => t.action === "IN").length,
      [myTransactions]
    );
    const myOutCount = useMemo(
      () => myTransactions.filter((t) => t.action === "OUT").length,
      [myTransactions]
    );
    const myPendingProductCount = useMemo(
      () =>
        myDistrictOrders
          .filter((o) => o.status !== "Delivered" && o.status !== "Cancelled")
          .reduce((sum, o) => sum + (o.items || []).reduce((s, it) => s + Number(it.qty || 1), 0), 0),
      [myDistrictOrders]
    );

    async function handleLogin(e) {
      e.preventDefault();
      setLoginError("");
      if (!isSupa) {
        setLoginError("Database is not configured.");
        return;
      }
      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.authenticateStaff(email, password);
      setLoading(false);
      if (!res.ok || !res.data || res.data.role !== "delivery") {
        setLoginError("Invalid delivery partner credentials.");
        return;
      }
      setDeliveryUser(res.data);
    }

    function handleLogout() {
      setDeliveryUser(null);
    }

    function setOrderField(orderId, field, value) {
      setVerifyInputs((prev) => ({
        ...prev,
        [orderId]: { ...(prev[orderId] || {}), [field]: value }
      }));
      setVerifyErrors((prev) => ({ ...prev, [orderId]: "" }));
    }

    function toggleSelectOutId(orderId, gid) {
      setSelectedOutIds((prev) => {
        const curr = prev[orderId] || [];
        const next = curr.includes(gid) ? curr.filter((x) => x !== gid) : [...curr, gid];
        return { ...prev, [orderId]: next };
      });
      setActionErrors((prev) => ({ ...prev, [orderId]: "" }));
    }

    function getOrderAssignedGarageIds(order) {
      const relItems = orderItemsMap[order.id] || [];
      const fromItems = relItems.flatMap((ri) => (Array.isArray(ri.garage_ids) ? ri.garage_ids : []));
      if (fromItems.length > 0) return fromItems;
      return Object.values(garageUnitsMap)
        .filter((u) => u.assigned_order_id === order.id)
        .map((u) => u.garage_id);
    }

    async function handleConfirmOut(order) {
      const selected = selectedOutIds[order.id] || [];
      const scanned = (scanOutInputs[order.id] || "")
        .split(/[\s,]+/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      const combined = Array.from(new Set([...selected, ...scanned]));

      if (combined.length === 0) {
        setActionErrors((prev) => ({
          ...prev,
          [order.id]: "Select or enter the unique Garage ID(s) to confirm OUT."
        }));
        return;
      }

      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.deliveryOutGarageUnits({
        orderId: order.id,
        garageIds: combined,
        deliveryBoy: deliveryUser
      });
      setLoading(false);

      if (!res.ok) {
        setActionErrors((prev) => ({ ...prev, [order.id]: res.error || "OUT failed" }));
        return;
      }

      setSelectedOutIds((prev) => ({ ...prev, [order.id]: [] }));
      setScanOutInputs((prev) => ({ ...prev, [order.id]: "" }));
      notify(`Marked ${res.count} unit(s) as OUT for Order ${order.id}!`);
      await loadOrders();
    }

    async function handleConfirmInReturn(order) {
      const raw = (scanInInputs[order.id] || "")
        .split(/[\s,]+/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

      if (raw.length === 0) {
        setActionErrors((prev) => ({
          ...prev,
          [order.id]: "Enter the original unique Garage ID(s) to return to garage."
        }));
        return;
      }

      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.deliveryInGarageUnits({
        orderId: order.id,
        garageIds: raw,
        deliveryBoy: deliveryUser
      });
      setLoading(false);

      if (!res.ok) {
        setActionErrors((prev) => ({ ...prev, [order.id]: res.error || "IN return failed" }));
        return;
      }

      setScanInInputs((prev) => ({ ...prev, [order.id]: "" }));
      notify(`Returned ${res.count} unit(s) to Garage (IN) with original ID(s)!`);
      await loadOrders();
    }

    async function handleDirectUniqueCodeSubmit(e) {
      e.preventDefault();
      const code = directGarageCode.trim().toUpperCase();
      if (!code) return;

      const unit = garageUnitsMap[code];
      if (!unit) {
        notify(`Unique Garage ID "${code}" not found in database.`, true);
        return;
      }

      // District isolation: block acting on another district's assigned order/unit
      if (unit.assigned_order_id && !myDistrictOrderIdSet.has(unit.assigned_order_id)) {
        notify(`Access denied: ${code} belongs to another district's order (${unit.assigned_order_id}).`, true);
        return;
      }
      if (directActionType === "IN" && unit.delivery_boy_id && unit.delivery_boy_id !== deliveryUser.id) {
        notify(`Access denied: ${code} was taken OUT by ${unit.delivery_boy_name || "another delivery partner"}.`, true);
        return;
      }

      const targetOrderId = directActionOrderId.trim() || unit.assigned_order_id || "DIRECT";

      setLoading(true);
      const res =
        directActionType === "OUT"
          ? await window.SHOPHUNT_SUPABASE.deliveryOutGarageUnits({
              orderId: targetOrderId,
              garageIds: [code],
              deliveryBoy: deliveryUser
            })
          : await window.SHOPHUNT_SUPABASE.deliveryInGarageUnits({
              orderId: targetOrderId,
              garageIds: [code],
              deliveryBoy: deliveryUser
            });
      setLoading(false);

      if (!res.ok) {
        notify(res.error || "Garage transaction failed", true);
        return;
      }

      setDirectGarageCode("");
      setDirectActionOrderId("");
      notify(`${directActionType} recorded for Unique Code ${code}!`);
      await loadOrders();
    }

    async function handleMarkCollectedFromGarage(order) {
      setLoading(true);
      const assignedIds = getOrderAssignedGarageIds(order);
      const inIds = assignedIds.filter((gid) => !garageUnitsMap[gid] || garageUnitsMap[gid].status === "IN");
      if (inIds.length > 0) {
        const res = await window.SHOPHUNT_SUPABASE.deliveryOutGarageUnits({
          orderId: order.id,
          garageIds: inIds,
          deliveryBoy: deliveryUser
        });
        setLoading(false);
        if (!res.ok) {
          notify(res.error || "Could not mark Product Taken from Garage", true);
          return;
        }
        notify(`Order ${order.id} marked "Product Taken from Garage"! Customer tracking updated.`);
        await loadOrders();
        return;
      }

      const nowIso = new Date().toISOString();
      const prevHist = Array.isArray(order.statusHistory) ? order.statusHistory : [];
      const res = await window.SHOPHUNT_SUPABASE.updateOrderStatus(order.id, {
        status: "Product Collected from Garage",
        deliveredBy: deliveryUser.name,
        statusHistory: [
          ...prevHist,
          {
            stage: "Product Collected from Garage",
            time: nowIso,
            note: `Collected from ${deliveryUser.district} Garage by ${deliveryUser.name}`
          }
        ]
      });
      setLoading(false);
      if (!res.ok) {
        notify(res.error || "Could not update order status", true);
        return;
      }
      notify(`Order ${order.id} marked "Product Taken from Garage"! Customer tracking updated.`);
      await loadOrders();
    }

    async function handleMarkOutForDelivery(order) {
      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.markOutForDeliveryWithOtp(order.id, deliveryUser);
      setLoading(false);
      if (!res.ok) {
        notify(res.error || "Could not mark Out for Delivery", true);
        return;
      }
      setPopupAlert({
        icon: "🚚",
        title: "Order Out for Delivery!",
        message: `Order ${order.id} is now Out for Delivery. The OTP is visible on the customer's My Orders page.`
      });
      await loadOrders();
    }

    async function handleVerifyDelivery(order) {
      const entry = verifyInputs[order.id] || {};
      const enteredPhone = (entry.phone || order.customerPhone || "").trim();
      const enteredOtp = (entry.otp || "").trim();

      if (!enteredOtp) {
        setVerifyErrors((prev) => ({
          ...prev,
          [order.id]: "Enter the Customer's Delivery OTP."
        }));
        return;
      }

      setLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.confirmDeliveryByPartner(
        order.id,
        enteredOtp,
        enteredPhone,
        deliveryUser
      );
      setLoading(false);

      if (!res.ok) {
        setVerifyErrors((prev) => ({
          ...prev,
          [order.id]: res.error || "Invalid OTP. Please try again."
        }));
        return;
      }

      setPopupAlert({
        icon: "🎉",
        title: "Order Delivered!",
        message: `OTP successfully matched! Order ${order.id} is Delivered and OTP has been erased.`,
        emerald: true
      });
      await loadOrders();
    }

    return h(
      "div",
      { style: { minHeight: "100vh", background: "#f7f5fc", paddingBottom: "48px" } },
      loading &&
        h(
          "div",
          { className: "sh-loader-overlay", role: "status", "aria-live": "polite" },
          h(
            "div",
            { className: "sh-loader-card" },
            h("div", { className: "sh-spinner" }),
            h("div", { className: "sh-loader-text" }, "Syncing your district orders & Garage data...")
          )
        ),
      h(
        "header",
        { className: "site-header", style: { position: "sticky", top: 0, zIndex: 20 } },
        h(
          "div",
          { className: "navbar-main", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "8px" } },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: "10px" } },
            deliveryUser &&
              h(
                "button",
                {
                  type: "button",
                  className: "dash-hamburger-btn",
                  "aria-label": "Toggle navigation menu",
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
                alt: "ShopHunt Delivery",
                style: { height: "32px", width: "auto", objectFit: "contain", borderRadius: "6px" },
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
                h("span", { className: "brand-wordmark" }, "Shop", h("span", null, "Hunt Delivery"))
              )
            )
          ),
          h(
            "div",
            { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
            deliveryUser &&
              h(
                "span",
                { style: { fontSize: "0.82rem", fontWeight: 700, color: "#059669" } },
                `${deliveryUser.name} • ${deliveryUser.hub}`
              ),
            deliveryUser &&
              h(
                "button",
                { className: "btn-secondary", style: { fontSize: "0.78rem" }, onClick: loadOrders },
                loading ? "Refreshing..." : "Refresh"
              ),
            deliveryUser &&
              h(
                "button",
                { className: "btn-secondary", style: { fontSize: "0.78rem" }, onClick: handleLogout },
                "Logout"
              ),
            h(
              "a",
              { href: "./index.html", className: "btn-secondary", style: { textDecoration: "none", fontSize: "0.78rem" } },
              "← Storefront"
            )
          )
        )
      ),

      !deliveryUser
        ? h(
            "main",
            { className: "page-container", style: { marginTop: "32px" } },
            toast &&
              h(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    background: toast.isError ? "#fef2f2" : "#ecfdf5",
                    border: `1px solid ${toast.isError ? "#fecaca" : "#a7f3d0"}`,
                    color: toast.isError ? "#b91c1c" : "#065f46",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    marginBottom: "16px",
                    fontWeight: 600
                  }
                },
                h(CheckCircleIcon, { size: 16 }),
                toast.msg
              ),
            h(
              "section",
              { className: "section-card", style: { maxWidth: "440px", margin: "24px auto", padding: "24px" } },
              h("h2", { className: "section-title", style: { marginTop: 0 } }, h(TruckIcon, { size: 20 }), " Delivery Partner Sign In"),
              h(
                "form",
                { onSubmit: handleLogin },
                h("label", { className: "field-label" }, "Email"),
                h("input", { className: "form-input", style: { marginBottom: "10px" }, type: "email", required: true, placeholder: "Enter delivery email", value: email, onChange: (e) => setEmail(e.target.value) }),
                h("label", { className: "field-label" }, "Password"),
                h("input", { className: "form-input", style: { marginBottom: "12px" }, type: "password", required: true, placeholder: "Enter password", value: password, onChange: (e) => setPassword(e.target.value) }),
                loginError && h("div", { style: { color: "#e11d48", fontSize: "0.8rem", marginBottom: "8px" } }, loginError),
                h("button", { type: "submit", className: "btn-primary-cta" }, "Sign In")
              )
            )
          )
        : h(
            "div",
            { className: `dash-layout ${sidebarOpen ? "" : "sidebar-collapsed"}` },
            // LEFT SIDEBAR
            h(
              "aside",
              { className: `dash-sidebar ${sidebarOpen ? "mobile-open" : ""}`, "aria-label": "Delivery Navigation" },
              h(
                "div",
                { className: "dash-sidebar-profile" },
                h("div", { style: { fontWeight: 800, fontSize: "0.9rem", color: "#1e1b4b" } }, deliveryUser.name),
                h("div", { style: { fontSize: "0.76rem", color: "#059669", fontWeight: 700, marginTop: "2px" } }, `${deliveryUser.district} District • ${deliveryUser.hub}`),
                h("div", { style: { fontSize: "0.73rem", color: "#6b677e", marginTop: "2px" } }, `PIN: ${deliveryUser.pinPrefix}xxx • ${deliveryUser.phone || ""}`)
              ),
              h(
                "button",
                {
                  className: `dash-nav-btn ${activeTab === "summary" ? "active" : ""}`,
                  onClick: () => {
                    setActiveTab("summary");
                    if (window.innerWidth <= 860) setSidebarOpen(false);
                  }
                },
                h("span", { className: "dash-nav-left" }, h(CheckCircleIcon, { size: 15 }), "Summary"),
                h("span", { className: "dash-nav-count" }, myDistrictOrders.length)
              ),
              h(
                "button",
                {
                  className: `dash-nav-btn ${activeTab === "orders" ? "active" : ""}`,
                  onClick: () => {
                    setActiveTab("orders");
                    if (window.innerWidth <= 860) setSidebarOpen(false);
                  }
                },
                h("span", { className: "dash-nav-left" }, h(PackageIcon, { size: 15 }), "My District Orders"),
                h("span", { className: "dash-nav-count" }, myDistrictOrders.length)
              ),
              h(
                "button",
                {
                  className: `dash-nav-btn ${activeTab === "garage" ? "active" : ""}`,
                  onClick: () => {
                    setActiveTab("garage");
                    if (window.innerWidth <= 860) setSidebarOpen(false);
                  }
                },
                h("span", { className: "dash-nav-left" }, h(TruckIcon, { size: 15 }), "Garage Pickups / Returns"),
                h("span", { className: "dash-nav-count" }, `${statusCounts.PENDING + statusCounts.CANCELLED}`)
              ),
              h(
                "button",
                {
                  className: `dash-nav-btn ${activeTab === "history" ? "active" : ""}`,
                  onClick: () => {
                    setActiveTab("history");
                    if (window.innerWidth <= 860) setSidebarOpen(false);
                  }
                },
                h("span", { className: "dash-nav-left" }, h(CheckCircleIcon, { size: 15 }), "My Deliveries"),
                h("span", { className: "dash-nav-count" }, myRecentDeliveries.length)
              )
            ),

            // MAIN CONTENT
            h(
              "main",
              { className: "dash-content" },
              qrScanTarget &&
                h(QrCameraScannerModal, {
                  order: qrScanTarget.order,
                  handover: qrScanTarget.handover,
                  onVerifiedCode: handleQrVerifiedCollect,
                  onClose: () => setQrScanTarget(null)
                }),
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
              newOrderAlert &&
                newOrderAlert.length > 0 &&
                h(
                  "div",
                  { className: "backdrop", role: "alertdialog", "aria-modal": "true", style: { zIndex: 9999 } },
                  h(
                    "div",
                    { className: "modal-card compact", style: { width: "min(440px, 100%)", padding: "22px", border: "2px solid #db2777" } },
                    h("div", { style: { fontSize: "0.74rem", fontWeight: 800, color: "#db2777", letterSpacing: "0.06em", textTransform: "uppercase" } }, "🔔 IMPORTANT • NEW ORDER ALERT"),
                    h("h3", { style: { margin: "6px 0 8px", fontSize: "1.15rem", color: "#18122b" } }, `${newOrderAlert.length} New Order${newOrderAlert.length > 1 ? "s" : ""} Assigned to ${deliveryUser.district}!`),
                    h(
                      "div",
                      { style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" } },
                      newOrderAlert.map((no) =>
                        h(
                          "div",
                          { key: no.id, style: { padding: "10px 12px", borderRadius: "10px", background: "#fdf2f8", border: "1px solid #fbcfe8", fontSize: "0.84rem" } },
                          h("div", { style: { fontWeight: 800 } }, `${no.id} • ${formatInr(no.total)}`),
                          h("div", { style: { color: "#6b677e", fontSize: "0.78rem", marginTop: "2px" } }, no.shippingTo)
                        )
                      )
                    ),
                    h(
                      "div",
                      { style: { display: "flex", gap: "8px" } },
                      h(
                        "button",
                        {
                          type: "button",
                          className: "btn-primary-cta",
                          onClick: () => {
                            setOrderStatusFilter("PENDING");
                            setActiveTab("orders");
                            setNewOrderAlert(null);
                          }
                        },
                        "View New Order(s)"
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "btn-secondary",
                          onClick: () => setNewOrderAlert(null)
                        },
                        "Dismiss"
                      )
                    )
                  )
                ),
              toast &&
                h(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      background: toast.isError ? "#fef2f2" : "#ecfdf5",
                      border: `1px solid ${toast.isError ? "#fecaca" : "#a7f3d0"}`,
                      color: toast.isError ? "#b91c1c" : "#065f46",
                      padding: "10px 14px",
                      borderRadius: "12px",
                      marginBottom: "16px",
                      fontWeight: 600
                    }
                  },
                  h(CheckCircleIcon, { size: 16 }),
                  toast.msg
                ),

              // TAB 0: SIMPLE SUMMARY PAGE (Default on Login)
              activeTab === "summary" &&
                h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: "16px" } },
                  h(
                    "section",
                    { className: "section-card" },
                    h("h2", { className: "section-title", style: { marginTop: 0, marginBottom: "4px" } }, `Welcome, ${deliveryUser.name}`),
                    h("p", { style: { fontSize: "0.84rem", color: "#6b677e", marginTop: 0, marginBottom: "14px" } }, `${deliveryUser.district} District • ${deliveryUser.hub}`),
                    h(
                      "div",
                      { className: "dash-stat-grid", style: { marginBottom: 0 } },
                      [
                        ["PENDING", "New / Pending", statusCounts.PENDING, "#4f46e5"],
                        ["TAKEN", "Taken from Garage", statusCounts.TAKEN, "#7c3aed"],
                        ["OFD", "Out for Delivery", statusCounts.OFD, "#db2777"],
                        ["DELIVERED", "Delivered", statusCounts.DELIVERED, "#059669"],
                        ["CANCELLED", "Cancelled", statusCounts.CANCELLED, "#dc2626"]
                      ].map(([key, label, count, color]) =>
                        h(
                          "button",
                          {
                            key,
                            type: "button",
                            className: "dash-stat-card",
                            style: { textAlign: "left", cursor: "pointer" },
                            onClick: () => {
                              setOrderStatusFilter(key);
                              setActiveTab("orders");
                            }
                          },
                          h("div", { className: "dash-stat-label" }, label),
                          h("div", { className: "dash-stat-val", style: { color } }, count)
                        )
                      )
                    )
                  ),
                  h(
                    "section",
                    { className: "section-card" },
                    h(
                      "div",
                      { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" } },
                      h("h3", { className: "section-title", style: { margin: 0, fontSize: "1rem" } }, "Active District Orders"),
                      h(
                        "button",
                        { type: "button", className: "btn-primary-cta", style: { width: "auto", padding: "8px 14px", fontSize: "0.8rem" }, onClick: () => setActiveTab("orders") },
                        "Open All Orders →"
                      )
                    ),
                    myDistrictOrders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length === 0
                      ? h("p", { style: { fontSize: "0.84rem", color: "#6b677e", margin: 0 } }, "No active pending orders right now.")
                      : h(
                          "div",
                          { style: { display: "flex", flexDirection: "column", gap: "10px" } },
                          myDistrictOrders
                            .filter((o) => o.status !== "Delivered" && o.status !== "Cancelled")
                            .slice(0, 6)
                            .map((o, idx) => {
                              const firstItem = (o.items || [])[0];
                              const extraCount = Math.max(0, (o.items || []).length - 1);
                              return h(
                                "div",
                                {
                                  key: o.id,
                                  style: {
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: "8px",
                                    padding: "10px 12px",
                                    borderRadius: "12px",
                                    border: "1px solid #e6e3ef",
                                    background: "#fff"
                                  }
                                },
                                h(
                                  "div",
                                  { style: { display: "flex", alignItems: "center", gap: "10px" } },
                                  h("span", { style: { width: "26px", height: "26px", borderRadius: "999px", background: "#eef2ff", color: "#4f46e5", fontWeight: 800, fontSize: "0.8rem", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, idx + 1),
                                  h(
                                    "div",
                                    null,
                                    h("div", { style: { fontWeight: 700, fontSize: "0.86rem" } }, `${o.id} • ${formatInr(o.total)}`),
                                    h("div", { style: { fontSize: "0.78rem", color: "#6b677e", marginTop: "2px" } }, firstItem ? `${firstItem.qty}x ${firstItem.title}${extraCount > 0 ? ` (+${extraCount} more)` : ""}` : "Order Items")
                                  )
                                ),
                                h(
                                  "div",
                                  { style: { display: "flex", alignItems: "center", gap: "8px" } },
                                  h("span", { className: getStatusBadgeClass(o.status) }, o.status),
                                  h(
                                    "button",
                                    {
                                      type: "button",
                                      className: "btn-secondary",
                                      style: { fontSize: "0.76rem", padding: "5px 10px" },
                                      onClick: () => {
                                        setExpandedOrders((prev) => ({ ...prev, [o.id]: true }));
                                        setActiveTab("orders");
                                      }
                                    },
                                    "Details"
                                  )
                                )
                              );
                            })
                        )
                  )
                ),

              // TAB 1: MY DISTRICT ORDERS & OTP (Simple Card + Expandable Dropdown for Full Details)
              activeTab === "orders" &&
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h(
                      "div",
                      null,
                      h("h2", { className: "section-title", style: { margin: 0 } }, `${deliveryUser.district} Orders (${visibleDistrictOrders.length})`),
                      h("div", { style: { fontSize: "0.78rem", color: "#6b677e", marginTop: "3px" } }, "Tap any status below to filter, or tap 'View Full Details' on an order.")
                    ),
                    h(
                      "div",
                      { style: { display: "flex", gap: "6px", flexWrap: "wrap" } },
                      [
                        ["ALL", `All (${statusCounts.ALL})`],
                        ["PENDING", `Pending (${statusCounts.PENDING})`],
                        ["TAKEN", `Taken from Garage (${statusCounts.TAKEN})`],
                        ["OFD", `Out for Delivery (${statusCounts.OFD})`],
                        ["DELIVERED", `Delivered (${statusCounts.DELIVERED})`],
                        ["CANCELLED", `Cancelled (${statusCounts.CANCELLED})`]
                      ].map(([key, lbl]) =>
                        h(
                          "button",
                          {
                            key,
                            type: "button",
                            className: `cat-pill ${orderStatusFilter === key ? "active" : ""}`,
                            onClick: () => setOrderStatusFilter(key)
                          },
                          lbl
                        )
                      )
                    )
                  ),
                  visibleDistrictOrders.length === 0
                    ? h(
                        "div",
                        { className: "empty-state", style: { marginTop: "12px" } },
                        h("h3", null, `No orders found for ${deliveryUser.district}`),
                        h("p", null, "Orders matching this status will appear here automatically.")
                      )
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "18px", marginTop: "16px" } },
                        visibleDistrictOrders.map((order, idx) => {
                          const isDelivered = order.status === "Delivered";
                          const isCancelled = order.status === "Cancelled";
                          const isCollected = String(order.status || "").toLowerCase().includes("collected");
                          const entry = verifyInputs[order.id] || {};
                          const err = verifyErrors[order.id];
                          const isExpanded = Boolean(expandedOrders[order.id]);

                          const assignedIds = getOrderAssignedGarageIds(order);
                          const inUnits = assignedIds.filter((gid) => !garageUnitsMap[gid] || garageUnitsMap[gid].status === "IN");
                          const outUnits = assignedIds.filter((gid) => garageUnitsMap[gid] && garageUnitsMap[gid].status === "OUT");
                          const customerName = String(order.shippingTo || "").split(",")[0].trim() || "Customer";

                          return h(
                            "div",
                            {
                              key: order.id,
                              style: {
                                border: isCancelled ? "1.5px solid #fecdd3" : "1px solid #e6e3ef",
                                borderRadius: "16px",
                                padding: "18px 20px",
                                background: "#fff",
                                boxShadow: "0 2px 8px rgba(24, 18, 43, 0.04)"
                              }
                            },
                            // 1st: Customer Name & Phone Number, Status
                            h(
                              "div",
                              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "8px" } },
                              h(
                                "div",
                                { style: { display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" } },
                                h("span", { style: { width: "28px", height: "28px", borderRadius: "999px", background: "linear-gradient(135deg, #4f46e5 0%, #db2777 100%)", color: "#fff", fontWeight: 800, fontSize: "0.84rem", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, idx + 1),
                                h(
                                  "div",
                                  null,
                                  h("div", { style: { fontWeight: 800, fontSize: "1rem", color: "#18122b" } }, customerName),
                                  h("div", { style: { fontSize: "0.82rem", color: "#059669", fontWeight: 700 } }, `📞 ${order.customerPhone || "N/A"}`)
                                )
                              ),
                              h("span", { className: getStatusBadgeClass(order.status) }, isCancelled ? "CANCELLED" : order.status)
                            ),

                            // 2nd: Order ID, Ordered Items & Unique IDs + Map / Full Details
                            h(
                              "div",
                              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px", paddingTop: "8px", borderTop: "1px solid #f4f2fa" } },
                              h(
                                "div",
                                { style: { fontSize: "0.84rem", color: "#373052" } },
                                h("div", { style: { marginBottom: "3px" } }, h("strong", null, `Order ID: ${order.id}`), " • ", h("strong", { style: { color: "#4f46e5" } }, formatInr(order.total))),
                                h("div", null, (order.items || []).map((it) => `${it.qty}x ${it.title}`).join(", ")),
                                assignedIds.length > 0 &&
                                  h("div", { style: { fontSize: "0.76rem", color: "#4f46e5", fontWeight: 700, marginTop: "3px" } }, `Unique ID(s): ${assignedIds.join(", ")}`)
                              ),
                              h(
                                "div",
                                { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
                                h(
                                  "a",
                                  {
                                    href:
                                      order.mapUrl ||
                                      (order.customerLat && order.customerLng
                                        ? `https://www.google.com/maps/search/?api=1&query=${order.customerLat},${order.customerLng}`
                                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.shippingTo || "")}`),
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    className: "btn-secondary",
                                    style: {
                                      textDecoration: "none",
                                      fontSize: "0.76rem",
                                      padding: "6px 11px",
                                      color: "#059669",
                                      borderColor: "#a7f3d0",
                                      background: "#ecfdf5",
                                      fontWeight: 700
                                    }
                                  },
                                  "📍 Open in Google Maps"
                                ),
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    className: "sh-dropdown-btn",
                                    onClick: () => setExpandedOrders((prev) => ({ ...prev, [order.id]: !prev[order.id] }))
                                  },
                                  isExpanded ? "▲ Hide Full Details" : "▼ View Full Details"
                                )
                              )
                            ),

                            // Garage-to-Delivery Handover Status / QR Scanner
                            (() => {
                              const handover = handoversMap[order.id];
                              if (!handover) return null;
                              const isAssignedToMe = !handover.delivery_boy_id || handover.delivery_boy_id === deliveryUser.id;
                              if (handover.status === "COLLECTED") {
                                return h(
                                  "div",
                                  { style: { marginBottom: "10px", padding: "9px 12px", borderRadius: "10px", background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontSize: "0.82rem", fontWeight: 800 } },
                                  `✓ Order collected from ${handover.garage_name}${handover.collected_date ? ` • ${handover.collected_date} ${handover.collected_time || ""}` : ""}`
                                );
                              }
                              if (handover.status === "PENDING_SCAN" && isAssignedToMe && !isCancelled && !isDelivered) {
                                return h(
                                  "div",
                                  { style: { marginBottom: "10px", padding: "10px 12px", borderRadius: "10px", background: "#fdf2f8", border: "1.5px solid #fbcfe8", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
                                  h("div", { style: { fontSize: "0.8rem", fontWeight: 700, color: "#9d174d" } }, `📦 Product ready at ${handover.garage_name} — Scan physical QR code to collect`),
                                  h(
                                    "button",
                                    {
                                      type: "button",
                                      className: "btn-primary-cta",
                                      style: { width: "auto", background: "#db2777", padding: "7px 14px", fontSize: "0.8rem" },
                                      onClick: () => setQrScanTarget({ order, handover })
                                    },
                                    "📷 Scan Product QR Code"
                                  )
                                );
                              }
                              return null;
                            })(),

                            // Action Buttons (Simple & Clear)
                            !isDelivered &&
                              !isCancelled &&
                              order.status !== "Out for Delivery" &&
                              h(
                                "div",
                                { style: { display: "flex", gap: "10px", flexWrap: "wrap", paddingTop: "10px", borderTop: "1px solid #f1eff8" } },
                                !isCollected &&
                                  outUnits.length === 0 &&
                                  h(
                                    "button",
                                    {
                                      type: "button",
                                      className: "btn-primary-cta",
                                      style: { width: "auto", background: "#7c3aed", padding: "8px 14px", fontSize: "0.8rem" },
                                      onClick: () => handleMarkCollectedFromGarage(order)
                                    },
                                    "Product Taken from Garage"
                                  ),
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    className: "btn-primary-cta",
                                    style: { width: "auto", background: "#db2777", padding: "8px 14px", fontSize: "0.8rem" },
                                    onClick: () => handleMarkOutForDelivery(order)
                                  },
                                  "Mark Out for Delivery"
                                )
                              ),

                            !isDelivered &&
                              !isCancelled &&
                              order.status === "Out for Delivery" &&
                              h(
                                "div",
                                { style: { marginTop: "10px", padding: "10px", background: "#faf9fd", borderRadius: "10px", border: "1px solid #efedf6" } },
                                h("div", { style: { fontSize: "0.78rem", fontWeight: 700, marginBottom: "8px" } }, "Ask Customer for Delivery OTP & Enter Below:"),
                                h(
                                  "div",
                                  { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
                                  h("input", {
                                    className: "form-input",
                                    style: { width: "160px" },
                                    placeholder: "Enter 6-digit OTP",
                                    value: entry.otp || "",
                                    onChange: (e) => setOrderField(order.id, "otp", e.target.value.replace(/\D/g, "").slice(0, 6))
                                  }),
                                  h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: () => handleVerifyDelivery(order) }, "Verify OTP & Deliver")
                                ),
                                err && h("div", { style: { color: "#e11d48", fontSize: "0.78rem", marginTop: "6px", fontWeight: 600 } }, err)
                              ),

                            // Elaborate Details Dropdown Box (Only shown when expanded)
                            isExpanded &&
                              h(
                                "div",
                                { className: "sh-order-details-box" },
                                h("div", { style: { marginBottom: "6px" } }, h("strong", null, "Order Date: "), formatDateTime(order.createdAt || order.date)),
                                h("div", { style: { marginBottom: "6px" } }, h("strong", null, "Customer Phone: "), order.customerPhone || "N/A"),
                                h("div", { style: { marginBottom: "8px" } }, h("strong", null, "Full Address: "), order.shippingTo),
                                h("div", { style: { fontWeight: 700, marginBottom: "6px" } }, "Full Products & Unique Garage IDs:"),
                                (order.items || []).map((it, idx) => {
                                  const relItem = (orderItemsMap[order.id] || []).find((ri) => ri.product_id === it.productId);
                                  const gids = (relItem && Array.isArray(relItem.garage_ids) && relItem.garage_ids) || [];
                                  return h(
                                    "div",
                                    { key: idx, style: { marginBottom: "6px", paddingBottom: "6px", borderBottom: "1px dashed #e2e8f0" } },
                                    h("div", null, h("strong", null, `${it.qty}x `), `${it.title} (${it.colorName}) — ${formatInr(it.price * it.qty)}`),
                                    gids.length > 0 &&
                                      h(
                                        "div",
                                        { style: { display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" } },
                                        gids.map((gid) => {
                                          const u = garageUnitsMap[gid];
                                          const st = u ? u.status : "IN";
                                          return h(
                                            "span",
                                            {
                                              key: gid,
                                              style: {
                                                fontSize: "0.72rem",
                                                fontWeight: 700,
                                                padding: "2px 8px",
                                                borderRadius: "6px",
                                                background: st === "OUT" ? "#fff7ed" : st === "DELIVERED" ? "#ecfdf5" : "#eef2ff",
                                                color: st === "OUT" ? "#c2410c" : st === "DELIVERED" ? "#059669" : "#3730a3",
                                                border: "1px solid #e2e8f0"
                                              }
                                            },
                                            `${gid} [${st}]`
                                          );
                                        })
                                      )
                                  );
                                }),
                                !isCancelled &&
                                  !isDelivered &&
                                  inUnits.length > 0 &&
                                  h(
                                    "div",
                                    { style: { marginTop: "8px", padding: "8px 10px", background: "#fff7ed", borderRadius: "8px", border: "1px solid #fed7aa", fontSize: "0.78rem", color: "#9a3412" } },
                                    h("strong", null, "Garage Pickup IDs: "),
                                    inUnits.join(", ")
                                  ),
                                isCancelled &&
                                  outUnits.length > 0 &&
                                  h(
                                    "div",
                                    { style: { marginTop: "8px", padding: "8px 10px", background: "#fef2f2", borderRadius: "8px", border: "1px solid #fecaca", fontSize: "0.78rem", color: "#991b1b" } },
                                    h("strong", null, "Return Pending at Garage: "),
                                    outUnits.join(", ")
                                  )
                              ),

                            isDelivered &&
                              order.deliveredBy &&
                              h("div", { style: { fontSize: "0.78rem", color: "#059669", marginTop: "8px", fontWeight: 600 } }, `Delivered by ${order.deliveredBy} • ${formatDateTime(order.deliveredAt)}`)
                          );
                        })
                      )
                ),

              // TAB 2: GARAGE PICKUPS & RETURNS (WITH SUB-TABS LIKE MY ORDERS)
              activeTab === "garage" &&
                (() => {
                  const pickupOrders = myDistrictOrders.filter((o) => {
                    const st = String(o.status || "").toLowerCase();
                    return !st.includes("delivered") && !st.includes("cancel");
                  });
                  const returnOrders = myDistrictOrders.filter((o) => {
                    const st = String(o.status || "").toLowerCase();
                    return st.includes("cancel");
                  });
                  const shown =
                    garageSubTab === "PICKUPS"
                      ? pickupOrders
                      : garageSubTab === "RETURNS"
                      ? returnOrders
                      : myDistrictOrders.filter((o) => o.status !== "Delivered");

                  return h(
                    "section",
                    { className: "section-card" },
                    h(
                      "div",
                      { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                      h(
                        "div",
                        null,
                        h("h2", { className: "section-title", style: { margin: 0 } }, `${deliveryUser.district} Garage Pickups & Returns`),
                        h("div", { style: { fontSize: "0.78rem", color: "#6b677e", marginTop: "3px" } }, "Select Pickups or Returns below to view Unique Product IDs for Garage Incharge.")
                      ),
                      h(
                        "div",
                        { style: { display: "flex", gap: "6px", flexWrap: "wrap" } },
                        [
                          ["ALL", `All (${pickupOrders.length + returnOrders.length})`],
                          ["PICKUPS", `Pickups (${pickupOrders.length})`],
                          ["RETURNS", `Returns (${returnOrders.length})`],
                          ["HISTORY", `IN / OUT History (${myTransactions.length})`]
                        ].map(([k, lbl]) =>
                          h("button", { key: k, type: "button", className: `cat-pill ${garageSubTab === k ? "active" : ""}`, onClick: () => setGarageSubTab(k) }, lbl)
                        )
                      )
                    ),
                    garageSubTab === "HISTORY"
                      ? myTransactions.length === 0
                        ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem", marginTop: "12px" } }, "No IN / OUT history recorded yet.")
                        : h(
                            "div",
                            { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" } },
                            myTransactions.map((tx, idx) =>
                              h(
                                "div",
                                { key: tx.id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px 14px", fontSize: "0.83rem", background: "#fff" } },
                                h(
                                  "div",
                                  { style: { display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" } },
                                  h("span", { style: { width: "24px", height: "24px", borderRadius: "999px", background: tx.action === "IN" ? "#ecfdf5" : "#fff7ed", color: tx.action === "IN" ? "#059669" : "#ea580c", fontWeight: 800, fontSize: "0.78rem", display: "inline-flex", alignItems: "center", justifyContent: "center" } }, idx + 1),
                                  h("div", null, h("strong", { style: { color: tx.action === "IN" ? "#059669" : "#ea580c" } }, `[${tx.action}] `), h("strong", null, tx.garage_id), " — ", tx.product_title, tx.order_id ? ` (${tx.order_id})` : "")
                                ),
                                h("div", { style: { color: "#6b677e", fontSize: "0.78rem" } }, `${tx.delivery_boy_name || deliveryUser.name} • ${formatDateTime(tx.action_time)}`)
                              )
                            )
                          )
                      : shown.length === 0
                      ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem", marginTop: "12px" } }, "No pickups or returns in this category.")
                      : h(
                          "div",
                          { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "14px" } },
                          shown.map((o, idx) => {
                            const ids = getOrderAssignedGarageIds(o);
                            const isCanc = String(o.status || "").toLowerCase().includes("cancel");
                            return h(
                              "div",
                              { key: o.id, style: { border: isCanc ? "1.5px solid #fecaca" : "1px solid #e6e3ef", borderRadius: "12px", padding: "14px 16px", background: isCanc ? "#fef2f2" : "#fff", fontSize: "0.83rem" } },
                              h(
                                "div",
                                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "6px" } },
                                h(
                                  "div",
                                  { style: { display: "flex", alignItems: "center", gap: "8px" } },
                                  h("span", { style: { width: "24px", height: "24px", borderRadius: "999px", background: isCanc ? "#fee2e2" : "#eef2ff", color: isCanc ? "#dc2626" : "#4f46e5", fontWeight: 800, fontSize: "0.78rem", display: "inline-flex", alignItems: "center", justifyContent: "center" } }, idx + 1),
                                  h("strong", null, o.id)
                                ),
                                h("span", { className: getStatusBadgeClass(o.status) }, isCanc ? "RETURN IN TO GARAGE" : o.status)
                              ),
                              h("div", { style: { color: "#373052", marginBottom: "4px" } }, (o.items || []).map((it) => `${it.qty}x ${it.title}`).join(", ")),
                              h("div", { style: { color: "#4f46e5", fontWeight: 700 } }, ids.length > 0 ? `Unique IDs: ${ids.join(", ")}` : "Unique IDs will be assigned by Garage Incharge")
                            );
                          })
                        )
                  );
                })(),

              // TAB 3: MY RECENT DELIVERIES
              activeTab === "history" &&
                h(
                  "section",
                  { className: "section-card" },
                  h("h2", { className: "section-title", style: { marginTop: 0 } }, `My Recent Deliveries (${myRecentDeliveries.length})`),
                  myRecentDeliveries.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No completed deliveries yet.")
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "10px" } },
                        myRecentDeliveries.map((o, idx) =>
                          h(
                            "div",
                            { key: o.id, style: { border: "1px solid #d1fae5", borderRadius: "12px", padding: "12px", background: "#f0fdf4", fontSize: "0.82rem" } },
                            h("div", { style: { display: "flex", justifyContent: "space-between", fontWeight: 700, marginBottom: "4px" } }, h("span", null, `${idx + 1}. ${o.id} • ${formatInr(o.total)}`), h("span", { style: { color: "#059669" } }, `Delivered • ${formatDateTime(o.deliveredAt || o.createdAt)}`)),
                            h("div", { style: { color: "#373052" } }, o.shippingTo),
                            h("div", { style: { color: "#6b677e", marginTop: "2px" } }, (o.items || []).map((it) => `${it.qty}x ${it.title}`).join(", "))
                          )
                        )
                      )
                )
            )
          )
    );
  }

  const rootEl = document.getElementById("delivery-root");
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(h(DeliveryApp));
  } else {
    ReactDOM.render(h(DeliveryApp), rootEl);
  }
})();
