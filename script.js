document.addEventListener("DOMContentLoaded", () => {
  const display = document.getElementById("display");
  const subDisplay = document.getElementById("sub-display");
  const buttons = document.querySelectorAll("button");
  const themeToggle = document.getElementById("theme-toggle");

  let memory = 0;
  let expression = "";

  // Theme Toggle Logic
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  });

  // Handle Button Clicks
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.textContent.trim();
      handleInput(value);
    });
  });

  // Keyboard Navigation & Input Support
  document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/[0-9.]/.test(key)) {
      handleInput(key);
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      const opMap = { "/": "÷", "*": "*" };
      handleInput(opMap[key] || key);
    } else if (key === "%" || key === "(" || key === ")") {
      handleInput(key);
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      handleInput("=");
    } else if (key === "Backspace") {
      handleInput("DEL");
    } else if (key === "Escape" || key.toLowerCase() === "c") {
      handleInput("C");
    }
  });

  function handleInput(value) {
    switch (value) {
      case "C":
        expression = "";
        display.value = "";
        subDisplay.textContent = "";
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
        showMemoryToast();
        break;

      case "M-":
        memory -= parseFloat(display.value || 0);
        showMemoryToast();
        break;

      case "MR":
        display.value = memory.toString();
        expression = memory.toString();
        break;

      case "MC":
        memory = 0;
        showMemoryToast();
        break;

      default:
        expression += value;
        display.value = expression;
        break;
    }
  }

  function evaluateExpression() {
    if (!expression) return;

    try {
      subDisplay.textContent = expression + " =";
      let sanitized = expression;

      // Replace visually presented operators with JavaScript math equivalents
      sanitized = sanitized.replace(/÷/g, "/");

      // Handle implicit multiplication (e.g., 5(2) -> 5*(2))
      sanitized = sanitized.replace(/(\d|\))\s*\(/g, "$1*(");
      sanitized = sanitized.replace(/\)\s*(\d|\()/g, ")*$1");
      sanitized = sanitized.replace(/(\d|\))\s*√/g, "$1*Math.sqrt");

      // Handle square root logic
      sanitized = sanitized.replace(/√\s*\(/g, "Math.sqrt(");
      sanitized = sanitized.replace(/√\s*([0-9]+(?:\.[0-9]+)?)/g, "Math.sqrt($1)");

      // Handle percentage logic
      sanitized = sanitized.replace(/(\d+(\.\d+)?|\))%/g, "($1/100)");

      // Evaluate calculated values safely using Function constructor
      const result = new Function(`"use strict"; return (${sanitized})`)();

      if (result === undefined || isNaN(result) || !isFinite(result)) {
        display.value = "Error";
        expression = "";
      } else {
        const formatted =
          typeof result === "number" && !Number.isInteger(result)
            ? parseFloat(result.toFixed(8))
            : result;
        display.value = formatted;
        expression = formatted.toString();
      }
    } catch (err) {
      display.value = "Error";
      expression = "";
    }
  }

  function showMemoryToast() {
    subDisplay.textContent = `Memory: ${memory}`;
  }
});