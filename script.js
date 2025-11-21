const display = document.getElementById("display");
const buttons = document.querySelectorAll("button");
const themeToggle = document.getElementById("theme-toggle");

let memory = 0;
let expression = "";

// Theme toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// Handle button clicks
buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.textContent;

    switch (value) {
      case "C":
        expression = "";
        display.value = "";
        break;

      case "DEL":
        expression = expression.slice(0, -1);
        display.value = expression;
        break;

      case "=":
        evaluateExpression();
        break;

      case "M+":
        memory += parseFloat(display.value || 0);
        break;

      case "M-":
        memory -= parseFloat(display.value || 0);
        break;

      case "MR":
        display.value = memory;
        expression = memory.toString();
        break;

      case "MC":
        memory = 0;
        break;

      default:
        expression += value;
        display.value = expression;
        break;
    }
  });
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/[0-9+\-*/().]/.test(key)) {
    expression += key;
    display.value = expression;
  } else if (key === "Enter") {
    event.preventDefault();
    evaluateExpression();
  } else if (key === "Backspace") {
    expression = expression.slice(0, -1);
    display.value = expression;
  } else if (key.toLowerCase() === "c") {
    expression = "";
    display.value = "";
  }
});

function evaluateExpression() {
  try {
    let sanitized = expression;

    // Replace operators with JS equivalents
    sanitized = sanitized.replace(/÷/g, "/").replace(/\*/g, "*");

    // Add implicit multiplication
    sanitized = sanitized.replace(/(\d|\))\s*\(/g, "$1*(");
    sanitized = sanitized.replace(/\)\s*(\d|\()/g, ")*$1");
    sanitized = sanitized.replace(/(\d|\))\s*√/g, "$1*Math.sqrt");

    // Handle square root and percent
    sanitized = sanitized.replace(/√\s*\(/g, "Math.sqrt(");
    sanitized = sanitized.replace(/√\s*([0-9]+(?:\.[0-9]+)?)/g, "Math.sqrt($1)");
    sanitized = sanitized.replace(/(\d+(\.\d+)?|\))%/g, "($1/100)");

    // Cleanup repeated operators
    sanitized = sanitized.replace(/([+\-*/]){2,}/g, (m) => m.slice(-1));
    sanitized = sanitized.replace(/\s+/g, "");

    // Evaluate safely
    const result = Function(`"use strict"; return (${sanitized})`)();

    if (isNaN(result) || result === undefined) {
      display.value = "Error";
      expression = "";
    } else {
      const formatted =
        typeof result === "number" && !Number.isInteger(result)
          ? parseFloat(result.toPrecision(12))
          : result;
      display.value = formatted;
      expression = formatted.toString();
    }
  } catch (err) {
    display.value = "Error";
    expression = "";
  }
}
