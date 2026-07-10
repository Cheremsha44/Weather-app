import "./styles.css";

import cloudyImg from './images/Partially_cloudy.jpg';
import rainImg from './images/Rain.jpg';
import clearImg from './images/clear.jpg';
import snowImg from './images/snow.jpg';
import overcastImg from './images/Overcast.jpg';

import cloudySVG from './images/icons/partially_cloudy.svg';
import rainSVG from './images/icons/rain.svg';
import clearSVG from './images/icons/clear.svg';
import snowSVG from './images/icons/snow.svg';
import overcastSVG from './images/icons/negative.svg';

const form = document.querySelector('#cityForm')
const weatherMessage = document.querySelector('#weathermessage')
const unitGroupBtn = document.querySelector('#unitGroup')
const cityName = document.querySelector('#cityName')
const temperature = document.querySelector('#temp')
const temperatureLike = document.querySelector('#tempLike')
const humidityDOM = document.querySelector('#humidity')
const windspeedDOM = document.querySelector('#wind')
const pressureDOM = document.querySelector('#pressure')
const timeZone = document.querySelector('.country')

const weatherIconDOM = document.querySelector('#weatherIcon')
const conditionsDOM = document.querySelector('#condition')

const cartContainer = document.querySelector('.forecast')

let currentData = { temp: null, city: '' , conditions: '', feelslike: null, humidity: null, wind: null, pressure: null, timezone: '', dayArray: [], unit: 'metric'};

const weatherStaticImages = {
    'Clear': clearImg,
    'Rain': rainImg,
    'Partially cloudy': cloudyImg,
    'Snow': snowImg,
    'Overcast': overcastImg
}

const iconsStaticImages = {
    'Clear': clearSVG,
    'Rain': rainSVG,
    'Partially cloudy': cloudySVG,
    'Snow': snowSVG,
    'Overcast': overcastSVG
}

unitGroupBtn.addEventListener('click', (e) => {
    if (!currentData.city) return;
    
    currentData.unit = currentData.unit === 'metric' ? 'us' : 'metric';

    updateUI()
})

async function searchRenderCity(cityName) {
    try {
        const { temp, conditions, feelslike, humidity, wind, pressure, timezone, dayArray } = await getWeather(cityName);
        Object.assign(currentData, { city: cityName, temp, conditions, feelslike, humidity, wind, pressure, timezone, dayArray });
        updateUI()
    } catch (error) {
        weatherMessage.textContent = error.message
    }
}

function updateUI(){
    const formatTemp = (tempValue) => {
        if (currentData.unit === 'us') {
            return Math.round((tempValue * 1.8) + 32);
        }
        return Math.round(tempValue);
    };

    cityName.textContent = currentData.city
    temperature.textContent = `${formatTemp(currentData.temp)}°`
    humidityDOM.textContent = `${currentData.humidity} %`
    windspeedDOM.textContent = `${currentData.wind} km/h`
    pressureDOM.textContent = `${currentData.pressure} hPa`
    temperatureLike.textContent = `Feels like ${formatTemp(currentData.feelslike)}°`
    timeZone.textContent = `${currentData.timezone}`
    conditionsDOM.textContent = `${currentData.conditions}`

    const imageUrl = weatherStaticImages[currentData.conditions.split(',')[0]] || defaultBgImage;
    weatherIconDOM.src = iconsStaticImages[currentData.conditions.split(',')[0]] || weatherIcons['default'];

    document.body.style.backgroundImage = `url(${imageUrl})`
    weatherMessage.textContent = `It is currently ${formatTemp(currentData.temp)}° degrees in ${currentData.city}`

    const dayArrayHTML = currentData.dayArray.map((day, index) => {
        const dateObj = new Date(day.datetime.replace(/-/g, '/'));
        const monthDay = dateObj.toLocaleString('en', { month: 'short', day: 'numeric' });
        const dayName = index === 0 ? 'Tomorrow' : dateObj.toLocaleString('en', { weekday: 'long' });
        const dayIcon = iconsStaticImages[day.conditions.split(',')[0]] || iconsStaticImages['default'];
        return `
        <div class="day-card">
            <h3>${dayName}</h3>
            <span>${monthDay}</span>

            <img src="${dayIcon}" alt="${day.conditions.split(',')[0]}">

            <p>${formatTemp(day.tempmax)}° / ${formatTemp(day.tempmin)}°</p>
        </div>
        `;
    })
    
    const finalHTML = dayArrayHTML.join(' ');
    cartContainer.innerHTML = finalHTML
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formdata = new FormData(form)
    const city = formdata.get('city')
    
    searchRenderCity(city)
})

async function getWeather(city) {
    const response = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${city}?unitGroup=metric&key=LQPD2UNVMJA9LY3X6C68FGM8A`)
    if(!response.ok){
        throw new Error('Нет такого города!')
    }
    const data = await response.json();
    console.log(data);
    
    const currentTemp = data.currentConditions.temp
    const currentConditions = data.currentConditions.conditions
    const feelslike = data.currentConditions.feelslike
    const humidity = data.currentConditions.humidity
    const windspeed = data.currentConditions.windspeed
    const pressure = data.currentConditions.pressure
    const timezone = data.timezone
    const dayArray = data.days.slice(1, 6)
    return {
        temp: currentTemp,
        conditions: currentConditions,
        feelslike: feelslike,
        humidity: humidity,
        wind: windspeed,
        pressure: pressure,
        timezone: timezone,
        dayArray: dayArray
    };
}

document.addEventListener('DOMContentLoaded', () => {
    searchRenderCity('Almaty');
});