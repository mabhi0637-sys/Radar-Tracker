function fmtClock(offsetMin) {
  const d = new Date(Date.now() + offsetMin * 60000);
  return d.toTimeString().slice(0, 5);
}

window.FLIGHTS_DATA = [
  {
    flight: "IGO2412", airline: "IndiGo", t: "A320neo", mil: false, squawk: "2104",
    lat: 27.15, lon: 82.85, alt_baro: 34200, gs: 446, track: 288,
    depCode: "GOP", depCity: "Gorakhpur", depCoords: [26.74, 83.45], depTime: fmtClock(-42),
    arrCode: "DEL", arrCity: "New Delhi", arrCoords: [28.56, 77.10], arrTime: fmtClock(58), duration: "1h 40m", progress: "42% complete"
  },
  {
    flight: "AIC802", airline: "Air India", t: "B737-800", mil: false, squawk: "1420",
    lat: 26.10, lon: 83.55, alt_baro: 36800, gs: 464, track: 126,
    depCode: "DEL", depCity: "New Delhi", depCoords: [28.56, 77.10], depTime: fmtClock(-55),
    arrCode: "VNS", arrCity: "Varanasi", arrCoords: [25.45, 82.86], arrTime: fmtClock(35), duration: "1h 30m", progress: "61% complete"
  },
  {
    flight: "AKJ1104", airline: "Akasa Air", t: "B737 MAX 8", mil: false, squawk: "3312",
    lat: 25.40, lon: 75.80, alt_baro: 32500, gs: 439, track: 204,
    depCode: "DEL", depCity: "New Delhi", depCoords: [28.56, 77.10], depTime: fmtClock(-35),
    arrCode: "BOM", arrCity: "Mumbai", arrCoords: [19.09, 72.87], arrTime: fmtClock(85), duration: "2h 00m", progress: "29% complete"
  },
  {
    flight: "SEJ518", airline: "SpiceJet", t: "A320", mil: false, squawk: "4510",
    lat: 26.65, lon: 81.95, alt_baro: 29800, gs: 406, track: 102,
    depCode: "LKO", depCity: "Lucknow", depCoords: [26.76, 80.89], depTime: fmtClock(-25),
    arrCode: "PAT", arrCity: "Patna", arrCoords: [25.59, 85.09], arrTime: fmtClock(40), duration: "1h 05m", progress: "38% complete"
  },
  {
    flight: "UAE504", airline: "Emirates", t: "B777-300ER", mil: false, squawk: "6201",
    lat: 23.60, lon: 61.50, alt_baro: 39000, gs: 489, track: 118,
    depCode: "DXB", depCity: "Dubai", depCoords: [25.25, 55.37], depTime: fmtClock(-30),
    arrCode: "BOM", arrCity: "Mumbai", arrCoords: [19.09, 72.87], arrTime: fmtClock(150), duration: "3h 00m", progress: "17% complete"
  },
  {
    flight: "BAW143", airline: "British Airways", t: "B777-300ER", mil: false, squawk: "2219",
    lat: 44.50, lon: 22.00, alt_baro: 38200, gs: 497, track: 108,
    depCode: "LHR", depCity: "London", depCoords: [51.47, -0.45], depTime: fmtClock(-45),
    arrCode: "DEL", arrCity: "New Delhi", arrCoords: [28.56, 77.10], arrTime: fmtClock(455), duration: "8h 20m", progress: "9% complete"
  },
  {
    flight: "IAM7700", airline: "IAF Tactical", t: "C-130J", mil: true, squawk: "7700",
    lat: 26.55, lon: 83.85, alt_baro: 18500, gs: 316, track: 86,
    depCode: "GOP", depCity: "Gorakhpur", depCoords: [26.74, 83.45], depTime: fmtClock(-15),
    arrCode: "LKO", arrCity: "Lucknow", arrCoords: [26.76, 80.89], arrTime: fmtClock(30), duration: "0h 45m", progress: "33% complete"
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
