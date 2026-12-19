# Live Weather Dashboard with Fetch API

A weather website built with HTML, CSS and JavaScript. Search for a city to see the current temperature, a weather label and a five-day forecast. Data comes live from the free Open-Meteo APIs, which need no key.

## Features

- City search using the Open-Meteo geocoding API
- Current temperature and weather label
- Five-day forecast with the highest and lowest temperature for each day
- Loading, empty input, city not found and network problem messages
- Search button is disabled while loading
- The last searched city is remembered with localStorage
- Responsive layout for phones, tablets and desktops

## How errors are handled

- Empty input: if the box is empty after trimming spaces, the page shows "Type a city name first." and makes no request.
- Loading: the status shows "Loading..." and the Search button is disabled until the request finishes, so users cannot send many requests at once.
- Bad server reply: after every fetch the code checks `response.ok`. If it is false, it throws an error with a clear message.
- City not found: if the geocoding API returns no results, the page shows "City not found. Check the spelling and try again."
- Network problem: when there is no internet, fetch throws a TypeError. The code catches it and shows "Network problem. Check your internet connection and try again."
- All errors are caught in one try/catch inside the search function, and the current weather and forecast are hidden so old data is never shown beside an error.

## How it works

1. `findCity(name)` calls the geocoding API with `encodeURIComponent` and returns the name, country, latitude and longitude.
2. `getWeather(lat, lon)` calls the forecast API for the current temperature, weather code and the daily highs and lows.
3. `WEATHER_LABELS` turns weather codes into words such as Clear, Cloudy or Rain.
4. `renderCurrent()` and `renderForecast()` build the page with `createElement` and `textContent`, never `innerHTML` with user text.

## Run it locally

Open the folder in VS Code and start it with the Live Server extension.

## Live app

Paste your GitHub Pages link here after you publish.
