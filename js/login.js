(function () {
  const h = React.createElement;
  const { useState } = React;

  function LoginApp() {
    const { ShopHuntMark } = window.AMAZORA_ICONS;

    // step: "lookup" | "not_found" | "create"
    const [step, setStep] = useState("lookup");
    const [identifier, setIdentifier] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingMsg, setLoadingMsg] = useState("Checking account...");

    async function handleLookup(e) {
      e.preventDefault();
      setError("");
      const val = identifier.trim();
      if (!val) {
        setError("Please enter your mobile number or email.");
        return;
      }
      if (!window.SHOPHUNT_SUPABASE || !window.SHOPHUNT_SUPABASE.isConfigured()) {
        setError("Database is not configured.");
        return;
      }

      setLoading(true);
      setLoadingMsg("Checking your ShopHunt account...");
      const res = await window.SHOPHUNT_SUPABASE.findCustomerByIdentifier(val);
      setLoading(false);

      if (!res.ok) {
        setError("Database error: " + (res.error || "Unable to check account"));
        return;
      }

      if (res.data) {
        window.SHOPHUNT_SUPABASE.setSavedCustomer({
          guest_id: res.data.guest_id,
          name: res.data.name,
          email: res.data.email,
          phone: res.data.phone || "",
          isPrime: res.data.is_prime !== undefined ? res.data.is_prime : true
        });
        setLoading(true);
        setLoadingMsg(`Welcome back, ${res.data.name}! Loading storefront...`);
        window.location.href = `./index.html?customer=${encodeURIComponent(res.data.guest_id)}`;
        return;
      }

      // Not found in DB -> show "new to ShopHunt" prompt
      const isEmail = val.includes("@");
      if (isEmail) {
        setEmail(val);
        setPhone("");
      } else {
        setPhone(val.replace(/\D/g, "").slice(0, 10));
        setEmail("");
      }
      setStep("not_found");
    }

    async function handleCreateAccount(e) {
      e.preventDefault();
      setError("");
      if (!name.trim() || !phone.trim() || !email.trim()) {
        setError("Please fill in your name, mobile number, and email.");
        return;
      }
      setLoading(true);
      setLoadingMsg("Creating your ShopHunt account...");
      const res = await window.SHOPHUNT_SUPABASE.createCustomerAccount({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim()
      });

      if (!res.ok || !res.data) {
        setLoading(false);
        setError("Could not create account: " + (res.error || "Unknown error"));
        return;
      }

      window.SHOPHUNT_SUPABASE.setSavedCustomer({
        guest_id: res.data.guest_id,
        name: res.data.name,
        email: res.data.email,
        phone: res.data.phone || "",
        isPrime: true
      });
      setLoadingMsg("Account created! Redirecting to ShopHunt...");
      window.location.href = `./index.html?customer=${encodeURIComponent(res.data.guest_id)}`;
    }

    return h(
      "div",
      { style: { minHeight: "100vh", background: "#f7f5fc", display: "flex", flexDirection: "column" } },
      loading &&
        h(
          "div",
          { className: "sh-loader-overlay", role: "status", "aria-live": "polite" },
          h(
            "div",
            { className: "sh-loader-card" },
            h("div", { className: "sh-spinner" }),
            h("div", { className: "sh-loader-text" }, loadingMsg)
          )
        ),

      h(
        "header",
        { className: "site-header" },
        h(
          "div",
          { className: "navbar-main", style: { justifyContent: "space-between" } },
          h(
            "a",
            { href: "./index.html", className: "brand-logo", style: { textDecoration: "none" } },
            h("img", {
              src: "./assets/logo.png",
              alt: "ShopHunt",
              style: { height: "34px", width: "auto", objectFit: "contain", borderRadius: "6px" },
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
            "a",
            { href: "./index.html", className: "btn-secondary", style: { textDecoration: "none", fontSize: "0.8rem" } },
            "← Back to Storefront"
          )
        )
      ),

      h(
        "main",
        {
          className: "page-container",
          style: {
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px 16px"
          }
        },
        h(
          "section",
          { className: "section-card", style: { width: "min(440px, 100%)", padding: "28px 26px" } },
          step === "lookup" &&
            h(
              "form",
              { onSubmit: handleLookup },
              h("h1", { style: { margin: "0 0 6px", fontSize: "1.38rem" } }, "Sign in or Create Account"),
              h(
                "p",
                { style: { margin: "0 0 16px", fontSize: "0.83rem", color: "#6b677e" } },
                "Enter your mobile number or email to order and track your ShopHunt deliveries."
              ),
              h("label", { className: "field-label" }, "Enter mobile number or email"),
              h("input", {
                type: "text",
                required: true,
                className: "form-input",
                style: { marginBottom: "14px" },
                placeholder: "Enter mobile number or email",
                value: identifier,
                onChange: (e) => setIdentifier(e.target.value)
              }),
              error &&
                h(
                  "div",
                  {
                    style: {
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      padding: "8px 12px",
                      borderRadius: "10px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "12px"
                    }
                  },
                  error
                ),
              h("button", { type: "submit", className: "btn-primary-cta" }, "Continue")
            ),

          step === "not_found" &&
            h(
              "div",
              null,
              h("h1", { style: { margin: "0 0 8px", fontSize: "1.32rem" } }, "It looks like you are new to ShopHunt"),
              h(
                "p",
                { style: { margin: "0 0 18px", fontSize: "0.9rem", color: "#373052" } },
                "Let's create an account for ",
                h("strong", null, identifier),
                "."
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "btn-primary-cta",
                  style: { marginBottom: "10px" },
                  onClick: () => {
                    setError("");
                    setStep("create");
                  }
                },
                "Proceed to create an account"
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary",
                  style: { width: "100%" },
                  onClick: () => {
                    setError("");
                    setStep("lookup");
                  }
                },
                "Use a different email or mobile number"
              )
            ),

          step === "create" &&
            h(
              "form",
              { onSubmit: handleCreateAccount },
              h("h1", { style: { margin: "0 0 6px", fontSize: "1.35rem" } }, "Create Account"),
              h(
                "p",
                { style: { margin: "0 0 16px", fontSize: "0.82rem", color: "#6b677e" } },
                "Set up your ShopHunt India profile for fast checkout and OTP delivery."
              ),
              h("label", { className: "field-label" }, "Your Name"),
              h("input", {
                type: "text",
                required: true,
                className: "form-input",
                style: { marginBottom: "10px" },
                placeholder: "First and last name",
                value: name,
                onChange: (e) => setName(e.target.value)
              }),
              h("label", { className: "field-label" }, "Mobile Number"),
              h("input", {
                type: "tel",
                required: true,
                className: "form-input",
                style: { marginBottom: "10px" },
                placeholder: "10-digit mobile number",
                value: phone,
                onChange: (e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }),
              h("label", { className: "field-label" }, "Email Address"),
              h("input", {
                type: "email",
                required: true,
                className: "form-input",
                style: { marginBottom: "14px" },
                placeholder: "you@example.com",
                value: email,
                onChange: (e) => setEmail(e.target.value)
              }),
              error &&
                h(
                  "div",
                  {
                    style: {
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      padding: "8px 12px",
                      borderRadius: "10px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "12px"
                    }
                  },
                  error
                ),
              h("button", { type: "submit", className: "btn-primary-cta", style: { marginBottom: "10px" } }, "Create Account & Continue"),
              h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary",
                  style: { width: "100%" },
                  onClick: () => setStep("lookup")
                },
                "Back"
              )
            )
        )
      )
    );
  }

  const rootEl = document.getElementById("login-root");
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(h(LoginApp));
  } else {
    ReactDOM.render(h(LoginApp), rootEl);
  }
})();
