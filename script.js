const icons = {
    "clear sky": "sun.png",
    "few clouds": "cloud-sun.png",
    "scattered clouds": "clouds.png",
    "broken clouds": "mostly-cloudy.png",
    "overcast clouds": "overcast.png",
    "light rain": "drizzle.png",
    "moderate rain": "rain.png",
    "heavy intensity rain": "heavy-rain.png",
    "mist": "mist.png",
    "fog": "fog.png"
};

const months = [
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"
];

const days = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
];


let cityInput = document.querySelector('#searchBox');
let btn = document.querySelector('#searchButton');
let temperature = document.querySelector('.temperature h1');
let wedcondition = document.querySelector('.wedcondition')
let cityElem = document.querySelector('.cityName h1');
let errorElem = document.querySelector('.error');
let latitudeElem = document.querySelector('.cityName p .Latitude')
let longitudeElem = document.querySelector('.cityName p .Longitude')
let realFeelElem = document.querySelector('.AirCondition .realFeel p span')
let windElem = document.querySelector('.AirCondition .wind p span')
let humidityElem = document.querySelector('.AirCondition .humidity p span')
let pressureElem = document.querySelector('.AirCondition .pressure p span')
let visibilityElem = document.querySelector('.AirCondition .visibility p span')
let tempMaxElem = document.querySelector('.AirCondition .tempMax p span')
let tempMinElem = document.querySelector('.AirCondition .tempMin p span')
let seaLevelElem = document.querySelector('.AirCondition .seaLevel p span')
let groundLevelElem = document.querySelector('.AirCondition .groundLevel p span')
let timeDiv = document.querySelector('.start .timeDiv')
let dateDiv = document.querySelector('main .dateDiv')
let dayDiv = document.querySelector('main .start .dayDiv')
const rightContainer = document.querySelector('.right');
let theme = document.querySelector('.start .them')
const now = new Date();
function dateTime() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes()
    let seconds = now.getSeconds()
    let a = now.getDay()
    dayDiv.innerHTML = days[a]

    timeDiv.innerHTML = `${String(hours).padStart('2', '0')}:${String(minutes).padStart('2', '0')}:${String(seconds).padStart('2', '0')}`
}

function yearTime() {
    const now = new Date();
    let day = now.getDate()
    let month = now.getMonth()
    let year = now.getFullYear()
    dateDiv.innerHTML = `${day} ${months[month]} ${year}`
}
yearTime()

setInterval(() => {
    dateTime()
}, 1000);

function getWeather() {
    const API = "7a81450d33f3f1331595ec35d24c1602";

    btn.addEventListener('click', function () {
        const city = cityInput.value.trim();
        if (!city) {
            errorElem.textContent = "Please enter a city name!";
            return;
        }

        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API}`)
            .then(response => response.json())
            .then(result => {
                if (result.cod !== 200) {
                    errorElem.textContent = `Error: ${result.message}`;
                    return;
                }
                errorElem.textContent = "";
                console.log(result)
                temperature.textContent = result.main.temp + "°C";
                cityElem.textContent = result.name;
                latitudeElem.innerHTML = result.coord.lat
                longitudeElem.innerHTML = result.coord.lon
                realFeelElem.innerHTML = result.main.feels_like + '°C'
                windElem.innerHTML = result.wind.speed + ' km/h'
                humidityElem.innerHTML = result.main.humidity + '%'
                pressureElem.innerHTML = result.main.pressure + 'mb'
                visibilityElem.innerHTML = result.visibility + 'm'
                tempMaxElem.innerHTML = result.main.temp_max + '°C'
                tempMinElem.innerHTML = result.main.temp_min + '°C'
                seaLevelElem.innerHTML = result.main.sea_level + 'm'
                groundLevelElem.innerHTML = result.main.grnd_level + 'm'
                wedcondition.innerHTML = result.weather[0].main;
            })
            .catch(error => {
                console.error("Error fetching weather:", error);
                errorElem.textContent = "Unable to fetch weather. Please try again later.";
            });
        const hourlyContainer = document.querySelector('.hourly-container');
        hourlyContainer.innerHTML = '';

        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API}`)
            .then(res => res.json())
            .then(data => {
                const hourlyContainer = document.querySelector('.hourly-container');
                hourlyContainer.innerHTML = '';

                const now = new Date();

                const hourlyData = data.list.slice(0, 6);

                hourlyData.forEach(item => {
                    const temp = item.main.temp.toFixed(1);
                    const formattedTime = new Date(item.dt * 1000).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit'
                    });

                    const description = item.weather[0].description.toLowerCase();

                    const iconSrc = icons[description] || "default.svg";

                    const hourHTML = `
                <div class="hourweather">
                    <div class="time">${formattedTime}</div>
                    <img class="weatherIcon" src="${iconSrc}" alt="Weather Icon">
                    <div class="hourtemp">${temp}°C</div>
                </div>
            `

                    hourlyContainer.innerHTML += hourHTML;

                    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`)
                        .then(res => res.json())
                        .then(data => {
                            if (data.results && data.results.length > 0) {
                                const lat = data.results[0].latitude;
                                const lon = data.results[0].longitude;

                                fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=Asia/Kolkata`)
                                    .then(res => res.json())
                                    .then(data => {
                                        const forecastDates = data.daily.time;
                                        const maxTemps = data.daily.temperature_2m_max;
                                        const minTemps = data.daily.temperature_2m_min;
                                        const weatherCodes = data.daily.weathercode;
                                        console.log(data)

                                        rightContainer.innerHTML = "<p>7-Day Forecast</p>";

                                        forecastDates.forEach((date, index) => {
                                            const dayName = days[new Date(date).getDay()];

                                            rightContainer.innerHTML += `
                                    <div class="container">
                                    <div class="today">${dayName}</div>
                                    <div class="minmax">
                                    <p>${minTemps[index]}/${maxTemps[index]}</p>
                                    </div>
                                    </div>`
                                        });
                                    });
                            } else {
                                console.error("City not found");
                            }
                        });
                });
            });
    });
    cityInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            const city = cityInput.value.trim();
            if (!city) {
                errorElem.textContent = "Please enter a city name!";
                return;
            }

            fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API}`)
                .then(response => response.json())
                .then(result => {
                    if (result.cod !== 200) {
                        errorElem.textContent = `Error: ${result.message}`;
                        return;
                    }
                    errorElem.textContent = "";
                    console.log(result)
                    temperature.textContent = result.main.temp + "°C";
                    cityElem.textContent = result.name;
                    latitudeElem.innerHTML = result.coord.lat
                    longitudeElem.innerHTML = result.coord.lon
                    realFeelElem.innerHTML = result.main.feels_like + '°C'
                    windElem.innerHTML = result.wind.speed + ' km/h'
                    humidityElem.innerHTML = result.main.humidity + 'g/m³'
                    pressureElem.innerHTML = result.main.pressure + 'mb'
                    visibilityElem.innerHTML = result.visibility + 'm'
                    tempMaxElem.innerHTML = result.main.temp_max + '°C'
                    tempMinElem.innerHTML = result.main.temp_min + '°C'
                    seaLevelElem.innerHTML = result.main.sea_level + 'm'
                    groundLevelElem.innerHTML = result.main.grnd_level + 'm'
                    wedcondition.innerHTML = result.weather[0].main;
                })
                .catch(error => {
                    console.error("Error fetching weather:", error);
                    errorElem.textContent = "Unable to fetch weather. Please try again later.";
                });
            const hourlyContainer = document.querySelector('.hourly-container');
            hourlyContainer.innerHTML = '';

            fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API}`)
                .then(res => res.json())
                .then(data => {
                    const hourlyContainer = document.querySelector('.hourly-container');
                    hourlyContainer.innerHTML = '';

                    const hourlyData = data.list.slice(0, 6);

                    hourlyData.forEach(item => {
                        const temp = item.main.temp.toFixed(1);
                        const formattedTime = new Date(item.dt * 1000).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                        });

                        const description = item.weather[0].description.toLowerCase();

                        const iconSrc = icons[description] || "default.svg";

                        const hourHTML = `
                <div class="hourweather">
                    <div class="time">${formattedTime}</div>
                    <img class="weatherIcon" src="${iconSrc}" alt="Weather Icon">
                    <div class="hourtemp">${temp}°C</div>
                </div>`
                        hourlyContainer.innerHTML += hourHTML;
                    });
                });
            fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`)
                .then(res => res.json())
                .then(data => {
                    if (data.results && data.results.length > 0) {
                        const lat = data.results[0].latitude;
                        const lon = data.results[0].longitude;
                        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=Asia/Kolkata`)
                            .then(res => res.json())
                            .then(data => {
                                const forecastDates = data.daily.time;
                                const maxTemps = data.daily.temperature_2m_max;
                                const minTemps = data.daily.temperature_2m_min;

                                rightContainer.innerHTML = "<p>7-Day Forecast</p>";
                                forecastDates.forEach((date, index) => {
                                    const dayName = days[new Date(date).getDay()];

                                    rightContainer.innerHTML += `
                                    <div class="container">
                                    <div class="today">${dayName}</div>
                                    <div class="minmax">
                                    <p>${minTemps[index]}/${maxTemps[index]}</p>
                                    </div>
                                    </div>`
                                });
                            });
                    } else {
                        console.error("City not found");
                    }
                });
        }
    });
}
getWeather();

function changeTheme() {
    var rootElement = document.documentElement
    var flag = 0
    theme.addEventListener('click', function () {
        console.log("hello")
        if (flag === 0) {
            rootElement.style.setProperty('--pri', '#F8F4E1')
            rootElement.style.setProperty('--sec', '#222831')
            rootElement.style.setProperty('--tri1', '#948979')
            rootElement.style.setProperty('--tri2', '#393E46')
            flag = 1
        }
        else if (flag === 1) {
            rootElement.style.setProperty('--pri', '#F1EFEC')
            rootElement.style.setProperty('--sec', '#030303')
            rootElement.style.setProperty('--tri1', '#D4C9BE')
            rootElement.style.setProperty('--tri2', '#123458')
            flag = 2
        }
        else if (flag === 2) {
            rootElement.style.setProperty('--pri', '#F8F4E1')
            rootElement.style.setProperty('--sec', '#381c0a')
            rootElement.style.setProperty('--tri1', '#FEBA17')
            rootElement.style.setProperty('--tri2', '#74512D')
            flag = 0
        }
    })
}
changeTheme()
