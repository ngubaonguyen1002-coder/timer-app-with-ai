// ===== Menu góc phải: bấm răng cưa (cài đặt) hoặc tờ giấy (ghi chú) =====
const menuOverlay = document.getElementById("menuOverlay");
const menuButtons = {
  settings: document.getElementById("settingsBtn"),
  notes:    document.getElementById("notesBtn")
};
const menuPanels = {
  settings: document.getElementById("settingsPanel"),
  notes:    document.getElementById("notesPanel")
};
let openMenu = null;   // "settings" | "notes" | null

function showMenu(name) {
  openMenu = name;
  menuOverlay.hidden = name === null;
  Object.keys(menuPanels).forEach(key => {
    const active = key === name;
    menuPanels[key].hidden = !active;
    menuButtons[key].classList.toggle("is-dim", name !== null && !active);
    menuButtons[key].setAttribute("aria-expanded", String(active));
  });
}

Object.keys(menuButtons).forEach(key => {
  menuButtons[key].addEventListener("click", () => showMenu(openMenu === key ? null : key));
});
menuOverlay.addEventListener("click", () => showMenu(null));
document.addEventListener("keydown", (e) => {
  if (e.code === "Escape" && openMenu) showMenu(null);
});
