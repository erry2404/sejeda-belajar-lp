(function () {
  var FORM_URL = "https://forms.gle/UrpW5qRsE2K52ppLA";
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

  document.querySelectorAll('a[href="' + FORM_URL + '"]').forEach(function (link) {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  });
})();
