(function () {
  var EARLY_BIRD_END = new Date("2026-12-30T23:59:59+07:00").getTime();

  var countdown = document.getElementById("countdown");
  var daysEl = document.getElementById("cd-days");
  var hoursEl = document.getElementById("cd-hours");
  var minsEl = document.getElementById("cd-mins");
  var secsEl = document.getElementById("cd-secs");
  var earlyBirdBlocks = document.querySelectorAll("[data-early-bird]");
  var stickyBadge = document.querySelector("[data-sticky-badge]");

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function hideEarlyBirdLiveState() {
    if (countdown) countdown.hidden = true;
    earlyBirdBlocks.forEach(function (el) {
      el.hidden = true;
    });
    if (stickyBadge) stickyBadge.textContent = "Kuota 12";
    document.body.classList.add("early-bird-ended");
  }

  function tick() {
    var now = Date.now();
    var remaining = EARLY_BIRD_END - now;

    if (remaining <= 0) {
      hideEarlyBirdLiveState();
      return false;
    }

    var totalSeconds = Math.floor(remaining / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var mins = Math.floor((totalSeconds % 3600) / 60);
    var secs = totalSeconds % 60;

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minsEl) minsEl.textContent = pad(mins);
    if (secsEl) secsEl.textContent = pad(secs);
    return true;
  }

  if (countdown) {
    if (!tick()) {
      hideEarlyBirdLiveState();
    } else {
      window.setInterval(function () {
        if (!tick()) hideEarlyBirdLiveState();
      }, 1000);
    }
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy") || "";
      var original = button.textContent;

      function done() {
        button.textContent = "Tersalin";
        window.setTimeout(function () {
          button.textContent = original;
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(function () {
          window.prompt("Salin teks ini:", value);
        });
      } else {
        window.prompt("Salin teks ini:", value);
      }
    });
  });

  /* ---------- Meta Pixel helper (aktif hanya jika SEJEDA_META_PIXEL_ID diisi) ---------- */
  function trackPixel(eventName, params) {
    try {
      if (typeof window.fbq === "function") {
        if (params) window.fbq("track", eventName, params);
        else window.fbq("track", eventName);
      }
    } catch (e) {
      /* jangan ganggu alur pendaftaran */
    }
  }

  /* ---------- Form pendaftaran native ---------- */
  var FORM_ENDPOINT =
    "https://docs.google.com/forms/d/e/1FAIpQLSdmRSHn8quMdemiNyfdR_L5MgIH6gv7_NyEgmokrG0rMrU1KA/formResponse";
  var WA_NUMBER = "6281385301007";

  var PAKET = {
    "Early Bird — Rp850.000/orang (s.d. 30 Des 2026)": {
      key: "early",
      label: "Early Bird",
      nominal: "Rp850.000/orang",
      value: 850000,
    },
    "Couple / Duo — Rp1.650.000 untuk berdua": {
      key: "couple",
      label: "Couple / Duo",
      nominal: "Rp1.650.000 untuk berdua",
      value: 1650000,
    },
    "Normal — Rp1.250.000/orang": {
      key: "normal",
      label: "Normal",
      nominal: "Rp1.250.000/orang",
      value: 1250000,
    },
  };

  var form = document.getElementById("reg-form");
  var success = document.getElementById("reg-success");
  var shell = document.getElementById("form-daftar");
  var head = shell ? shell.querySelector(".reg-head") : null;
  var submitBtn = document.getElementById("reg-submit");
  var formErr = document.getElementById("form-err");
  var waBtn = document.getElementById("wa-confirm");
  var againBtn = document.getElementById("reg-again");

  function scrollToShell() {
    if (!shell) return;
    var top = shell.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
  }

  function showErr(key, show) {
    var el = form.querySelector('[data-err-for="' + key + '"]');
    if (el) el.hidden = !show;
  }

  function markInvalid(input, invalid) {
    if (input) input.setAttribute("aria-invalid", invalid ? "true" : "false");
  }

  function validate() {
    var firstBad = null;
    var checks = [
      ["f-nama", function (v) { return v.trim().length >= 2; }],
      ["f-wa", function (v) { return v.replace(/\D/g, "").length >= 9 && v.replace(/\D/g, "").length <= 16; }],
      ["f-email", function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }],
      ["f-profesi", function (v) { return v.trim().length >= 2; }],
    ];
    checks.forEach(function (c) {
      var input = document.getElementById(c[0]);
      var ok = c[1](input.value || "");
      showErr(c[0], !ok);
      markInvalid(input, !ok);
      if (!ok && !firstBad) firstBad = input;
    });

    var paket = form.querySelector('input[name="entry.57705296"]:checked');
    showErr("paket", !paket);
    if (!paket && !firstBad) firstBad = form.querySelector('input[name="entry.57705296"]:not([disabled])') || form.querySelector(".paket-field");

    if (firstBad && firstBad.focus) {
      firstBad.focus({ preventScroll: true });
      var t = firstBad.getBoundingClientRect().top + window.pageYOffset - 110;
      window.scrollTo({ top: Math.max(t, 0), behavior: "smooth" });
    }
    return !firstBad;
  }

  // Hapus tanda error saat pengguna mulai memperbaiki isian
  if (form) {
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (!t) return;
      if (t.name === "entry.57705296") showErr("paket", false);
      if (t.id) {
        showErr(t.id, false);
        markInvalid(t, false);
      }
    });
  }

  function buildPayload() {
    var params = new URLSearchParams();
    ["entry.421990606", "entry.965406696", "entry.66595838", "entry.1776795236", "entry.1546916163", "entry.1764948304"].forEach(
      function (name) {
        var el = form.elements[name];
        if (!el || el.disabled) return;
        var v = String(el.value || "").trim();
        if (v) params.append(name, v);
      }
    );
    var paket = form.querySelector('input[name="entry.57705296"]:checked');
    if (paket) params.append("entry.57705296", paket.value);
    params.append("fvv", "1");
    params.append("pageHistory", "0");
    return params;
  }

  function submitViaIframe(params) {
    return new Promise(function (resolve, reject) {
      var frameName = "gform-submit-frame";
      var iframe = document.querySelector('iframe[name="' + frameName + '"]');
      if (!iframe) {
        iframe = document.createElement("iframe");
        iframe.name = frameName;
        iframe.hidden = true;
        iframe.setAttribute("aria-hidden", "true");
        document.body.appendChild(iframe);
      }
      var ghost = document.createElement("form");
      ghost.method = "POST";
      ghost.action = FORM_ENDPOINT;
      ghost.target = frameName;
      ghost.hidden = true;
      params.forEach(function (value, key) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        ghost.appendChild(input);
      });
      document.body.appendChild(ghost);
      try {
        ghost.submit();
        window.setTimeout(function () {
          ghost.remove();
          resolve();
        }, 1500);
      } catch (e) {
        ghost.remove();
        reject(e);
      }
    });
  }

  function sendToGoogleForm(params) {
    if (window.fetch) {
      return fetch(FORM_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        body: params,
      }).catch(function () {
        return submitViaIframe(params);
      });
    }
    return submitViaIframe(params);
  }

  function showSuccess(data) {
    var info = PAKET[data.paket] || { label: data.paket, nominal: "sesuai paket", value: 0 };
    document.getElementById("s-nama").textContent = data.nama;
    document.getElementById("s-email").textContent = data.email;
    document.getElementById("s-paket").textContent = info.label;
    document.getElementById("s-nominal").textContent = info.nominal;

    var waText =
      "Halo SEJEDA BELAJAR, saya " +
      data.nama +
      " sudah mendaftar Public Training Speak to Impress, Not to Stress (Sabtu, 16 Jan 2027) dengan paket " +
      info.label +
      " dan ingin konfirmasi pembayaran.";
    waBtn.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(waText);

    success.hidden = false;
    document.body.classList.add("modal-open");
    var modalCard = success.querySelector(".reg-modal-card");
    if (modalCard) {
      modalCard.scrollTop = 0;
      try {
        modalCard.focus({ preventScroll: true });
      } catch (e) {}
    }

    trackPixel("Lead", {
      content_name: "SEJEDA BELAJAR - Speak to Impress",
      content_category: info.label,
      value: info.value,
      currency: "IDR",
    });
  }

  var sending = false;
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      formErr.hidden = true;
      if (!validate()) return;

      var paketEl = form.querySelector('input[name="entry.57705296"]:checked');
      var data = {
        nama: document.getElementById("f-nama").value.trim(),
        email: document.getElementById("f-email").value.trim(),
        paket: paketEl ? paketEl.value : "",
      };
      var params = buildPayload();

      sending = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim pendaftaran...";

      sendToGoogleForm(params)
        .then(function () {
          showSuccess(data);
        })
        .catch(function () {
          formErr.textContent =
            "Maaf, pendaftaran belum terkirim. Periksa koneksi internet Anda lalu coba lagi, atau hubungi WhatsApp 081385301007.";
          formErr.hidden = false;
        })
        .then(function () {
          sending = false;
          submitBtn.disabled = false;
          submitBtn.textContent = "Kirim Pendaftaran";
        });
    });
  }

  if (waBtn) {
    waBtn.addEventListener("click", function () {
      trackPixel("Contact");
    });
  }

  function closeSuccessModal(resetForm) {
    if (!success || success.hidden) return;
    success.hidden = true;
    document.body.classList.remove("modal-open");
    if (resetForm && form) {
      form.reset();
    }
  }

  if (success) {
    success.querySelectorAll("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", function () {
        closeSuccessModal(true);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !success.hidden) {
        closeSuccessModal(true);
      }
    });
  }

  if (againBtn) {
    againBtn.addEventListener("click", function () {
      closeSuccessModal(true);
      scrollToShell();
      var nama = document.getElementById("f-nama");
      if (nama) window.setTimeout(function () { nama.focus({ preventScroll: true }); }, 350);
    });
  }

  // Sembunyikan tombol sticky saat formulir sedang diisi (agar tidak menutupi kolom di HP)
  var stickyCta = document.querySelector(".sticky-cta");
  if (shell && stickyCta && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          document.body.classList.toggle("form-focus", entry.isIntersecting);
        });
      },
      { rootMargin: "-10% 0px -10% 0px" }
    ).observe(shell);
  }
  if (shell) {
    shell.addEventListener("focusin", function () {
      document.body.classList.add("form-focus");
    });
  }

  // Tombol paket di bagian Investasi: langsung pilih paket tsb di formulir
  document.querySelectorAll("a[data-paket]").forEach(function (link) {
    link.addEventListener("click", function () {
      if (!form || form.hidden) return;
      var key = link.getAttribute("data-paket");
      Object.keys(PAKET).forEach(function (value) {
        if (PAKET[value].key !== key) return;
        var radio = form.querySelector('input[name="entry.57705296"][value="' + value.replace(/"/g, '\\"') + '"]');
        if (radio && !radio.disabled && !(radio.closest("[hidden]"))) {
          radio.checked = true;
          showErr("paket", false);
        }
      });
    });
  });
})();
