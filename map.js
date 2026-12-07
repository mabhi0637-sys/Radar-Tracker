window.startRadar = function () {
  const sky = document.getElementById("skyArea");
  let metricUnits = false;
  let milOnly = false;
  let emgOnly = false;
  let selectedFlight = null;
  let leafletMap = null;
  let markersLayer = null;
  let routeLine = null;
  let useRealMap = false;
  let liveFeedActive = false;

  let mapDiv = document.getElementById("realMap");
  if (!mapDiv) {
    mapDiv = document.createElement("div");
    mapDiv.id = "realMap";
    sky.insertBefore(mapDiv, sky.firstChild);
  }

  function loadLeafletAndInit() {
    if (window.L) {
      setupLeaflet();
      return;
    }
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);

    const sc = document.createElement("script");
    sc.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    sc.onload = setupLeaflet;
    sc.onerror = function () {
      renderFallback();
      fetchRealLiveFlights();
    };
    document.head.appendChild(sc);
  }

  function setupLeaflet() {
    try {
      leafletMap = window.L.map("realMap", { zoomControl: true }).setView([26.76, 83.37], 6);
      window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18 }).addTo(leafletMap);
      markersLayer = window.L.layerGroup().addTo(leafletMap);
      useRealMap = true;
      setTimeout(function () {
        if (leafletMap) leafletMap.invalidateSize();
      }, 200);
      renderAll();
      fetchRealLiveFlights();
      leafletMap.on("moveend", function () {
        fetchRealLiveFlights();
      });
    } catch (_) {
      useRealMap = false;
      renderFallback();
      fetchRealLiveFlights();
    }
  }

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

  function getJetHtml(p) {
    const col = getColor(p);
    const hdg = Math.round(p.track || 0);
    const spdTxt = metricUnits ? Math.round((p.gs || 0) * 1.852) + " km/h" : Math.round(p.gs || 0) + " kts";
    const prog = window.computeFlightProgress ? window.computeFlightProgress(p) : { pct: 45, remKm: 400, text: "45%" };
    return (
      '<div class="jet-node">' +
        '<div class="jet-body" style="border-color:' + col + '">' +
          '<svg class="jet-svg" viewBox="0 0 64 64" style="transform:rotate(' + hdg + 'deg)">' +
            '<path fill="' + col + '" d="M32 4 L37 22 L57 34 L57 40 L37 35 L37 49 L45 55 L45 59 L32 56 L19 59 L19 55 L27 49 L27 35 L7 40 L7 34 L27 22 Z"/>' +
            '<rect x="30.5" y="14" width="3" height="32" rx="1.5" fill="#070d19" opacity="0.55"/>' +
          '</svg>' +
        '</div>' +
        '<div class="jet-tag">' + p.flight + ' • ' + spdTxt + ' • ' + prog.pct + '%</div>' +
      '</div>'
    );
  }

  function drawRoute(p) {
    if (!useRealMap || !leafletMap) return;
    if (routeLine) {
      leafletMap.removeLayer(routeLine);
      routeLine = null;
    }
    if (!p) return;
    const pts = [];
    if (p.depCoords) pts.push(p.depCoords);
    pts.push([p.lat, p.lon]);
    if (p.arrCoords) pts.push(p.arrCoords);
    if (pts.length >= 2) {
      routeLine = window.L.polyline(pts, {
        color: getColor(p),
        weight: 2.5,
        dashArray: "6,6",
        opacity: 0.9
      }).addTo(leafletMap);
    }
  }

  function openDrawer(p) {
    selectedFlight = p;
    const col = getColor(p);
    const prog = window.computeFlightProgress ? window.computeFlightProgress(p) : { pct: 45, remKm: 400, text: "45% • 400 km left" };
    document.getElementById("dCallsign").innerHTML = '<span style="color:' + col + '">✈</span> ' + p.flight;
    document.getElementById("dAirline").innerText = p.airline + " • " + p.t + " • HDG " + Math.round(p.track || 0) + "°";
    document.getElementById("dDepCode").innerText = p.depCode;
    document.getElementById("dDepCity").innerText = p.depCity;
    document.getElementById("dDepTime").innerText = "DEP " + p.depTime;
    document.getElementById("dArrCode").innerText = p.arrCode;
    document.getElementById("dArrCity").innerText = p.arrCity;
    document.getElementById("dArrTime").innerText = "ARR " + p.arrTime;
    document.getElementById("dDuration").innerText = p.duration;
    document.getElementById("dProgress").innerText = prog.text;
    document.getElementById("dAlt").innerText = metricUnits ? Math.round((p.alt_baro || 0) * 0.3048) + " m" : Math.round(p.alt_baro || 0) + " ft";
    document.getElementById("dSpd").innerText = metricUnits ? Math.round((p.gs || 0) * 1.852) + " km/h" : Math.round(p.gs || 0) + " kts";
    document.getElementById("dHdg").innerText = Math.round(p.track || 0) + "°";
    document.getElementById("bFrom").value = p.depCode;
    document.getElementById("bTo").value = p.arrCode;
    document.getElementById("dFareHint").innerText = p.depCode + " ➔ " + p.arrCode;
    drawRoute(p);
    document.getElementById("flightDrawer").classList.add("open");
  }

  function getFilteredFlights() {
    let list = window.FLIGHTS_DATA.slice();
    if (milOnly) list = list.filter(function (f) { return !!f.mil; });
    if (emgOnly) list = list.filter(function (f) { return ["7700", "7600", "7500"].includes(String(f.squawk || "")); });
    return list;
  }

  function renderFallback() {
    sky.querySelectorAll(".fallback-jet").forEach(function (el) { el.remove(); });
    const list = getFilteredFlights();
    list.forEach(function (p, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fallback-jet";
      btn.style.position = "absolute";
      btn.style.left = ((18 + idx * 12) % 78 + 11) + "%";
      btn.style.top = ((20 + idx * 14) % 66 + 15) + "%";
      btn.style.transform = "translate(-50%, -50%)";
      btn.style.background = "transparent";
      btn.style.border = "none";
      btn.style.zIndex = "500";
      btn.innerHTML = getJetHtml(p);
      btn.onclick = function () { openDrawer(p); };
      sky.appendChild(btn);
    });
    document.getElementById("statusPill").innerText = (liveFeedActive ? "ADS-B LIVE" : "RADAR") + " • " + list.length + " FLIGHTS";
  }

  function renderAll() {
    const list = getFilteredFlights();
    if (useRealMap && leafletMap && markersLayer) {
      markersLayer.clearLayers();
      list.forEach(function (p) {
        if (typeof p.lat !== "number" || typeof p.lon !== "number") return;
        const icon = window.L.divIcon({
          html: getJetHtml(p),
          className: "",
          iconSize: [120, 52],
          iconAnchor: [60, 26]
        });
        const marker = window.L.marker([p.lat, p.lon], { icon: icon });
        marker.on("click", function () { openDrawer(p); });
        marker.addTo(markersLayer);
      });
      if (selectedFlight) drawRoute(selectedFlight);
      document.getElementById("statusPill").innerText = (liveFeedActive ? "ADS-B LIVE" : "LIVE MAP") + " • " + list.length + " FLIGHTS";
    } else {
      renderFallback();
    }
  }

  async function fetchRealLiveFlights() {
    let lat = 26.76;
    let lon = 83.37;
    if (useRealMap && leafletMap) {
      const c = leafletMap.getCenter();
      lat = c.lat;
      lon = c.lng;
    }
    const url = milOnly
      ? "https://api.adsb.lol/v2/mil"
      : "https://api.adsb.lol/v2/point/" + lat.toFixed(2) + "/" + lon.toFixed(2) + "/250";

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(function () { ctrl.abort(); }, 3000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.ac) && data.ac.length > 0) {
        const mapped = data.ac
          .filter(function (ac) { return typeof ac.lat === "number" && typeof ac.lon === "number"; })
          .slice(0, 35)
          .map(function (ac, idx) {
            const hdg = typeof ac.track === "number" ? ac.track : 90;
            const rad = (hdg * Math.PI) / 180;
            return {
              flight: (ac.flight || ac.hex || "ADS" + idx).trim(),
              airline: "Live ADS-B Transponder",
              t: ac.t || "AIRCRAFT",
              mil: !!ac.mil,
              squawk: ac.squawk || "2000",
              lat: ac.lat,
              lon: ac.lon,
              alt_baro: typeof ac.alt_baro === "number" ? ac.alt_baro : 32000,
              gs: typeof ac.gs === "number" ? ac.gs : 430,
              track: hdg,
              depCode: "SEC",
              depCity: "Live Sector",
              depCoords: [ac.lat - Math.cos(rad) * 1.4, ac.lon - Math.sin(rad) * 1.4],
              depTime: fmtClock(-35),
              arrCode: "TRK",
              arrCity: "Track Vector",
              arrCoords: [ac.lat + Math.cos(rad) * 2.2, ac.lon + Math.sin(rad) * 2.2],
              arrTime: fmtClock(55),
              duration: "1h 30m"
            };
          });
        if (mapped.length > 0) {
          window.FLIGHTS_DATA = mapped;
          liveFeedActive = true;
          renderAll();
        }
      }
    } catch (_) {}
  }

  setInterval(function () {
    window.FLIGHTS_DATA.forEach(function (p) {
      const rad = ((p.track || 0) * Math.PI) / 180;
      p.lat += Math.cos(rad) * 0.04;
      p.lon += Math.sin(rad) * 0.04;
      const jitter = Math.round((Math.random() - 0.5) * 6);
      p.gs = Math.max(240, Math.min(560, (p.gs || 430) + jitter));
    });
    if (selectedFlight) {
      const upd = window.FLIGHTS_DATA.find(function (x) { return x.flight === selectedFlight.flight; });
      if (upd && document.getElementById("flightDrawer").classList.contains("open")) {
        const prog = window.computeFlightProgress ? window.computeFlightProgress(upd) : { text: "Live" };
        document.getElementById("dProgress").innerText = prog.text;
        document.getElementById("dSpd").innerText = metricUnits ? Math.round((upd.gs || 0) * 1.852) + " km/h" : Math.round(upd.gs || 0) + " kts";
      }
    }
    renderAll();
  }, 1500);

  setInterval(fetchRealLiveFlights, 12000);

  document.getElementById("unitBtn").onclick = function (e) {
    metricUnits = !metricUnits;
    e.target.innerText = metricUnits ? "Unit: Metric" : "Unit: Imperial";
    if (selectedFlight) openDrawer(selectedFlight);
    renderAll();
  };

  document.getElementById("milBtn").onclick = function (e) {
    milOnly = !milOnly;
    emgOnly = false;
    document.getElementById("emgBtn").classList.remove("active");
    e.target.classList.toggle("active", milOnly);
    renderAll();
    fetchRealLiveFlights();
  };

  document.getElementById("emgBtn").onclick = function (e) {
    emgOnly = !emgOnly;
    milOnly = false;
    document.getElementById("milBtn").classList.remove("active");
    e.target.classList.toggle("active", emgOnly);
    renderAll();
  };

  document.getElementById("nearBtn").onclick = function () {
    document.getElementById("sectorTag").innerText = "SECTOR: GORAKHPUR (GOP) • LIVE ADS-B";
    if (useRealMap && leafletMap) leafletMap.setView([26.76, 83.37], 7);
    renderAll();
    fetchRealLiveFlights();
  };

  document.getElementById("goBtn").onclick = async function () {
    const q = document.getElementById("searchInput").value.trim();
    if (!q) return;
    const qUp = q.toUpperCase();

    const injected = window.injectRegionFlights ? window.injectRegionFlights(qUp) : null;
    if (injected) {
      document.getElementById("sectorTag").innerText = "SECTOR: " + qUp + " • ACTIVE";
      if (useRealMap && leafletMap) leafletMap.setView([injected.lat, injected.lon], 5);
      renderAll();
      openDrawer(injected);
      return;
    }

    try {
      const geoRes = await fetch("https://nominatim.openstreetmap.org/search?format=json&q=" + encodeURIComponent(q) + "&limit=1");
      const geoArr = await geoRes.json();
      if (Array.isArray(geoArr) && geoArr[0]) {
        const gLat = parseFloat(geoArr[0].lat);
        const gLon = parseFloat(geoArr[0].lon);
        document.getElementById("sectorTag").innerText = "SECTOR: " + qUp + " • SCANNING LIVE ADS-B";
        if (useRealMap && leafletMap) leafletMap.setView([gLat, gLon], 6);
        await fetchRealLiveFlights();
        return;
      }
    } catch (_) {}

    const hit = window.FLIGHTS_DATA.find(function (f) {
      return f.flight.toUpperCase().includes(qUp) || f.depCity.toUpperCase().includes(qUp) || f.arrCity.toUpperCase().includes(qUp);
    });
    if (hit) {
      if (useRealMap && leafletMap) leafletMap.setView([hit.lat, hit.lon], 6);
      openDrawer(hit);
    }
  };

  document.getElementById("closeDrawerBtn").onclick = function () {
    document.getElementById("flightDrawer").classList.remove("open");
    selectedFlight = null;
    if (routeLine && leafletMap) {
      leafletMap.removeLayer(routeLine);
      routeLine = null;
    }
  };

  loadLeafletAndInit();
};
