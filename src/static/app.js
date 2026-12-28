document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("calclab-theme");
  if (savedTheme === "dark") document.documentElement.dataset.theme = "dark";

  themeToggle?.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "";
    localStorage.setItem("calclab-theme", dark ? "dark" : "light");
  });

  const page = document.body.dataset.page;
  if (page === "calculator") initCalculator();
  if (page === "scientific") initScientific();
  if (page === "finance") initFinance();
  if (page === "statistics") initStatistics();
  if (page === "converter") initConverter();
});

function formatNumber(value, digits = 10) {
  if (!Number.isFinite(value)) return "Error";
  if (Object.is(value, -0)) value = 0;
  return Number(value.toPrecision(digits)).toLocaleString("en-US", { maximumFractionDigits: digits });
}

function initCalculator() {
  const input = document.getElementById("expressionInput");
  const result = document.getElementById("expressionResult");
  const historyList = document.getElementById("historyList");
  const history = JSON.parse(localStorage.getItem("calclab-history") || "[]");

  function renderHistory() {
    historyList.replaceChildren();
    if (!history.length) {
      const empty = document.createElement("p");
      empty.className = "empty-history";
      empty.textContent = "No calculations yet";
      historyList.appendChild(empty);
      return;
    }

    history.forEach(item => {
      const button = document.createElement("button");
      button.className = "history-item";
      button.type = "button";
      button.dataset.expression = item.expression;
      const expression = document.createElement("span");
      expression.textContent = item.expression;
      const value = document.createElement("strong");
      value.textContent = item.result;
      button.append(expression, value);
      historyList.appendChild(button);
    });
  }

  function calculate(save = true) {
    try {
      const value = CalcLab.evaluate(input.value);
      const formatted = formatNumber(value);
      result.textContent = formatted;
      result.className = "display-result";
      if (save && input.value.trim()) {
        history.unshift({ expression: input.value, result: formatted });
        history.splice(8);
        localStorage.setItem("calclab-history", JSON.stringify(history));
        renderHistory();
      }
    } catch (error) {
      result.textContent = error.message;
      result.className = "display-result error-result";
    }
  }

  calculate(false);
  renderHistory();
  input.addEventListener("input", () => calculate(false));
  input.addEventListener("keydown", event => { if (event.key === "Enter") calculate(true); });
  document.getElementById("expressionKeys").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.action === "clear") input.value = "";
    else if (button.dataset.action === "backspace") input.value = input.value.slice(0, -1);
    else if (button.dataset.action === "calculate") calculate(true);
    else input.value += button.dataset.value;
    input.focus();
  });
  document.getElementById("clearHistory").addEventListener("click", () => {
    history.splice(0);
    localStorage.removeItem("calclab-history");
    renderHistory();
  });
  historyList.addEventListener("click", event => {
    const item = event.target.closest(".history-item");
    if (!item) return;
    input.value = item.dataset.expression;
    calculate(false);
  });
}

function initScientific() {
  const calculate = () => {
    const base = Number(document.getElementById("powerBase").value);
    const exponent = Number(document.getElementById("powerExponent").value);
    document.getElementById("powerResult").textContent = formatNumber(Math.pow(base, exponent));
    const logValue = Number(document.getElementById("logValue").value);
    const logBase = Number(document.getElementById("logBase").value);
    document.getElementById("logResult").textContent = logValue > 0 && logBase > 0 && logBase !== 1
      ? formatNumber(Math.log(logValue) / Math.log(logBase)) : "Invalid";
    const angle = Number(document.getElementById("angleValue").value);
    const radians = document.getElementById("angleUnit").value === "degrees" ? angle * Math.PI / 180 : angle;
    document.getElementById("sinResult").textContent = formatNumber(Math.sin(radians), 6);
    document.getElementById("cosResult").textContent = formatNumber(Math.cos(radians), 6);
    document.getElementById("tanResult").textContent = formatNumber(Math.tan(radians), 6);
    const integer = Number(document.getElementById("factorialValue").value);
    document.getElementById("factorialResult").textContent = Number.isInteger(integer) && integer >= 0
      ? formatNumber(CalcLab.factorial(integer)) : "Invalid";
    document.getElementById("rootResult").textContent =
      `${formatNumber(Math.sqrt(integer), 6)} / ${formatNumber(Math.cbrt(integer), 6)}`;
  };
  document.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", calculate));
  document.querySelectorAll("input, select").forEach(control => control.addEventListener("input", calculate));
  calculate();
}

function initFinance() {
  const calculate = () => {
    const principal = Number(document.getElementById("loanPrincipal").value);
    const annualRate = Number(document.getElementById("loanRate").value) / 100;
    const years = Number(document.getElementById("loanYears").value);
    const monthlyRate = annualRate / 12;
    const months = years * 12;
    const payment = monthlyRate === 0 ? principal / months : principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPaid = payment * months;
    const interest = totalPaid - principal;
    const money = value => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    document.getElementById("monthlyPayment").textContent = Number.isFinite(payment)
      ? payment.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }) : "Invalid";
    document.getElementById("totalPrincipal").textContent = money(principal);
    document.getElementById("totalInterest").textContent = money(interest);
    document.getElementById("totalPaid").textContent = money(totalPaid);
    document.getElementById("principalBar").style.width = `${principal / totalPaid * 100}%`;
  };
  document.getElementById("calculateLoan").addEventListener("click", calculate);
  document.querySelectorAll(".finance-form input").forEach(input => input.addEventListener("input", calculate));
  calculate();
}

function initStatistics() {
  const calculate = () => {
    const values = document.getElementById("datasetInput").value
      .split(/[\s,]+/).map(Number).filter(value => Number.isFinite(value));
    if (!values.length) return;
    const sorted = [...values].sort((a, b) => a - b);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const middle = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
    const variance = values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;
    document.getElementById("statCount").textContent = values.length;
    document.getElementById("statMean").textContent = formatNumber(mean, 6);
    document.getElementById("statMedian").textContent = formatNumber(median, 6);
    document.getElementById("statMin").textContent = formatNumber(sorted[0], 6);
    document.getElementById("statMax").textContent = formatNumber(sorted.at(-1), 6);
    document.getElementById("statRange").textContent = formatNumber(sorted.at(-1) - sorted[0], 6);
    document.getElementById("statVariance").textContent = formatNumber(variance, 6);
    document.getElementById("statDeviation").textContent = formatNumber(Math.sqrt(variance), 6);
  };
  document.getElementById("calculateStats").addEventListener("click", calculate);
  document.getElementById("datasetInput").addEventListener("input", calculate);
  calculate();
}

function initConverter() {
  const units = {
    length: { meter: 1, kilometer: 1000, centimeter: 0.01, inch: 0.0254, foot: 0.3048, mile: 1609.344 },
    mass: { kilogram: 1, gram: 0.001, pound: 0.45359237, ounce: 0.028349523125 },
    temperature: { celsius: "celsius", fahrenheit: "fahrenheit", kelvin: "kelvin" },
    time: { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 },
    data: { byte: 1, kilobyte: 1024, megabyte: 1048576, gigabyte: 1073741824 }
  };
  const category = document.getElementById("conversionCategory");
  const from = document.getElementById("convertFrom");
  const to = document.getElementById("convertTo");
  const value = document.getElementById("convertValue");
  const result = document.getElementById("convertResult");

  function titleCase(text) { return text[0].toUpperCase() + text.slice(1); }
  function populate() {
    const names = Object.keys(units[category.value]);
    from.innerHTML = names.map(name => `<option value="${name}">${titleCase(name)}</option>`).join("");
    to.innerHTML = names.map(name => `<option value="${name}">${titleCase(name)}</option>`).join("");
    const defaults = { length: ["meter", "centimeter"], mass: ["kilogram", "pound"], temperature: ["celsius", "fahrenheit"], time: ["hour", "minute"], data: ["megabyte", "gigabyte"] };
    [from.value, to.value] = defaults[category.value];
    convert();
  }
  function convert() {
    const input = Number(value.value);
    let output;
    if (category.value === "temperature") {
      let celsius = from.value === "fahrenheit" ? (input - 32) * 5 / 9 : from.value === "kelvin" ? input - 273.15 : input;
      output = to.value === "fahrenheit" ? celsius * 9 / 5 + 32 : to.value === "kelvin" ? celsius + 273.15 : celsius;
    } else {
      output = input * units[category.value][from.value] / units[category.value][to.value];
    }
    result.textContent = formatNumber(output, 8);
  }
  category.addEventListener("change", populate);
  [value, from, to].forEach(control => control.addEventListener("input", convert));
  document.getElementById("swapUnits").addEventListener("click", () => {
    const oldFrom = from.value;
    from.value = to.value;
    to.value = oldFrom;
    convert();
  });
  populate();
}
