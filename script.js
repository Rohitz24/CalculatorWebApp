document.addEventListener("DOMContentLoaded", () => {
  const calculator = document.getElementById("calculator");
  const display = document.getElementById("display");
  const subDisplay = document.getElementById("sub-display");
  const modeToggle = document.getElementById("mode-toggle");
  const degBtn = document.getElementById("deg-btn");

  let expression = "";
  let isDegree = true;

  // Toggle Scientific Mode Expansion
  modeToggle.addEventListener("click", () => {
    calculator.classList.toggle("scientific-active");
  });

  // Toggle Angle Unit (DEG/RAD)
  degBtn.addEventListener("click", () => {
    isDegree = !isDegree;
    degBtn.textContent = isDegree ? "DEG" : "RAD";
  });

  // Handle All Button Interactions
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      const val = btn.dataset.val;
      const func = btn.dataset.func;

      if (action === "clear") clearAll();
      else if (action === "delete") deleteLast();
      else if (action === "calculate") calculate();
      else if (func) handleFunction(func);
      else if (val) appendValue(val);
    });
  });

  function appendValue(val) {
    expression += val;
    display.value = expression;
  }

  function clearAll() {
    expression = "";
    display.value = "";
    subDisplay.textContent = "";
  }

  function deleteLast() {
    expression = expression.slice(0, -1);
    display.value = expression;
  }

  function handleFunction(funcName) {
    switch (funcName) {
      case "sqr":
        expression += "^2";
        break;
      case "sqrt":
        expression += "√(";
        break;
      case "fact":
        expression += "!";
        break;
      case "abs":
        expression += "abs(";
        break;
      default:
        expression += `${funcName}(`;
        break;
    }
    display.value = expression;
  }

  // Keyboard Navigation
  document.addEventListener("keydown", (e) => {
    if (/[0-9.()\-+*\/^%]/.test(e.key)) appendValue(e.key);
    else if (e.key === "Enter") calculate();
    else if (e.key === "Backspace") deleteLast();
    else if (e.key === "Escape") clearAll();
  });

  // Safe Math Evaluator
  function calculate() {
    if (!expression) return;
    subDisplay.textContent = expression + " =";

    try {
      let parsed = expression;

      parsed = parsed.replace(/π/g, "Math.PI").replace(/e/g, "Math.E");
      parsed = parsed.replace(/÷/g, "/").replace(/×/g, "*");
      parsed = parsed.replace(/√\(/g, "Math.sqrt(");
      parsed = parsed.replace(/\^/g, "**");

      parsed = parsed.replace(/abs\(/g, "Math.abs(");
      parsed = parsed.replace(/ln\(/g, "Math.log(");
      parsed = parsed.replace(/log\(/g, "Math.log10(");

      const trigs = ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh"];
      trigs.forEach((fn) => {
        const regex = new RegExp(`${fn}\\(([^)]+)\\)`, "g");
        parsed = parsed.replace(regex, (match, p1) => {
          if (["sin", "cos", "tan"].includes(fn) && isDegree) {
            return `Math.${fn}((${p1}) * Math.PI / 180)`;
          }
          return `Math.${fn}(${p1})`;
        });
      });

      parsed = parsed.replace(/(\d+)!/g, (match, n) => factorial(parseInt(n)));

      const result = new Function(`"use strict"; return (${parsed})`)();

      if (isNaN(result) || !isFinite(result)) {
        display.value = "Error";
      } else {
        const formatted = Number.isInteger(result) ? result : parseFloat(result.toFixed(8));
        display.value = formatted;
        expression = formatted.toString();
      }
    } catch (err) {
      display.value = "Error";
    }
  }

  function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }
});