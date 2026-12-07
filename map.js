window.startRadar = function () {
  const sky = document.getElementById("skyArea");
  let metricUnits = false;
  let milOnly = false;
  let emgOnly = false;
  let selectedFlight = null;

  function getColor(p) {
    if (["7700", "7600", "7500"].includes(String(p.squawk || ""))) return "#ff3b3b";
    if (p.mil) return "#f59e0b";
    const cs = (p.flight || "").toUpperCase();
    if (cs.startsWith("IGO")) return "#38bdf8";
    if (cs.startsWith("AIC")) return "#fb7185";
    if (cs.startsWith("AKJ")) return "#fb923c";
    if (cs.startsWith("SEJ")) return "#facc15";
    if (cs.startsWith("UAE")) return "#fde047";
    return "#00f59b";
  }

  function openDrawer(p) {
    selectedFlight = p;
    const col = getColor(p);
    document.getElementById("dCallsign").innerHTML = '<span style="color:' + col + '">✈</span> ' + p.flight;
    document.getElementById("dAirline").innerText = p.airline + " • " + p.t + " • SQK " + p.squawk;
    document.getElementById("dDepCode").innerText = p.depCode;
    document.getElementById("dDepCity").innerText = p.depCity;
    document.getElementById("dDepTime").innerText = "DEP " + p.depTime;
    document.getElementById("dArrCode").innerText = p.arrCode;
    document.getElementById("dArrCity").innerText = p.arrCity;
    document.getElementById("dArrTime").innerText = "ARR " + p.arrTime;
    document.getElementById("dDuration").innerText = p.duration;
    document.getElementById("dProgress").innerText = p.progress;
    document.getElementById("dAlt").innerText = metricUnits ? Math.round(p.alt_baro * 0.3048) + " m" : p.alt_baro + " ft";
    document.getElementById("dSpd").innerText = metricUnits ? Math.round(p.gs * 1.852) + " km/h" : p.gs + " kts";
    document.getElementById("dHdg").innerText = p.track + "°";
    document.getElementById("bFrom").value = p.depCode;
    document.getElementById("bTo").value = p.arrCode;
    document.getElementById("dFareHint").innerText = p.depCode + " ➔ " + p.arrCode;
    document.getElementById("flightDrawer").classList.add("open");
  }

  function render() {
    sky.querySelectorAll(".plane-chip").forEach(function (el) { el.remove(); });
    let list = window.FLIGHTS_DATA.slice();
    if (milOnly) list = list.filter(function (f) { return !!f.mil; });
    if (emgOnly) list = list.filter(function (f) { return ["7700", "7600", "7500"].includes(String(f.squawk || "")); });

    list.forEach(function (p) {
      const col = getColor(p);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "plane-chip";
      btn.style.left = p.xPct + "%";
      btn.style.top = p.yPct + "%";
      btn.style.borderColor = col;
      btn.innerHTML = '<span style="color:' + col + '">✈️</span><span>' + p.flight + '</span><span style="color:#94a3b8;font-size:10px;">' + p.depCode + '➔' + p.arrCode + '</span>';
      btn.onclick = function () { openDrawer(p); };
      sky.appendChild(btn);
    });
    document.getElementById("statusPill").innerText = "RADAR ACTIVE • " + list.length + " FLIGHTS";
  }

  setInterval(function () {
    window.FLIGHTS_DATA.forEach(function (p) {
      p.xPct += p.vx;
      p.yPct += p.vy;
      if (p.xPct < 10 || p.xPct > 90) p.vx *= -1;
      if (p.yPct < 14 || p.yPct > 86) p.vy *= -1;
    });
    render();
  }, 1200);

  document.getElementById("unitBtn").onclick = function (e) {
    metricUnits = !metricUnits;
    e.target.innerText = metricUnits ? "Unit: Metric" : "Unit: Imperial";
    if (selectedFlight) openDrawer(selectedFlight);
  };
  document.getElementById("milBtn").onclick = function (e) {
    milOnly = !milOnly; emgOnly = false;
    document.getElementById("emgBtn").classList.remove("active");
    e.target.classList.toggle("active", milOnly);
    render();
  };
  document.getElementById("emgBtn").onclick = function (e) {
    emgOnly = !emgOnly; milOnly = false;
    document.getElementById("milBtn").classList.remove("active");
    e.target.classList.toggle("active", emgOnly);
    render();
  };
  document.getElementById("nearBtn").onclick = function () {
    document.getElementById("sectorTag").innerText = "SECTOR: GORAKHPUR / EASTERN UP • LOCAL RADAR";
    render();
  };
  document.getElementById("goBtn").onclick = function () {
    const q = document.getElementById("searchInput").value.trim().toUpperCase();
    if (!q) return;
    const hit = window.FLIGHTS_DATA.find(function (f) {
      return f.flight.includes(q) || f.depCity.toUpperCase().includes(q) || f.arrCity.toUpperCase().includes(q) || f.depCode.includes(q) || f.arrCode.includes(q);
    });
    if (hit) {
      document.getElementById("sectorTag").innerText = "SECTOR: " + hit.depCity.toUpperCase() + " ➔ " + hit.arrCity.toUpperCase();
      openDrawer(hit);
    } else {
      document.getElementById("sectorTag").innerText = "SECTOR: " + q + " • GLOBAL SCAN ACTIVE";
    }
  };
  document.getElementById("closeDrawerBtn").onclick = function () {
    document.getElementById("flightDrawer").classList.remove("open");
    selectedFlight = null;
  };

  render();
};
