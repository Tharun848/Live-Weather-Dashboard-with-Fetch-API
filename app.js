// app.js
// 1. Look up the city with the geocoding API (name to latitude and longitude).
// 2. Ask the forecast API for the weather at that place.
// 3. Draw the result on the page with textContent.

// All API addresses live here, so they are easy to change.
var GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
var FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

var form = document.getElementById("form");
var cityInput = document.getElementById("city");
var searchBtn = document.getElementById("search");
var statusEl = document.getElementById("status");
var currentEl = document.getElementById("current");
var forecastEl = document.getElementById("forecast");

// Weather code to text. The codes come from the Open-Meteo documentation.
var WEATHER_LABELS = {
  0: "Clear",
  1: "Mostly clear",
  2: "Partly cloudy",
  3: "Cloudy",
  45: "Fog",
  48: "Fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Rain showers",
  81: "Rain showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with hail"
};

function labelFor(code) {
  return WEATHER_LABELS[code] || "Unknown";
}

// Show a message in the status area. Errors get a red style.
function setStatus(message, isError) {
  statusEl.textContent = message;
  statusEl.className = isError ? "error" : "";
}

// Step 1: city name to place.
async function findCity(name) {
  var url = GEOCODING_URL + "?count=1&name=" + encodeURIComponent(name);
  var res = await fetch(url);
  if (!res.ok) throw new Error("The search service is not responding.");
  var data = await res.json();
  if (!data.results || !data.results.length) throw new Error("City not found. Check the spelling and try again.");
  var c = data.results[0];
  return { name: c.name, country: c.country, lat: c.latitude, lon: c.longitude };
}

// Step 2: place to weather.
async function getWeather(lat, lon) {
  var url = FORECAST_URL +
    "?latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,weather_code" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
    "&forecast_days=5&timezone=auto";
  var res = await fetch(url);
  if (!res.ok) throw new Error("Could not load the forecast.");
  return res.json();
}

// Step 3: draw the current weather card.
function renderCurrent(city, weather) {
  currentEl.innerHTML = "";

  var left = document.createElement("div");
  var title = document.createElement("h2");
  title.textContent = city.name + (city.country ? ", " + city.country : "");
  var date = document.createElement("p");
  date.className = "date";
  date.textContent = new Date(weather.current.time).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long"
  });
  left.append(title, date);

  var right = document.createElement("div");
  var temp = document.createElement("p");
  temp.className = "temp";
  temp.textContent = Math.round(weather.current.temperature_2m) + "\u00b0C";
  var label = document.createElement("p");
  label.className = "label";
  label.textContent = labelFor(weather.current.weather_code);
  right.append(temp, label);

  currentEl.append(left, right);
  currentEl.hidden = false;
}

// Draw one small card for each forecast day.
function renderForecast(weather) {
  forecastEl.innerHTML = "";
  var d = weather.daily;

  d.time.forEach(function (day, i) {
    var card = document.createElement("article");
    card.className = "day";

    var when = new Date(day + "T00:00");
    var name = document.createElement("h3");
    name.textContent = when.toLocaleDateString("en-IN", { weekday: "short" });
    var date = document.createElement("p");
    date.className = "when";
    date.textContent = when.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

    var what = document.createElement("p");
    what.className = "what";
    what.textContent = labelFor(d.weather_code[i]);

    var range = document.createElement("p");
    range.className = "range";
    var max = document.createElement("span");
    max.className = "max";
    max.textContent = Math.round(d.temperature_2m_max[i]) + "\u00b0";
    var min = document.createElement("span");
    min.className = "min";
    min.textContent = " / " + Math.round(d.temperature_2m_min[i]) + "\u00b0";
    range.append(max, min);

    card.append(name, date, what, range);
    forecastEl.append(card);
  });

  forecastEl.hidden = false;
}

// Run a full search and handle every state: empty, loading, success, errors.
async function search(name) {
  if (!name) {
    setStatus("Type a city name first.", true);
    return;
  }

  setStatus("Loading...", false);
  searchBtn.disabled = true;

  try {
    var city = await findCity(name);
    var weather = await getWeather(city.lat, city.lon);
    renderCurrent(city, weather);
    renderForecast(weather);
    setStatus("Showing weather for " + city.name + ".", false);
    saveCity(name);
  } catch (err) {
    currentEl.hidden = true;
    forecastEl.hidden = true;
    // fetch throws a TypeError when there is no network at all
    if (err instanceof TypeError) {
      setStatus("Network problem. Check your internet connection and try again.", true);
    } else {
      setStatus(err.message, true);
    }
  } finally {
    searchBtn.disabled = false;
  }
}

// Remember the last city in localStorage.
function saveCity(name) {
  try { localStorage.setItem("lastCity", name); } catch (e) {}
}
function loadCity() {
  try { return localStorage.getItem("lastCity") || ""; } catch (e) { return ""; }
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  search(cityInput.value.trim());
});

// When the page opens, show the last city again.
var last = loadCity();
if (last) {
  cityInput.value = last;
  search(last);
}
