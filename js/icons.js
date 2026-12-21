(function () {
  const h = React.createElement;

  function makeIcon(paths, defaultSize = 18, viewBox = "0 0 24 24") {
    return function Icon({ size = defaultSize, color = "currentColor", fill = "none", className = "" }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox,
          fill,
          stroke: color,
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className,
          "aria-hidden": "true"
        },
        paths(h)
      );
    };
  }

  window.AMAZORA_ICONS = {
    SearchIcon: makeIcon((c) => [
      c("circle", { key: 1, cx: 11, cy: 11, r: 7 }),
      c("line", { key: 2, x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
    ]),

    MapPinIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" }),
      c("circle", { key: 2, cx: 12, cy: 10, r: 3 })
    ]),

    CartIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" }),
      c("line", { key: 2, x1: 3, y1: 6, x2: 21, y2: 6 }),
      c("path", { key: 3, d: "M16 10a4 4 0 0 1-8 0" })
    ]),

    MenuIcon: makeIcon((c) => [
      c("line", { key: 1, x1: 3, y1: 12, x2: 21, y2: 12 }),
      c("line", { key: 2, x1: 3, y1: 6, x2: 21, y2: 6 }),
      c("line", { key: 3, x1: 3, y1: 18, x2: 21, y2: 18 })
    ]),

    CloseIcon: makeIcon((c) => [
      c("line", { key: 1, x1: 18, y1: 6, x2: 6, y2: 18 }),
      c("line", { key: 2, x1: 6, y1: 6, x2: 18, y2: 18 })
    ]),

    ChevronLeftIcon: makeIcon((c) => [
      c("polyline", { key: 1, points: "15 18 9 12 15 6" })
    ]),

    ChevronRightIcon: makeIcon((c) => [
      c("polyline", { key: 1, points: "9 18 15 12 9 6" })
    ]),

    HeartIcon: function HeartIcon({ size = 18, filled = false }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: filled ? "currentColor" : "none",
          stroke: "currentColor",
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": "true"
        },
        h("path", {
          d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
        })
      );
    },

    StarIcon: function StarIcon({ size = 14, filled = true }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: filled ? "#ffa41c" : "#e5e7eb",
          stroke: filled ? "#e47911" : "#d1d5db",
          strokeWidth: 1.5,
          "aria-hidden": "true"
        },
        h("polygon", {
          points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
        })
      );
    },

    TruckIcon: makeIcon((c) => [
      c("rect", { key: 1, x: 1, y: 3, width: 15, height: 13 }),
      c("polygon", { key: 2, points: "16 8 20 8 23 11 23 16 16 16 16 8" }),
      c("circle", { key: 3, cx: 5.5, cy: 18.5, r: 2.5 }),
      c("circle", { key: 4, cx: 18.5, cy: 18.5, r: 2.5 })
    ]),

    CheckCircleIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" }),
      c("polyline", { key: 2, points: "22 4 12 14.01 9 11.01" })
    ]),

    TrashIcon: makeIcon((c) => [
      c("polyline", { key: 1, points: "3 6 5 6 21 6" }),
      c("path", { key: 2, d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })
    ]),

    PlusIcon: makeIcon((c) => [
      c("line", { key: 1, x1: 12, y1: 5, x2: 12, y2: 19 }),
      c("line", { key: 2, x1: 5, y1: 12, x2: 19, y2: 12 })
    ]),

    MinusIcon: makeIcon((c) => [
      c("line", { key: 1, x1: 5, y1: 12, x2: 19, y2: 12 })
    ]),

    FilterIcon: makeIcon((c) => [
      c("polygon", { key: 1, points: "22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" })
    ]),

    UserIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" }),
      c("circle", { key: 2, cx: 12, cy: 7, r: 4 })
    ]),

    PackageIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M16.5 9.4l-9-5.19" }),
      c("path", { key: 2, d: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" }),
      c("polyline", { key: 3, points: "3.27 6.96 12 12.01 20.73 6.96" }),
      c("line", { key: 4, x1: 12, y1: 22.08, x2: 12, y2: 12 })
    ]),

    ClockIcon: makeIcon((c) => [
      c("circle", { key: 1, cx: 12, cy: 12, r: 10 }),
      c("polyline", { key: 2, points: "12 6 12 12 16 14" })
    ]),

    SparklesIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" }),
      c("path", { key: 2, d: "M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" })
    ]),

    ShieldIcon: makeIcon((c) => [
      c("path", { key: 1, d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" })
    ]),

    ShopHuntMark: function ShopHuntMark({ size = 20 }) {
      return h(
        "svg",
        { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" },
        h("circle", { cx: 12, cy: 12, r: 9, stroke: "#ffffff", strokeWidth: 2 }),
        h("polygon", { points: "15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6", fill: "#ffffff" })
      );
    }
  };
})();
