// points: массив объектов { x: number, y: number }
function linearRegression(points) {
  const n = points.length;
  if (n < 2) {
    throw new Error("Нужно минимум 2 точки");
  }

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumX2 += p.x * p.x;
  }

  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) {
    throw new Error("Невозможно посчитать (все x одинаковые?)");
  }

  const a = (n * sumXY - sumX * sumY) / denominator; // наклон
  const b = (sumY * sumX2 - sumX * sumXY) / denominator; // смещение

  return { a, b }; // y = a*x + b
}

function newtonRaphson(f, df, x0, tolerance = 1e-8, maxIterations = 100) {
  let x = x0;

  for (let i = 0; i < maxIterations; i++) {
    const fx = f(x);
    const dfx = df(x);
    if (dfx === 0) break;

    const xNext = x - fx / dfx;

    if (Math.abs(xNext - x) < tolerance) {
      return xNext;
    }

    x = xNext;
  }

  return x; // последнее приближение
}
