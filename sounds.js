/* ============================================================
 *
 *           مسابقات ماما هناء - V2
 *           وحدة الأصوات (مولّدة داخلياً، بدون ملفات)
 *
 * ============================================================ */

(function() {
  let audioCtx = null;
  let enabled = true;

  // محاولة استرجاع الإعداد من localStorage
  try {
    const saved = localStorage.getItem("mamahanaa::sound");
    if (saved === "off") enabled = false;
  } catch (_) {}

  // ينشئ AudioContext عند أول استخدام (متطلبات المتصفح)
  function getCtx() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.warn("Audio not supported");
        return null;
      }
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  // مولّد نغمة
  function tone(freq, duration, type = "sine", volume = 0.3, when = 0) {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration);
  }

  // ✓ صح — نغمة صاعدة فرحة
  function correct() {
    tone(523.25, 0.12, "sine", 0.25, 0);     // C5
    tone(659.25, 0.12, "sine", 0.25, 0.1);   // E5
    tone(783.99, 0.25, "sine", 0.3, 0.2);    // G5
  }

  // ✗ غلط — نغمة هابطة
  function wrong() {
    tone(311.13, 0.18, "sawtooth", 0.2, 0);    // E♭4
    tone(233.08, 0.35, "sawtooth", 0.25, 0.15); // B♭3
  }

  // ⏱ تكتك المؤقت — كل ثانية
  function tick() {
    tone(800, 0.05, "sine", 0.1, 0);
  }

  // ⏱⏱ آخر ٥ ثواني — تكتك أعلى
  function tickFast() {
    tone(1200, 0.05, "square", 0.15, 0);
  }

  // 🔔 انتهى الوقت
  function timeUp() {
    tone(220, 0.5, "sawtooth", 0.3, 0);
    tone(165, 0.7, "sawtooth", 0.3, 0.2);
  }

  // 🎉 نغمة بدء السؤال
  function questionStart() {
    tone(440, 0.08, "sine", 0.2, 0);     // A4
    tone(554.37, 0.08, "sine", 0.2, 0.05); // C#5
    tone(659.25, 0.15, "sine", 0.25, 0.1); // E5
  }

  // 🏆 نغمة الفوز (نهاية اللعبة)
  function victory() {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6
    notes.forEach((f, i) => tone(f, 0.2, "triangle", 0.3, i * 0.12));
    // النغمة النهائية الطويلة
    tone(1046.50, 0.6, "triangle", 0.35, 0.6);
  }

  // 👆 ضغطة زر — feedback خفيف
  function click() {
    tone(1000, 0.03, "sine", 0.08, 0);
  }

  // 🎯 اختيار الفئة/الصعوبة
  function select() {
    tone(660, 0.06, "sine", 0.15, 0);
    tone(880, 0.08, "sine", 0.15, 0.04);
  }

  // تشغيل/إيقاف الصوت
  function setEnabled(val) {
    enabled = !!val;
    try {
      localStorage.setItem("mamahanaa::sound", enabled ? "on" : "off");
    } catch (_) {}
  }

  function isEnabled() { return enabled; }

  function toggle() {
    setEnabled(!enabled);
    return enabled;
  }

  window.MamaSounds = {
    correct, wrong, tick, tickFast, timeUp,
    questionStart, victory, click, select,
    setEnabled, isEnabled, toggle
  };
})();
