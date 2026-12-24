(function () {
  // Supabase Project URL and Anon Key
  const SUPABASE_URL = "https://hbgmlqjclvnqayqkkwll.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiZ21scWpjbHZucWF5cWtrd2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MTU4MzIsImV4cCI6MjExMjk5MTgzMn0.lBw-5BQJb_Qd9J6kuEXwIP8lWqzGtjH8CNiJW2oimH8";
  const DEFAULT_CLIENT_ID = "shophunt_customer_tn";
  function getActiveClientId() {
    try {
      const params = new URLSearchParams(window.location.search);
      const cust = params.get("customer");
      if (cust) {
        localStorage.setItem("shophunt_active_customer", cust);
        return cust;
      }
      const savedCust = localStorage.getItem("shophunt_active_customer");
      if (savedCust) return savedCust;
    } catch (e) {}
    return DEFAULT_CLIENT_ID;
  }
  const CLIENT_ID = getActiveClientId();

  function isCustomerLoggedIn() {
    try {
      return Boolean(localStorage.getItem("shophunt_active_customer"));
    } catch (e) {
      return false;
    }
  }

  function getSavedCustomer() {
    try {
      const raw = localStorage.getItem("shophunt_customer_details");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSavedCustomer(profile) {
    try {
      if (!profile) {
        localStorage.removeItem("shophunt_active_customer");
        localStorage.removeItem("shophunt_customer_details");
        return;
      }
      if (profile.guest_id) {
        localStorage.setItem("shophunt_active_customer", profile.guest_id);
      }
      localStorage.setItem("shophunt_customer_details", JSON.stringify(profile));
    } catch (e) {}
  }

  function getGuestId() {
    return CLIENT_ID;
  }

  const isConfigured = () =>
    Boolean(
      window.supabase &&
      SUPABASE_URL &&
      !SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
      SUPABASE_ANON_KEY &&
      !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
    );

  const client = isConfigured()
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  window.supabaseClient = client;

  function mapProductRow(row) {
    return {
      id: row.id,
      title: row.title,
      brand: row.brand,
      category: row.category,
      price: Number(row.price),
      originalPrice: Number(row.original_price),
      rating: Number(row.rating),
      reviewCount: Number(row.review_count || 0),
      prime: Boolean(row.prime),
      inStock: Boolean(row.in_stock),
      isHidden: Boolean(row.is_hidden),
      badge: row.badge || null,
      dealClaimed: row.deal_claimed !== null && row.deal_claimed !== undefined ? Number(row.deal_claimed) : null,
      deliveryText: row.delivery_text || "Tomorrow",
      artworkType: row.artwork_type || "headphones",
      imageUrl: row.image_url || null,
      subImages: Array.isArray(row.sub_images) ? row.sub_images : [],
      colors: Array.isArray(row.colors) && row.colors.length > 0 ? row.colors : [{ name: "Default", hex: "#1f2937", accent: "#6366f1" }],
      specs: row.specs || {},
      highlights: Array.isArray(row.highlights) ? row.highlights : [],
      reviews: Array.isArray(row.reviews)
        ? row.reviews.map((r) => ({
            author: r.author,
            rating: Number(r.rating),
            date: r.date,
            title: r.title,
            body: r.body
          }))
        : []
    };
  }

  function mapOrderRow(o) {
    return {
      id: o.id,
      guestId: o.guest_id || null,
      date: o.date,
      createdAt: o.created_at || null,
      status: o.status,
      items: Array.isArray(o.items) ? o.items : [],
      total: Number(o.total),
      shippingTo: o.shipping_to,
      customerPhone: o.customer_phone || "",
      deliverySpeed: o.delivery_speed,
      paymentLabel: o.payment_label,
      district: o.district || "",
      assignedGarageId: o.assigned_garage_id || "",
      deliveryOtp: o.delivery_otp || "",
      otpGeneratedAt: o.otp_generated_at || null,
      otpExpiresAt: o.otp_expires_at || null,
      otpVerifiedByCustomer: Boolean(o.otp_verified_by_customer),
      otpVerifiedByDelivery: Boolean(o.otp_verified_by_delivery),
      statusHistory: Array.isArray(o.status_history) ? o.status_history : [],
      deliveredBy: o.delivered_by || "",
      deliveredAt: o.delivered_at || null,
      customerLat: o.customer_lat !== null && o.customer_lat !== undefined ? Number(o.customer_lat) : null,
      customerLng: o.customer_lng !== null && o.customer_lng !== undefined ? Number(o.customer_lng) : null,
      mapUrl: o.map_url || ""
    };
  }

  function detectDistrictFromText(text) {
    const t = String(text || "").toLowerCase();
    if (window.SHOPHUNT_DATA && Array.isArray(window.SHOPHUNT_DATA.DELIVERY_LOCATIONS)) {
      for (const loc of window.SHOPHUNT_DATA.DELIVERY_LOCATIONS) {
        const cleanCity = loc.city.toLowerCase().split("(")[0].trim();
        if (t.includes(cleanCity) || (loc.zip && t.includes(loc.zip.slice(0, 3)))) {
          return loc.city.split("(")[0].trim();
        }
      }
    }
    if (t.includes("tuticorin") || t.includes("thoothukudi")) return "Thoothukudi";
    if (t.includes("trichy") || t.includes("tiruchirappalli")) return "Tiruchirappalli";
    if (t.includes("tirunelveli") || t.includes("nellai")) return "Tirunelveli";
    if (t.includes("madurai")) return "Madurai";
    if (t.includes("coimbatore") || t.includes("kovai")) return "Coimbatore";
    return "Chennai";
  }

  function mapGarageRow(g) {
    return {
      id: g.id,
      orderId: g.order_id,
      productId: g.product_id,
      title: g.title,
      brand: g.brand,
      colorName: g.color_name || "Default",
      qty: Number(g.qty || 1),
      price: Number(g.price || 0),
      artworkType: g.artwork_type || "headphones",
      imageUrl: g.image_url || null,
      qrCode: g.qr_code,
      status: g.status || "IN_GARAGE",
      inTime: g.in_time || g.created_at || null,
      outTime: g.out_time || null,
      history: Array.isArray(g.history) ? g.history : []
    };
  }

  function fileToCompressedDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read image"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          const maxDim = 640;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.SHOPHUNT_SUPABASE = {
    isConfigured,
    getGuestId,
    isCustomerLoggedIn,
    getSavedCustomer,
    setSavedCustomer,

    async uploadProductImage(file, productId) {
      if (!file) return null;
      if (client) {
        try {
          const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
          const path = `${productId}.${ext}`;
          const { error } = await client.storage.from("product-images").upload(path, file, { upsert: true });
          if (!error) {
            const { data } = client.storage.from("product-images").getPublicUrl(path);
            if (data && data.publicUrl) return data.publicUrl;
          }
        } catch (err) {
          // Fallback to compressed Data URL if Storage bucket is not created
        }
      }
      return fileToCompressedDataUrl(file);
    },

    async authenticateStaff(email, password) {
      if (!client) return { ok: false, error: "Supabase not configured", data: null };
      const cleanEmail = (email || "").trim().toLowerCase();
      const { data, error } = await client
        .from("staff_users")
        .select("id, name, email, password, role, district, pin_prefix, aliases, hub, phone")
        .ilike("email", cleanEmail)
        .maybeSingle();
      if (error) return { ok: false, error: error.message, data: null };
      if (!data || data.password !== password) {
        return { ok: false, error: "Invalid email or password.", data: null };
      }
      return {
        ok: true,
        data: {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          district: data.district,
          pinPrefix: data.pin_prefix,
          aliases: Array.isArray(data.aliases) ? data.aliases : [],
          hub: data.hub,
          phone: data.phone
        }
      };
    },

    async getDeliveryPartnerByEmail(email) {
      if (!client) return { ok: false, data: null };
      const cleanEmail = (email || "").trim().toLowerCase();
      const { data, error } = await client
        .from("staff_users")
        .select("id, name, email, role, district, pin_prefix, aliases, hub, phone")
        .ilike("email", cleanEmail)
        .eq("role", "delivery")
        .maybeSingle();
      if (error || !data) return { ok: false, data: null };
      return {
        ok: true,
        data: {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          district: data.district,
          pinPrefix: data.pin_prefix,
          aliases: Array.isArray(data.aliases) ? data.aliases : [],
          hub: data.hub,
          phone: data.phone
        }
      };
    },

    async fetchAllDeliveryPartners() {
      if (!client) return { ok: false, error: "Supabase not configured", data: [] };
      const { data, error } = await client
        .from("staff_users")
        .select("id, name, email, role, district, pin_prefix, hub, phone")
        .eq("role", "delivery")
        .order("district", { ascending: true });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async fetchCatalog(opts = {}) {
      if (!client) return { ok: false, error: "Database client not initialized", data: null };
      const includeHidden = Boolean(opts && opts.includeHidden);
      let query = client
        .from("products")
        .select("*, reviews(author, rating, date, title, body)")
        .order("id", { ascending: true });
      if (!includeHidden) {
        query = query.or("is_hidden.is.null,is_hidden.eq.false");
      }
      const { data, error } = await query;
      if (error) {
        return { ok: false, error: error.message, data: null };
      }
      if (Array.isArray(data) && data.length === 0 && window.SHOPHUNT_DATA && Array.isArray(window.SHOPHUNT_DATA.PRODUCTS)) {
        const seedRows = window.SHOPHUNT_DATA.PRODUCTS.map((p) => ({
          id: p.id,
          title: p.title,
          brand: p.brand,
          category: p.category,
          price: Number(p.price),
          original_price: Number(p.originalPrice),
          rating: Number(p.rating || 4.8),
          review_count: Number(p.reviewCount || 0),
          prime: Boolean(p.prime),
          in_stock: p.inStock !== false,
          is_hidden: false,
          badge: p.badge || null,
          deal_claimed: p.dealClaimed !== undefined ? p.dealClaimed : null,
          delivery_text: p.deliveryText || "Standard 3-5 Days",
          artwork_type: p.artworkType || "headphones",
          image_url: p.imageUrl || null,
          colors: p.colors || [],
          specs: p.specs || {},
          highlights: p.highlights || []
        }));
        const { error: seedErr } = await client.from("products").upsert(seedRows);
        if (seedErr) {
          return { ok: false, error: seedErr.message, data: null };
        }
        return { ok: true, data: window.SHOPHUNT_DATA.PRODUCTS };
      }
      return { ok: true, data: Array.isArray(data) ? data.map(mapProductRow) : [] };
    },

    async fetchCatalogPage({
      page = 1,
      pageSize = 12,
      category = "All",
      search = "",
      priceRange = "all",
      minRating = 0,
      primeOnly = false,
      dealsOnly = false,
      sortBy = "featured",
      includeHidden = false
    } = {}) {
      if (!client) return { ok: false, error: "Database not configured", data: [], total: 0 };
      const safePage = Math.max(1, Number(page) || 1);
      const safeSize = Math.max(1, Number(pageSize) || 12);
      const from = (safePage - 1) * safeSize;
      const to = from + safeSize - 1;

      let query = client
        .from("products")
        .select("*, reviews(author, rating, date, title, body)", { count: "exact" });

      if (!includeHidden) {
        query = query.or("is_hidden.is.null,is_hidden.eq.false");
      }
      if (category && category !== "All") {
        query = query.eq("category", category);
      }
      if (search && search.trim()) {
        const q = search.trim();
        query = query.or(`title.ilike.%${q}%,brand.ilike.%${q}%,category.ilike.%${q}%`);
      }
      if (priceRange === "under4000") query = query.lt("price", 4000);
      else if (priceRange === "under5000") query = query.lt("price", 5000);
      else if (priceRange === "under6000") query = query.lt("price", 6000);
      else if (priceRange === "5000to10000") query = query.gte("price", 5000).lte("price", 10000);
      else if (priceRange === "10000to20000") query = query.gte("price", 10000).lte("price", 20000);
      else if (priceRange === "20000to35000") query = query.gte("price", 20000).lte("price", 35000);
      else if (priceRange === "35000plus") query = query.gte("price", 35000);
      else if (priceRange === "4000to12000") query = query.gte("price", 4000).lte("price", 12000);
      else if (priceRange === "12000to25000") query = query.gte("price", 12000).lte("price", 25000);
      else if (priceRange === "25000plus") query = query.gte("price", 25000);
      else if (typeof priceRange === "string" && priceRange.startsWith("step:")) {
        const minAmt = Number(priceRange.split(":")[1] || 0);
        if (minAmt >= 5000 && minAmt <= 10000) {
          query = query.gte("price", minAmt).lte("price", 10000);
        } else {
          query = query.gte("price", minAmt);
        }
      }

      if (minRating > 0) query = query.gte("rating", minRating);
      if (primeOnly) query = query.eq("prime", true);
      if (dealsOnly) query = query.not("deal_claimed", "is", null);

      if (sortBy === "price-asc") query = query.order("price", { ascending: true });
      else if (sortBy === "price-desc") query = query.order("price", { ascending: false });
      else if (sortBy === "rating") query = query.order("rating", { ascending: false });
      else query = query.order("id", { ascending: true });

      const { data, error, count } = await query.range(from, to);
      if (error) {
        return { ok: false, error: error.message, data: [], total: 0 };
      }
      return {
        ok: true,
        data: Array.isArray(data) ? data.map(mapProductRow) : [],
        total: Number(count || 0),
        page: safePage,
        pageSize: safeSize
      };
    },

    async toggleProductVisibility(productId, isHidden) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { error } = await client
        .from("products")
        .update({ is_hidden: Boolean(isHidden) })
        .eq("id", productId);
      if (error) {
        if (String(error.message || "").includes("is_hidden")) {
          return {
            ok: false,
            error: "Missing 'is_hidden' column in DB. Please run the updated supabase/schema.sql in your SQL Editor (which adds is_hidden and reloads the schema cache)."
          };
        }
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },

    async submitDeliveryFeedback({ orderId, customerId, customerName, deliveryBoyName, rating, feedback }) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { data: ord } = await client.from("orders").select("status").eq("id", orderId).maybeSingle();
      if (!ord || ord.status !== "Delivered") {
        return { ok: false, error: "Feedback can only be submitted after the order is Delivered." };
      }
      const { error } = await client.from("delivery_feedback").insert({
        order_id: orderId,
        customer_id: customerId || CLIENT_ID,
        customer_name: customerName || "Customer",
        delivery_boy_name: deliveryBoyName || "Delivery Partner",
        rating: Number(rating),
        feedback: (feedback || "").trim()
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async fetchCustomerFeedbackOrderIds() {
      if (!client) return { ok: false, data: [] };
      const { data, error } = await client
        .from("delivery_feedback")
        .select("order_id")
        .eq("customer_id", CLIENT_ID);
      if (error) return { ok: false, data: [] };
      return { ok: true, data: (data || []).map((r) => r.order_id) };
    },

    async fetchAllDeliveryFeedback() {
      if (!client) return { ok: false, error: "Database not configured", data: [] };
      const { data, error } = await client
        .from("delivery_feedback")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async insertProduct(product) {
      if (!client) return { ok: false, error: "Supabase client not configured" };
      const { error } = await client.from("products").upsert({
        id: product.id,
        title: product.title,
        brand: product.brand,
        category: product.category,
        price: Number(product.price),
        original_price: Number(product.originalPrice),
        rating: Number(product.rating || 4.8),
        review_count: Number(product.reviewCount || 1),
        prime: Boolean(product.prime),
        in_stock: product.inStock !== false,
        is_hidden: Boolean(product.isHidden),
        badge: product.badge || null,
        deal_claimed: product.dealClaimed !== undefined ? product.dealClaimed : null,
        delivery_text: product.deliveryText || "Tomorrow",
        artwork_type: product.artworkType || "headphones",
        image_url: product.imageUrl || null,
        sub_images: Array.isArray(product.subImages) ? product.subImages : [],
        colors: product.colors || [],
        specs: product.specs || {},
        highlights: product.highlights || []
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },

    async deleteProduct(productId) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { error } = await client.from("products").delete().eq("id", productId);
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },

    async insertReview(productId, reviewObj) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const { error } = await client.from("reviews").insert({
        product_id: productId,
        author: reviewObj.author,
        rating: reviewObj.rating,
        date: reviewObj.date,
        title: reviewObj.title,
        body: reviewObj.body
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      await this.assignGarageUnitsToOrder(order);
      return { ok: true };
    },

    async fetchOrders() {
      if (!client) return { ok: false, error: "Database not configured", data: [] };
      const { data, error } = await client
        .from("orders")
        .select("*")
        .eq("guest_id", CLIENT_ID)
        .order("created_at", { ascending: false });
      if (error) {
        return { ok: false, error: error.message, data: [] };
      }
      return { ok: true, data: Array.isArray(data) ? data.map(mapOrderRow) : [] };
    },

    async fetchAllOrders() {
      if (!client) return { ok: false, error: "Database not configured", data: [] };
      const { data, error } = await client
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        return { ok: false, error: error.message, data: [] };
      }
      return { ok: true, data: Array.isArray(data) ? data.map(mapOrderRow) : [] };
    },

    async insertOrder(order) {
      if (!client) return { ok: false, error: "Database not configured" };
      const district = order.district || detectDistrictFromText(order.shippingTo);
      const { data: garageRow } = await client
        .from("garages")
        .select("id, name, district")
        .ilike("district", district)
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();

      const assignedGarageId = (garageRow && garageRow.id) || `GAR-${district.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6)}`;
      if (!garageRow) {
        await client.from("garages").upsert({
          id: assignedGarageId,
          name: `${district} District Garage`,
          district,
          address: `${district}, Tamil Nadu`,
          is_active: true
        });
      }

      const nowIso = new Date().toISOString();
      const history = [
        { stage: "Order Placed", time: nowIso, note: `Order ${order.id} placed` },
        { stage: "Order Confirmed", time: nowIso, note: "Payment & details confirmed" },
        { stage: "Assigned to District Garage", time: nowIso, note: `Assigned to ${district} Garage (${assignedGarageId})` }
      ];

      // IMPORTANT: OTP is NOT generated on order placement; only when Out for Delivery
      const { error } = await client.from("orders").insert({
        id: order.id,
        guest_id: CLIENT_ID,
        date: order.date,
        status: order.status || "Confirmed",
        items: order.items,
        total: order.total,
        shipping_to: order.shippingTo,
        customer_phone: order.customerPhone || "",
        delivery_speed: order.deliverySpeed,
        payment_label: order.paymentLabel,
        district,
        assigned_garage_id: assignedGarageId,
        delivery_otp: null,
        otp_verified_by_customer: false,
        otp_verified_by_delivery: false,
        status_history: history,
        customer_lat: order.customerLat !== undefined ? order.customerLat : null,
        customer_lng: order.customerLng !== undefined ? order.customerLng : null,
        map_url: order.mapUrl || (order.customerLat && order.customerLng ? `https://www.google.com/maps/search/?api=1&query=${order.customerLat},${order.customerLng}` : null)
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      await this.assignGarageUnitsToOrder({ ...order, district, assignedGarageId });
      return { ok: true, district, assignedGarageId };
    },

    async updateOrderStatus(orderId, fields) {
      if (!client) return { ok: false, error: "Database not configured" };
      const payload = {};
      if (fields.status !== undefined) payload.status = fields.status;
      if (fields.deliveredBy !== undefined) payload.delivered_by = fields.deliveredBy;
      if (fields.deliveredAt !== undefined) payload.delivered_at = fields.deliveredAt;
      if (fields.statusHistory !== undefined) payload.status_history = fields.statusHistory;
      const { error } = await client.from("orders").update(payload).eq("id", orderId);
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },

    async fetchGarageItems() {
      if (!client) return { ok: false, error: "Supabase not configured", data: [] };
      const { data, error } = await client
        .from("garage_items")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        return { ok: false, error: error.message, data: [] };
      }
      return { ok: true, data: Array.isArray(data) ? data.map(mapGarageRow) : [] };
    },

    async insertGarageItems(items) {
      if (!client || !items || items.length === 0) return { ok: false, error: "Nothing to insert" };
      const rows = items.map((g) => ({
        id: g.id,
        order_id: g.orderId,
        product_id: g.productId,
        title: g.title,
        brand: g.brand,
        color_name: g.colorName,
        qty: g.qty,
        price: g.price,
        artwork_type: g.artworkType,
        image_url: g.imageUrl || null,
        qr_code: g.qrCode,
        status: g.status,
        in_time: g.inTime,
        out_time: g.outTime || null,
        history: g.history || []
      }));
      const { error } = await client.from("garage_items").upsert(rows);
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },

    async updateGarageItem(id, patch) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const payload = {};
      if (patch.status !== undefined) payload.status = patch.status;
      if (patch.inTime !== undefined) payload.in_time = patch.inTime;
      if (patch.outTime !== undefined) payload.out_time = patch.outTime;
      if (patch.history !== undefined) payload.history = patch.history;
      const { error } = await client.from("garage_items").update(payload).eq("id", id);
      if (error) {
        return { ok: false, error: error.message };
      }
      await this.assignGarageUnitsToOrder(order);
      return { ok: true };
    },

    async fetchCart() {
      if (!client) return { ok: false, data: [] };
      const { data, error } = await client
        .from("cart_items")
        .select("product_id, color_name, qty")
        .eq("guest_id", CLIENT_ID);
      if (error) return { ok: false, error: error.message, data: [] };
      return {
        ok: true,
        data: Array.isArray(data)
          ? data.map((c) => ({ productId: c.product_id, colorName: c.color_name, qty: Number(c.qty) }))
          : []
      };
    },

    async syncCart(cart) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const { error: delErr } = await client.from("cart_items").delete().eq("guest_id", CLIENT_ID);
      if (delErr) return { ok: false, error: delErr.message };
      if (cart.length === 0) return { ok: true };
      const rows = cart.map((c) => ({
        guest_id: CLIENT_ID,
        product_id: c.productId,
        color_name: c.colorName,
        qty: c.qty
      }));
      const { error } = await client.from("cart_items").insert(rows);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async fetchWishlist() {
      if (!client) return { ok: false, data: [] };
      const { data, error } = await client
        .from("wishlists")
        .select("product_id")
        .eq("guest_id", CLIENT_ID);
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data.map((w) => w.product_id) : [] };
    },

    async syncWishlist(wishlistIds) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const { error: delErr } = await client.from("wishlists").delete().eq("guest_id", CLIENT_ID);
      if (delErr) return { ok: false, error: delErr.message };
      if (wishlistIds.length === 0) return { ok: true };
      const rows = wishlistIds.map((pid) => ({
        guest_id: CLIENT_ID,
        product_id: pid
      }));
      const { error } = await client.from("wishlists").insert(rows);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async fetchProfile() {
      if (!client) return { ok: false, data: null };
      const { data, error } = await client
        .from("profiles")
        .select("guest_id, name, email, phone, is_prime, location")
        .eq("guest_id", CLIENT_ID)
        .maybeSingle();
      if (error) return { ok: false, error: error.message, data: null };
      return { ok: true, data };
    },

    async findCustomerByIdentifier(identifier) {
      if (!client) return { ok: false, error: "Supabase not configured", data: null };
      const val = (identifier || "").trim().toLowerCase();
      if (!val) return { ok: false, error: "Empty identifier", data: null };
      const { data, error } = await client
        .from("profiles")
        .select("guest_id, name, email, phone, is_prime, location")
        .or(`email.ilike.${val},phone.eq.${val}`)
        .limit(1)
        .maybeSingle();
      if (error) return { ok: false, error: error.message, data: null };
      return { ok: true, data };
    },

    async createCustomerAccount({ name, email, phone }) {
      if (!client) return { ok: false, error: "Supabase not configured", data: null };
      const cleanEmail = (email || "").trim().toLowerCase();
      const cleanPhone = (phone || "").trim();
      const gid = "cust_" + (cleanPhone || cleanEmail.replace(/[^a-z0-9]/g, "_"));
      const row = {
        guest_id: gid,
        name: (name || "ShopHunt Customer").trim(),
        email: cleanEmail,
        phone: cleanPhone,
        is_prime: true,
        location: window.SHOPHUNT_DATA ? window.SHOPHUNT_DATA.DELIVERY_LOCATIONS[0] : null
      };
      const { error } = await client.from("profiles").upsert(row);
      if (error) return { ok: false, error: error.message, data: null };
      return { ok: true, data: row };
    },

    async upsertProfile(profile, location) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const { error } = await client.from("profiles").upsert({
        guest_id: CLIENT_ID,
        name: profile.name,
        email: profile.email,
        phone: profile.phone || null,
        is_prime: Boolean(profile.isPrime),
        location: location || null
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    /* ==================== GARAGE INVENTORY MANAGEMENT SYSTEM ==================== */

    generateUniqueGarageId(existingSet, label = "SH") {
      const used = existingSet || new Set();
      const clean = String(label || "SH").toUpperCase().replace(/[^A-Z]/g, "");
      const code = (clean.slice(0, 2) || "SH").padEnd(2, "X");
      let seq = 10001 + used.size;
      let candidate = "";
      do {
        const rand = Math.floor(10000 + Math.random() * 89999);
        candidate = `SH-${code}-${seq <= 99999 ? seq : rand}`;
        seq++;
      } while (used.has(candidate));
      used.add(candidate);
      return candidate;
    },

    async fetchGarageUnits() {
      if (!client) return { ok: false, error: "Supabase not configured", data: [] };
      const { data, error } = await client
        .from("garage_units")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async ensureGarageUnitsForCatalog(products, defaultQty = 4) {
      if (!client || !Array.isArray(products) || products.length === 0) return { ok: false };
      const { data: existing, error } = await client.from("garage_units").select("garage_id, product_id");
      if (error) return { ok: false, error: error.message };
      const usedIds = new Set((existing || []).map((u) => u.garage_id));
      const countByProd = {};
      (existing || []).forEach((u) => {
        countByProd[u.product_id] = (countByProd[u.product_id] || 0) + 1;
      });
      const toInsert = [];
      products.forEach((p) => {
        if ((countByProd[p.id] || 0) === 0) {
          const color = (p.colors && p.colors[0] && p.colors[0].name) || "Default";
          for (let i = 0; i < defaultQty; i++) {
            toInsert.push({
              garage_id: this.generateUniqueGarageId(usedIds),
              product_id: p.id,
              product_title: p.title,
              brand: p.brand || "ShopHunt",
              color_name: color,
              status: "IN"
            });
          }
        }
      });
      if (toInsert.length > 0) {
        const { error: insErr } = await client.from("garage_units").insert(toInsert);
        if (insErr) return { ok: false, error: insErr.message };
      }
      return { ok: true, added: toInsert.length };
    },

    async fetchGarages() {
      if (!client) return { ok: false, error: "Database not configured", data: [] };
      const { data, error } = await client
        .from("garages")
        .select("*")
        .order("district", { ascending: true });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async createGarage({ name, district, address }) {
      if (!client) return { ok: false, error: "Database not configured" };
      const cleanDist = (district || "").trim();
      if (!cleanDist || !name.trim()) return { ok: false, error: "District and Garage Name are required." };
      const id = `GAR-${cleanDist.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)}-${Math.floor(10 + Math.random() * 90)}`;
      const row = {
        id,
        name: name.trim(),
        district: cleanDist,
        address: (address || `${cleanDist}, Tamil Nadu`).trim(),
        is_active: true
      };
      const { error } = await client.from("garages").insert(row);
      if (error) return { ok: false, error: error.message };
      return { ok: true, data: row };
    },

    async toggleGarageActive(id, isActive) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { error } = await client.from("garages").update({ is_active: Boolean(isActive) }).eq("id", id);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async addGarageUnitsForProduct(product, count = 1, district = "Chennai", garageId = null) {
      if (!client || !product) return { ok: false, error: "Database not configured" };
      const qty = Math.max(1, Math.min(200, Number(count) || 1));
      const { data: existing, error } = await client.from("garage_units").select("garage_id");
      if (error) return { ok: false, error: error.message };
      const usedIds = new Set((existing || []).map((u) => u.garage_id));
      const color = (product.colors && product.colors[0] && product.colors[0].name) || "Default";
      const dist = (district || "Chennai").trim();
      const hubId = garageId || `GAR-${dist.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6)}`;
      const rows = [];
      for (let i = 0; i < qty; i++) {
        rows.push({
          garage_id: this.generateUniqueGarageId(usedIds, product.brand || product.title),
          product_id: product.id,
          product_title: product.title,
          brand: product.brand || "ShopHunt",
          color_name: color,
          status: "IN",
          district: dist,
          hub_garage_id: hubId
        });
      }
      const { error: insErr } = await client.from("garage_units").insert(rows);
      if (insErr) return { ok: false, error: insErr.message };
      return { ok: true, data: rows };
    },

    async addDistrictInventoryBatch(product, districtQuantities) {
      if (!client || !product || !districtQuantities) return { ok: false, error: "Invalid input" };
      const entries = Object.entries(districtQuantities).filter(([, q]) => Number(q) > 0);
      if (entries.length === 0) return { ok: true, totalAdded: 0 };

      const { data: existing, error } = await client.from("garage_units").select("garage_id");
      if (error) return { ok: false, error: error.message };
      const usedIds = new Set((existing || []).map((u) => u.garage_id));

      const { data: garages } = await client.from("garages").select("id, district");
      const garageByDist = {};
      (garages || []).forEach((g) => {
        garageByDist[g.district.toLowerCase()] = g.id;
      });

      const color = (product.colors && product.colors[0] && product.colors[0].name) || "Default";
      const rows = [];

      for (const [dist, rawQty] of entries) {
        const qty = Math.max(0, Math.min(200, Number(rawQty) || 0));
        if (qty <= 0) continue;
        let hubId = garageByDist[dist.toLowerCase()];
        if (!hubId) {
          hubId = `GAR-${dist.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6)}`;
          await client.from("garages").upsert({
            id: hubId,
            name: `${dist} District Garage`,
            district: dist,
            address: `${dist}, Tamil Nadu`,
            is_active: true
          });
          garageByDist[dist.toLowerCase()] = hubId;
        }
        for (let i = 0; i < qty; i++) {
          rows.push({
            garage_id: this.generateUniqueGarageId(usedIds, product.brand || product.title),
            product_id: product.id,
            product_title: product.title,
            brand: product.brand || "ShopHunt",
            color_name: color,
            status: "IN",
            district: dist,
            hub_garage_id: hubId
          });
        }
      }

      if (rows.length > 0) {
        const { error: insErr } = await client.from("garage_units").insert(rows);
        if (insErr) return { ok: false, error: insErr.message };
      }
      return { ok: true, totalAdded: rows.length };
    },

    async assignGarageUnitsToOrder(order) {
      if (!client || !order || !Array.isArray(order.items)) return { ok: false };
      const orderDist = order.district || detectDistrictFromText(order.shippingTo);
      const { data: allUnits } = await client.from("garage_units").select("*");
      const usedIds = new Set((allUnits || []).map((u) => u.garage_id));
      const orderItemsRows = [];

      for (const item of order.items) {
        const needed = Number(item.qty || 1);
        // Strictly match units from the customer's district garage first (never mix districts)
        const districtUnits = (allUnits || []).filter(
          (u) =>
            u.product_id === item.productId &&
            u.status === "IN" &&
            !u.assigned_order_id &&
            String(u.district || "Chennai").toLowerCase() === orderDist.toLowerCase()
        );
        const chosenIds = [];
        for (let i = 0; i < needed; i++) {
          if (districtUnits[i]) {
            chosenIds.push(districtUnits[i].garage_id);
            districtUnits[i].assigned_order_id = order.id;
            await client
              .from("garage_units")
              .update({ assigned_order_id: order.id })
              .eq("garage_id", districtUnits[i].garage_id);
          } else {
            const newGid = this.generateUniqueGarageId(usedIds, item.title);
            chosenIds.push(newGid);
            await client.from("garage_units").insert({
              garage_id: newGid,
              product_id: item.productId,
              product_title: item.title,
              brand: "ShopHunt",
              color_name: item.colorName || "Default",
              status: "IN",
              district: orderDist,
              hub_garage_id: order.assignedGarageId || null,
              assigned_order_id: order.id
            });
          }
        }
        orderItemsRows.push({
          order_id: order.id,
          product_id: item.productId,
          title: item.title,
          color_name: item.colorName || "Default",
          qty: needed,
          price: Number(item.price || 0),
          garage_ids: chosenIds
        });
      }

      if (orderItemsRows.length > 0) {
        await client.from("order_items").insert(orderItemsRows);
      }
      return { ok: true };
    },

    async fetchOrderItemsMap() {
      if (!client) return { ok: false, data: {} };
      const { data, error } = await client.from("order_items").select("*");
      if (error) return { ok: false, error: error.message, data: {} };
      const map = {};
      (data || []).forEach((row) => {
        if (!map[row.order_id]) map[row.order_id] = [];
        map[row.order_id].push(row);
      });
      return { ok: true, data: map };
    },

    async fetchGarageTransactions() {
      if (!client) return { ok: false, error: "Supabase not configured", data: [] };
      const { data, error } = await client
        .from("garage_transactions")
        .select("*")
        .order("action_time", { ascending: false });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async deliveryOutGarageUnits({ orderId, garageIds, deliveryBoy }) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const cleanIds = (garageIds || []).map((id) => id.trim().toUpperCase()).filter(Boolean);
      if (cleanIds.length === 0) return { ok: false, error: "Select or scan at least one Garage ID." };

      const { data: units, error } = await client
        .from("garage_units")
        .select("*")
        .in("garage_id", cleanIds);
      if (error) return { ok: false, error: error.message };
      if (!units || units.length !== cleanIds.length) {
        return { ok: false, error: "One or more Garage IDs were not found in the database." };
      }

      const alreadyOut = units.filter((u) => u.status !== "IN");
      if (alreadyOut.length > 0) {
        return {
          ok: false,
          error: `Duplicate OUT prevented: ${alreadyOut.map((u) => `${u.garage_id} (${u.status})`).join(", ")} is already OUT or DELIVERED.`
        };
      }

      const nowIso = new Date().toISOString();
      const { error: updErr } = await client
        .from("garage_units")
        .update({
          status: "OUT",
          assigned_order_id: orderId,
          delivery_boy_id: deliveryBoy.id || null,
          delivery_boy_name: deliveryBoy.name || "Delivery Partner",
          last_out_at: nowIso
        })
        .in("garage_id", cleanIds);
      if (updErr) return { ok: false, error: updErr.message };

      const txRows = units.map((u) => ({
        id: `TX-OUT-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
        garage_id: u.garage_id,
        product_id: u.product_id,
        product_title: u.product_title,
        order_id: orderId,
        delivery_boy_id: deliveryBoy.id || null,
        delivery_boy_name: deliveryBoy.name || "Delivery Partner",
        action: "OUT",
        status: "PENDING",
        qty: 1,
        action_time: nowIso,
        note: `Collected for Order ${orderId}`
      }));
      const { error: txErr } = await client.from("garage_transactions").insert(txRows);
      if (txErr) return { ok: false, error: txErr.message };

      const { data: ordRow } = await client.from("orders").select("status_history").eq("id", orderId).maybeSingle();
      const prevHist = (ordRow && Array.isArray(ordRow.status_history)) ? ordRow.status_history : [];
      await client
        .from("orders")
        .update({
          status: "Product Collected from Garage",
          status_history: [
            ...prevHist,
            { stage: "Product Collected from Garage", time: nowIso, note: `Collected by ${deliveryBoy.name || "Delivery Partner"} (${cleanIds.join(", ")})` }
          ]
        })
        .eq("id", orderId);

      return { ok: true, count: cleanIds.length };
    },

    async markOutForDeliveryWithOtp(orderId, deliveryBoy) {
      if (!client || !orderId) return { ok: false, error: "Database not configured" };
      const { data: ord, error: fetchErr } = await client
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();
      if (fetchErr || !ord) return { ok: false, error: (fetchErr && fetchErr.message) || "Order not found" };
      if (ord.status === "Delivered" || ord.status === "Cancelled") {
        return { ok: false, error: `Cannot mark Out for Delivery when order is ${ord.status}.` };
      }

      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const now = new Date();
      const nowIso = now.toISOString();
      const expiresIso = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
      const prevHist = Array.isArray(ord.status_history) ? ord.status_history : [];

      const { error } = await client
        .from("orders")
        .update({
          status: "Out for Delivery",
          delivery_otp: otp,
          otp_generated_at: nowIso,
          otp_expires_at: expiresIso,
          otp_verified_by_customer: false,
          otp_verified_by_delivery: false,
          delivered_by: deliveryBoy ? deliveryBoy.name : ord.delivered_by,
          status_history: [
            ...prevHist,
            { stage: "Out for Delivery", time: nowIso, note: `Partner ${deliveryBoy ? deliveryBoy.name : ""} is out for delivery` }
          ]
        })
        .eq("id", orderId);
      if (error) return { ok: false, error: error.message };
      return { ok: true, otp, expiresAt: expiresIso };
    },

    async confirmDeliveryByCustomer(orderId, enteredOtp) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { data: ord, error: fetchErr } = await client.from("orders").select("*").eq("id", orderId).maybeSingle();
      if (fetchErr || !ord) return { ok: false, error: "Order not found." };
      if (ord.status !== "Out for Delivery") {
        return { ok: false, error: "Order must be Out for Delivery to confirm." };
      }
      if (!ord.delivery_otp) return { ok: false, error: "OTP has not been generated or is already invalidated." };
      if (ord.otp_expires_at && new Date(ord.otp_expires_at).getTime() < Date.now()) {
        return { ok: false, error: "Delivery OTP has expired. Ask the delivery partner to regenerate." };
      }
      if (String(enteredOtp || "").trim() !== String(ord.delivery_otp).trim()) {
        return { ok: false, error: "Invalid OTP. Please enter the exact OTP shown on your order." };
      }

      const nowIso = new Date().toISOString();
      const bothConfirmed = Boolean(ord.otp_verified_by_delivery);
      const prevHist = Array.isArray(ord.status_history) ? ord.status_history : [];
      const updatePayload = { otp_verified_by_customer: true };

      if (bothConfirmed) {
        updatePayload.status = "Delivered";
        updatePayload.delivery_otp = null;
        updatePayload.delivered_at = nowIso;
        updatePayload.status_history = [
          ...prevHist,
          { stage: "Delivered", time: nowIso, note: `Confirmed by both customer and ${ord.delivered_by || "delivery partner"}` }
        ];
      }

      const { error } = await client.from("orders").update(updatePayload).eq("id", orderId);
      if (error) return { ok: false, error: error.message };
      if (bothConfirmed) await this.markOrderUnitsDelivered(orderId);
      return { ok: true, completed: bothConfirmed };
    },

    async confirmDeliveryByPartner(orderId, enteredOtp, enteredPhone, deliveryBoy) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { data: ord, error: fetchErr } = await client.from("orders").select("*").eq("id", orderId).maybeSingle();
      if (fetchErr || !ord) return { ok: false, error: "Order not found." };
      if (ord.status !== "Out for Delivery") {
        return { ok: false, error: "Mark the order 'Out for Delivery' first to generate the OTP." };
      }
      if (!ord.delivery_otp) return { ok: false, error: "OTP is missing or already invalidated." };
      if (ord.otp_expires_at && new Date(ord.otp_expires_at).getTime() < Date.now()) {
        return { ok: false, error: "Delivery OTP has expired." };
      }
      if (ord.customer_phone && String(enteredPhone || "").trim() !== String(ord.customer_phone).trim()) {
        return { ok: false, error: "Customer phone number does not match this order." };
      }
      if (String(enteredOtp || "").trim() !== String(ord.delivery_otp).trim()) {
        return { ok: false, error: "Invalid OTP. Ask the customer for the correct Delivery OTP." };
      }

      const nowIso = new Date().toISOString();
      const prevHist = Array.isArray(ord.status_history) ? ord.status_history : [];
      const updatePayload = {
        otp_verified_by_delivery: true,
        otp_verified_by_customer: true,
        delivered_by: deliveryBoy ? deliveryBoy.name : ord.delivered_by,
        status: "Delivered",
        delivery_otp: null,
        delivered_at: nowIso,
        status_history: [
          ...prevHist,
          { stage: "Delivered", time: nowIso, note: `OTP matched & delivered by ${deliveryBoy ? deliveryBoy.name : "delivery partner"}` }
        ]
      };

      const { error } = await client.from("orders").update(updatePayload).eq("id", orderId);
      if (error) return { ok: false, error: error.message };
      await this.markOrderUnitsDelivered(orderId);
      return { ok: true, completed: true };
    },

    async deliveryInGarageUnits({ orderId, garageIds, deliveryBoy }) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const cleanIds = (garageIds || []).map((id) => id.trim().toUpperCase()).filter(Boolean);
      if (cleanIds.length === 0) return { ok: false, error: "Enter or scan the original unique Garage ID(s)." };

      const { data: units, error } = await client
        .from("garage_units")
        .select("*")
        .in("garage_id", cleanIds);
      if (error) return { ok: false, error: error.message };
      if (!units || units.length !== cleanIds.length) {
        return { ok: false, error: "Original Garage ID not found in database." };
      }

      const notOut = units.filter((u) => u.status !== "OUT");
      if (notOut.length > 0) {
        return {
          ok: false,
          error: `Return blocked: ${notOut.map((u) => `${u.garage_id} (${u.status})`).join(", ")} was never taken OUT or is already IN garage.`
        };
      }

      const wrongOrder = units.filter((u) => u.assigned_order_id && u.assigned_order_id !== orderId);
      if (wrongOrder.length > 0) {
        return {
          ok: false,
          error: `Mismatch: ${wrongOrder.map((u) => u.garage_id).join(", ")} belongs to a different order.`
        };
      }

      const nowIso = new Date().toISOString();
      const { error: updErr } = await client
        .from("garage_units")
        .update({
          status: "IN",
          assigned_order_id: null,
          last_in_at: nowIso
        })
        .in("garage_id", cleanIds);
      if (updErr) return { ok: false, error: updErr.message };

      const txRows = units.map((u) => ({
        id: `TX-IN-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
        garage_id: u.garage_id,
        product_id: u.product_id,
        product_title: u.product_title,
        order_id: orderId,
        delivery_boy_id: deliveryBoy.id || null,
        delivery_boy_name: deliveryBoy.name || u.delivery_boy_name || "Delivery Partner",
        action: "IN",
        status: "PENDING",
        qty: 1,
        action_time: nowIso,
        note: `Returned from cancelled Order ${orderId}`
      }));
      const { error: txErr } = await client.from("garage_transactions").insert(txRows);
      if (txErr) return { ok: false, error: txErr.message };

      return { ok: true, count: cleanIds.length };
    },

    async confirmGarageTransaction(txId) {
      if (!client) return { ok: false, error: "Supabase not configured" };
      const { data: tx, error: fetchErr } = await client
        .from("garage_transactions")
        .select("*")
        .eq("id", txId)
        .maybeSingle();
      if (fetchErr || !tx) return { ok: false, error: (fetchErr && fetchErr.message) || "Transaction not found" };
      if (tx.status === "CONFIRMED") {
        return { ok: false, error: "Duplicate confirmation prevented: Transaction already CONFIRMED." };
      }
      const nowIso = new Date().toISOString();
      const { error } = await client
        .from("garage_transactions")
        .update({ status: "CONFIRMED", confirmed_at: nowIso })
        .eq("id", txId);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async markOrderUnitsDelivered(orderId) {
      if (!client || !orderId) return { ok: false };
      await client
        .from("garage_units")
        .update({ status: "DELIVERED" })
        .eq("assigned_order_id", orderId)
        .eq("status", "OUT");
      return { ok: true };
    },

    /* ==================== DISTRICT GARAGE INCHARGE SYSTEM ==================== */

    async fetchGarageIncharges() {
      if (!client) return { ok: false, error: "Database not configured", data: [] };
      const { data, error } = await client
        .from("garage_incharges")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async createGarageIncharge({ garageId, district, name, phone, username, password }) {
      if (!client) return { ok: false, error: "Database not configured" };
      if (!garageId || !district || !name || !username || !password) {
        return { ok: false, error: "All fields are required to create an incharge account." };
      }
      const id = `INC-${Date.now().toString(36).toUpperCase()}`;
      const cleanUser = username.trim().toLowerCase();
      const row = {
        id,
        garage_id: garageId,
        district: district.trim(),
        name: name.trim(),
        phone: (phone || "").trim(),
        email: cleanUser,
        username: cleanUser,
        password,
        is_active: true
      };
      const { error } = await client.from("garage_incharges").insert(row);
      if (error) return { ok: false, error: error.message };
      return { ok: true, data: row };
    },

    async toggleGarageInchargeActive(id, isActive) {
      if (!client) return { ok: false, error: "Database not configured" };
      const { error } = await client
        .from("garage_incharges")
        .update({ is_active: Boolean(isActive) })
        .eq("id", id);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async resetGarageInchargePassword(id, newPassword) {
      if (!client) return { ok: false, error: "Database not configured" };
      if (!newPassword || newPassword.length < 4) {
        return { ok: false, error: "Password must be at least 4 characters." };
      }
      const { error } = await client
        .from("garage_incharges")
        .update({ password: newPassword })
        .eq("id", id);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async authenticateGarageIncharge(username, password) {
      if (!client) return { ok: false, error: "Database not configured", data: null };
      const cleanUser = (username || "").trim().toLowerCase();
      const { data, error } = await client
        .from("garage_incharges")
        .select("*")
        .or(`username.ilike.${cleanUser},email.ilike.${cleanUser}`)
        .maybeSingle();
      if (error) return { ok: false, error: error.message, data: null };
      if (!data || data.password !== password) {
        return { ok: false, error: "Invalid username or password.", data: null };
      }
      if (!data.is_active) {
        return { ok: false, error: "This Garage Incharge account is deactivated. Contact Admin.", data: null };
      }
      const { data: garage } = await client
        .from("garages")
        .select("*")
        .eq("id", data.garage_id)
        .maybeSingle();
      return { ok: true, data: { ...data, garage: garage || null } };
    },

    async inchargeConfirmOut({ orderId, garageIds, incharge, deliveryBoyName }) {
      if (!client || !incharge) return { ok: false, error: "Unauthorized" };
      const cleanIds = (garageIds || []).map((id) => id.trim().toUpperCase()).filter(Boolean);
      if (cleanIds.length === 0) return { ok: false, error: "Enter or select at least one unique product ID." };

      const { data: units, error } = await client
        .from("garage_units")
        .select("*")
        .in("garage_id", cleanIds);
      if (error) return { ok: false, error: error.message };
      if (!units || units.length !== cleanIds.length) {
        return { ok: false, error: "One or more unique product IDs were not found." };
      }

      const targetDist = String(incharge.district || "").trim().toLowerCase();
      const aliasMap = {
        thoothukudi: ["thoothukudi", "tuticorin"],
        tiruchirappalli: ["tiruchirappalli", "trichy"],
        tirunelveli: ["tirunelveli", "nellai"],
        kancheepuram: ["kancheepuram", "kanchipuram"],
        nilgiris: ["nilgiris", "ooty"]
      };
      const distKeys = aliasMap[targetDist] || [targetDist];

      const wrongDist = units.filter((u) => {
        if (orderId && u.assigned_order_id === orderId) return false;
        if (incharge.garage_id && u.hub_garage_id === incharge.garage_id) return false;
        if (!u.district) return false;
        const ud = String(u.district).trim().toLowerCase();
        return !distKeys.some((k) => ud.includes(k) || k.includes(ud));
      });
      if (wrongDist.length > 0) {
        return { ok: false, error: `Access denied: ${wrongDist.map((u) => u.garage_id).join(", ")} belongs to a different district garage.` };
      }

      const alreadyOut = units.filter((u) => u.status !== "IN");
      if (alreadyOut.length > 0) {
        return { ok: false, error: `Duplicate OUT prevented: ${alreadyOut.map((u) => `${u.garage_id} (${u.status})`).join(", ")} is already OUT or DELIVERED.` };
      }

      const nowIso = new Date().toISOString();
      const { error: updErr } = await client
        .from("garage_units")
        .update({
          status: "OUT",
          district: incharge.district,
          hub_garage_id: incharge.garage_id,
          assigned_order_id: orderId,
          delivery_boy_name: deliveryBoyName || "Assigned Delivery Partner",
          last_out_at: nowIso
        })
        .in("garage_id", cleanIds);
      if (updErr) return { ok: false, error: updErr.message };

      const txRows = units.map((u) => ({
        id: `TX-OUT-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
        garage_id: u.garage_id,
        product_id: u.product_id,
        product_title: u.product_title,
        order_id: orderId,
        delivery_boy_name: deliveryBoyName || "Assigned Delivery Partner",
        action: "OUT",
        status: "CONFIRMED",
        qty: 1,
        action_time: nowIso,
        confirmed_at: nowIso,
        hub_garage_id: incharge.garage_id,
        district: incharge.district,
        incharge_id: incharge.id,
        incharge_name: incharge.name,
        note: `Verified & confirmed OUT by Incharge ${incharge.name}`
      }));
      const { error: txErr } = await client.from("garage_transactions").insert(txRows);
      if (txErr) return { ok: false, error: txErr.message };

      if (orderId && orderId !== "DIRECT") {
        const { data: ordRow } = await client.from("orders").select("status_history").eq("id", orderId).maybeSingle();
        const prevHist = (ordRow && Array.isArray(ordRow.status_history)) ? ordRow.status_history : [];
        await client
          .from("orders")
          .update({
            status: "Product Collected from Garage",
            status_history: [
              ...prevHist,
              {
                stage: "Product Collected from Garage",
                time: nowIso,
                note: `Verified OUT by ${incharge.name} (${cleanIds.join(", ")})`
              }
            ]
          })
          .eq("id", orderId);
      }
      return { ok: true, count: cleanIds.length };
    },

    async inchargeConfirmIn({ orderId, garageIds, incharge }) {
      if (!client || !incharge) return { ok: false, error: "Unauthorized" };
      const cleanIds = (garageIds || []).map((id) => id.trim().toUpperCase()).filter(Boolean);
      if (cleanIds.length === 0) return { ok: false, error: "Enter the original unique product ID(s) to confirm return." };

      const { data: units, error } = await client
        .from("garage_units")
        .select("*")
        .in("garage_id", cleanIds);
      if (error) return { ok: false, error: error.message };
      if (!units || units.length !== cleanIds.length) {
        return { ok: false, error: "Original unique product ID not found in database." };
      }

      const targetDistIn = String(incharge.district || "").trim().toLowerCase();
      const aliasMapIn = {
        thoothukudi: ["thoothukudi", "tuticorin"],
        tiruchirappalli: ["tiruchirappalli", "trichy"],
        tirunelveli: ["tirunelveli", "nellai"],
        kancheepuram: ["kancheepuram", "kanchipuram"],
        nilgiris: ["nilgiris", "ooty"]
      };
      const distKeysIn = aliasMapIn[targetDistIn] || [targetDistIn];

      const wrongDist = units.filter((u) => {
        if (orderId && u.assigned_order_id === orderId) return false;
        if (incharge.garage_id && u.hub_garage_id === incharge.garage_id) return false;
        if (!u.district) return false;
        const ud = String(u.district).trim().toLowerCase();
        return !distKeysIn.some((k) => ud.includes(k) || k.includes(ud));
      });
      if (wrongDist.length > 0) {
        return { ok: false, error: `Access denied: ${wrongDist.map((u) => u.garage_id).join(", ")} belongs to another district garage.` };
      }

      const notOut = units.filter((u) => u.status !== "OUT");
      if (notOut.length > 0) {
        return { ok: false, error: `Duplicate/invalid return blocked: ${notOut.map((u) => `${u.garage_id} (${u.status})`).join(", ")} was never taken OUT.` };
      }

      const nowIso = new Date().toISOString();
      const { error: updErr } = await client
        .from("garage_units")
        .update({
          status: "IN",
          assigned_order_id: null,
          last_in_at: nowIso
        })
        .in("garage_id", cleanIds);
      if (updErr) return { ok: false, error: updErr.message };

      const txRows = units.map((u) => ({
        id: `TX-IN-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
        garage_id: u.garage_id,
        product_id: u.product_id,
        product_title: u.product_title,
        order_id: orderId || u.assigned_order_id || "RETURN",
        delivery_boy_name: u.delivery_boy_name || "Delivery Partner",
        action: "IN",
        status: "CONFIRMED",
        qty: 1,
        action_time: nowIso,
        confirmed_at: nowIso,
        hub_garage_id: incharge.garage_id,
        district: incharge.district,
        incharge_id: incharge.id,
        incharge_name: incharge.name,
        note: `Returned & verified IN by Incharge ${incharge.name} (Original ID reused)`
      }));
      const { error: txErr } = await client.from("garage_transactions").insert(txRows);
      if (txErr) return { ok: false, error: txErr.message };

      return { ok: true, count: cleanIds.length };
    },

    /* ==================== GARAGE-TO-DELIVERY QR HANDOVER WORKFLOW ==================== */

    async fetchGarageHandovers() {
      if (!client) return { ok: false, error: "Database not configured", data: [] };
      const { data, error } = await client
        .from("garage_handovers")
        .select("*")
        .order("submitted_at", { ascending: false });
      if (error) return { ok: false, error: error.message, data: [] };
      return { ok: true, data: Array.isArray(data) ? data : [] };
    },

    async submitHandoverProductIds({ orderId, garageIds, incharge }) {
      if (!client || !incharge) return { ok: false, error: "Unauthorized" };
      const cleanIds = (garageIds || []).map((id) => id.trim().toUpperCase()).filter(Boolean);
      if (cleanIds.length === 0) return { ok: false, error: "Enter or select at least one unique product ID." };

      const { data: existingHandover } = await client
        .from("garage_handovers")
        .select("*")
        .eq("order_id", orderId)
        .maybeSingle();
      if (existingHandover && existingHandover.status === "COLLECTED") {
        return { ok: false, error: `Duplicate prevented: Order already collected by ${existingHandover.delivery_boy_name || "delivery partner"}.` };
      }

      const { data: units, error } = await client
        .from("garage_units")
        .select("*")
        .in("garage_id", cleanIds);
      if (error) return { ok: false, error: error.message };
      if (!units || units.length !== cleanIds.length) {
        return { ok: false, error: "One or more unique product IDs were not found." };
      }

      const targetDist = String(incharge.district || "").trim().toLowerCase();
      const aliasMap = {
        thoothukudi: ["thoothukudi", "tuticorin"],
        tiruchirappalli: ["tiruchirappalli", "trichy"],
        tirunelveli: ["tirunelveli", "nellai"],
        kancheepuram: ["kancheepuram", "kanchipuram"],
        nilgiris: ["nilgiris", "ooty"]
      };
      const distKeys = aliasMap[targetDist] || [targetDist];

      const wrongDist = units.filter((u) => {
        if (orderId && u.assigned_order_id === orderId) return false;
        if (incharge.garage_id && u.hub_garage_id === incharge.garage_id) return false;
        if (!u.district) return false;
        const ud = String(u.district).trim().toLowerCase();
        return !distKeys.some((k) => ud.includes(k) || k.includes(ud));
      });
      if (wrongDist.length > 0) {
        return { ok: false, error: `Access denied: ${wrongDist.map((u) => u.garage_id).join(", ")} belongs to a different district garage.` };
      }

      const alreadyOut = units.filter((u) => u.status !== "IN");
      if (alreadyOut.length > 0) {
        return { ok: false, error: `Duplicate OUT prevented: ${alreadyOut.map((u) => `${u.garage_id} (${u.status})`).join(", ")} is already OUT or DELIVERED.` };
      }

      const garageName = (incharge.garage && incharge.garage.name) || `${incharge.district} District Garage`;
      const nowIso = new Date().toISOString();
      const row = {
        id: `HND-${orderId}`,
        order_id: orderId,
        product_unique_id: cleanIds[0],
        product_unique_ids: cleanIds,
        garage_id: incharge.garage_id || null,
        garage_name: garageName,
        district: incharge.district,
        incharge_id: incharge.id,
        incharge_name: incharge.name,
        status: "PENDING_SCAN",
        submitted_at: nowIso
      };

      const { error: upErr } = await client.from("garage_handovers").upsert(row, { onConflict: "order_id" });
      if (upErr) return { ok: false, error: upErr.message };
      return { ok: true, data: row };
    },

    async verifyQrAndCollectHandover({ orderId, scannedCode, deliveryBoy }) {
      if (!client || !deliveryBoy) return { ok: false, error: "Unauthorized" };
      const cleanScanned = String(scannedCode || "").trim().toUpperCase();
      if (!cleanScanned) return { ok: false, error: "No QR code data detected." };

      const { data: handover, error: hErr } = await client
        .from("garage_handovers")
        .select("*")
        .eq("order_id", orderId)
        .maybeSingle();
      if (hErr) return { ok: false, error: hErr.message };
      if (!handover) {
        return { ok: false, error: "Garage Incharge has not submitted the product ID for handover yet." };
      }
      if (handover.status === "COLLECTED") {
        return { ok: false, error: `Duplicate collection prevented: Order already collected by ${handover.delivery_boy_name || "delivery partner"}.` };
      }
      if (handover.delivery_boy_id && handover.delivery_boy_id !== deliveryBoy.id) {
        return { ok: false, error: "Only the assigned delivery boy can scan and confirm product collection." };
      }

      const expectedIds = Array.isArray(handover.product_unique_ids) && handover.product_unique_ids.length > 0
        ? handover.product_unique_ids.map((x) => String(x).trim().toUpperCase())
        : [String(handover.product_unique_id || "").trim().toUpperCase()];

      if (!expectedIds.includes(cleanScanned)) {
        return {
          ok: false,
          error: `Mismatch: Scanned QR code (${cleanScanned}) does not match the Product ID entered by the Garage Incharge (${expectedIds.join(", ")}).`
        };
      }

      const now = new Date();
      const nowIso = now.toISOString();
      const collectedDate = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      const collectedTime = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

      const { data: units } = await client.from("garage_units").select("*").in("garage_id", expectedIds);
      const alreadyOut = (units || []).filter((u) => u.status !== "IN");
      if (alreadyOut.length > 0) {
        return { ok: false, error: `Duplicate collection prevented: ${alreadyOut.map((u) => u.garage_id).join(", ")} already OUT.` };
      }

      const { error: updUnitErr } = await client
        .from("garage_units")
        .update({
          status: "OUT",
          district: handover.district,
          hub_garage_id: handover.garage_id,
          assigned_order_id: orderId,
          delivery_boy_id: deliveryBoy.id || null,
          delivery_boy_name: deliveryBoy.name,
          last_out_at: nowIso
        })
        .in("garage_id", expectedIds);
      if (updUnitErr) return { ok: false, error: updUnitErr.message };

      const txRows = (units || []).map((u) => ({
        id: `TX-OUT-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
        garage_id: u.garage_id,
        product_id: u.product_id,
        product_title: u.product_title,
        order_id: orderId,
        delivery_boy_id: deliveryBoy.id || null,
        delivery_boy_name: deliveryBoy.name,
        action: "OUT",
        status: "CONFIRMED",
        qty: 1,
        action_time: nowIso,
        confirmed_at: nowIso,
        hub_garage_id: handover.garage_id,
        district: handover.district,
        incharge_id: handover.incharge_id,
        incharge_name: handover.incharge_name,
        note: `QR Scanned & collected by ${deliveryBoy.name} from ${handover.garage_name}`
      }));
      if (txRows.length > 0) {
        await client.from("garage_transactions").insert(txRows);
      }

      const { error: hUpdErr } = await client
        .from("garage_handovers")
        .update({
          status: "COLLECTED",
          delivery_boy_id: deliveryBoy.id || null,
          delivery_boy_name: deliveryBoy.name,
          collected_date: collectedDate,
          collected_time: collectedTime,
          collected_at: nowIso
        })
        .eq("order_id", orderId);
      if (hUpdErr) return { ok: false, error: hUpdErr.message };

      const { data: ordRow } = await client.from("orders").select("status_history").eq("id", orderId).maybeSingle();
      const prevHist = (ordRow && Array.isArray(ordRow.status_history)) ? ordRow.status_history : [];
      await client
        .from("orders")
        .update({
          status: "Product Collected from Garage",
          delivered_by: deliveryBoy.name,
          status_history: [
            ...prevHist,
            {
              stage: "Product Collected from Garage",
              time: nowIso,
              note: `Order collected from ${handover.garage_name} by ${deliveryBoy.name} (${cleanScanned})`
            }
          ]
        })
        .eq("id", orderId);

      return {
        ok: true,
        garageName: handover.garage_name,
        deliveryBoyName: deliveryBoy.name,
        collectedDate,
        collectedTime
      };
    },

    subscribeHandoverRealtime(onChange) {
      if (!client || typeof onChange !== "function") return () => {};
      const channel = client
        .channel(`sh-handover-${Math.random().toString(36).slice(2, 8)}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "garage_handovers" }, () => onChange())
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => onChange())
        .subscribe();
      return () => {
        try {
          client.removeChannel(channel);
        } catch (e) {}
      };
    }
  };
})();
