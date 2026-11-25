    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwQ2-uZsyB7_4A6t-z0p14rzaUzY-XnAsIOvl7cRYDpsykD6zytMHnHwXUsz-zSXyG3Dg/exec';

    let csvData = '';

    const form = document.getElementById('stockForm');
    const messageArea = document.getElementById('messageArea');
    const previewTable = document.getElementById('previewTable');
    const exportActions = document.getElementById('exportActions');
    const loadBtn = document.getElementById('loadBtn');
    const downloadCsvBtn = document.getElementById('downloadCsvBtn');
    const exportSheetBtn = document.getElementById('exportSheetBtn');

    function showError(message) {
      messageArea.innerHTML = `
        <div class="fade-in rounded-3xl border border-rose-200 bg-rose-50/90 p-5 shadow-lg">
          <div class="flex items-start gap-4">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-2xl">!</div>
            <div>
              <h3 class="font-black text-rose-700">אופס! משהו דורש תיקון</h3>
              <p class="mt-1 text-rose-700">${message}</p>
            </div>
          </div>
        </div>
      `;
    }

    function showSuccess(message, linkUrl) {
      messageArea.innerHTML = `
        <div class="fade-in rounded-3xl border border-emerald-200 bg-emerald-50/90 p-5 shadow-lg">
          <div class="flex items-start gap-4">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">✓</div>
            <div>
              <h3 class="font-black text-emerald-800">הפעולה הושלמה בהצלחה</h3>
              <p class="mt-1 text-emerald-700">${message}</p>
              ${linkUrl ? `<a href="${linkUrl}" target="_blank" rel="noopener noreferrer" class="mt-4 inline-flex rounded-2xl bg-emerald-600 px-5 py-3 font-black text-white shadow-lg transition hover:bg-emerald-700">פתח את הגיליון</a>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    function showLoader(text) {
      messageArea.innerHTML = `
        <div class="fade-in rounded-3xl border border-blue-200 bg-white/70 p-6 shadow-xl backdrop-blur-xl">
          <div class="flex flex-col items-center justify-center gap-4 text-center sm:flex-row">
            <div class="loader-ring"></div>
            <div>
              <h3 class="text-xl font-black text-slate-800">${text}</h3>
              <p class="mt-1 text-slate-500">רגע קטן, המערכת מעבדת את הבקשה...</p>
            </div>
          </div>
        </div>
      `;
    }

    function clearMessages() {
      messageArea.innerHTML = '';
    }

    function validateForm() {
      const tickers = document.getElementById('tickers').value.trim();
      const startDate = document.getElementById('startDate').value;
      const endDate = document.getElementById('endDate').value;

      if (!tickers) {
        showError('יש להזין לפחות סימול מניה אחד לפני טעינת הנתונים.');
        return false;
      }

      if (!startDate || !endDate) {
        showError('יש לבחור גם תאריך התחלה וגם תאריך סיום.');
        return false;
      }

      if (new Date(startDate) > new Date(endDate)) {
        showError('נראה שתאריך ההתחלה מאוחר מתאריך הסיום. יש לבחור טווח תאריכים תקין.');
        return false;
      }

      return true;
    }

    function parseCsv(csvText) {
      return csvText
        .trim()
        .split(/\r?\n/)
        .map(row => row.split(',').map(cell => cell.trim()));
    }

    function buildPreviewTable(csvText) {
      const rows = parseCsv(csvText);

      if (!rows.length || !rows[0].length) {
        previewTable.innerHTML = `
          <div class="rounded-3xl border border-amber-200 bg-amber-50/90 p-5 text-amber-800 shadow-lg">
            לא נמצאו נתונים להצגה.
          </div>
        `;
        return;
      }

      const headers = rows[0];
      const bodyRows = rows.slice(1, 7);

      previewTable.innerHTML = `
        <div class="fade-in overflow-hidden rounded-3xl border border-slate-200 bg-white/85 shadow-2xl backdrop-blur-xl">
          <div class="flex flex-col gap-2 border-b border-slate-200 bg-gradient-to-l from-slate-950 via-blue-950 to-teal-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-2xl font-black">תצוגה מקדימה</h2>
              <p class="mt-1 text-sm text-blue-100">מוצגות עד 6 השורות הראשונות מתוך הנתונים שהתקבלו</p>
            </div>
            <div class="rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
              ${Math.max(rows.length - 1, 0)} רשומות
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-[760px] border-collapse text-right">
              <thead>
                <tr class="bg-slate-100/90">
                  ${headers.map(header => `
                    <th class="border-b border-slate-200 px-5 py-4 text-sm font-black text-slate-700">
                      ${header || '-'}
                    </th>
                  `).join('')}
                </tr>
              </thead>
              <tbody>
                ${bodyRows.map((row, index) => `
                  <tr class="${index % 2 === 0 ? 'bg-white/75' : 'bg-slate-50/75'} transition hover:bg-blue-50/80">
                    ${headers.map((_, cellIndex) => `
                      <td class="border-b border-slate-100 px-5 py-4 text-sm font-semibold text-slate-700">
                        ${row[cellIndex] || '-'}
                      </td>
                    `).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    async function fetchStockData(actionValue) {
      const payload = {
        tickers: document.getElementById('tickers').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        frequency: document.getElementById('frequency').value,
        action: actionValue
      };

      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: {'Content-Type': 'text/plain;charset=utf-8'},
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('השרת החזיר שגיאה.');
      }

      return response.json();
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();

      previewTable.innerHTML = '';
      exportActions.classList.add('hidden');

      if (!validateForm()) {
        return;
      }

      showLoader('מושך נתוני שוק...');
      loadBtn.disabled = true;
      loadBtn.classList.add('opacity-70', 'cursor-not-allowed');

      try {
        const payload = {
          tickers: document.getElementById('tickers').value,
          startDate: document.getElementById('startDate').value,
          endDate: document.getElementById('endDate').value,
          frequency: document.getElementById('frequency').value,
          action: 'csv'
        };

        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: {'Content-Type': 'text/plain;charset=utf-8'},
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error('השרת החזיר שגיאה.');
        }

        const result = await response.json();

        csvData = result.csvData || result.csv || result.data || '';

        if (!csvData) {
          throw new Error('לא התקבלו נתוני CSV מהשרת.');
        }

        clearMessages();
        buildPreviewTable(csvData);
        exportActions.classList.remove('hidden');
      } catch (error) {
        showError(error.message || 'לא הצלחנו לטעון את הנתונים. נסה שוב בעוד רגע.');
      } finally {
        loadBtn.disabled = false;
        loadBtn.classList.remove('opacity-70', 'cursor-not-allowed');
      }
    });

    downloadCsvBtn.addEventListener('click', function () {
      if (!csvData) {
        showError('אין עדיין נתונים להורדה. יש לטעון נתונים קודם.');
        return;
      }

      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'stock-data.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    });

    exportSheetBtn.addEventListener('click', async function () {
      if (!validateForm()) {
        return;
      }

      showLoader('מייצא ל-Google Sheets...');
      exportSheetBtn.disabled = true;
      exportSheetBtn.classList.add('opacity-70', 'cursor-not-allowed');

      try {
        const payload = {
          tickers: document.getElementById('tickers').value,
          startDate: document.getElementById('startDate').value,
          endDate: document.getElementById('endDate').value,
          frequency: document.getElementById('frequency').value,
          action: 'sheet'
        };

        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: {'Content-Type': 'text/plain;charset=utf-8'},
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error('השרת החזיר שגיאה.');
        }

        const result = await response.json();
        const sheetUrl = result.sheetUrl || result.url || '';

        if (!sheetUrl) {
          throw new Error('הייצוא הצליח, אך לא התקבל קישור לגיליון.');
        }

        showSuccess('הנתונים יוצאו בהצלחה לגיליון חדש.', sheetUrl);
      } catch (error) {
        showError(error.message || 'לא הצלחנו לייצא את הנתונים ל-Google Sheets.');
      } finally {
        exportSheetBtn.disabled = false;
        exportSheetBtn.classList.remove('opacity-70', 'cursor-not-allowed');
      }
    });
