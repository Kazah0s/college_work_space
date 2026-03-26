// Код воркера в виде строки
const workerCode = `
self.onmessage = function(e) {
    const { start, end, delay } = e.data;
    let sum = 0;
    
    // Вычисляем сумму в диапазоне
    for (let i = start; i <= end; i++) {
        sum += i;
        
        // Синтетическое торможение - каждые 1000000 итераций
        if (delay && i % 1000000 === 0) {
            let dummy = 0;
            for (let j = 0; j < delay; j++) {
                dummy += Math.sqrt(j);
            }
        }
    }
    
    // Среднее значение в диапазоне
    const count = end - start + 1;
    const average = sum / count;
    
    // Отправляем результат обратно
    self.postMessage({
        start: start,
        end: end,
        sum: sum,
        average: average,
        count: count
    });
};
`;

// Создаём Blob URL для воркера
const blob = new Blob([workerCode], { type: 'application/javascript' });
const workerUrl = URL.createObjectURL(blob);

// Класс для параллельных вычислений
class ParallelCalculator {
  constructor() {
    this.results = [];
    this.startTime = 0;
  }

  // Основная функция для параллельных вычислений
  async calculate(totalNumbers, numThreads, delay = 0) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`НАЧАЛО ВЫЧИСЛЕНИЙ`);
    console.log(`${'='.repeat(60)}`);
    console.log(`Диапазон: от 1 до ${totalNumbers.toLocaleString()}`);
    console.log(`Количество потоков: ${numThreads}`);
    console.log(`Торможение: ${delay > 0 ? delay : 'выключено'}`);
    console.log(`${'='.repeat(60)}\n`);

    this.results = [];
    this.startTime = performance.now();

    // Разбиваем диапазон на отрезки
    const ranges = this.splitRange(1, totalNumbers, numThreads);

    ranges.forEach((range, i) => {
      console.log(`   Поток ${i + 1}: [${range.start.toLocaleString()} - ${range.end.toLocaleString()}] (${(range.end - range.start + 1).toLocaleString()} чисел)`);
    });
    console.log('');

    // Создаём промисы для каждого воркера
    const promises = ranges.map((range, index) => {
      return this.runWorker(range.start, range.end, delay, index + 1);
    });
    const results = await Promise.all(promises);
    this.processResults(results);

    return this.results;
  }

  splitRange(start, end, numParts) {
    const ranges = [];
    const totalCount = end - start + 1;
    const partSize = Math.floor(totalCount / numParts);

    for (let i = 0; i < numParts; i++) {
      const rangeStart = start + i * partSize;
      const rangeEnd = (i === numParts - 1) ? end : rangeStart + partSize - 1;

      ranges.push({
        start: rangeStart,
        end: rangeEnd
      });
    }

    return ranges;
  }

  // Запуск воркера
  runWorker(start, end, delay, threadNumber) {
    return new Promise((resolve, reject) => {
      const worker = new Worker(workerUrl);

      const threadStartTime = performance.now();

      worker.onmessage = function (e) {
        const threadEndTime = performance.now();
        const threadTime = threadEndTime - threadStartTime;

        console.log(`Поток ${threadNumber} завершён за ${threadTime.toFixed(2)} мс`);
        console.log(`Диапазон: [${e.data.start.toLocaleString()} - ${e.data.end.toLocaleString()}]`);
        console.log(`Среднее значение: ${e.data.average.toFixed(2)}`);

        resolve({
          ...e.data,
          threadNumber: threadNumber,
          executionTime: threadTime
        });

        worker.terminate();
      };

      worker.onerror = function (error) {
        console.error(`Ошибка в потоке ${threadNumber}:`, error);
        reject(error);
        worker.terminate();
      };
      worker.postMessage({ start, end, delay });
    });
  }

  // Обработка результатов
  processResults(results) {
    const endTime = performance.now();
    const totalTime = endTime - this.startTime;

    this.results = results;

    let totalSum = 0;
    let totalCount = 0;

    results.forEach(result => {
      totalSum += result.sum;
      totalCount += result.count;
    });

    const overallAverage = totalSum / totalCount;

    console.log(`\n${'='.repeat(60)}`);
    console.log(`ИТОГОВЫЕ РЕЗУЛЬТАТЫ`);
    console.log(`${'='.repeat(60)}`);
    console.log(`Общее время выполнения: ${totalTime.toFixed(2)} мс (${(totalTime / 1000).toFixed(2)} сек)`);
    console.log(`Общая сумма: ${totalSum.toLocaleString()}`);
    console.log(`Общее среднее значение: ${overallAverage.toFixed(2)}`);
    console.log(`${'='.repeat(60)}\n`);

    this.printTable(results, overallAverage, totalTime);
  }

  printTable() {
    results.forEach(r => {
      const thread = String(r.threadNumber).padStart(6);
      const start = String(r.start.toLocaleString()).padStart(12);
      const end = String(r.end.toLocaleString()).padStart(12);
      const count = String(r.count.toLocaleString()).padStart(12);
      const avg = String(r.average.toFixed(2)).padStart(12);
      const time = String(r.executionTime.toFixed(2)).padStart(12);

      console.log(`│ ${thread} │ ${start} │ ${end} │ ${count} │ ${avg} │ ${time} │`);
    });
  }
}