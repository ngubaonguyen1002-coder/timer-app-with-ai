// ===== Việc cần làm, ghi chú nhanh, chế độ tập trung, phím tắt =====

const TODO_KEY = "study-todos";
const NOTES_KEY = "study-notes";

function loadJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v === null || v === undefined ? fallback : v;
  } catch (e) { return fallback; }
}
function saveJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// --- Việc cần làm ---
const todoForm  = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList  = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");

let todos = loadJson(TODO_KEY, []);
if (!Array.isArray(todos)) todos = [];

function renderTodos() {
  saveJson(TODO_KEY, todos);
  todoList.textContent = "";
  todos.forEach((todo, index) => {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.done ? " is-done" : "");

    const label = document.createElement("label");
    label.className = "todo-label";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = !!todo.done;
    check.addEventListener("change", () => { todo.done = check.checked; renderTodos(); });
    const text = document.createElement("span");
    text.textContent = todo.text;           // textContent: không chạy được mã HTML người dùng gõ vào
    label.append(check, text);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "todo-del";
    del.setAttribute("aria-label", "Xóa mục này");
    del.textContent = "✕";
    del.addEventListener("click", () => { todos.splice(index, 1); renderTodos(); });

    li.append(label, del);
    todoList.appendChild(li);
  });
  todoCount.textContent = todos.filter(t => t.done).length + "/" + todos.length;
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  todoInput.value = "";
  renderTodos();
});
renderTodos();

// --- Ghi chú nhanh ---
const notesArea = document.getElementById("quickNotes");
notesArea.value = loadJson(NOTES_KEY, "");
notesArea.addEventListener("input", () => saveJson(NOTES_KEY, notesArea.value));

// --- Chế độ tập trung: ẩn mọi thứ, chỉ còn đồng hồ ---
const focusBtn = document.getElementById("focusBtn");
const focusExitBtn = document.getElementById("focusExitBtn");

function setFocus(on) {
  document.body.classList.toggle("focus-mode", on);
  focusExitBtn.hidden = !on;
}
focusBtn.addEventListener("click", () => setFocus(true));
focusExitBtn.addEventListener("click", () => setFocus(false));

// --- Phím tắt: Space bắt đầu/dừng, F tập trung, R reset, Esc thoát tập trung ---
document.addEventListener("keydown", (e) => {
  if (document.getElementById("timerScreen").hidden) return;      // chưa bấm "study"
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;

  if (e.code === "Space") {
    e.preventDefault();
    (pauseBtn.disabled ? startBtn : pauseBtn).click();   // pauseBtn, startBtn, resetBtn khai báo trong timer.js
  } else if (e.code === "KeyF") {
    setFocus(!document.body.classList.contains("focus-mode"));
  } else if (e.code === "KeyR") {
    resetBtn.click();
  } else if (e.code === "Escape") {
    setFocus(false);
  }
});
