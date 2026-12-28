window.CalcLab = (() => {
  function factorial(value) {
    if (!Number.isInteger(value) || value < 0) throw new Error("Factorial needs a non-negative integer");
    if (value > 170) return Infinity;
    let result = 1;
    for (let i = 2; i <= value; i++) result *= i;
    return result;
  }

  function evaluate(expression) {
    let text = expression.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    let position = 0;
    if (!text) throw new Error("Enter an expression");

    const constants = { pi: Math.PI, e: Math.E };
    const functions = {
      sin: value => Math.sin(value), cos: value => Math.cos(value), tan: value => Math.tan(value),
      sqrt: value => Math.sqrt(value), cbrt: value => Math.cbrt(value),
      abs: value => Math.abs(value), log: value => Math.log10(value),
      ln: value => Math.log(value), exp: value => Math.exp(value)
    };

    function parseExpression() {
      let value = parseTerm();
      while (text[position] === "+" || text[position] === "-") {
        const operator = text[position++];
        const right = parseTerm();
        value = operator === "+" ? value + right : value - right;
      }
      return value;
    }
    function parseTerm() {
      let value = parsePower();
      while (text[position] === "*" || text[position] === "/") {
        const operator = text[position++];
        const right = parsePower();
        if (operator === "/" && right === 0) throw new Error("Cannot divide by zero");
        value = operator === "*" ? value * right : value / right;
      }
      return value;
    }
    function parsePower() {
      let value = parseUnary();
      if (text[position] === "^") {
        position++;
        value = Math.pow(value, parsePower());
      }
      return value;
    }
    function parseUnary() {
      if (text[position] === "+") { position++; return parseUnary(); }
      if (text[position] === "-") { position++; return -parseUnary(); }
      return parsePrimary();
    }
    function parsePrimary() {
      if (text[position] === "(") {
        position++;
        const value = parseExpression();
        if (text[position++] !== ")") throw new Error("Missing closing parenthesis");
        return value;
      }
      const numberMatch = text.slice(position).match(/^(?:\d+\.?\d*|\.\d+)/);
      if (numberMatch) {
        position += numberMatch[0].length;
        return Number(numberMatch[0]);
      }
      const nameMatch = text.slice(position).match(/^([a-zA-Z]+)/);
      if (nameMatch) {
        const name = nameMatch[1].toLowerCase();
        position += nameMatch[1].length;
        if (Object.hasOwn(constants, name)) return constants[name];
        if (Object.hasOwn(functions, name)) {
          if (text[position] !== "(") throw new Error(`Missing ( after ${name}`);
          position++;
          const value = parseExpression();
          if (text[position++] !== ")") throw new Error("Missing closing parenthesis");
          const result = functions[name](value);
          if (!Number.isFinite(result)) throw new Error("Invalid result");
          return result;
        }
        throw new Error(`Unknown value: ${name}`);
      }
      throw new Error("Invalid expression");
    }

    const result = parseExpression();
    if (position !== text.length) throw new Error("Invalid expression");
    if (!Number.isFinite(result)) throw new Error("Invalid result");
    return result;
  }

  return { evaluate, factorial };
})();
