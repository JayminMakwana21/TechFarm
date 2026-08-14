import React, { useState, useEffect } from "react";
import Header from "../component/header";
import Footer from "../component/footer";

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWeatherData = (lat, lon) => {
      const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;

      fetch(apiUrl)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch weather data.");
          return res.json();
        })
        .then((data) => {
          const current = {
            city: "Your Location",
            temp: data.current_weather.temperature,
            wind: data.current_weather.windspeed,
            code: data.current_weather.weathercode,
          };

          const forecast = data.daily.time.map((date, idx) => ({
            date,
            max: data.daily.temperature_2m_max[idx],
            min: data.daily.temperature_2m_min[idx],
            code: data.daily.weathercode[idx],
          }));

          setWeatherData(current);
          setForecastData(forecast.slice(0, 5));
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeatherData(position.coords.latitude, position.coords.longitude);
        },
        () => {
          setError("Unable to retrieve your location. Please enable location services.");
          setLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
    }
  }, []);

  const getDayName = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const getWeatherIcon = (code) => {
    const icons = {
      0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
      45: "🌫️", 48: "🌫️",
      51: "🌦️", 53: "🌦️", 55: "🌦️",
      61: "🌧️", 63: "🌧️", 65: "🌧️",
      71: "❄️", 73: "❄️", 75: "❄️",
      80: "🌦️", 81: "🌧️", 82: "⛈️",
    };
    return icons[code] || "🌍";
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="status-container">
          <div className="loader"></div>
          <p>Fetching your local weather...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="status-container error-container">
          <i className="fa fa-exclamation-triangle fa-3x"></i>
          <h3>Oops! Something went wrong.</h3>
          <p>{error}</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="page-wrapper">
        <div className="weather-container">
          {weatherData && (
            <div className="current-weather-card glass-card">
              <div className="current-weather-header">
                <h1>{weatherData.city}</h1>
                <p>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="current-weather-body">
                <div className="temperature-section">
                  <span style={{ fontSize: "5rem" }}>
                    {getWeatherIcon(weatherData.code)}
                  </span>
                  <span className="temperature">
                    {Math.round(weatherData.temp)}°C
                  </span>
                  <span className="description">Current Weather</span>
                </div>
                <div className="details-section">
                  <div className="detail-item">
                    <i className="fa fa-wind"></i>
                    <span>Wind</span>
                    <strong>{Math.round(weatherData.wind)} km/h</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {forecastData.length > 0 && (
            <div className="forecast-container">
              <h2 className="section-title">5-Day Forecast</h2>
              <div className="forecast-cards">
                {forecastData.map((day, index) => (
                  <div className="forecast-card glass-card" key={index}>
                    <p className="day-name">{getDayName(day.date)}</p>
                    <span style={{ fontSize: "2.5rem" }}>
                      {getWeatherIcon(day.code)}
                    </span>
                    <p className="day-temp">
                      {Math.round(day.max)}° / {Math.round(day.min)}°C
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />

      <style jsx>{`
        .page-wrapper {
          padding: 40px 20px;
          background: linear-gradient(135deg, #dbeafe, #fef9c3);
          min-height: 80vh;
        }
        .weather-container {
          max-width: 900px;
          margin: 0 auto;
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .glass-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
        }
        .section-title {
          text-align: center;
          margin: 20px 0;
          font-size: 1.6rem;
          font-weight: 600;
          color: #1e3a8a;
        }
        .forecast-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 20px;
        }
        .forecast-card {
          text-align: center;
          padding: 20px;
        }
        .day-name {
          font-weight: 600;
          font-size: 1.2rem;
          margin-bottom: 10px;
        }
        .temperature-section {
          text-align: center;
        }
        .temperature {
          font-size: 3rem;
          font-weight: 700;
          display: block;
          margin-top: 10px;
        }
        .description {
          font-size: 1rem;
          color: #555;
        }
        .detail-item {
          margin-top: 15px;
          font-size: 1rem;
          color: #333;
        }
      `}</style>
    </>
  );
};

export default Weather;
