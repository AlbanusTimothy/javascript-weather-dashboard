
const weatherApi = {
    key: "YOUR_NEW_API_KEY",
    baseUrl: "https://api.openweathermap.org/data/2.5/weather"
};

let dat = null;
let lat, long;

const searchInputBox = document.getElementById('input-box');
const searchButton = document.getElementById('button');
const weatherBody = document.querySelector('.weather-section');
const chartContainer = document.getElementById('myChart');

searchInputBox.addEventListener('keypress', async (event) => {
    if (event.key === 'Enter') {
        await getWeatherReport(searchInputBox.value);
    }
});

searchButton.addEventListener('click', async () => {
    await getWeatherReport(searchInputBox.value);
});

async function getWeatherReport(city) {
    if (!city.trim()) {
        alert('Please enter a city name.');
        return;
    }

    try {
        const response = await fetch(
            `${weatherApi.baseUrl}?q=${encodeURIComponent(city)}&appid=${weatherApi.key}&units=metric`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to get weather information.');
        }

        showWeatherReport(data);

        lat = data.coord.lat;
        long = data.coord.lon;

        await fetching();

    } catch (err) {
        console.error(err);
        showErrorMessage();
    }
}

function showErrorMessage() {
    document.getElementById('city').innerText = 'City Not Found';
    document.getElementById('date').innerText = '';
    document.getElementById('temp').innerText = '--°';
    document.getElementById('min-max').innerText = '';
    document.getElementById('weather').innerText = 'Please try another city';
    document.getElementById('humidity').innerText = '--%';
    document.getElementById('wind').innerText = '-- m/s';
    document.getElementById('pressure').innerText = '-- hPa';

    chartContainer.style.display = 'none';
}

function showWeatherImage(weatherType) {
    const weatherImages = {
        Clear: 'clear1.jpg',
        Clouds: 'clouds.jpg',
        Haze: 'clouds.jpg',
        Rain: 'rain.jpg',
        Snow: 'snow.jpg',
        Thunderstorm: 'thunder.jpg',
        Sunny: 'sunny.jpg'
    };

    const image = weatherImages[weatherType.textContent];

    if (image) {
        document.body.style.backgroundImage = `url('${image}')`;
    }
}

function showWeatherReport(weather) {
    document.getElementById('city').innerText =
        `${weather.name}, ${weather.sys.country}`;

    document.getElementById('temp').innerHTML =
        `${Math.round(weather.main.temp)}&deg;C`;

    document.getElementById('min-max').innerHTML =
        `H: ${Math.ceil(weather.main.temp_max)}&deg;C / L: ${Math.floor(weather.main.temp_min)}&deg;C`;

    const weatherType = document.getElementById('weather');
    weatherType.innerText = weather.weather[0].main;

    document.getElementById('humidity').innerText =
        `${weather.main.humidity}%`;

    document.getElementById('wind').innerText =
        `${weather.wind.speed} m/s`;

    document.getElementById('pressure').innerText =
        `${weather.main.pressure} hPa`;

    document.getElementById('date').innerText =
        dateManage(new Date());

    showWeatherImage(weatherType);

    document.querySelector('.weather-section').style.display = 'block';
}

function dateManage(dateArg) {
    const options = {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    };

    return dateArg.toLocaleDateString('en-US', options);
}

// Fetch hourly weather forecast
async function fetching() {
    try {
        // The One Call API requires a supported subscription.
        const response = await fetch(
            `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${long}&appid=${weatherApi.key}&units=metric&exclude=minutely,daily,alerts`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to fetch hourly forecast.');
        }

        dat = data;

        google.charts.load('current', {
            packages: ['corechart']
        });

        google.charts.setOnLoadCallback(drawCharts);

    } catch (err) {
        console.error('Forecast error:', err);
        chartContainer.style.display = 'none';
    }
}

function drawCharts() {
    if (!dat || !dat.hourly || !dat.hourly.length) {
        return;
    }

    const chartData = [
        ['Time', 'Temperature']
    ];

    dat.hourly.slice(0, 12).forEach((hour) => {
        const time = format(new Date(hour.dt * 1000));

        chartData.push([
            time,
            Math.floor(hour.temp)
        ]);
    });

    const data = google.visualization.arrayToDataTable(chartData);

    const options = {
        title: 'Hourly Temperature Forecast',
        titleTextStyle: {
            color: '#ffffff'
        },
        hAxis: {
            title: 'Time',
            textStyle: {
                color: '#ffffff'
            },
            titleTextStyle: {
                color: '#ffffff'
            }
        },
        vAxis: {
            title: 'Temperature (°C)',
            textStyle: {
                color: '#ffffff'
            },
            titleTextStyle: {
                color: '#ffffff'
            }
        },
        legend: {
            textStyle: {
                color: '#ffffff'
            }
        },
        backgroundColor: 'transparent',
        colors: ['#38bdf8'],
        areaOpacity: 0.2,
        curveType: 'function'
    };

    chartContainer.style.display = 'block';

    const chart = new google.visualization.AreaChart(chartContainer);

    chart.draw(data, options);
}

function format(date) {
    let hours = date.getHours();
    const ampm = hours >= 12 ? 'pm' : 'am';

    hours = hours % 12;
    hours = hours || 12;

    return `${hours} ${ampm}`;
}

window.addEventListener('resize', () => {
    if (dat) {
        drawCharts();
    }
});
