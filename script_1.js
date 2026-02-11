function f(x) {
  return Math.sin(x) + x * x;
}

// Метод прямоугольников (средних точек)
function rectangleMethod(a, b, n, func) {
  const h = (b - a) / n;
  let sum = 0;

  for (let i = 0; i < n; i++) {
    const x = a + h * (i + 0.5); // средняя точка отрезка
    sum += func(x);
  }

  return h * sum;
}

// Метод трапеций
function trapezoidMethod(a, b, n, func) {
  const h = (b - a) / n;
  let sum = (func(a) + func(b)) / 2;

  for (let i = 1; i < n; i++) {
    const x = a + h * i;
    sum += func(x);
  }

  return h * sum;
}

// Метод Симпсона
function simpsonMethod(a, b, n, func) {
  // n должно быть чётным для метода Симпсона
  if (n % 2 !== 0) {
    n++; // делаем чётным
  }

  const h = (b - a) / n;
  let sum = func(a) + func(b);

  for (let i = 1; i < n; i++) {
    const x = a + h * i;
    if (i % 2 === 0) {
      sum += 2 * func(x);
    } else {
      sum += 4 * func(x);
    }
  }

  return (h / 3) * sum;
}

const a = 0;      // начало отрезка
const b = Math.PI; // конец отрезка
const n = 100;    // количество отрезков

console.log("Метод прямоугольников:", rectangleMethod(a, b, n, f));
console.log("Метод трапеций:", trapezoidMethod(a, b, n, f));
console.log("Метод Симпсона:", simpsonMethod(a, b, n, f));