(function () {
  const h = React.createElement;

  window.ProductArtwork = function ProductArtwork({ type, color = {}, size = 140, imageUrl = null, alt = "Product image" }) {
    if (imageUrl) {
      return h("img", {
        src: imageUrl,
        alt,
        style: {
          width: size,
          height: size * 0.78,
          maxWidth: "100%",
          maxHeight: "100%",
          objectFit: "contain",
          borderRadius: "10px"
        }
      });
    }
    const primary = color.hex || "#1f2937";
    const accent = color.accent || "#ff9900";

    const wrap = (children) =>
      h(
        "svg",
        {
          viewBox: "0 0 180 140",
          width: size,
          height: size * 0.78,
          style: { maxWidth: "100%", maxHeight: "100%" },
          "aria-hidden": "true"
        },
        // Subtle studio floor shadow
        h("ellipse", { cx: 90, cy: 126, rx: 52, ry: 7, fill: "rgba(15,23,42,0.09)" }),
        children
      );

    switch (type) {
      case "headphones":
        return wrap([
          h("path", {
            key: 1,
            d: "M44 76 C44 34, 136 34, 136 76",
            fill: "none",
            stroke: primary,
            strokeWidth: 11,
            strokeLinecap: "round"
          }),
          h("path", {
            key: 2,
            d: "M52 72 C52 40, 128 40, 128 72",
            fill: "none",
            stroke: accent,
            strokeWidth: 2.5,
            opacity: 0.85
          }),
          h("rect", { key: 3, x: 32, y: 66, width: 22, height: 42, rx: 10, fill: primary }),
          h("rect", { key: 4, x: 126, y: 66, width: 22, height: 42, rx: 10, fill: primary }),
          h("rect", { key: 5, x: 48, y: 71, width: 8, height: 32, rx: 4, fill: "#475569" }),
          h("rect", { key: 6, x: 124, y: 71, width: 8, height: 32, rx: 4, fill: "#475569" }),
          h("circle", { key: 7, cx: 40, cy: 87, r: 4, fill: accent }),
          h("circle", { key: 8, cx: 140, cy: 87, r: 4, fill: accent })
        ]);

      case "keyboard":
        return wrap([
          h("rect", { key: 1, x: 20, y: 40, width: 140, height: 68, rx: 8, fill: primary }),
          h("rect", { key: 2, x: 25, y: 45, width: 130, height: 58, rx: 5, fill: "#111827" }),
          ...[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((col) => {
              const isAccent = (row === 0 && col === 0) || (row === 2 && col === 9);
              return h("rect", {
                key: `k-${row}-${col}`,
                x: 29 + col * 12.2,
                y: 49 + row * 12.5,
                width: 10,
                height: 10,
                rx: 2,
                fill: isAccent ? accent : "#e2e8f0",
                opacity: isAccent ? 1 : 0.88
              });
            })
          ),
          h("rect", { key: 3, x: 54, y: 92, width: 52, height: 8, rx: 2, fill: accent }),
          h("circle", { key: 4, cx: 146, cy: 54, r: 5.5, fill: accent })
        ]);

      case "smartwatch":
        return wrap([
          h("rect", { key: 1, x: 71, y: 12, width: 38, height: 112, rx: 12, fill: primary }),
          h("rect", { key: 2, x: 56, y: 34, width: 68, height: 68, rx: 18, fill: "#0f172a", stroke: "#94a3b8", strokeWidth: 3 }),
          h("rect", { key: 3, x: 124, y: 54, width: 6, height: 14, rx: 2, fill: accent }),
          h("circle", { key: 4, cx: 90, cy: 68, r: 21, fill: "none", stroke: accent, strokeWidth: 4, strokeDasharray: "92 40" }),
          h("text", {
            key: 5,
            x: 90,
            y: 72,
            textAnchor: "middle",
            fill: "#ffffff",
            fontSize: "13",
            fontWeight: "700"
          }, "10:09")
        ]);

      case "monitor":
        return wrap([
          h("rect", { key: 1, x: 24, y: 20, width: 132, height: 82, rx: 6, fill: primary }),
          h("rect", { key: 2, x: 29, y: 25, width: 122, height: 70, rx: 3, fill: "#0f172a" }),
          h("path", { key: 3, d: "M35 86 Q65 44 102 68 T146 38 L146 92 L35 92 Z", fill: accent, opacity: 0.72 }),
          h("circle", { key: 4, cx: 56, cy: 46, r: 10, fill: "#ffffff", opacity: 0.8 }),
          h("rect", { key: 5, x: 83, y: 102, width: 14, height: 16, fill: "#64748b" }),
          h("rect", { key: 6, x: 60, y: 116, width: 60, height: 6, rx: 3, fill: primary })
        ]);

      case "speaker":
        return wrap([
          h("rect", { key: 1, x: 62, y: 18, width: 56, height: 104, rx: 24, fill: primary }),
          h("rect", { key: 2, x: 68, y: 26, width: 44, height: 88, rx: 18, fill: "#111827", opacity: 0.45 }),
          h("circle", { key: 3, cx: 90, cy: 52, r: 14, fill: "none", stroke: accent, strokeWidth: 3 }),
          h("circle", { key: 4, cx: 90, cy: 88, r: 16, fill: "none", stroke: accent, strokeWidth: 3 }),
          h("circle", { key: 5, cx: 90, cy: 52, r: 5, fill: accent }),
          h("circle", { key: 6, cx: 90, cy: 88, r: 6, fill: accent })
        ]);

      case "powerbank":
        return wrap([
          h("rect", { key: 1, x: 46, y: 22, width: 88, height: 96, rx: 12, fill: primary }),
          h("rect", { key: 2, x: 56, y: 34, width: 68, height: 34, rx: 6, fill: "#020617" }),
          h("text", { key: 3, x: 90, y: 55, textAnchor: "middle", fill: accent, fontSize: "14", fontWeight: "800" }, "65W PD"),
          h("rect", { key: 4, x: 64, y: 82, width: 52, height: 8, rx: 4, fill: "#334155" }),
          h("rect", { key: 5, x: 64, y: 82, width: 40, height: 8, rx: 4, fill: accent })
        ]);

      case "espresso":
        return wrap([
          h("rect", { key: 1, x: 48, y: 20, width: 84, height: 98, rx: 10, fill: primary }),
          h("rect", { key: 2, x: 54, y: 26, width: 72, height: 22, rx: 5, fill: "#0f172a" }),
          h("circle", { key: 3, cx: 90, cy: 37, r: 7, fill: accent }),
          h("rect", { key: 4, x: 62, y: 58, width: 56, height: 48, rx: 4, fill: "#1e293b" }),
          h("rect", { key: 5, x: 76, y: 52, width: 28, height: 10, rx: 3, fill: "#cbd5e1" }),
          h("rect", { key: 6, x: 102, y: 54, width: 26, height: 5, rx: 2, fill: accent }),
          h("path", { key: 7, d: "M76 82 L104 82 L100 102 L80 102 Z", fill: "#ffffff" }),
          h("rect", { key: 8, x: 54, y: 108, width: 72, height: 8, rx: 2, fill: "#94a3b8" })
        ]);

      case "lamp":
        return wrap([
          h("ellipse", { key: 1, cx: 90, cy: 114, rx: 34, ry: 8, fill: primary }),
          h("line", { key: 2, x1: 68, y1: 112, x2: 56, y2: 64, stroke: primary, strokeWidth: 7, strokeLinecap: "round" }),
          h("line", { key: 3, x1: 56, y1: 64, x2: 118, y2: 34, stroke: primary, strokeWidth: 7, strokeLinecap: "round" }),
          h("rect", { key: 4, x: 98, y: 28, width: 48, height: 12, rx: 6, fill: "#334155" }),
          h("polygon", { key: 5, points: "102,40 142,40 156,96 88,96", fill: accent, opacity: 0.25 }),
          h("circle", { key: 6, cx: 90, cy: 113, r: 5, fill: accent })
        ]);

      case "purifier":
        return wrap([
          h("rect", { key: 1, x: 54, y: 18, width: 72, height: 102, rx: 18, fill: primary }),
          h("ellipse", { key: 2, cx: 90, cy: 26, rx: 26, ry: 7, fill: "#0f172a" }),
          h("circle", { key: 3, cx: 90, cy: 48, r: 10, fill: "none", stroke: accent, strokeWidth: 4 }),
          ...[0, 1, 2, 3].map((r) =>
            h("rect", { key: `p-${r}`, x: 66, y: 70 + r * 10, width: 48, height: 4, rx: 2, fill: "#94a3b8", opacity: 0.6 })
          )
        ]);

      case "dutchoven":
        return wrap([
          h("rect", { key: 1, x: 32, y: 66, width: 16, height: 10, rx: 5, fill: primary }),
          h("rect", { key: 2, x: 132, y: 66, width: 16, height: 10, rx: 5, fill: primary }),
          h("path", { key: 3, d: "M42 62 L138 62 L130 112 C128 118, 52 118, 50 112 Z", fill: primary }),
          h("ellipse", { key: 4, cx: 90, cy: 60, rx: 50, ry: 12, fill: primary, stroke: accent, strokeWidth: 2 }),
          h("rect", { key: 5, x: 80, y: 40, width: 20, height: 10, rx: 4, fill: "#cbd5e1" })
        ]);

      case "backpack":
        return wrap([
          h("path", { key: 1, d: "M74 28 C74 16, 106 16, 106 28", fill: "none", stroke: primary, strokeWidth: 6 }),
          h("rect", { key: 2, x: 50, y: 28, width: 80, height: 90, rx: 20, fill: primary }),
          h("rect", { key: 3, x: 58, y: 64, width: 64, height: 42, rx: 10, fill: "#111827", opacity: 0.35 }),
          h("line", { key: 4, x1: 62, y1: 54, x2: 118, y2: 54, stroke: accent, strokeWidth: 3.5, strokeLinecap: "round" }),
          h("rect", { key: 5, x: 84, y: 70, width: 12, height: 6, rx: 2, fill: accent })
        ]);

      case "sweater":
        return wrap([
          h("path", {
            key: 1,
            d: "M64 26 L42 36 L26 78 L42 84 L54 54 L54 114 L126 114 L126 54 L138 84 L154 78 L138 36 L116 26 Q90 40 64 26 Z",
            fill: primary
          }),
          h("path", { key: 2, d: "M68 27 Q90 42 112 27", fill: "none", stroke: accent, strokeWidth: 4, strokeLinecap: "round" }),
          h("rect", { key: 3, x: 54, y: 106, width: 72, height: 8, rx: 2, fill: accent, opacity: 0.5 })
        ]);

      case "sunglasses":
        return wrap([
          h("rect", { key: 1, x: 24, y: 48, width: 56, height: 42, rx: 14, fill: primary }),
          h("rect", { key: 2, x: 100, y: 48, width: 56, height: 42, rx: 14, fill: primary }),
          h("rect", { key: 3, x: 30, y: 54, width: 44, height: 30, rx: 10, fill: "#0f172a" }),
          h("rect", { key: 4, x: 106, y: 54, width: 44, height: 30, rx: 10, fill: "#0f172a" }),
          h("path", { key: 5, d: "M80 58 Q90 52 100 58", fill: "none", stroke: primary, strokeWidth: 6 }),
          h("line", { key: 6, x1: 38, y1: 60, x2: 52, y2: 76, stroke: accent, strokeWidth: 3, opacity: 0.7 }),
          h("line", { key: 7, x1: 114, y1: 60, x2: 128, y2: 76, stroke: accent, strokeWidth: 3, opacity: 0.7 })
        ]);

      case "shoes":
        return wrap([
          h("path", { key: 1, d: "M30 88 C32 64, 58 46, 80 50 L108 72 L148 80 C156 83, 158 96, 148 102 L32 102 C26 98, 26 92, 30 88 Z", fill: primary }),
          h("path", { key: 2, d: "M28 96 Q90 108 152 96 L150 106 Q90 116 30 106 Z", fill: "#ffffff", stroke: "#cbd5e1", strokeWidth: 1.5 }),
          h("path", { key: 3, d: "M58 68 L98 86", stroke: accent, strokeWidth: 5, strokeLinecap: "round" }),
          h("path", { key: 4, d: "M66 60 L104 78", stroke: accent, strokeWidth: 3, strokeLinecap: "round" })
        ]);

      case "dumbbell":
        return wrap([
          h("rect", { key: 1, x: 48, y: 63, width: 84, height: 14, rx: 4, fill: "#94a3b8" }),
          h("rect", { key: 2, x: 26, y: 36, width: 14, height: 68, rx: 4, fill: primary }),
          h("rect", { key: 3, x: 42, y: 30, width: 16, height: 80, rx: 4, fill: primary }),
          h("rect", { key: 4, x: 122, y: 30, width: 16, height: 80, rx: 4, fill: primary }),
          h("rect", { key: 5, x: 140, y: 36, width: 14, height: 68, rx: 4, fill: primary }),
          h("circle", { key: 6, cx: 28, cy: 70, r: 7, fill: accent }),
          h("circle", { key: 7, cx: 152, cy: 70, r: 7, fill: accent })
        ]);

      case "yogamat":
        return wrap([
          h("rect", { key: 1, x: 44, y: 44, width: 96, height: 48, rx: 8, fill: primary }),
          h("ellipse", { key: 2, cx: 44, cy: 68, rx: 14, ry: 24, fill: primary, stroke: accent, strokeWidth: 3 }),
          h("ellipse", { key: 3, cx: 44, cy: 68, rx: 6, ry: 11, fill: "#0f172a", opacity: 0.45 }),
          h("line", { key: 4, x1: 72, y1: 44, x2: 72, y2: 92, stroke: accent, strokeWidth: 4 }),
          h("line", { key: 5, x1: 112, y1: 44, x2: 112, y2: 92, stroke: accent, strokeWidth: 4 })
        ]);

      case "book":
      case "book2":
        return wrap([
          h("rect", { key: 1, x: 48, y: 20, width: 84, height: 102, rx: 6, fill: primary }),
          h("rect", { key: 2, x: 48, y: 20, width: 14, height: 102, rx: 3, fill: "#0f172a", opacity: 0.35 }),
          h("rect", { key: 3, x: 70, y: 36, width: 50, height: 18, rx: 3, fill: accent }),
          h("rect", { key: 4, x: 70, y: 64, width: 46, height: 5, rx: 2, fill: "#ffffff", opacity: 0.75 }),
          h("rect", { key: 5, x: 70, y: 74, width: 34, height: 5, rx: 2, fill: "#ffffff", opacity: 0.55 }),
          h("circle", { key: 6, cx: 95, cy: 100, r: 10, fill: "none", stroke: accent, strokeWidth: 3 })
        ]);

      default:
        return wrap([
          h("rect", { key: 1, x: 50, y: 30, width: 80, height: 80, rx: 14, fill: primary }),
          h("circle", { key: 2, cx: 90, cy: 70, r: 20, fill: accent })
        ]);
    }
  };
})();
