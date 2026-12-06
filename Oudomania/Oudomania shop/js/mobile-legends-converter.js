const form = document.querySelector("#converter-form");
const diamondsInput = document.querySelector("#diamonds");
const currencySelect = document.querySelector("#currency");
const result = document.querySelector("#conversion-result");
const packagesList = document.querySelector("#packages-list");

async function loadPrices() {
  const response = await fetch("../data/mobile-legends-prices.json");
  if (!response.ok) throw new Error("Не удалось загрузить JSON с ценами.");
  return response.json();
}

function formatMoney(amount, currency) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(amount);
}

loadPrices().then((data) => {
  data.currencies.forEach(({ code, name }) => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = `${name} (${code})`;
    currencySelect.append(option);
  });

  data.packages.forEach(({ diamonds, price }) => {
    const item = document.createElement("li");
    item.className = "list-group-item d-flex justify-content-between";
    item.textContent = `${diamonds} алмазов — ${formatMoney(price, data.baseCurrency)}`;
    packagesList.append(item);
  });

  const convert = () => {
    const diamonds = Number(diamondsInput.value);
    if (!Number.isFinite(diamonds) || diamonds <= 0) {
      result.textContent = "Введите количество алмазов больше нуля.";
      return;
    }

    const currency = data.currencies.find(({ code }) => code === currencySelect.value);
    const rublesPerDiamond = data.packages[0].price / data.packages[0].diamonds;
    const total = diamonds * rublesPerDiamond * currency.rate;
    result.textContent = `Примерная стоимость: ${formatMoney(total, currency.code)}. Расчёт сделан по тарифу 11 алмазов.`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    convert();
  });
  diamondsInput.addEventListener("input", convert);
  currencySelect.addEventListener("change", convert);
  convert();
}).catch((error) => {
  result.textContent = `${error.message} Откройте страницу через локальный веб-сервер.`;
});
