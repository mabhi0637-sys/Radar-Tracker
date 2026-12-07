window.RADAR_PASS = "abhi123";

window.initAuth = function (onUnlockSuccess) {
  const lines = [
    "Welcome to ABHISHEK MISHRA's Global Flight Radar — built for live tracking, coding, and smart systems.",
    "Need password to open."
  ];
  let lineIdx = 0;
  let charIdx = 0;
  const typeEl = document.getElementById("typeText");

  function typeLoop() {
    if (!typeEl || lineIdx >= lines.length) return;
    const str = lines[lineIdx];
    if (charIdx < str.length) {
      typeEl.appendChild(document.createTextNode(str.charAt(charIdx)));
      charIdx++;
      setTimeout(typeLoop, 26);
    } else {
      lineIdx++;
      charIdx = 0;
      if (lineIdx < lines.length) {
        typeEl.appendChild(document.createElement("br"));
        typeEl.appendChild(document.createElement("br"));
        setTimeout(typeLoop, 240);
      }
    }
  }
  typeLoop();

  function checkPass() {
    const input = document.getElementById("passInput");
    const card = document.getElementById("lockCard");
    const err = document.getElementById("errMsg");
    if (input.value === window.RADAR_PASS) {
      err.textContent = "";
      document.getElementById("lockScreen").style.display = "none";
      document.getElementById("appShell").style.display = "flex";
      if (typeof onUnlockSuccess === "function") onUnlockSuccess();
    } else {
      err.textContent = "Access Denied — Wrong Password!";
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      input.value = "";
      input.focus();
    }
  }

  document.getElementById("unlockBtn").onclick = checkPass;
  document.getElementById("passInput").onkeydown = function (e) {
    if (e.key === "Enter") checkPass();
  };
};
