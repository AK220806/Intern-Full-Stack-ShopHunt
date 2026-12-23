(function () {
  const h = React.createElement;
  const { useState, useEffect, useMemo } = React;

  const ARTWORK_TYPES = [
    "headphones",
    "keyboard",
    "smartwatch",
    "monitor",
    "speaker",
    "powerbank",
    "espresso",
    "lamp",
    "purifier",
    "dutchoven",
    "backpack",
    "sweater",
    "sunglasses",
    "shoes",
    "dumbbell",
    "yogamat",
    "book",
    "book2"
  ];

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
        second: "2-digit",
        hour12: true
      });
    }
    return isoOrStr;
  }

  function AdminApp() {
    const { ShopHuntMark, PackageIcon, PlusIcon, TrashIcon, CheckCircleIcon, ShieldIcon, TruckIcon, MenuIcon } = window.AMAZORA_ICONS;
    const isSupa = Boolean(window.SHOPHUNT_SUPABASE && window.SHOPHUNT_SUPABASE.isConfigured());

    const [staffAuth, setStaffAuth] = useState(null);
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const [loginError, setLoginError] = useState("");
    const [authLoading, setAuthLoading] = useState(false);

    const [activeTab, setActiveTab] = useState("summary");
    const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 860 : true));
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [garages, setGarages] = useState([]);
    const [garageUnits, setGarageUnits] = useState([]);
    const [garageTransactions, setGarageTransactions] = useState([]);
    const [deliveryPartners, setDeliveryPartners] = useState([]);
    const [deliveryFeedback, setDeliveryFeedback] = useState([]);
    const [incharges, setIncharges] = useState([]);
    const [adminProdPage, setAdminProdPage] = useState(1);
    const [garagePage, setGaragePage] = useState(1);
    const ADMIN_PAGE_SIZE = 12;
    const [loadingData, setLoadingData] = useState(false);

    // Create Garage Incharge Form State
    const [incGarageId, setIncGarageId] = useState("");
    const [incName, setIncName] = useState("");
    const [incPhone, setIncPhone] = useState("");
    const [incUsername, setIncUsername] = useState("");
    const [incPassword, setIncPassword] = useState("");
    const [resetPwdMap, setResetPwdMap] = useState({});
    const [orderSearch, setOrderSearch] = useState("");
    const [dateFilter, setDateFilter] = useState("");
    const [garageSearch, setGarageSearch] = useState("");
    const [garageDistrictFilter, setGarageDistrictFilter] = useState("ALL");
    const [partnerSearch, setPartnerSearch] = useState("");
    const [productSearch, setProductSearch] = useState("");
    const [garagesListSearch, setGaragesListSearch] = useState("");
    const [inchargeSearch, setInchargeSearch] = useState("");
    const [feedbackSearch, setFeedbackSearch] = useState("");
    const [statusBanner, setStatusBanner] = useState(null);

    // Create District Garage Form State
    const [newGarageName, setNewGarageName] = useState("");
    const [newGarageDistrict, setNewGarageDistrict] = useState("Chennai");
    const [newGarageAddress, setNewGarageAddress] = useState("");

    // Add / Edit Product Form State
    const [editingProductId, setEditingProductId] = useState(null);
    const [title, setTitle] = useState("");
    const [brand, setBrand] = useState("");
    const [category, setCategory] = useState("Electronics");
    const [price, setPrice] = useState("");
    const [originalPrice, setOriginalPrice] = useState("");
    const [badge, setBadge] = useState("Best Seller");
    const [artworkType, setArtworkType] = useState("headphones");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [subImageFiles, setSubImageFiles] = useState([]);
    const [subImagePreviews, setSubImagePreviews] = useState([]);
    const [colorName, setColorName] = useState("Obsidian Matte");
    const [colorHex, setColorHex] = useState("#1f2937");
    const [deliveryText, setDeliveryText] = useState("Standard 3–5 Days");
    const [selectedStockDistrict, setSelectedStockDistrict] = useState("Chennai");
    const [selectedStockQty, setSelectedStockQty] = useState("10");
    const [districtStockInputs, setDistrictStockInputs] = useState({
      Chennai: "10"
    });
    const [prime, setPrime] = useState(true);
    const [highlightsText, setHighlightsText] = useState("");
    const [savingProduct, setSavingProduct] = useState(false);

    function notify(msg, isError = false) {
      setStatusBanner({ msg, isError });
      setTimeout(() => setStatusBanner(null), 5000);
    }

    async function refreshFromSupabase(silent = false) {
      if (!isSupa) {
        if (!silent) notify("Database is not configured!", true);
        return;
      }
      if (!silent) setLoadingData(true);
      const [ordRes, catRes, garRes, unitsRes, txRes, partnersRes, fbRes, incRes] = await Promise.all([
        window.SHOPHUNT_SUPABASE.fetchAllOrders(),
        window.SHOPHUNT_SUPABASE.fetchCatalog({ includeHidden: true }),
        window.SHOPHUNT_SUPABASE.fetchGarages(),
        window.SHOPHUNT_SUPABASE.fetchGarageUnits(),
        window.SHOPHUNT_SUPABASE.fetchGarageTransactions(),
        window.SHOPHUNT_SUPABASE.fetchAllDeliveryPartners(),
        window.SHOPHUNT_SUPABASE.fetchAllDeliveryFeedback(),
        window.SHOPHUNT_SUPABASE.fetchGarageIncharges()
      ]);

      if (ordRes.ok) setOrders(ordRes.data);
      else if (ordRes.error) notify("Orders DB Error: " + ordRes.error, true);

      if (catRes.ok && catRes.data) setProducts(catRes.data);
      else if (catRes.error) notify("Products DB Error: " + catRes.error, true);

      if (garRes.ok) {
        setGarages(garRes.data);
        if (!incGarageId && garRes.data && garRes.data[0]) {
          setIncGarageId(garRes.data[0].id);
        }
        setDistrictStockInputs((prev) => {
          const next = { ...prev };
          (garRes.data || []).forEach((g) => {
            if (next[g.district] === undefined) next[g.district] = "0";
          });
          return next;
        });
      }
      if (unitsRes.ok) setGarageUnits(unitsRes.data);
      if (txRes.ok) setGarageTransactions(txRes.data);
      if (partnersRes.ok) setDeliveryPartners(partnersRes.data);
      if (fbRes.ok) setDeliveryFeedback(fbRes.data);
      if (incRes.ok) setIncharges(incRes.data);

      if (!silent) setLoadingData(false);
    }

    useEffect(() => {
      if (!staffAuth) return;
      refreshFromSupabase(false);
      const timer = setInterval(() => refreshFromSupabase(true), 12000);
      return () => clearInterval(timer);
    }, [staffAuth]);

    async function handleAdminLogin(e) {
      e.preventDefault();
      setLoginError("");
      if (!isSupa) {
        setLoginError("Database is not configured.");
        return;
      }
      setAuthLoading(true);
      const res = await window.SHOPHUNT_SUPABASE.authenticateStaff(loginEmail, loginPassword);
      setAuthLoading(false);

      if (!res.ok || !res.data) {
        setLoginError(res.error || "Invalid Admin credentials.");
        return;
      }

      if (res.data.role !== "admin") {
        setLoginError("This portal is for Admin only. Delivery partners must sign in at delivery.html.");
        return;
      }

      setStaffAuth(res.data);
    }

    const filteredOrders = useMemo(() => {
      const q = orderSearch.trim().toLowerCase();
      return orders.filter((o) => {
        if (dateFilter && o.createdAt) {
          const isoDay = new Date(o.createdAt).toISOString().slice(0, 10);
          if (isoDay !== dateFilter) return false;
        }
        if (!q) return true;
        const itemText = (o.items || []).map((i) => i.title).join(" ").toLowerCase();
        return (
          String(o.id).toLowerCase().includes(q) ||
          String(o.shippingTo || "").toLowerCase().includes(q) ||
          String(o.customerPhone || "").toLowerCase().includes(q) ||
          itemText.includes(q)
        );
      });
    }, [orders, orderSearch, dateFilter]);

    const totalRevenue = useMemo(
      () => filteredOrders.reduce((sum, o) => sum + Number(o.total || 0), 0),
      [filteredOrders]
    );

    const garageInventorySummary = useMemo(() => {
      const map = {};
      products.forEach((p) => {
        map[p.id] = { product: p, inUnits: [], outUnits: [], deliveredUnits: [] };
      });
      garageUnits.forEach((u) => {
        if (garageDistrictFilter !== "ALL" && String(u.district || "Chennai").toLowerCase() !== garageDistrictFilter.toLowerCase()) {
          return;
        }
        if (!map[u.product_id]) {
          map[u.product_id] = {
            product: { id: u.product_id, title: u.product_title, brand: u.brand || "ShopHunt" },
            inUnits: [],
            outUnits: [],
            deliveredUnits: []
          };
        }
        if (u.status === "IN") map[u.product_id].inUnits.push(u);
        else if (u.status === "OUT") map[u.product_id].outUnits.push(u);
        else map[u.product_id].deliveredUnits.push(u);
      });
      const q = garageSearch.trim().toLowerCase();
      return Object.values(map).filter((entry) => {
        if (!q) return true;
        const ids = [...entry.inUnits, ...entry.outUnits].map((u) => u.garage_id).join(" ").toLowerCase();
        return entry.product.title.toLowerCase().includes(q) || ids.includes(q);
      });
    }, [products, garageUnits, garageSearch, garageDistrictFilter]);

    const filteredPartners = useMemo(() => {
      const q = partnerSearch.trim().toLowerCase();
      if (!q) return deliveryPartners;
      return deliveryPartners.filter(
        (d) =>
          (d.name || "").toLowerCase().includes(q) ||
          (d.district || "").toLowerCase().includes(q) ||
          (d.email || "").toLowerCase().includes(q) ||
          (d.hub || "").toLowerCase().includes(q)
      );
    }, [deliveryPartners, partnerSearch]);

    function handleImageChange(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        setImageFile(null);
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }

    function handleSubImagesChange(e) {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      setSubImageFiles((prev) => [...prev, ...files]);
      files.forEach((f) => {
        const reader = new FileReader();
        reader.onload = () => {
          setSubImagePreviews((prev) => [...prev, { url: reader.result, isNewFile: true, name: f.name }]);
        };
        reader.readAsDataURL(f);
      });
    }

    function removeSubImage(index) {
      setSubImagePreviews((prev) => prev.filter((_, i) => i !== index));
    }

    function resetProductForm() {
      setEditingProductId(null);
      setTitle("");
      setBrand("");
      setCategory("Electronics");
      setPrice("");
      setOriginalPrice("");
      setBadge("Best Seller");
      setArtworkType("headphones");
      setImageFile(null);
      setImagePreview(null);
      setSubImageFiles([]);
      setSubImagePreviews([]);
      setColorName("Obsidian Matte");
      setColorHex("#1f2937");
      setDeliveryText("Standard 3–5 Days");
      setPrime(true);
      setHighlightsText("");
    }

    function startEditProduct(p) {
      setEditingProductId(p.id);
      setTitle(p.title || "");
      setBrand(p.brand || "");
      setCategory(p.category || "Electronics");
      setPrice(String(p.price || ""));
      setOriginalPrice(String(p.originalPrice || ""));
      setBadge(p.badge || "");
      setArtworkType(p.artworkType || "headphones");
      setImageFile(null);
      setImagePreview(p.imageUrl || null);
      setSubImageFiles([]);
      setSubImagePreviews(
        (Array.isArray(p.subImages) ? p.subImages : []).map((u, idx) => ({
          url: u,
          isNewFile: false,
          name: `View ${idx + 1}`
        }))
      );
      const firstColor = (p.colors && p.colors[0]) || {};
      setColorName(firstColor.name || "Classic");
      setColorHex(firstColor.hex || "#1f2937");
      setDeliveryText(p.deliveryText || "Tomorrow");
      setPrime(Boolean(p.prime));
      setHighlightsText(Array.isArray(p.highlights) ? p.highlights.join("\n") : "");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function handleAddProduct(e) {
      e.preventDefault();
      if (!title.trim() || !brand.trim() || !price) return;
      if (!isSupa) {
        notify("Cannot save product: Database is not configured!", true);
        return;
      }
      setSavingProduct(true);

      const targetId = editingProductId || ("p_" + Date.now().toString(36));
      let uploadedUrl = imagePreview || null;
      if (imageFile) {
        uploadedUrl = await window.SHOPHUNT_SUPABASE.uploadProductImage(imageFile, targetId);
      }

      const finalSubImages = [];
      let fileIdx = 0;
      for (const item of subImagePreviews) {
        if (item.isNewFile && subImageFiles[fileIdx]) {
          const subUrl = await window.SHOPHUNT_SUPABASE.uploadProductImage(
            subImageFiles[fileIdx],
            `${targetId}_sub_${Date.now().toString(36)}_${fileIdx}`
          );
          if (subUrl) finalSubImages.push(subUrl);
          fileIdx++;
        } else if (item.url) {
          finalSubImages.push(item.url);
        }
      }

      const numPrice = Number(price);
      const numOrig = originalPrice ? Number(originalPrice) : Math.round(numPrice * 1.25);
      const highlights = highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const existingProd = editingProductId ? products.find((p) => p.id === editingProductId) : null;

      const productPayload = {
        id: targetId,
        title: title.trim(),
        brand: brand.trim(),
        category,
        price: numPrice,
        originalPrice: numOrig,
        rating: existingProd ? existingProd.rating : 4.8,
        reviewCount: existingProd ? existingProd.reviewCount : 1,
        prime,
        inStock: true,
        badge: badge || null,
        dealClaimed: existingProd ? existingProd.dealClaimed : null,
        deliveryText: deliveryText.trim() || "Tomorrow",
        artworkType,
        imageUrl: uploadedUrl,
        subImages: finalSubImages,
        colors: [{ name: colorName.trim() || "Classic", hex: colorHex, accent: "#6366f1" }],
        specs: (existingProd && existingProd.specs) || { Origin: "Tamil Nadu, India", Warranty: "1 Year Brand Warranty" },
        highlights: highlights.length > 0 ? highlights : ["Curated ShopHunt India essential."],
        reviews: (existingProd && existingProd.reviews) || []
      };

      const res = await window.SHOPHUNT_SUPABASE.insertProduct(productPayload);
      if (!res.ok) {
        notify(`Error: Product NOT saved in Database (${res.error || "Unknown error"})`, true);
        setSavingProduct(false);
        return;
      }

      if (editingProductId) {
        setProducts((prev) => prev.map((p) => (p.id === editingProductId ? productPayload : p)));
        notify(`Product "${productPayload.brand}" updated in Database!`);
      } else {
        const batchRes = await window.SHOPHUNT_SUPABASE.addDistrictInventoryBatch(productPayload, districtStockInputs);
        const addedCount = (batchRes && batchRes.totalAdded) || 0;
        setProducts((prev) => [productPayload, ...prev]);
        if (batchRes && !batchRes.ok) {
          notify(`Product saved, but Garage stock error: ${batchRes.error}`, true);
        } else {
          notify(`Product "${productPayload.brand}" inserted with ${addedCount} district-wise Garage units!`);
        }
        await refreshFromSupabase();
      }

      resetProductForm();
      setSavingProduct(false);
    }

    async function handleCreateGarage(e) {
      e.preventDefault();
      if (!newGarageName.trim() || !newGarageDistrict) return;
      const res = await window.SHOPHUNT_SUPABASE.createGarage({
        name: newGarageName.trim(),
        district: newGarageDistrict,
        address: newGarageAddress.trim()
      });
      if (!res.ok) {
        notify("Error creating garage: " + (res.error || "Unknown error"), true);
        return;
      }
      setNewGarageName("");
      setNewGarageAddress("");
      notify(`Created ${newGarageDistrict} Garage!`);
      await refreshFromSupabase();
    }

    async function handleToggleGarage(garage) {
      const res = await window.SHOPHUNT_SUPABASE.toggleGarageActive(garage.id, !garage.is_active);
      if (res.ok) {
        setGarages((prev) => prev.map((g) => (g.id === garage.id ? { ...g, is_active: !g.is_active } : g)));
        notify(`${garage.name} is now ${!garage.is_active ? "Active" : "Inactive"}.`);
      }
    }

    async function handleCreateIncharge(e) {
      e.preventDefault();
      const targetGarage = garages.find((g) => g.id === incGarageId) || garages[0];
      if (!targetGarage) {
        notify("Please create a District Garage first.", true);
        return;
      }
      const res = await window.SHOPHUNT_SUPABASE.createGarageIncharge({
        garageId: targetGarage.id,
        district: targetGarage.district,
        name: incName,
        phone: incPhone,
        username: incUsername,
        password: incPassword
      });
      if (!res.ok) {
        notify("Error creating Incharge: " + (res.error || "Unknown error"), true);
        return;
      }
      setIncName("");
      setIncPhone("");
      setIncUsername("");
      setIncPassword("");
      notify(`Created Garage Incharge "${res.data.name}" for ${targetGarage.district} Garage!`);
      await refreshFromSupabase();
    }

    async function handleToggleIncharge(inc) {
      const res = await window.SHOPHUNT_SUPABASE.toggleGarageInchargeActive(inc.id, !inc.is_active);
      if (res.ok) {
        setIncharges((prev) => prev.map((i) => (i.id === inc.id ? { ...i, is_active: !inc.is_active } : i)));
        notify(`Incharge "${inc.name}" is now ${!inc.is_active ? "Active" : "Deactivated"}.`);
      }
    }

    async function handleResetInchargePassword(inc) {
      const nextPwd = (resetPwdMap[inc.id] || "").trim();
      const res = await window.SHOPHUNT_SUPABASE.resetGarageInchargePassword(inc.id, nextPwd);
      if (!res.ok) {
        notify(res.error || "Could not reset password", true);
        return;
      }
      setResetPwdMap((prev) => ({ ...prev, [inc.id]: "" }));
      notify(`Password reset for ${inc.name} (${inc.username}).`);
    }

    async function handleDeleteProduct(productId) {
      const res = await window.SHOPHUNT_SUPABASE.deleteProduct(productId);
      if (!res.ok) {
        notify(`Error deleting product from DB: ${res.error || "Unknown error"}`, true);
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      notify("Product removed from Database.");
    }

    async function handleToggleVisibility(product) {
      const nextHidden = !product.isHidden;
      const res = await window.SHOPHUNT_SUPABASE.toggleProductVisibility(product.id, nextHidden);
      if (!res.ok) {
        notify("Could not update product visibility: " + (res.error || "Unknown error"), true);
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, isHidden: nextHidden } : p)));
      notify(`"${product.brand}" is now ${nextHidden ? "Hidden from customers" : "Active on Storefront"}.`);
    }

    const totalInCount = garageUnits.filter((u) => u.status === "IN").length;
    const totalOutCount = garageUnits.filter((u) => u.status === "OUT").length;

    return h(
      "div",
      { style: { minHeight: "100vh", background: "#f7f5fc", paddingBottom: "48px" } },
      (loadingData || savingProduct || authLoading) &&
        h(
          "div",
          { className: "sh-loader-overlay", role: "status", "aria-live": "polite" },
          h(
            "div",
            { className: "sh-loader-card" },
            h("div", { className: "sh-spinner" }),
            h("div", { className: "sh-loader-text" }, authLoading ? "Verifying Admin credentials..." : savingProduct ? "Uploading & saving product to Database..." : "Loading Admin Dashboard...")
          )
        ),
        h(
          "header",
          { className: "site-header", style: { position: "sticky", top: 0, zIndex: 20 } },
          h(
            "div",
            { className: "navbar-main", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "10px" } },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", gap: "12px" } },
              staffAuth &&
                h(
                  "button",
                  {
                    type: "button",
                    className: "dash-hamburger-btn",
                    "aria-label": "Toggle admin menu",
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
                  alt: "ShopHunt Admin",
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
                  h("span", { className: "brand-wordmark" }, "Shop", h("span", null, "Hunt Admin"))
                )
              ),
              h(
                "span",
                {
                  style: {
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: "999px",
                    background: isSupa ? "#ecfdf5" : "#fef2f2",
                    color: isSupa ? "#059669" : "#dc2626",
                    border: `1px solid ${isSupa ? "#a7f3d0" : "#fecaca"}`
                  }
                },
                isSupa ? "Admin Portal (Connected)" : "Database Disconnected"
              )
            ),
            h(
              "div",
              { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
              staffAuth &&
                h(
                  "button",
                  { className: "btn-secondary", style: { fontSize: "0.78rem" }, onClick: refreshFromSupabase },
                  loadingData ? "Refreshing..." : "Refresh"
                ),
              h(
                "a",
                { href: "./index.html", className: "btn-secondary", style: { textDecoration: "none", fontSize: "0.78rem" } },
                "← Storefront"
              ),
              staffAuth &&
                h(
                  "button",
                  { className: "btn-secondary", style: { fontSize: "0.78rem" }, onClick: () => setStaffAuth(null) },
                  "Logout"
                )
            )
          )
        ),

        !staffAuth
          ? h(
              "main",
              { className: "page-container", style: { marginTop: "32px", display: "flex", justifyContent: "center" } },
              h(
                "section",
                { className: "section-card", style: { width: "min(440px, 100%)", padding: "26px" } },
                h("h2", { className: "section-title", style: { marginTop: 0 } }, h(ShieldIcon, { size: 18 }), " Admin Portal Login"),
                h(
                  "p",
                  { style: { fontSize: "0.83rem", color: "#6b677e", marginTop: 0, marginBottom: "16px" } },
                  "Sign in with your Admin credentials to manage products, monitor company orders, view Garage IN/OUT activity, and inspect delivery partner details."
                ),
                h(
                  "form",
                  { onSubmit: handleAdminLogin },
                  h("label", { className: "field-label" }, "Admin Email"),
                  h("input", {
                    type: "email",
                    required: true,
                    className: "form-input",
                    style: { marginBottom: "10px" },
                    placeholder: "Enter admin email",
                    value: loginEmail,
                    onChange: (e) => setLoginEmail(e.target.value)
                  }),
                  h("label", { className: "field-label" }, "Password"),
                  h("input", {
                    type: "password",
                    required: true,
                    className: "form-input",
                    style: { marginBottom: "14px" },
                    placeholder: "Enter admin password",
                    value: loginPassword,
                    onChange: (e) => setLoginPassword(e.target.value)
                  }),
                  loginError &&
                    h(
                      "div",
                      { style: { color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", padding: "8px 10px", borderRadius: "8px", fontSize: "0.8rem", fontWeight: 600, marginBottom: "12px" } },
                      loginError
                    ),
                  h("button", { type: "submit", className: "btn-primary-cta" }, "Sign In as Admin")
                )
              )
            )
          : h(
            "div",
            { className: `dash-layout ${sidebarOpen ? "" : "sidebar-collapsed"}` },
            h(
              "aside",
              { className: `dash-sidebar ${sidebarOpen ? "mobile-open" : ""}`, "aria-label": "Admin Navigation" },
              h(
                "div",
                { className: "dash-sidebar-profile" },
                h("div", { style: { fontWeight: 800, fontSize: "0.9rem", color: "#1e1b4b" } }, staffAuth.name || "ShopHunt Admin"),
                h("div", { style: { fontSize: "0.76rem", color: "#4f46e5", fontWeight: 700, marginTop: "2px" } }, staffAuth.hub || "Tamil Nadu HQ"),
                h("div", { style: { fontSize: "0.73rem", color: "#6b677e", marginTop: "2px" } }, staffAuth.email)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "summary" ? "active" : ""}`, onClick: () => { setActiveTab("summary"); if (window.innerWidth <= 860) setSidebarOpen(false); } },
                h("span", { className: "dash-nav-left" }, h(CheckCircleIcon, { size: 15 }), "Summary"),
                h("span", { className: "dash-nav-count" }, orders.length)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "orders" ? "active" : ""}`, onClick: () => { setActiveTab("orders"); if (window.innerWidth <= 860) setSidebarOpen(false); } },
                h("span", { className: "dash-nav-left" }, h(PackageIcon, { size: 15 }), "Orders"),
                h("span", { className: "dash-nav-count" }, orders.length)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "products" ? "active" : ""}`, onClick: () => setActiveTab("products") },
                h("span", { className: "dash-nav-left" }, h(PlusIcon, { size: 15 }), "Products"),
                h("span", { className: "dash-nav-count" }, products.length)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "garage" ? "active" : ""}`, onClick: () => setActiveTab("garage") },
                h("span", { className: "dash-nav-left" }, h(ShieldIcon, { size: 15 }), "Garage Monitor"),
                h("span", { className: "dash-nav-count" }, `${totalInCount}/${totalOutCount}`)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "garages" ? "active" : ""}`, onClick: () => setActiveTab("garages") },
                h("span", { className: "dash-nav-left" }, h(PackageIcon, { size: 15 }), "District Garages"),
                h("span", { className: "dash-nav-count" }, garages.length)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "incharges" ? "active" : ""}`, onClick: () => setActiveTab("incharges") },
                h("span", { className: "dash-nav-left" }, h(ShieldIcon, { size: 15 }), "Garage Incharges"),
                h("span", { className: "dash-nav-count" }, incharges.length)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "partners" ? "active" : ""}`, onClick: () => setActiveTab("partners") },
                h("span", { className: "dash-nav-left" }, h(TruckIcon, { size: 15 }), "Delivery Guys"),
                h("span", { className: "dash-nav-count" }, deliveryPartners.length)
              ),
              h(
                "button",
                { className: `dash-nav-btn ${activeTab === "feedback" ? "active" : ""}`, onClick: () => setActiveTab("feedback") },
                h("span", { className: "dash-nav-left" }, h(CheckCircleIcon, { size: 15 }), "Delivery Feedback"),
                h("span", { className: "dash-nav-count" }, deliveryFeedback.length)
              )
            ),
            h(
              "main",
              { className: "dash-content" },
            statusBanner &&
            h(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: statusBanner.isError ? "#fef2f2" : "#ecfdf5",
                  border: `1px solid ${statusBanner.isError ? "#fecaca" : "#a7f3d0"}`,
                  color: statusBanner.isError ? "#b91c1c" : "#065f46",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  marginBottom: "16px",
                  fontWeight: 600,
                  fontSize: "0.86rem"
                }
              },
              h(CheckCircleIcon, { size: 16 }),
              statusBanner.msg
            ),

            activeTab === "summary" &&
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: "18px" } },
              h(
                "section",
                { className: "section-card" },
                h("h2", { className: "section-title", style: { marginTop: 0, marginBottom: "4px" } }, "ShopHunt Admin Summary"),
                h("p", { style: { fontSize: "0.83rem", color: "#6b677e", marginTop: 0, marginBottom: "14px" } }, "Live overview of Tamil Nadu orders, catalog products, district garages, and delivery operations."),
                h(
                  "div",
                  { className: "dash-stat-grid", style: { marginBottom: 0 } },
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Total Orders"), h("div", { className: "dash-stat-val", style: { color: "#4f46e5" } }, orders.length)),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Total Revenue"), h("div", { className: "dash-stat-val", style: { color: "#059669" } }, formatInr(totalRevenue))),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Catalog Products"), h("div", { className: "dash-stat-val" }, products.length)),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Garage Stock (IN / OUT)"), h("div", { className: "dash-stat-val", style: { color: "#7c3aed" } }, `${totalInCount} / ${totalOutCount}`)),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "District Garages"), h("div", { className: "dash-stat-val" }, garages.length)),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Garage Incharges"), h("div", { className: "dash-stat-val" }, incharges.length)),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Delivery Partners"), h("div", { className: "dash-stat-val" }, deliveryPartners.length)),
                  h("div", { className: "dash-stat-card" }, h("div", { className: "dash-stat-label" }, "Delivery Feedback"), h("div", { className: "dash-stat-val", style: { color: "#db2777" } }, deliveryFeedback.length))
                )
              ),
              h(
                "div",
                { className: "dash-split-grid" },
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" } },
                    h("h3", { className: "section-title", style: { margin: 0, fontSize: "1rem" } }, "Recent Orders"),
                    h("button", { className: "btn-secondary", style: { fontSize: "0.76rem", padding: "5px 10px" }, onClick: () => setActiveTab("orders") }, "View All →")
                  ),
                  orders.length === 0
                    ? h("p", { style: { fontSize: "0.82rem", color: "#6b677e", margin: 0 } }, "No orders placed yet.")
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "8px" } },
                        orders.slice(0, 5).map((o) =>
                          h(
                            "div",
                            { key: o.id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", padding: "8px 10px", borderRadius: "10px", border: "1px solid #e6e3ef", fontSize: "0.82rem" } },
                            h("div", null, h("strong", null, o.id), " • ", h("span", { style: { color: "#6b677e" } }, o.district || "Tamil Nadu")),
                            h("div", { style: { display: "flex", alignItems: "center", gap: "8px" } }, h("span", { className: getStatusBadgeClass(o.status) }, o.status), h("strong", null, formatInr(o.total)))
                          )
                        )
                      )
                ),
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" } },
                    h("h3", { className: "section-title", style: { margin: 0, fontSize: "1rem" } }, "Recent Garage IN / OUT"),
                    h("button", { className: "btn-secondary", style: { fontSize: "0.76rem", padding: "5px 10px" }, onClick: () => setActiveTab("garage") }, "Monitor →")
                  ),
                  garageTransactions.length === 0
                    ? h("p", { style: { fontSize: "0.82rem", color: "#6b677e", margin: 0 } }, "No IN / OUT transactions recorded yet.")
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "8px" } },
                        garageTransactions.slice(0, 5).map((tx) =>
                          h(
                            "div",
                            { key: tx.id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", padding: "8px 10px", borderRadius: "10px", border: "1px solid #e6e3ef", fontSize: "0.8rem" } },
                            h("div", null, h("strong", { style: { color: tx.action === "IN" ? "#059669" : "#7c3aed" } }, `[${tx.action}] `), h("strong", null, tx.garage_id), " — ", tx.product_title),
                            h("span", { style: { color: "#6b677e", fontSize: "0.75rem" } }, formatDateTime(tx.action_time))
                          )
                        )
                      )
                )
              )
            ),

            activeTab === "orders" &&
            h(
              "section",
              { className: "section-card" },
              h(
                "div",
                { className: "section-header", style: { flexWrap: "wrap", gap: "12px" } },
                h(
                  "div",
                  null,
                  h("h2", { className: "section-title", style: { margin: 0 } }, "Customer Orders (Date & Time)"),
                  h(
                    "div",
                    { style: { fontSize: "0.82rem", color: "#6b677e", marginTop: "4px" } },
                    `Showing ${filteredOrders.length} orders • Total Value: `,
                    h("strong", { style: { color: "#111827" } }, formatInr(totalRevenue))
                  )
                ),
                h(
                  "div",
                  { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } },
                  h("input", {
                    className: "form-input",
                    style: { width: "220px" },
                    placeholder: "Search ID, phone, city, item...",
                    value: orderSearch,
                    onChange: (e) => setOrderSearch(e.target.value)
                  }),
                  h("input", {
                    type: "date",
                    className: "form-input",
                    style: { width: "160px" },
                    value: dateFilter,
                    onChange: (e) => setDateFilter(e.target.value)
                  }),
                  dateFilter &&
                  h("button", { className: "btn-secondary", onClick: () => setDateFilter("") }, "Clear Date"),
                  h(
                    "button",
                    { className: "btn-primary-cta", style: { width: "auto" }, onClick: refreshFromSupabase },
                    loadingData ? "Refreshing..." : "Refresh"
                  )
                )
              ),

              filteredOrders.length === 0
                ? h(
                  "div",
                  { className: "empty-state", style: { marginTop: "12px" } },
                  h("h3", null, "No orders found in Database"),
                  h("p", null, "Orders placed on the storefront will appear here with date, time, and delivery status.")
                )
                : h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" } },
                  filteredOrders.map((order) =>
                    h(
                      "div",
                      { key: order.id, style: { border: "1px solid #e6e3ef", borderRadius: "14px", padding: "14px 16px", background: "#fff" } },
                      h(
                        "div",
                        { style: { display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #f1eff8", paddingBottom: "8px", marginBottom: "8px", fontSize: "0.84rem" } },
                        h("div", null, h("strong", { style: { fontSize: "0.94rem" } }, order.id), " • ", h("span", { style: { color: "#4f46e5", fontWeight: 600 } }, formatDateTime(order.createdAt || order.date))),
                        h("div", { style: { display: "flex", gap: "12px", alignItems: "center" } }, h("span", { className: getStatusBadgeClass(order.status) }, order.status), h("strong", { style: { fontSize: "1rem" } }, formatInr(order.total)))
                      ),
                      h(
                        "div",
                        { style: { fontSize: "0.82rem", color: "#373052", marginBottom: "6px" } },
                        h("strong", null, "Ship to: "),
                        order.shippingTo,
                        order.customerPhone && h("span", null, " • ", h("strong", null, "Phone: "), order.customerPhone),
                        order.deliveredBy && h("span", null, " • ", h("strong", null, "Delivered By: "), order.deliveredBy),
                        " • ",
                        h("strong", null, "Payment: "),
                        order.paymentLabel
                      ),
                      h(
                        "div",
                        { style: { fontSize: "0.8rem", color: "#6b677e" } },
                        (order.items || []).map((it, idx) =>
                          h(
                            "div",
                            { key: idx, style: { display: "flex", justifyContent: "space-between", padding: "2px 0" } },
                            h("span", null, `${it.qty}x ${it.title} (${it.colorName})`),
                            h("span", null, formatInr(it.price * it.qty))
                          )
                        )
                      )
                    )
                  )
                )
            ),

            activeTab === "products" &&
            h(
              "div",
              { className: "dash-split-grid" },
              h(
                "section",
                { className: "section-card" },
                h(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } },
                  h("h2", { className: "section-title", style: { margin: 0 } }, editingProductId ? "Edit Product" : "Add New Product"),
                  editingProductId &&
                  h(
                    "button",
                    { type: "button", className: "btn-secondary", style: { fontSize: "0.75rem", padding: "4px 10px" }, onClick: resetProductForm },
                    "Cancel Edit"
                  )
                ),
                h(
                  "form",
                  { onSubmit: handleAddProduct, style: { display: "flex", flexDirection: "column", gap: "10px" } },
                  h("label", { className: "field-label" }, "Product Title"),
                  h("input", { className: "form-input", required: true, placeholder: "e.g. SoundPulse Mini Earbuds — ANC", value: title, onChange: (e) => setTitle(e.target.value) }),
                  h(
                    "div",
                    { className: "form-grid-2" },
                    h("div", null, h("label", { className: "field-label" }, "Brand"), h("input", { className: "form-input", required: true, placeholder: "e.g. SoundPulse", value: brand, onChange: (e) => setBrand(e.target.value) })),
                    h("div", null, h("label", { className: "field-label" }, "Category"), h("select", { className: "form-input", value: category, onChange: (e) => setCategory(e.target.value) }, window.SHOPHUNT_DATA.CATEGORIES.filter((c) => c !== "All").map((c) => h("option", { key: c, value: c }, c))))
                  ),
                  h(
                    "div",
                    { className: "form-grid-2" },
                    h("div", null, h("label", { className: "field-label" }, "Price (₹ INR)"), h("input", { type: "number", min: 1, required: true, className: "form-input", placeholder: "2999", value: price, onChange: (e) => setPrice(e.target.value) })),
                    h("div", null, h("label", { className: "field-label" }, "Original Price (₹)"), h("input", { type: "number", min: 1, className: "form-input", placeholder: "4499", value: originalPrice, onChange: (e) => setOriginalPrice(e.target.value) }))
                  ),
                  h("label", { className: "field-label" }, "Upload Main Product Image"),
                  h("input", { type: "file", accept: "image/*", className: "form-input", onChange: handleImageChange }),
                  h("label", { className: "field-label" }, "Upload Sub-Images (Various Views — Multiple)"),
                  h("input", { type: "file", accept: "image/*", multiple: true, className: "form-input", onChange: handleSubImagesChange }),
                  subImagePreviews.length > 0 &&
                  h(
                    "div",
                    { style: { display: "flex", gap: "8px", flexWrap: "wrap", padding: "6px 0" } },
                    subImagePreviews.map((sub, idx) =>
                      h(
                        "div",
                        { key: idx, style: { position: "relative", width: "54px", height: "54px" } },
                        h("img", { src: sub.url, alt: sub.name, style: { width: "54px", height: "54px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e6e3ef" } }),
                        h(
                          "button",
                          {
                            type: "button",
                            onClick: () => removeSubImage(idx),
                            style: { position: "absolute", top: "-6px", right: "-6px", width: "18px", height: "18px", borderRadius: "50%", border: "none", background: "#e11d48", color: "#fff", fontSize: "0.68rem", fontWeight: 700, cursor: "pointer", lineHeight: "18px", padding: 0 }
                          },
                          "×"
                        )
                      )
                    )
                  ),
                  h(
                    "div",
                    { className: "form-grid-2" },
                    h("div", null, h("label", { className: "field-label" }, "Badge"), h("select", { className: "form-input", value: badge, onChange: (e) => setBadge(e.target.value) }, h("option", { value: "Best Seller" }, "Best Seller"), h("option", { value: "Editor's Pick" }, "Editor's Pick"), h("option", { value: "Limited Time Deal" }, "Limited Time Deal"), h("option", { value: "" }, "No Badge"))),
                    h("div", null, h("label", { className: "field-label" }, "Fallback Icon"), h("select", { className: "form-input", value: artworkType, onChange: (e) => setArtworkType(e.target.value) }, ARTWORK_TYPES.map((t) => h("option", { key: t, value: t }, t))))
                  ),
                  h(
                    "div",
                    { className: "form-grid-2" },
                    h("div", null, h("label", { className: "field-label" }, "Color Name"), h("input", { className: "form-input", value: colorName, onChange: (e) => setColorName(e.target.value) })),
                    h("div", null, h("label", { className: "field-label" }, "Color Hex"), h("input", { type: "color", className: "form-input", style: { height: "38px", padding: "2px" }, value: colorHex, onChange: (e) => setColorHex(e.target.value) }))
                  ),
                  h("div", { style: { display: "flex", justifyContent: "center", padding: "8px", background: "#faf9fd", borderRadius: "10px" } }, h(window.ProductArtwork, { type: artworkType, color: { hex: colorHex, accent: "#6366f1" }, size: 120, imageUrl: imagePreview })),
                  h("label", { className: "field-label" }, "Delivery Text"),
                  h("input", { className: "form-input", value: deliveryText, onChange: (e) => setDeliveryText(e.target.value) }),
                  !editingProductId &&
                    h(
                      "div",
                      { style: { background: "#faf9fd", border: "1px solid #e6e3ef", borderRadius: "10px", padding: "10px" } },
                      h("label", { className: "field-label", style: { marginBottom: "6px" } }, "District-Wise Garage Stock (All Districts)"),
                      h(
                        "div",
                        { style: { display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" } },
                        h(
                          "select",
                          {
                            className: "form-input",
                            style: { flex: "1 1 150px", padding: "7px 8px" },
                            value: selectedStockDistrict,
                            onChange: (e) => setSelectedStockDistrict(e.target.value)
                          },
                          Array.from(
                            new Set([
                              ...(window.SHOPHUNT_DATA.DELIVERY_LOCATIONS || []).map((loc) => loc.city.split("(")[0].trim()),
                              ...garages.map((g) => g.district).filter(Boolean)
                            ])
                          ).map((dist) => h("option", { key: dist, value: dist }, `${dist} Garage`))
                        ),
                        h("input", {
                          type: "number",
                          min: 0,
                          max: 500,
                          className: "form-input",
                          style: { width: "78px", padding: "7px 8px" },
                          placeholder: "Qty",
                          value: selectedStockQty,
                          onChange: (e) => setSelectedStockQty(e.target.value)
                        }),
                        h(
                          "button",
                          {
                            type: "button",
                            className: "btn-secondary",
                            style: { padding: "7px 10px", fontSize: "0.78rem", color: "#4f46e5" },
                            onClick: () => {
                              if (!selectedStockDistrict) return;
                              setDistrictStockInputs((prev) => ({
                                ...prev,
                                [selectedStockDistrict]: String(Math.max(0, Number(selectedStockQty || 0)))
                              }));
                            }
                          },
                          "+ Set"
                        )
                      ),
                      h(
                        "div",
                        { style: { display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" } },
                        Object.entries(districtStockInputs)
                          .filter(([, q]) => Number(q) > 0)
                          .map(([dist, q]) =>
                            h(
                              "span",
                              {
                                key: dist,
                                style: {
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "0.74rem",
                                  fontWeight: 700,
                                  padding: "3px 8px",
                                  borderRadius: "999px",
                                  background: "#eef2ff",
                                  color: "#3730a3",
                                  border: "1px solid #c7d2fe"
                                }
                              },
                              `${dist} Garage: ${q}`,
                              h(
                                "button",
                                {
                                  type: "button",
                                  onClick: () =>
                                    setDistrictStockInputs((prev) => ({
                                      ...prev,
                                      [dist]: "0"
                                    })),
                                  style: {
                                    border: "none",
                                    background: "transparent",
                                    color: "#4338ca",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                    padding: 0,
                                    lineHeight: 1
                                  }
                                },
                                "×"
                              )
                            )
                          )
                      )
                    ),
                  h("label", { className: "field-label" }, "Highlights (one per line)"),
                  h("textarea", { className: "form-textarea", rows: 3, placeholder: "Active noise cancellation\nFast USB-C charging", value: highlightsText, onChange: (e) => setHighlightsText(e.target.value) }),
                  h("label", { className: "toggle-row" }, h("span", null, "ShopHunt+ Express Eligible"), h("input", { type: "checkbox", checked: prime, onChange: (e) => setPrime(e.target.checked) })),
                  h("button", { type: "submit", className: "btn-primary-cta", disabled: savingProduct }, savingProduct ? "Uploading & Saving..." : editingProductId ? "Update Product in DB" : "Add Product to DB")
                )
              ),

              h(
                "section",
                { className: "section-card" },
                h(
                  "div",
                  { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                  h("h2", { className: "section-title", style: { margin: 0 } }, `Catalog Products in DB (${products.length})`),
                  h("input", {
                    className: "form-input",
                    style: { width: "220px" },
                    placeholder: "Search product, brand, category...",
                    value: productSearch,
                    onChange: (e) => { setProductSearch(e.target.value); setAdminProdPage(1); }
                  })
                ),
                h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" } },
                  products
                    .filter((p) => {
                      const q = productSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (p.title || "").toLowerCase().includes(q) || (p.brand || "").toLowerCase().includes(q) || (p.category || "").toLowerCase().includes(q);
                    })
                    .slice((adminProdPage - 1) * ADMIN_PAGE_SIZE, adminProdPage * ADMIN_PAGE_SIZE)
                    .map((p) =>
                      h(
                        "div",
                        { key: p.id, style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", border: "1px solid #e6e3ef", borderRadius: "12px", padding: "10px 12px", background: p.isHidden ? "#fafafa" : "#fff", opacity: p.isHidden ? 0.78 : 1 } },
                        h(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: "1 1 220px" } },
                          h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 52, imageUrl: p.imageUrl }),
                          h(
                            "div",
                            { style: { minWidth: 0 } },
                            h("div", { style: { fontWeight: 700, fontSize: "0.86rem", wordBreak: "break-word" } }, p.title),
                            h(
                              "div",
                              { style: { fontSize: "0.78rem", color: "#6b677e", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
                              h("span", null, `${p.brand} • ${p.category} • ${formatInr(p.price)}`),
                              h(
                                "span",
                                {
                                  style: {
                                    fontSize: "0.7rem",
                                    fontWeight: 800,
                                    padding: "2px 7px",
                                    borderRadius: "999px",
                                    background: p.isHidden ? "#fef2f2" : "#ecfdf5",
                                    color: p.isHidden ? "#dc2626" : "#059669"
                                  }
                                },
                                p.isHidden ? "Hidden" : "Active"
                              )
                            )
                          )
                        ),
                        h(
                          "div",
                          { style: { display: "flex", gap: "6px", flexShrink: 0 } },
                          h(
                            "button",
                            {
                              className: "btn-secondary",
                              style: { color: p.isHidden ? "#059669" : "#d97706", padding: "6px 10px", fontSize: "0.76rem" },
                              onClick: () => handleToggleVisibility(p)
                            },
                            p.isHidden ? "Unhide" : "Hide"
                          ),
                          h("button", { className: "btn-secondary", style: { color: "#4f46e5", padding: "6px 10px", fontSize: "0.76rem" }, onClick: () => startEditProduct(p) }, "Edit"),
                          h("button", { className: "btn-secondary", style: { color: "#e11d48", padding: "6px 10px", fontSize: "0.76rem" }, onClick: () => handleDeleteProduct(p.id) }, h(TrashIcon, { size: 14 }), "Remove")
                        )
                      )
                    )
                ),
                (() => {
                  const totalPages = Math.max(1, Math.ceil(products.length / ADMIN_PAGE_SIZE));
                  if (totalPages <= 1) return null;
                  return h(
                    "div",
                    { style: { display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", flexWrap: "wrap", marginTop: "14px" } },
                    h("button", { className: "btn-secondary", disabled: adminProdPage <= 1, onClick: () => setAdminProdPage((p) => Math.max(1, p - 1)) }, "← Previous"),
                    Array.from({ length: totalPages }, (_, i) => i + 1).map((num) =>
                      h("button", { key: num, className: `cat-pill ${adminProdPage === num ? "active" : ""}`, onClick: () => setAdminProdPage(num) }, num)
                    ),
                    h("button", { className: "btn-secondary", disabled: adminProdPage >= totalPages, onClick: () => setAdminProdPage((p) => Math.min(totalPages, p + 1)) }, "Next →")
                  );
                })()
              )
            ),

            activeTab === "garage" &&
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: "18px" } },
              h(
                "section",
                { className: "section-card" },
                h(
                  "div",
                  { className: "section-header", style: { flexWrap: "wrap", gap: "12px" } },
                  h(
                    "div",
                    null,
                    h("h2", { className: "section-title", style: { margin: 0 } }, "Garage Products & IN / OUT Details (Read-Only)"),
                    h("div", { style: { fontSize: "0.82rem", color: "#6b677e", marginTop: "4px" } }, `Inside Garage (IN): ${totalInCount} units • With Delivery Guys (OUT): ${totalOutCount} units. (IN & OUT operations are handled by Garage Incharges.)`)
                  ),
                  h(
                    "div",
                    { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } },
                    h(
                      "select",
                      {
                        className: "form-input",
                        style: { width: "180px" },
                        value: garageDistrictFilter,
                        onChange: (e) => { setGarageDistrictFilter(e.target.value); setGaragePage(1); }
                      },
                      h("option", { value: "ALL" }, "All Districts"),
                      (window.SHOPHUNT_DATA.DELIVERY_LOCATIONS || []).map((loc) => {
                        const dName = loc.city.split("(")[0].trim();
                        return h("option", { key: dName, value: dName }, `${dName} Garage`);
                      })
                    ),
                    h("input", {
                      className: "form-input",
                      style: { width: "220px" },
                      placeholder: "Search product or ID (SH-...)",
                      value: garageSearch,
                      onChange: (e) => setGarageSearch(e.target.value)
                    })
                  )
                ),
                h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" } },
                  garageInventorySummary
                    .slice((garagePage - 1) * ADMIN_PAGE_SIZE, garagePage * ADMIN_PAGE_SIZE)
                    .map(({ product, inUnits, outUnits, deliveredUnits }) => {
                    const byDist = {};
                    [...inUnits, ...outUnits, ...deliveredUnits].forEach((u) => {
                      const d = u.district || "Chennai";
                      if (!byDist[d]) byDist[d] = { inCount: 0, outCount: 0, delCount: 0 };
                      if (u.status === "IN") byDist[d].inCount++;
                      else if (u.status === "OUT") byDist[d].outCount++;
                      else byDist[d].delCount++;
                    });
                    return h(
                      "div",
                      { key: product.id, style: { border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px 14px", background: "#fff" } },
                      h("div", { style: { fontWeight: 700, fontSize: "0.9rem", marginBottom: "4px" } }, product.title),
                      h(
                        "div",
                        { style: { fontSize: "0.8rem", color: "#6b677e", marginBottom: "8px" } },
                        "Total Available (IN): ", h("strong", { style: { color: "#059669" } }, inUnits.length),
                        " • Taken OUT: ", h("strong", { style: { color: "#ea580c" } }, outUnits.length),
                        " • Delivered: ", h("strong", null, deliveredUnits.length)
                      ),
                      Object.keys(byDist).length > 0 &&
                        h(
                          "div",
                          { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" } },
                          Object.entries(byDist).map(([dist, counts]) =>
                            h(
                              "span",
                              {
                                key: dist,
                                style: {
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  padding: "3px 9px",
                                  borderRadius: "8px",
                                  background: "#f5f3ff",
                                  color: "#4338ca",
                                  border: "1px solid #ddd6fe"
                                }
                              },
                              `${dist} Garage: ${counts.inCount} IN / ${counts.outCount} OUT`
                            )
                          )
                        ),
                      h(
                        "div",
                        { style: { display: "flex", gap: "6px", flexWrap: "wrap" } },
                        [...inUnits, ...outUnits].map((u) =>
                          h(
                            "span",
                            {
                              key: u.garage_id,
                              style: {
                                fontSize: "0.73rem",
                                fontWeight: 700,
                                padding: "3px 8px",
                                borderRadius: "7px",
                                background: u.status === "IN" ? "#ecfdf5" : "#fff7ed",
                                color: u.status === "IN" ? "#065f46" : "#9a3412",
                                border: `1px solid ${u.status === "IN" ? "#a7f3d0" : "#fed7aa"}`
                              }
                            },
                            `[${u.district || "Chennai"}] ${u.garage_id} • ${u.status}${u.status === "OUT" && u.delivery_boy_name ? ` (${u.delivery_boy_name})` : ""}`
                          )
                        )
                      )
                    );
                  })
                ),
                (() => {
                  const totalPages = Math.max(1, Math.ceil(garageInventorySummary.length / ADMIN_PAGE_SIZE));
                  if (totalPages <= 1) return null;
                  return h(
                    "div",
                    { style: { display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", flexWrap: "wrap", marginTop: "14px" } },
                    h("button", { className: "btn-secondary", disabled: garagePage <= 1, onClick: () => setGaragePage((p) => Math.max(1, p - 1)) }, "← Previous"),
                    Array.from({ length: totalPages }, (_, i) => i + 1).map((num) =>
                      h("button", { key: num, className: `cat-pill ${garagePage === num ? "active" : ""}`, onClick: () => setGaragePage(num) }, num)
                    ),
                    h("button", { className: "btn-secondary", disabled: garagePage >= totalPages, onClick: () => setGaragePage((p) => Math.min(totalPages, p + 1)) }, "Next →")
                  );
                })()
              ),

              h(
                "section",
                { className: "section-card" },
                h("h2", { className: "section-title", style: { marginTop: 0 } }, `Company IN & OUT Activity Log (${garageTransactions.length})`),
                garageTransactions.length === 0
                  ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No IN / OUT transactions recorded yet.")
                  : h(
                    "div",
                    { style: { overflowX: "auto" } },
                    h(
                      "table",
                      { className: "specs-table", style: { width: "100%" } },
                      h("thead", null, h("tr", null, h("th", null, "Action"), h("th", null, "Unique Garage ID"), h("th", null, "Product"), h("th", null, "Order ID"), h("th", null, "Delivery Boy"), h("th", null, "Date & Time"))),
                      h(
                        "tbody",
                        null,
                        garageTransactions.map((tx) =>
                          h(
                            "tr",
                            { key: tx.id },
                            h("td", { style: { fontWeight: 800, color: tx.action === "IN" ? "#059669" : "#ea580c" } }, tx.action),
                            h("td", { style: { fontWeight: 700 } }, tx.garage_id),
                            h("td", null, tx.product_title),
                            h("td", null, tx.order_id || "—"),
                            h("td", null, tx.delivery_boy_name || "—"),
                            h("td", null, formatDateTime(tx.action_time))
                          )
                        )
                      )
                    )
                  )
              )
            ),

            activeTab === "garages" &&
              h(
                "div",
                { className: "dash-split-grid" },
                h(
                  "section",
                  { className: "section-card" },
                  h("h2", { className: "section-title", style: { marginTop: 0 } }, "Create District Garage"),
                  h(
                    "form",
                    { onSubmit: handleCreateGarage, style: { display: "flex", flexDirection: "column", gap: "10px" } },
                    h("label", { className: "field-label" }, "District (Tamil Nadu)"),
                    h(
                      "select",
                      { className: "form-input", value: newGarageDistrict, onChange: (e) => setNewGarageDistrict(e.target.value) },
                      (window.SHOPHUNT_DATA.DELIVERY_LOCATIONS || []).map((loc) => {
                        const dName = loc.city.split("(")[0].trim();
                        return h("option", { key: dName, value: dName }, dName);
                      })
                    ),
                    h("label", { className: "field-label" }, "Garage Name"),
                    h("input", {
                      className: "form-input",
                      required: true,
                      placeholder: "e.g. Madurai Main Garage",
                      value: newGarageName,
                      onChange: (e) => setNewGarageName(e.target.value)
                    }),
                    h("label", { className: "field-label" }, "Garage Address"),
                    h("input", {
                      className: "form-input",
                      placeholder: "Street / Area, District",
                      value: newGarageAddress,
                      onChange: (e) => setNewGarageAddress(e.target.value)
                    }),
                    h("button", { type: "submit", className: "btn-primary-cta" }, "Create District Garage")
                  )
                ),
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `District Garages (${garages.length})`),
                    h("input", {
                      className: "form-input",
                      style: { width: "220px" },
                      placeholder: "Search garage, district, ID...",
                      value: garagesListSearch,
                      onChange: (e) => setGaragesListSearch(e.target.value)
                    })
                  ),
                  garages.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No district garages created yet. Create one or add district stock to auto-initialize.")
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" } },
                        garages
                          .filter((g) => {
                            const q = garagesListSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (g.name || "").toLowerCase().includes(q) || (g.district || "").toLowerCase().includes(q) || (g.id || "").toLowerCase().includes(q);
                          })
                          .map((g) => {
                          const distIn = garageUnits.filter((u) => String(u.district || "").toLowerCase() === String(g.district || "").toLowerCase() && u.status === "IN").length;
                          const distOut = garageUnits.filter((u) => String(u.district || "").toLowerCase() === String(g.district || "").toLowerCase() && u.status === "OUT").length;
                          return h(
                            "div",
                            { key: g.id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px", background: "#fff" } },
                            h(
                              "div",
                              null,
                              h("div", { style: { fontWeight: 700, fontSize: "0.9rem" } }, `${g.name} (${g.district})`),
                              h("div", { style: { fontSize: "0.78rem", color: "#6b677e" } }, `ID: ${g.id} • ${g.address || g.district} • Stock: ${distIn} IN / ${distOut} OUT`)
                            ),
                            h(
                              "button",
                              {
                                className: "btn-secondary",
                                style: { color: g.is_active ? "#059669" : "#dc2626", fontSize: "0.76rem" },
                                onClick: () => handleToggleGarage(g)
                              },
                              g.is_active ? "Active" : "Inactive"
                            )
                          );
                        })
                      )
                )
              ),

            activeTab === "incharges" &&
              h(
                "div",
                { className: "dash-split-grid" },
                h(
                  "section",
                  { className: "section-card" },
                  h("h2", { className: "section-title", style: { marginTop: 0 } }, "Create Garage Incharge"),
                  h(
                    "form",
                    { onSubmit: handleCreateIncharge, style: { display: "flex", flexDirection: "column", gap: "10px" } },
                    h("label", { className: "field-label" }, "Assign District Garage"),
                    h(
                      "select",
                      { className: "form-input", required: true, value: incGarageId, onChange: (e) => setIncGarageId(e.target.value) },
                      garages.map((g) => h("option", { key: g.id, value: g.id }, `${g.name} (${g.district})`))
                    ),
                    h("label", { className: "field-label" }, "Incharge Name"),
                    h("input", { className: "form-input", required: true, placeholder: "Full Name", value: incName, onChange: (e) => setIncName(e.target.value) }),
                    h("label", { className: "field-label" }, "Phone Number"),
                    h("input", { className: "form-input", required: true, placeholder: "10-digit mobile", value: incPhone, onChange: (e) => setIncPhone(e.target.value.replace(/\D/g, "").slice(0, 10)) }),
                    h("label", { className: "field-label" }, "Login Username"),
                    h("input", { className: "form-input", required: true, placeholder: "e.g. chennai.incharge", value: incUsername, onChange: (e) => setIncUsername(e.target.value) }),
                    h("label", { className: "field-label" }, "Password"),
                    h("input", { type: "password", className: "form-input", required: true, placeholder: "Set login password", value: incPassword, onChange: (e) => setIncPassword(e.target.value) }),
                    h("button", { type: "submit", className: "btn-primary-cta" }, "Create Incharge Account")
                  )
                ),
                h(
                  "section",
                  { className: "section-card" },
                  h(
                    "div",
                    { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                    h("h2", { className: "section-title", style: { margin: 0 } }, `District Garage Incharges (${incharges.length})`),
                    h("input", {
                      className: "form-input",
                      style: { width: "220px" },
                      placeholder: "Search name, district, username...",
                      value: inchargeSearch,
                      onChange: (e) => setInchargeSearch(e.target.value)
                    })
                  ),
                  incharges.length === 0
                    ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No garage incharges created yet.")
                    : h(
                        "div",
                        { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" } },
                        incharges
                          .filter((inc) => {
                            const q = inchargeSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (inc.name || "").toLowerCase().includes(q) || (inc.district || "").toLowerCase().includes(q) || (inc.username || "").toLowerCase().includes(q) || (inc.phone || "").includes(q);
                          })
                          .map((inc) =>
                          h(
                            "div",
                            { key: inc.id, style: { border: "1px solid #e6e3ef", borderRadius: "12px", padding: "12px", background: "#fff", display: "flex", flexDirection: "column", gap: "8px" } },
                            h(
                              "div",
                              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
                              h(
                                "div",
                                null,
                                h("div", { style: { fontWeight: 700, fontSize: "0.9rem" } }, `${inc.name} (${inc.district} Garage)`),
                                h("div", { style: { fontSize: "0.78rem", color: "#6b677e" } }, `Username: ${inc.username} • Phone: ${inc.phone || "—"}`)
                              ),
                              h(
                                "button",
                                {
                                  className: "btn-secondary",
                                  style: { color: inc.is_active ? "#059669" : "#dc2626", fontSize: "0.76rem" },
                                  onClick: () => handleToggleIncharge(inc)
                                },
                                inc.is_active ? "Active (Deactivate)" : "Inactive (Activate)"
                              )
                            ),
                            h(
                              "div",
                              { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
                              h("input", {
                                type: "password",
                                className: "form-input",
                                style: { flex: 1, minWidth: "160px", padding: "5px 8px" },
                                placeholder: "New password...",
                                value: resetPwdMap[inc.id] || "",
                                onChange: (e) => setResetPwdMap((prev) => ({ ...prev, [inc.id]: e.target.value }))
                              }),
                              h(
                                "button",
                                { className: "btn-secondary", style: { fontSize: "0.76rem" }, onClick: () => handleResetInchargePassword(inc) },
                                "Reset Password"
                              )
                            )
                          )
                        )
                      )
                )
              ),

            activeTab === "feedback" &&
              h(
                "section",
                { className: "section-card" },
                h(
                  "div",
                  { className: "section-header", style: { flexWrap: "wrap", gap: "10px" } },
                  h(
                    "div",
                    null,
                    h("h2", { className: "section-title", style: { margin: 0 } }, `Delivery Ratings & Feedback (${deliveryFeedback.length})`),
                    h("p", { style: { fontSize: "0.82rem", color: "#6b677e", margin: "4px 0 0" } }, "Private customer delivery ratings — visible only to Admin.")
                  ),
                  h("input", {
                    className: "form-input",
                    style: { width: "240px" },
                    placeholder: "Search order, customer, delivery boy...",
                    value: feedbackSearch,
                    onChange: (e) => setFeedbackSearch(e.target.value)
                  })
                ),
                deliveryFeedback.length === 0
                  ? h("p", { style: { color: "#6b677e", fontSize: "0.84rem" } }, "No delivery feedback submitted yet.")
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
                            h("th", null, "Customer Name"),
                            h("th", null, "Delivery Boy"),
                            h("th", null, "Rating"),
                            h("th", null, "Feedback"),
                            h("th", null, "Submitted Date & Time")
                          )
                        ),
                        h(
                          "tbody",
                          null,
                          deliveryFeedback
                            .filter((fb) => {
                              const q = feedbackSearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                String(fb.order_id || "").toLowerCase().includes(q) ||
                                String(fb.customer_name || "").toLowerCase().includes(q) ||
                                String(fb.delivery_boy_name || "").toLowerCase().includes(q) ||
                                String(fb.feedback || "").toLowerCase().includes(q)
                              );
                            })
                            .map((fb) =>
                            h(
                              "tr",
                              { key: fb.id },
                              h("td", { style: { fontWeight: 700 } }, fb.order_id),
                              h("td", null, fb.customer_name || "Customer"),
                              h("td", null, fb.delivery_boy_name || "—"),
                              h("td", { style: { fontWeight: 800, color: "#d97706" } }, `${fb.rating} ★`),
                              h("td", null, fb.feedback || "—"),
                              h("td", null, formatDateTime(fb.created_at))
                            )
                          )
                        )
                      )
                    )
              ),

            activeTab === "partners" &&
            h(
              "section",
              { className: "section-card" },
              h(
                "div",
                { className: "section-header", style: { flexWrap: "wrap", gap: "12px" } },
                h(
                  "div",
                  null,
                  h("h2", { className: "section-title", style: { margin: 0 } }, `Tamil Nadu Delivery Partners (${filteredPartners.length})`),
                  h("div", { style: { fontSize: "0.82rem", color: "#6b677e", marginTop: "4px" } }, "All district delivery partners registered in the company database.")
                ),
                h("input", {
                  className: "form-input",
                  style: { width: "260px" },
                  placeholder: "Search name, district, email...",
                  value: partnerSearch,
                  onChange: (e) => setPartnerSearch(e.target.value)
                })
              ),
              h(
                "div",
                { style: { overflowX: "auto", marginTop: "12px" } },
                h(
                  "table",
                  { className: "specs-table", style: { width: "100%" } },
                  h(
                    "thead",
                    null,
                    h(
                      "tr",
                      null,
                      h("th", null, "Delivery Guy Name"),
                      h("th", null, "District"),
                      h("th", null, "Hub"),
                      h("th", null, "PIN Prefix"),
                      h("th", null, "Phone"),
                      h("th", null, "Email ID"),
                      h("th", null, "Active OUT Units")
                    )
                  ),
                  h(
                    "tbody",
                    null,
                    filteredPartners.map((d) => {
                      const activeOut = garageUnits.filter((u) => u.status === "OUT" && u.delivery_boy_id === d.id).length;
                      return h(
                        "tr",
                        { key: d.id },
                        h("td", { style: { fontWeight: 700 } }, d.name),
                        h("td", null, d.district || "—"),
                        h("td", null, d.hub || "—"),
                        h("td", null, d.pin_prefix || "—"),
                        h("td", null, d.phone || "—"),
                        h("td", null, d.email),
                        h("td", { style: { fontWeight: 700, color: activeOut > 0 ? "#ea580c" : "#059669" } }, activeOut)
                      );
                    })
                  )
                )
              )
            )
          )
        )
      );
  }

  const rootEl = document.getElementById("admin-root");
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(h(AdminApp));
  } else {
    ReactDOM.render(h(AdminApp), rootEl);
  }
})();
