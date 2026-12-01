window.Pacepick = (function () {
  var nf = new Intl.NumberFormat("id-ID");
  function rupiah(n) { return "Rp" + nf.format(Math.round(n)); }
  function short(n) {
    if (n >= 1e6) return (Math.round(n / 1e4) / 100).toString().replace(".", ",") + " jt";
    return Math.round(n / 1000) + " rb";
  }
  function range(prices) {
    var lo = Math.min.apply(null, prices), hi = Math.max.apply(null, prices);
    if (prices.length === 1 || lo === hi) return rupiah(lo);
    if (hi / lo > 1.6) return "mulai " + rupiah(lo);
    if (lo >= 1e6 && hi >= 1e6) return "Rp" + short(lo).replace(" jt", "") + "\u2013" + short(hi);
    return "Rp" + short(lo).replace(" rb", "") + "\u2013" + short(hi);
  }
  function checked(date, now) {
    var m = Math.max(0, Math.round(((now || Date.now()) - new Date(date).getTime()) / 60000));
    if (m < 60) return { text: "dicek " + m + " menit lalu", stale: false };
    var h = Math.round(m / 60);
    if (h < 24) return { text: "dicek " + h + " jam lalu", stale: false };
    return { text: "dicek " + Math.round(h / 24) + " hari lalu", stale: true };
  }
  var accents = {
    sage: { light: ["#3f6b4a", "#dde5da", "#26331f"], dark: ["#9cc5a3", "#243024", "#cfe0cb"] },
    clay: { light: ["#94512f", "#eadbd0", "#3f2617"], dark: ["#e3a982", "#3a2a20", "#ebd3c2"] },
    plum: { light: ["#6b4463", "#e7dce4", "#3a2335"], dark: ["#d3a6c8", "#352533", "#ecd6e6"] },
    teal: { light: ["#2b6767", "#d6e6e4", "#173838"], dark: ["#8cc8c4", "#1d3332", "#cde7e4"] },
    ink:  { light: ["#1a1a1a", "#e4e2dc", "#33322d"], dark: ["#f2f2ee", "#2a2926", "#e0ded7"] }
  };
  function setAccent(el, key, theme) {
    var a = accents[key] && accents[key][theme || "light"];
    if (!a) return;
    el.style.setProperty("--accent", a[0]);
    el.style.setProperty("--accent-tint", a[1]);
    el.style.setProperty("--accent-ink", a[2]);
  }
  return { rupiah: rupiah, range: range, checked: checked, accents: accents, setAccent: setAccent };
})();
