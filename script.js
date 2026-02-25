class DualNumber {
  constructor(value, derivative = 0) {
    this.value = value;           // значение функции
    this.derivative = derivative; // производная
  }
  static CreateXValue(x) {
    return new DualNumber(x, 1); // производная по x равна 1
  }

  // Сложение
  add(other) {
    if (typeof other === 'number') {
      return new DualNumber(
        this.value + other,
        this.derivative
      );
    }
    return new DualNumber(
      this.value + other.value,
      this.derivative + other.derivative
    );
  }

  // Вычитание
  sub(other) {
    if (typeof other === 'number') {
      return new DualNumber(
        this.value - other,
        this.derivative
      );
    }
    return new DualNumber(
      this.value - other.value,
      this.derivative - other.derivative
    );
  }

  // Умножение
  mul(other) {
    if (typeof other === 'number') {
      return new DualNumber(
        this.value * other,
        this.derivative * other
      );
    }
    return new DualNumber(
      this.value * other.value,
      this.derivative * other.value + this.value * other.derivative
    );
  }

  // Деление
  div(other) {
    if (typeof other === 'number') {
      return new DualNumber(
        this.value / other,
        this.derivative / other
      );
    }
    return new DualNumber(
      this.value / other.value,
      (this.derivative * other.value - this.value * other.derivative) / (other.value * other.value)
    );
  }

  // Степень
  pow(n) {
    return new DualNumber(
      Math.pow(this.value, n),
      n * Math.pow(this.value, n - 1) * this.derivative
    );
  }

  // Вывод
  toString() {
    return `value: ${this.value}, derivative: ${this.derivative}`;
  }
}

const x = DualNumber.CreateXValue(2);
console.log(x.toString());

const X = DualNumber.CreateXValue(2);
const b = 3;
const result1 = X.pow(b);

console.log(result1.toString());


// 0.5 * (2 .* x + 3) .^ 4
// f(x) = 0.5 * (2x + 3)^4
function f(x) {
  const term1 = x.mul(2);
  const term2 = term1.add(3);
  const term3 = term2.pow(4);
  return term3.mul(0.5);
}

const x_val = DualNumber.CreateXValue(2);
const result2 = f(x_val);
console.log(`f(2) = ${result2.value}`);
console.log(`f'(2) = ${result2.derivative}`);
console.log("");