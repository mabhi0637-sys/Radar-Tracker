function fmtClock(offsetMin) {
  const d = new Date(Date.now() + offsetMin * 60000);
  return d.toTimeString().slice(0, 5);
}

window.FLIGHTS_DATA = [
  {
    flight: "IGO2412", airline: "IndiGo", t: "A320neo", mil: false, squawk: "2104",
    xPct: 48, yPct: 38, vx: -0.35, vy: -0.15, alt_baro: 34200, gs: 445, track: 285,
    depCode: "GOP", depCity: "Gorakhpur", depTime: fmtClock(-42),
    arrCode: "DEL", arrCity: "New Delhi", arrTime: fmtClock(58), duration: "1h 40m", progress: "42% complete"
  },
  {
    flight: "AIC802", airline: "Air India", t: "B737-800", mil: false, squawk: "1420",
    xPct: 56, yPct: 46, vx: 0.30, vy: 0.22, alt_baro: 36800, gs: 462, track: 118,
    depCode: "DEL", depCity: "New Delhi", depTime: fmtClock(-55),
    arrCode: "VNS", arrCity: "Varanasi", arrTime: fmtClock(35), duration: "1h 30m", progress: "61% complete"
  },
  {
    flight: "AKJ1104", airline: "Akasa Air", t: "B737 MAX 8", mil: false, squawk: "3312",
    xPct: 36, yPct: 52, vx: -0.22, vy: 0.35, alt_baro: 32500, gs: 438, track: 205,
    depCode: "DEL", depCity: "New Delhi", depTime: fmtClock(-35),
    arrCode: "BOM", arrCity: "Mumbai", arrTime: fmtClock(85), duration: "2h 00m", progress: "29% complete"
  },
  {
    flight: "SEJ518", airline: "SpiceJet", t: "A320", mil: false, squawk: "4510",
    xPct: 65, yPct: 32, vx: 0.38, vy: 0.08, alt_baro: 29800, gs: 405, track: 96,
    depCode: "LKO", depCity: "Lucknow", depTime: fmtClock(-25),
    arrCode: "PAT", arrCity: "Patna", arrTime: fmtClock(40), duration: "1h 05m", progress: "38% complete"
  },
  {
    flight: "UAE504", airline: "Emirates", t: "B777-300ER", mil: false, squawk: "6201",
    xPct: 24, yPct: 64, vx: 0.32, vy: 0.24, alt_baro: 39000, gs: 488, track: 122,
    depCode: "DXB", depCity: "Dubai", depTime: fmtClock(-30),
    arrCode: "BOM", arrCity: "Mumbai", arrTime: fmtClock(150), duration: "3h 00m", progress: "17% complete"
  },
  {
    flight: "BAW143", airline: "British Airways", t: "B777-300ER", mil: false, squawk: "2219",
    xPct: 76, yPct: 26, vx: 0.35, vy: 0.14, alt_baro: 38200, gs: 496, track: 104,
    depCode: "LHR", depCity: "London", depTime: fmtClock(-45),
    arrCode: "DEL", arrCity: "New Delhi", arrTime: fmtClock(455), duration: "8h 20m", progress: "9% complete"
  },
  {
    flight: "IAM7700", airline: "IAF Tactical", t: "C-130J", mil: true, squawk: "7700",
    xPct: 52, yPct: 68, vx: 0.28, vy: -0.10, alt_baro: 18500, gs: 315, track: 88,
    depCode: "GOP", depCity: "Gorakhpur", depTime: fmtClock(-15),
    arrCode: "LKO", arrCity: "Lucknow", arrTime: fmtClock(30), duration: "0h 45m", progress: "33% complete"
  }
];

window.initBooking = function () {
  document.getElementById("bDate").valueAsDate = new Date();
  document.getElementById("bSearchBtn").onclick = function () {
    const fromV = (document.getElementById("bFrom").value || "GOP").trim();
    const toV = (document.getElementById("bTo").value || "DEL").trim();
    const dateV = document.getElementById("bDate").value;
    const clsV = document.getElementById("bClass").value;
    const paxV = document.getElementById("bPax").value;
    const portal = document.getElementById("bPortal").value;

    let url = "https://www.google.com/travel/flights?q=flights+from+" + encodeURIComponent(fromV) + "+to+" + encodeURIComponent(toV) + "+on+" + encodeURIComponent(dateV) + "+for+" + encodeURIComponent(paxV) + "+" + encodeURIComponent(clsV);
    if (portal === "skyscanner") {
      url = "https://www.skyscanner.co.in/transport/flights/" + encodeURIComponent(fromV.toLowerCase()) + "/" + encodeURIComponent(toV.toLowerCase()) + "/";
    } else if (portal === "ixigo") {
      url = "https://www.ixigo.com/flights/search?from=" + encodeURIComponent(fromV) + "&to=" + encodeURIComponent(toV) + "&date=" + encodeURIComponent(dateV);
    }
    window.open(url, "_blank", "noopener");
  };
};
