// ====== Get references to DOM elements ======
const display = document.getElementById('display');        // Main calculator display
const exprDisplay = document.getElementById('exprDisplay'); // Shows ongoing expression
const historyList = document.getElementById('historyList'); // Shows previous calculations

// ====== Calculator state variables ======
let memory = 0;          // Memory storage for M+/M-/MR
let history = [];        // Array to store calculation history
let currentExpr = "";    // Current expression being built
let lastWasEqual = false; // Flag to check if last button pressed was "="

// ====== Update displays ======
function updateDisplays() {
  if (display.value === "" || display.value === null) display.value = "0"; // Prevent empty display
  exprDisplay.textContent = currentExpr; // Update expression display
  renderHistory();                        // Update history display
}

// ====== Add a new calculation to history ======
function addHistoryItem(expr, result) {
  history.unshift(`${expr} = ${result}`); // Add new entry at beginning
  if (history.length > 8) history.pop();  // Keep max 8 entries
  renderHistory();
}

// ====== Render history list in the DOM ======
function renderHistory() {
  historyList.innerHTML = "";  // Clear current list
  history.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;     // Set text content
    historyList.appendChild(li); // Add to history list
  });
}

// ====== Handle number or decimal input ======
function handleValueInput(val) {
  if (lastWasEqual) {         // Reset if last was "="
    currentExpr = "";
    display.value = "0";
    lastWasEqual = false;
  }
  if (display.value === "0" && val !== ".") {
    display.value = val;      // Replace 0 with new digit
  } else {
    if (val === "." && display.value.includes(".")) return; // Prevent multiple decimals
    display.value = display.value === "0" && val === "." ? "0." : display.value + val; // Append value
  }
  updateDisplays();
}

// ====== Handle operators (+, -, *, /) ======
function handleOperator(op) {
  if (lastWasEqual) {         // If last was "=", start new expression
    currentExpr = display.value;
    lastWasEqual = false;
  } else {
    if (!(currentExpr === "" && display.value === "0")) {
      currentExpr += display.value; // Append current number to expression
    }
  }
  if (/[+\-*/]$/.test(currentExpr)) { // Prevent double operators
    currentExpr = currentExpr.slice(0,-1);
  }
  currentExpr += op;           // Add operator
  display.value = "0";         // Reset main display for next number
  updateDisplays();
}

// ====== Calculate the result ======
function calculate() {
  let expr = currentExpr + (display.value ? display.value : ""); // Complete expression
  if (!expr) return;
  try {
    const safeExpr = expr.replace(/[^0-9+\-*/().]/g, ''); // Sanitize input
    const result = Function('"use strict"; return (' + safeExpr + ')')(); // Evaluate expression safely
    display.value = String(result);  // Show result
    addHistoryItem(expr, result);    // Add to history
    currentExpr = "";
    lastWasEqual = true;             // Flag that last input was "="
    updateDisplays();
  } catch (e) {
    display.value = "Error";         // Show error if invalid
    currentExpr = "";
    lastWasEqual = true;
  }
}

// ====== Handle percentage ======
function handlePercent() {
  const val = parseFloat(display.value) || 0;
  display.value = String(val / 100); // Convert to percentage
  updateDisplays();
}

// ====== Handle parentheses ======
function handleParen(p) {
  if (lastWasEqual) {
    currentExpr = "";
    display.value = "0";
    lastWasEqual = false;
  }
  if (display.value !== "0") { // Append current value before parenthesis
    currentExpr += display.value;
    display.value = "0";
  }
  currentExpr += p;            // Add "(" or ")"
  updateDisplays();
}

// ====== Button click event ======
document.querySelector('.buttons-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  // ====== Clear buttons ======
  if (btn.id === 'allClear') {
    currentExpr = "";
    display.value = "0";
    lastWasEqual = false;
    updateDisplays();
    return;
  }
  if (btn.id === 'clearEntry') { display.value = "0"; return; }
  if (btn.id === 'backspace') {
    if (lastWasEqual) return;
    const v = display.value;
    display.value = v.length > 1 ? v.slice(0,-1) : "0";
    return;
  }

  // ====== Plus/Minus toggle ======
  if (btn.id === 'plusMinus') {
    if (!display.value || display.value === "0") return;
    if (display.value.startsWith('-')) display.value = display.value.slice(1);
    else display.value = '-' + display.value;
    updateDisplays();
    return;
  }

  // ====== Equals ======
  if (btn.id === 'equals') { calculate(); return; }

  // ====== Memory buttons ======
  if (btn.id === 'mc') { memory = 0; return; }
  if (btn.id === 'mr') { display.value = String(memory); updateDisplays(); return; }
  if (btn.id === 'mPlus') { memory += parseFloat(display.value) || 0; return; }
  if (btn.id === 'mMinus') { memory -= parseFloat(display.value) || 0; return; }

  // ====== Number input ======
  if (btn.dataset.value !== undefined) { handleValueInput(btn.dataset.value); return; }

  // ====== Operators ======
  if (btn.dataset.action === 'operator') { handleOperator(btn.dataset.value); return; }
  if (btn.dataset.action === 'percent') { handlePercent(); return; }
  if (btn.dataset.action === 'paren') { handleParen(btn.dataset.value); return; }
});

// ====== Keyboard support ======
document.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
    e.preventDefault(); handleValueInput(e.key); return;
  }
  if (['+','-','*','/'].includes(e.key)) {
    e.preventDefault(); handleOperator(e.key); return;
  }
  if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculate(); return; }
  if (e.key === 'Backspace') {
    e.preventDefault();
    if (lastWasEqual) return;
    const v = display.value;
    display.value = v.length > 1 ? v.slice(0,-1) : "0";
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    currentExpr = "";
    display.value = "0";
    lastWasEqual = false;
    updateDisplays();
    return;
  }
  if (e.key === '(' || e.key === ')') { e.preventDefault(); handleParen(e.key); return; }
  if (e.key === '%') { e.preventDefault(); handlePercent(); return; }
});

// ====== Initialize displays ======
display.value = display.value || "0";
exprDisplay.textContent = "";
updateDisplays();
