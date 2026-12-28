function initVideoParallax() {
  if (window.innerWidth < 768) return; // optional mobile disable

  const sections = document.querySelectorAll(".video-parallax-section");

  function updateParallax() {
    sections.forEach((section) => {
      const video = section.querySelector(".parallax-bg-video");
      if (!video) return;

      const rect = section.getBoundingClientRect();
      const speed = 0.18;

      const movement = rect.top * speed;
      video.style.transform = `translateY(${movement}px)`;
    });

    requestAnimationFrame(updateParallax);
  }

  requestAnimationFrame(updateParallax);
}

async function fetchWeatherForRoxas() {
  const lat = 12.5833;
  const lon = 121.5167;

  const apiUrl =
    `https://api.open-meteo.com/v1/forecast
    ?latitude=${lat}
    &longitude=${lon}
    &current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m
    &hourly=temperature_2m
    &daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max
    &forecast_days=7
    &timezone=Asia%2FManila`
    .replace(/\s+/g, "");

  const weatherContainer = document.getElementById("weddingWeather");
  if (!weatherContainer) return;

  try {
    weatherContainer.innerHTML =
      '<div class="weather-loading"><i class="fas fa-spinner fa-spin"></i>Loading forecast</div>';

    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();

    if (data && data.current) {
      displayWeatherData(data);
    } else {
      throw new Error("Invalid data format");
    }

  } catch (error) {
    console.error("Weather fetch failed:", error);

    weatherContainer.innerHTML = `
      <div class="weather-error">
        <i class="fas fa-cloud-moon"></i>
        <span>Weather unavailable</span>
      </div>
    `;
  }
}

function generateWeddingAdvisory(
  temp,
  rain,
  rainChance,
  humidity,
  wind,
  weatherCode
) {

  if ([95, 96, 99].includes(weatherCode)) {
    return `
      ⛈️ Thunderstorms are possible during the day.
      Please allow extra travel time and bring rain protection.
      Indoor preparations have been arranged for everyone's comfort.
    `;
  }

  if (
    [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)
    || rain >= 0.2
    || rainChance >= 40
  ) {
    if (temp >= 10 && temp <= 20) {
      return `
        🌧️ Cold rain is possible.
        Guests are encouraged to bring a light jacket and umbrella.
        Please allow extra travel time for comfort and safety.
      `;
    }

    if (temp >= 21 && temp <= 28) {
      return `
        🌦️ There is a chance of cool rainy weather.
        Bringing an umbrella is recommended.
        Comfortable temperatures are expected throughout the celebration.
      `;
    }

    return `
      🌧️ Rain showers may occur during the day.
      Guests may wish to bring a small umbrella.
      Our celebration will proceed rain or shine.
    `;
  }

  if (temp > 33) {
    return `
      🌡️ Hot weather is expected.
      Light and breathable attire is recommended.
      Stay hydrated and comfortable throughout the celebration.
    `;
  }

  if (temp >= 29 && temp <= 32) {
    return `
      ☀️ Warm tropical temperatures are expected.
      Light and comfortable attire is recommended.
      A beautiful day is expected for the celebration.
    `;
  }

  if (temp >= 20 && temp <= 28) {
    return `
      🌤️ Pleasant weather is expected for the celebration.
      Perfect conditions for a beautiful day with family and friends.
    `;
  }

  if (temp < 0) {
    return `
      ❄️ Temperatures are below freezing.
      Rain may turn into sleet, freezing rain, or snow.
      Please take extra precautions when traveling.
    `;
  }

  return `
    🌤️ Cooler temperatures are expected.
    Bringing a light shawl or jacket may be helpful.
  `;
}

function getWeatherIcon(weatherCode) {
  if (weatherCode === 0) return "fas fa-sun";
  if ([1, 2].includes(weatherCode)) return "fas fa-cloud-sun";
  if (weatherCode === 3) return "fas fa-cloud";
  if ([45, 48].includes(weatherCode)) return "fas fa-smog";
  if ([51, 53, 55, 56, 57].includes(weatherCode)) return "fas fa-cloud-rain";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) return "fas fa-cloud-showers-heavy";
  if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) return "fas fa-snowflake";
  if ([95, 96, 99].includes(weatherCode)) return "fas fa-bolt";

  return "fas fa-cloud";
}

function getWeatherDescription(weatherCode) {
  const descriptions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",

    45: "Fog",
    48: "Fog",

    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Heavy Drizzle",

    56: "Freezing Drizzle",
    57: "Dense Freezing Drizzle",

    61: "Light Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",

    66: "Freezing Rain",
    67: "Heavy Freezing Rain",

    71: "Light Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",

    77: "Snow Grains",

    80: "Light Rain Showers",
    81: "Moderate Rain Showers",
    82: "Heavy Rain Showers",

    85: "Snow Showers",
    86: "Heavy Snow Showers",

    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Severe Thunderstorm"
  };

  return descriptions[weatherCode] || "Weather Conditions";
}

function displayWeatherData(data) {
  const weatherContainer = document.getElementById("weddingWeather");

  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;

  const temp = Math.round(current.temperature_2m);
  const humidity = current.relative_humidity_2m;
  const wind = Math.round(current.wind_speed_10m);
  const rain = current.precipitation;
  const weatherCode = current.weather_code;

  const rainChance =
    daily.precipitation_probability_max?.[0] || 0;

  const today = new Date();

  const dayName = today.toLocaleDateString("en-US", {
    weekday: "long"
  });

  const dailyCards =
    daily.time.map((date, index) => {
      const day =
        new Date(date).toLocaleDateString("en-US", {
          weekday: "short"
        });

      const iconClass =
        getWeatherIcon(daily.weather_code[index]);

      return `
        <div class="forecast-day">
          <i class="${iconClass}"></i>
          <span>${day}</span>
          <strong>${Math.round(daily.temperature_2m_max[index])}°</strong>
          <small>${Math.round(daily.temperature_2m_min[index])}°</small>
        </div>
      `;
    }).join("");

  const hourlyTemps =
    hourly.temperature_2m
      .slice(0, 8)
      .map((t, index) => {
        const hour =
          new Date(hourly.time[index]).toLocaleTimeString([], {
            hour: "numeric"
          });

        return `
          <div class="hour-item">
            <span>${hour}</span>
            <strong>${Math.round(t)}°</strong>
          </div>
        `;
      })
      .join("");

  const advisoryText = generateWeddingAdvisory(
    temp,
    rain,
    rainChance,
    humidity,
    wind,
    weatherCode
  );

  weatherContainer.innerHTML = `
    <div class="weather-top">

      <div class="weather-main">

        <div class="weather-icon">
          <i class="${getWeatherIcon(weatherCode)}"></i>
        </div>

        <div class="weather-temp">
          ${temp}°
        </div>

        <div class="weather-details">
          <div>Precipitation: ${rainChance}%</div>
          <div>Humidity: ${humidity}%</div>
          <div>Wind: ${wind} km/h</div>
        </div>

      </div>

      <div class="weather-right">
        <h2>Weather</h2>
        <p>${dayName}</p>
        <p>${getWeatherDescription(weatherCode)}</p>
      </div>

    </div>

    <div class="hourly-row">
      ${hourlyTemps}
    </div>

    <div class="weekly-forecast">
      ${dailyCards}
    </div>

    <div class="wedding-advisory">
      ${advisoryText}
    </div>
  `;
}

let weatherRefreshInterval;

function startWeatherRefresh() {
  fetchWeatherForRoxas();

  if (weatherRefreshInterval) {
    clearInterval(weatherRefreshInterval);
  }

  weatherRefreshInterval =
    setInterval(fetchWeatherForRoxas, 1800000);
}
let deferredPrompt = null;

// Capture install prompt
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

// Optional: detect successful install
window.addEventListener("appinstalled", () => {
  console.log("PWA installed successfully");
  deferredPrompt = null;
});

// Register service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .then((registration) => {
        console.log("Service Worker registered:", registration.scope);
      })
      .catch((error) => {
        console.log("Service Worker registration failed:", error);
      });
  });
}
document.addEventListener("DOMContentLoaded", function () {
  // Envelope and Wedding Content Elements
  const urlParams = new URLSearchParams(window.location.search);
  const fromGallery = urlParams.get("from") === "gallery";
  const fromAttire = urlParams.get("from") === "attire";
  const returnSection = history.state?.weddingReturnSection;
  const envelopeAlreadyOpened = fromGallery || fromAttire || history.state?.weddingEnvelopeOpened === true;

  // Remember the opened invitation in this browser history entry.
  function rememberOpenedEnvelope(section = null) {
    history.replaceState({
      ...history.state,
      weddingEnvelopeOpened: true,
      weddingReturnSection: section
    }, "");
  }
  const mainNav = document.querySelector(".main-nav");
  const envelopeContainer = document.getElementById("envelopeContainer");
  const weddingContent = document.getElementById("weddingContent");
  const openEnvCheckbox = document.getElementById("open-env");

  // Auto-update copyright year
  const footerYear = document.querySelector('.footer-bottom p:first-child');
  if (footerYear) {
    footerYear.innerHTML = `&copy; ${new Date().getFullYear()} Shing & Jam. All rights reserved.`;
  }

  function showInstallPrompt() {
    if (deferredPrompt) {
      deferredPrompt.prompt();

      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === "accepted") {
          console.log("User accepted the install prompt");
        } else {
          console.log("User dismissed the install prompt");
        }
        deferredPrompt = null;
      });
    }
  }

  // Initialize - Hide wedding content initially
  if (!envelopeAlreadyOpened && weddingContent) {
    weddingContent.style.display = "none";
  }

  if (!envelopeAlreadyOpened && mainNav) {
    mainNav.classList.remove("show-nav");
  }
  // When envelope is opened, show wedding content
  if (envelopeAlreadyOpened) {
    // Restore the opened envelope when returning from either secondary page.
    rememberOpenedEnvelope(returnSection || null);
    // simulate envelope already opened
    if (openEnvCheckbox) {
      openEnvCheckbox.checked = true;
    }

    const envElement = document.querySelector(".env");
    if (envElement) {
      envElement.classList.add("opened");
    }

    if (envelopeContainer) {
      envelopeContainer.style.display = "none";
    }
    document.getElementById("envelopeVideo")?.pause();

    if (weddingContent) {
      weddingContent.style.display = "block";
      weddingContent.style.opacity = "1";
      weddingContent.style.transform = "translateY(0) scale(1)";
    }

    if (mainNav) {
      mainNav.classList.add("show-nav");
    }

    // ensure layout renders correctly
    setTimeout(() => {
      const targetId = returnSection || window.location.hash.slice(1) ||
          (fromAttire ? "attire" : fromGallery ? "gallery" : "");
      const target = document.getElementById(targetId);

      if (target) {
        window.scrollTo({
          top: Math.max(0, target.offsetTop - 80),
          behavior: "instant"
        });
      }
    }, 50);
    setTimeout(() => {
      initBackgroundSlider();
    }, 500);
  }

  if (openEnvCheckbox) {
    openEnvCheckbox.addEventListener("change", function () {
      if (this.checked) {
        const weddingTitle = document.querySelector(".background_wedding_title");
        const weddingName = document.querySelector(".background_wedding_name");

        if (weddingTitle) {
          weddingTitle.classList.add("hide-title");
        }

        if (weddingName) {
          weddingName.classList.add("hide-title");
        }
        // Add class to env element
        const envElement = this.closest(".env");
        if (envElement) {
          envElement.classList.add("opened");
        }
        // Wait for envelope content to be fully revealed
        setTimeout(() => {
          // Fade out the video
          const envelopeVideo = document.getElementById("envelopeVideo");
          if (envelopeVideo) {
            envelopeVideo.style.transition = "opacity 1.2s ease";
            envelopeVideo.style.opacity = "0";

            // Optional: Pause video after fade out
            setTimeout(() => {
              envelopeVideo.pause();
            }, 1200);
          }

          setTimeout(() => {
            if (envelopeContainer) {
              envelopeContainer.style.opacity = "0";
              envelopeContainer.style.transform =
                  "scale(0.8) translateY(-50px)";
              envelopeContainer.style.transition =
                  "all 1s cubic-bezier(0.4, 0, 0.2, 1)";

              setTimeout(() => {
                envelopeContainer.style.display = "none";
                weddingContent.style.display = "block";
                rememberOpenedEnvelope();

                if (mainNav) {
                  mainNav.classList.add("show-nav");
                }
                setTimeout(() => {
                  showInstallPrompt();
                }, 800);
                weddingContent.style.opacity = "0";
                weddingContent.style.transform = "translateY(30px) scale(0.98)";
                weddingContent.style.transition =
                    "opacity 1.2s ease, transform 1.2s cubic-bezier(0.4, 0, 0.2, 1)";

                void weddingContent.offsetWidth;
                weddingContent.style.opacity = "1";
                weddingContent.style.transform = "translateY(0) scale(1)";

                // Start music after the envelope opens using the shared player.
                playCurrentSong();
                window.scrollTo({
                  top: 0,
                  behavior: "smooth"
                });

                setTimeout(() => {
                  initBackgroundSlider();
                }, 500);
              }, 1000);
            }
          }, 800);
        }, 1500); // Wait for envelope content reveal animation to complete
      }
    });
  }

  const rsvpForm = document.getElementById("rsvpForm");
  const attendanceSelect = document.getElementById("attendance");
  const mealPreferenceGroup = document.getElementById("mealPreferenceGroup");
  const guestMessage = document.getElementById("guest_message");
  const relationshipGroup = document.getElementById("relationshipGroup");
  const relationshipSelect = document.getElementById("relationship");
  const musicToggle = document.getElementById("musicToggle");
  const backgroundMusic = document.getElementById("backgroundMusic");
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.querySelector(".lightbox-close");
  const messageDiv = document.getElementById("rsvpMessage");
  const submitBtn = document.getElementById("submitBtn");
  const spinner = document.getElementById("spinner");
  const adminLink = document.getElementById("adminLink");
  const adminPanel = document.getElementById("adminPanel");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const logoutBtn = document.getElementById("logoutBtn");
  const exportBtn = document.getElementById("exportBtn");
  const statsContainer = document.getElementById("statsContainer");
  const rsvpTableBody = document.querySelector("#rsvpTable tbody");
  const rsvpSearchInput = document.getElementById("rsvpSearchInput");
  const rsvpVisibleCount = document.getElementById("rsvpVisibleCount");
  const rsvpPagination = document.getElementById("rsvpPagination");
  const rsvpPageRange = document.getElementById("rsvpPageRange");
  const rsvpPageSizeSelect = document.getElementById("rsvpPageSize");
  const rsvpPrevPage = document.getElementById("rsvpPrevPage");
  const rsvpNextPage = document.getElementById("rsvpNextPage");
  const rsvpPageNumbers = document.getElementById("rsvpPageNumbers");
  let adminAllRsvps = [];
  let rsvpCurrentPage = 1;
  let rsvpPageSize = 10;

  const statusSearch = document.getElementById("statusSearch");
  const statusSuggestions = document.getElementById("statusSuggestions");
  const rsvpModal = document.getElementById("rsvpModal");
  const rsvpModalDetails = document.getElementById("rsvpModalDetails");
  const closeRsvpModal = document.getElementById("closeRsvpModal");
  const deadlineMessage = document.getElementById("deadlineMessage");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const footerQuote = document.getElementById("footerQuote");
  const scrollProgress = document.querySelector(".scroll-progress");
  const songs = [
    {
      title: "Tahanan",
      src: "./frontend/music/Tahanan.webm"
    },     
    {
      title: "Araw-araw",
      src: "./frontend/music/Araw-araw.webm"      
    },   
    {
      title: "Bawat Daan",
      src: "./frontend/music/Bawat_Daan.webm"
    },
    {
      title: "From This Moment On",
      src: "./frontend/music/From This Moment On.webm"
    }
  ];

  let currentSongIndex = 0;

  const prevMusic = document.getElementById("prevMusic");
  const nextMusic = document.getElementById("nextMusic");
  const currentSongTitle = document.getElementById("currentSongTitle");
  const spotifyPlayer = document.querySelector(".spotify-player");

  if (spotifyPlayer) {
    spotifyPlayer.addEventListener("click", function (e) {
      if (e.target.closest(".spotify-controls")) return;

      e.stopPropagation();
      spotifyPlayer.classList.toggle("music-collapsed");
    });
  }
  function loadSong(index) {
    if (!backgroundMusic) return;

    backgroundMusic.src = songs[index].src;

    if (currentSongTitle) {
      currentSongTitle.textContent = songs[index].title;
    }
  }

  // Preserve the playlist state in this browser tab when visiting another page.
  const musicStateKey = "weddingMusicStateV1";
  let musicWantsPlayback = false;
  let restoredMusicState = null;

  function readMusicState() {
    try {
      const state = JSON.parse(sessionStorage.getItem(musicStateKey) || "null");
      if (!state || !Number.isInteger(state.index) ||
          state.index < 0 || state.index >= songs.length ||
          !Number.isFinite(state.time) || state.time < 0 ||
          typeof state.playing !== "boolean") return null;
      return state;
    } catch (error) {
      return null;
    }
  }

  function saveMusicState() {
    if (!backgroundMusic || history.state?.weddingEnvelopeOpened !== true) return;
    try {
      sessionStorage.setItem(musicStateKey, JSON.stringify({
        index: currentSongIndex,
        time: Number.isFinite(backgroundMusic.currentTime) ? backgroundMusic.currentTime : 0,
        playing: musicWantsPlayback
      }));
    } catch (error) {
      // The player still works if browser storage is unavailable.
    }
  }

  function syncMusicControls() {
    if (!backgroundMusic) return;
    const playing = !backgroundMusic.paused && !backgroundMusic.ended;
    if (musicToggle) {
      musicToggle.innerHTML = playing ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
      musicToggle.setAttribute("data-playing", String(playing));
    }
    if (spotifyPlayer) {
      spotifyPlayer.classList.toggle("playing", playing);
    }
  }

  function playCurrentSong() {
    if (!backgroundMusic) return;

    musicWantsPlayback = true;
    backgroundMusic.volume = 0.3;

    // Some browsers require another user gesture after a full page reload.
    // Keep the requested state so a tap on the page or player can retry.
    const playPromise = backgroundMusic.play();
    if (playPromise !== undefined) {
      playPromise.then(syncMusicControls).catch(() => {
        syncMusicControls();
      });
    }
  }

  function pauseCurrentSong() {
    if (!backgroundMusic) return;

    musicWantsPlayback = false;
    backgroundMusic.pause();
    syncMusicControls();
  }

  if (envelopeAlreadyOpened) {
    restoredMusicState = readMusicState();
    if (restoredMusicState) {
      currentSongIndex = restoredMusicState.index;
      musicWantsPlayback = restoredMusicState.playing;
    }
  } else {
    // A new invitation starts normally; do not inherit an old visit's music.
    try { sessionStorage.removeItem(musicStateKey); } catch (error) {}
  }

  if (musicToggle && backgroundMusic) {
    loadSong(currentSongIndex);

    if (restoredMusicState) {
      // Set the initial seek position before play(), even while metadata loads.
      // The media element applies this position once metadata becomes available.
      try {
        backgroundMusic.currentTime = restoredMusicState.time;
      } catch (error) {
        // If seeking is not available yet, retry when this song's metadata arrives.
        const restoreIndex = currentSongIndex;
        backgroundMusic.addEventListener("loadedmetadata", () => {
          if (currentSongIndex === restoreIndex) {
            try { backgroundMusic.currentTime = restoredMusicState.time; } catch (error) {}
          }
        }, { once: true });
      }
      if (musicWantsPlayback) playCurrentSong();
      else syncMusicControls();
    }

    musicToggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();

      if (backgroundMusic.paused) {
        playCurrentSong();
      } else {
        pauseCurrentSong();
      }
    });
  }

  if (nextMusic) {
    nextMusic.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();

      currentSongIndex = (currentSongIndex + 1) % songs.length;
      loadSong(currentSongIndex);
      playCurrentSong();
    });
  }

  if (prevMusic) {
    prevMusic.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();

      currentSongIndex =
          (currentSongIndex - 1 + songs.length) % songs.length;

      loadSong(currentSongIndex);
      playCurrentSong();
    });
  }

  if (backgroundMusic) {
    backgroundMusic.addEventListener("ended", function () {
      currentSongIndex = (currentSongIndex + 1) % songs.length;
      loadSong(currentSongIndex);
      playCurrentSong();
    });
  }
  if (backgroundMusic) {
    backgroundMusic.addEventListener("play", syncMusicControls);
    backgroundMusic.addEventListener("pause", syncMusicControls);
    backgroundMusic.addEventListener("ended", syncMusicControls);

    // pagehide also covers the browser's Back button and full page reloads.
    window.addEventListener("pagehide", saveMusicState);
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted || history.state?.weddingEnvelopeOpened !== true) return;
      // A back-forward cache restore keeps the original audio element alive.
      // Do not reload the track or seek it again.
      if (musicWantsPlayback && backgroundMusic.paused) playCurrentSong();
      else if (!musicWantsPlayback && !backgroundMusic.paused) pauseCurrentSong();
      syncMusicControls();
    });
  }

  // Toggle music when touching anywhere, including after returning from a subpage.
  document.addEventListener("click", function (e) {
    if (history.state?.weddingEnvelopeOpened !== true) return;
    // ignore form elements/buttons
    if (
        e.target.closest("button") ||
        e.target.closest("input") ||
        e.target.closest("textarea") ||
        e.target.closest("select") ||
        e.target.closest("a") ||

        e.target.closest(".guest-search-wrapper") ||
        e.target.closest(".guest-suggestion-item") ||

        e.target.closest(".spotify-player") ||
        e.target.closest(".music-toggle") ||
        // FAQ
        e.target.closest(".faq-question") ||
        e.target.closest(".faq-item") ||

        // Attire
        e.target.closest(".attire-detail") ||
        e.target.closest(".attire-sample-btn") ||
        e.target.closest("summary") ||
        e.target.closest("details") ||

        // Travel / Details
        e.target.closest(".travel-route") ||
        e.target.closest(".travel-link") ||
        e.target.closest(".details-btn") ||
        e.target.closest(".copy-btn") ||

        // Gallery
        e.target.closest(".cube-gallery") ||
        e.target.closest(".cube-nav") ||
        e.target.closest(".cube-face") ||
        e.target.closest(".cube-track") ||
        e.target.closest(".cube-dots") ||
        e.target.closest(".view-gallery-btn") ||

        // Gift Registry
        e.target.closest("#toggleGiftGridBtn") ||
        e.target.closest(".global-toggle-btn") ||
        e.target.closest(".gift-card") ||

        // RSVP Modal
        e.target.closest(".rsvp-modal") ||
        e.target.closest(".rsvp-modal-content") ||
        e.target.closest(".rsvp-modal-close")
    ) {
      return;
    }

    if (!backgroundMusic) return;
    if (backgroundMusic.paused) playCurrentSong();
    else pauseCurrentSong();
  });
  if (scrollProgress) {
    function updateScrollProgress() {
      const scrollTop = window.pageYOffset;
      const scrollHeight =
          document.documentElement.scrollHeight - window.innerHeight;

      const progress =
          scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

      scrollProgress.style.width = `${progress}%`;
    }

    window.addEventListener("scroll", updateScrollProgress, {
      passive: true,
    });

    updateScrollProgress();
  }

  // Wedding Date
  const weddingDate = new Date("2027-03-26T13:00:00");

  // Secondary Countdown
  function updateSecondaryCountdown() {
    const now = new Date();
    const diff = weddingDate - now;

    if (diff <= 0) {
      const countdownSec = document.getElementById("countdown-secondary");
      if (countdownSec) {
        countdownSec.innerHTML =
            '<div class="countdown-item-secondary"><span class="countdown-number-secondary">🎉</span><span class="countdown-label-secondary">Wedding Day!</span></div>';
      }
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const daysSec = document.getElementById("days-sec");
    const hoursSec = document.getElementById("hours-sec");
    const minutesSec = document.getElementById("minutes-sec");
    const secondsSec = document.getElementById("seconds-sec");

    if (daysSec) daysSec.textContent = days.toString().padStart(2, "0");
    if (hoursSec) hoursSec.textContent = hours.toString().padStart(2, "0");
    if (minutesSec)
      minutesSec.textContent = minutes.toString().padStart(2, "0");
    if (secondsSec)
      secondsSec.textContent = seconds.toString().padStart(2, "0");
  }

  const guestInput = document.getElementById("guest_name");
  const guestSuggestions = document.getElementById("guestSuggestions");

  // Guest suggestions now come from Supabase via the guest list API.
  if (guestInput && guestSuggestions) {
    let guestSearchTimer;
    let guestSearchController;
    let guestSearchVersion = 0;

    function closeGuestSuggestions() {
      clearTimeout(guestSearchTimer);
      guestSearchController?.abort();
      guestSearchVersion++;
      guestSuggestions.replaceChildren();
      guestSuggestions.style.display = "none";
    }

    function searchGuestNames() {
      closeGuestSuggestions();
      const value = guestInput.value.trim();
      if (guestInput.disabled || value.length < 2) return;
      const version = guestSearchVersion;
      guestSearchTimer = setTimeout(async () => {
        guestSearchController = new AbortController();
        try {
          const response = await fetch(`/api/guests?name=${encodeURIComponent(value)}`, {
            signal: guestSearchController.signal, cache: "no-store"
          });
          const data = await response.json();
          if (!response.ok || !data.success) throw new Error("Guest search unavailable");
          if (version !== guestSearchVersion || guestInput.disabled) return;
          data.results.forEach(guest => {
            const item = document.createElement("div");
            item.className = "guest-suggestion-item";
            item.textContent = guest;
            item.addEventListener("click", () => {
              guestInput.value = guest;
              closeGuestSuggestions();
            });
            guestSuggestions.appendChild(item);
          });
          guestSuggestions.style.display = data.results.length ? "block" : "none";
        } catch (error) {
          if (error.name === "AbortError" || version !== guestSearchVersion || guestInput.disabled) return;
          const notice = document.createElement("div");
          notice.className = "guest-suggestion-item guest-search-notice";
          notice.textContent = "Guest search unavailable. You can still enter your name manually.";
          guestSuggestions.replaceChildren(notice);
          guestSuggestions.style.display = "block";
        }
      }, 250);
    }

    guestInput.addEventListener("input", searchGuestNames);
    guestInput.addEventListener("focus", searchGuestNames);
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".guest-search-wrapper")) closeGuestSuggestions();
    });
  }
  // Conditional form fields
  if (attendanceSelect) {
    attendanceSelect.addEventListener("change", function () {
      const isAttending = this.value === "Accepts with pleasure";

      if (isAttending) {
        if (mealPreferenceGroup) mealPreferenceGroup.style.display = "block";

        // Make fields required
        const mealPrefSelect = document.getElementById("meal_preference");

        if (mealPrefSelect) mealPrefSelect.required = true;
      } else {
        if (mealPreferenceGroup) mealPreferenceGroup.style.display = "none";

        // Remove required attribute when hidden
        const mealPrefSelect = document.getElementById("meal_preference");

        if (mealPrefSelect) mealPrefSelect.required = false;
      }
    });
  }

  if (guestMessage && relationshipGroup && relationshipSelect) {
    guestMessage.addEventListener("input", () => {
      const hasMessage = guestMessage.value.trim() !== "";

      relationshipGroup.style.display = hasMessage ? "block" : "none";
      relationshipSelect.required = hasMessage;

      if (!hasMessage) {
        relationshipSelect.value = "";
      }
    });
  }
  if (footerQuote) {
    const text = footerQuote.dataset.text;
    let index = 0;
    let deleting = false;

    function typeFooterQuote() {
      if (!deleting) {
        footerQuote.textContent = text.substring(0, index);
        index++;

        if (index > text.length) {
          deleting = true;
          setTimeout(typeFooterQuote, 1800);
          return;
        }
      } else {
        footerQuote.textContent = text.substring(0, index);
        index--;

        if (index < 0) {
          deleting = false;
          index = 0;
        }
      }

      setTimeout(typeFooterQuote, deleting ? 35 : 70);
    }

    typeFooterQuote();
  }

  // Form validation
  function validateForm(formData) {
    const errors = [];

    if (!formData.get("guest_name").trim()) {
      errors.push("Full name is required");
    }

    if (!formData.get("attendance")) {
      errors.push("Please select attendance");
    }

    if (formData.get("attendance") === "Accepts with pleasure") {
      if (!formData.get("meal_preference")) {
        errors.push("Meal preference is required");
      }
    }

    return errors;
  }

  // RSVP deadline — server-controlled settings, refreshed without reloading the page.
  let deadlineState = null;
  let deadlineReceivedAt = 0;
  let deadlineRequest = 0;
  let deadlineBoundaryTimer;
  let deadlineSubmitting = false;
  let deadlineSaving = false;
  let deadlineEditorDirty = false;
  const deadlineDateLabel = document.getElementById("rsvpDeadlineDate");
  const deadlineWarning = document.getElementById("rsvpDeadlineWarning");
  const deadlineAdminStatus = document.getElementById("deadlineAdminStatus");
  const deadlineAdminForm = document.getElementById("deadlineAdminForm");
  const deadlineEditor = document.getElementById("deadlineEditor");
  const deadlineAdminNotice = document.getElementById("deadlineAdminNotice");
  const deadlineModeButtons = document.querySelectorAll("[data-rsvp-deadline-mode]");
  const deadlineSubmitButton = rsvpForm?.querySelector('button[type="submit"]');
  const deadlineSubmitMarkup = deadlineSubmitButton?.innerHTML;
  const originalRegistrationFields = Array.from(rsvpForm?.querySelectorAll("input, select, textarea, button") || [])
    .map(field => ({ field, disabled: field.disabled }));

  function deadlineNow() {
    return deadlineState ? Date.parse(deadlineState.serverNow) + Math.max(0, performance.now() - deadlineReceivedAt) : NaN;
  }

  function registrationIsOpen() {
    return !!deadlineState && (deadlineState.mode === "open" ||
      (deadlineState.mode === "automatic" && deadlineNow() < Date.parse(deadlineState.closesAt)));
  }

  function deadlineDateText(iso) {
    const date = new Date(iso);
    const options = { timeZone: "Asia/Manila" };
    const day = new Intl.DateTimeFormat("en-US", { ...options, weekday: "long" }).format(date);
    const label = new Intl.DateTimeFormat("en-US", { ...options, month: "long", day: "numeric", year: "numeric" }).format(date);
    return `${label} | ${day.toUpperCase()}`;
  }

  function renderDeadlineState() {
    const open = registrationIsOpen();
    const state = deadlineState;
    const remaining = state ? Date.parse(state.deadline) - deadlineNow() : NaN;
    for (const {field, disabled} of originalRegistrationFields) {
      if (field === deadlineSubmitButton && deadlineSubmitting) continue;
      field.disabled = disabled || !open;
    }
    if (deadlineSubmitButton && !deadlineSubmitting) {
      deadlineSubmitButton.innerHTML = open ? deadlineSubmitMarkup : state ? "RSVP Closed" : "RSVP Unavailable";
    }
    if (deadlineMessage) {
      deadlineMessage.style.display = open ? "none" : "block";
      deadlineMessage.textContent = state ? "RSVP is closed. Please contact the couple directly." : "Checking RSVP availability. Please try again shortly.";
    }
    if (!open && guestSuggestions) {
      guestSuggestions.replaceChildren();
      guestSuggestions.style.display = "none";
    }
    if (deadlineDateLabel) {
      deadlineDateLabel.textContent = state ? `${state.mode === "open" ? "Scheduled deadline" : "RSVP deadline"} · ${deadlineDateText(state.deadline)}` : "RSVP deadline · Checking availability…";
    }
    if (deadlineWarning) {
      // Start exactly 7 days before the displayed deadline, not at the start of that calendar day.
      const showWarning = open && state.mode === "automatic" && remaining <= 7 * 86400000;
      deadlineWarning.hidden = !showWarning;
      if (showWarning) {
        const days = Math.max(0, Math.ceil(remaining / 86400000));
        deadlineWarning.textContent = days > 0 ? `Kindly confirm your attendance — ${days} ${days === 1 ? "day" : "days"} remaining.` : "RSVP closes shortly. Kindly confirm your attendance.";
      }
    }
    // A status check should never disable the independent RSVP lookup or messages form.
    if (deadlineAdminStatus) {
      const modeLabel = state?.mode === "automatic" ? "Automatic" : state?.mode === "open" ? "Manually open" : "Manually closed";
      const statusLabel = state ? `${open ? "Open" : "Closed"} · ${modeLabel}` : "Unavailable";
      deadlineAdminStatus.textContent = statusLabel;
    }
    if (deadlineEditor && state && !deadlineEditorDirty) {
      const editorValue = new Date(Date.parse(state.deadline) + 8 * 3600000).toISOString().slice(0, 19);
      if (deadlineEditor.value !== editorValue && deadlineEditor.value !== editorValue.replace(/:00$/, "")) deadlineEditor.value = editorValue;
    }
    if (deadlineAdminForm) {
      for (const field of deadlineAdminForm.querySelectorAll("input, button")) field.disabled = !state || deadlineSaving;
    }
    for (const button of deadlineModeButtons) {
      button.disabled = !state || deadlineSaving || state.mode === button.dataset.rsvpDeadlineMode;
    }
    clearTimeout(deadlineBoundaryTimer);
    if (state?.mode === "automatic" && open) {
      // Update at the warning boundary, the next remaining-day boundary, and closing time.
      const toClose = Date.parse(state.closesAt) - deadlineNow();
      const toWarning = remaining - 7 * 86400000;
      const toNextDay = remaining - (Math.ceil(remaining / 86400000) - 1) * 86400000;
      const next = Math.min(toClose, toWarning > 0 ? toWarning : (remaining > 0 ? toNextDay : toClose), 2147483647);
      deadlineBoundaryTimer = setTimeout(renderDeadlineState, Math.max(10, Math.ceil(next) + 5));
    }
  }

  function acceptDeadlineState(data) {
    if (!data || !["automatic", "open", "closed"].includes(data.mode) ||
      ![data.deadline, data.closesAt, data.serverNow].every(v => typeof v === "string" && Number.isFinite(Date.parse(v)))) {
      throw new Error("Invalid RSVP deadline response");
    }
    deadlineState = data;
    deadlineReceivedAt = performance.now();
    renderDeadlineState();
  }

  async function checkRSVPDeadline() {
    const request = ++deadlineRequest;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("/api/rsvp-deadline", { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("RSVP deadline unavailable");
      const data = await response.json();
      if (request === deadlineRequest) acceptDeadlineState(data);
    } catch (error) {
      if (request === deadlineRequest) {
        deadlineState = null;
        renderDeadlineState();
      }
      console.error("Error checking deadline:", error);
    } finally {
      clearTimeout(timeout);
    }
  }

  function deadlineAdminFeedback(text, isError = false) {
    if (!deadlineAdminNotice) return;
    deadlineAdminNotice.textContent = text;
    deadlineAdminNotice.classList.toggle("is-error", isError);
  }

  async function saveDeadlineSettings(changes) {
    const token = localStorage.getItem("adminToken");
    if (!token || deadlineSaving) return;
    deadlineSaving = true;
    renderDeadlineState();
    deadlineAdminFeedback("Saving…");
    try {
      const response = await fetch("/api/rsvp-deadline", {
        method: "PATCH", cache: "no-store",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(changes)
      });
      const data = await response.json();
      if (localStorage.getItem("adminToken") !== token) return;
      if (response.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        setAdminLoggedIn(false);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not save RSVP settings.");
      ++deadlineRequest;
      if (Object.prototype.hasOwnProperty.call(changes, "deadline")) deadlineEditorDirty = false;
      acceptDeadlineState(data);
      deadlineAdminFeedback("RSVP settings saved.");
    } catch (error) {
      if (localStorage.getItem("adminToken") === token) deadlineAdminFeedback(error.message || "Could not save RSVP settings.", true);
      void checkRSVPDeadline();
    } finally {
      deadlineSaving = false;
      renderDeadlineState();
    }
  }

  deadlineEditor?.addEventListener("input", () => { deadlineEditorDirty = true; });
  deadlineAdminForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (deadlineEditor?.value) void saveDeadlineSettings({ deadline: deadlineEditor.value });
  });
  for (const button of deadlineModeButtons) {
    button.addEventListener("click", () => {
      const mode = button.dataset.rsvpDeadlineMode;
      const prompt = mode === "open" ? "Reopen RSVP manually? It will remain open until you close it or restore automatic mode." :
        mode === "closed" ? "Close RSVP now? The status checker and messages will remain available." :
        "Restore automatic closing at the saved Philippine deadline?";
      if (window.confirm(prompt)) void saveDeadlineSettings({ mode });
    });
  }
  renderDeadlineState();
  void checkRSVPDeadline();
  setInterval(checkRSVPDeadline, 30000);
  window.addEventListener("pageshow", checkRSVPDeadline);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { renderDeadlineState(); void checkRSVPDeadline(); }
  });

  // Form submission
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (!registrationIsOpen() || deadlineSubmitting) {
        renderDeadlineState();
        void checkRSVPDeadline();
        return;
      }
      const formData = new FormData(this);
      const errors = validateForm(formData);

      if (errors.length > 0) {
        showMessage(errors.join("<br>"), "error");
        return;
      }

      const submitBtn = this.querySelector('button[type="submit"]');
      deadlineSubmitting = true;

      submitBtn.disabled = true;
      submitBtn.innerHTML =
          '<i class="fas fa-spinner fa-spin"></i> Submitting...';

      const data = {
        guest_name: formData.get("guest_name"),
        attendance: formData.get("attendance"),
        meal_preference:
            formData.get("attendance") === "Accepts with pleasure"
                ? formData.get("meal_preference")
                : null,
        message: formData.get("guest_message") || "",
        relationship: formData.get("relationship") || null
      };

      try {
        const response = await fetch("/api/rsvp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
          showToast(
              data.message
                  ? "Thank you for your RSVP and warm wishes ✨"
                  : "Your RSVP has been received with love ✨",
              "success"
          );

          rsvpForm.reset();

          if (mealPreferenceGroup) {
            mealPreferenceGroup.classList.remove("visible");
          }

          if (relationshipGroup) {
            relationshipGroup.style.display = "none";
          }

          await loadMessages();

          if (adminPanel && adminPanel.style.display === "block") {
            await loadAdminData();
          }
        } else {
          if (["RSVP_CLOSED", "RSVP_DEADLINE_UNAVAILABLE"].includes(result.code)) {
            deadlineState = null;
            renderDeadlineState();
            void checkRSVPDeadline();
          }
          showToast(result.error || "An error occurred", "error");
        }
      } catch (error) {
        console.error("RSVP submission error:", error);
        showToast("Something went wrong. Please try again.", "error");
      } finally {
        deadlineSubmitting = false;
        renderDeadlineState();
      }
    });
  }

  function showRsvpModal(guest) {
    if (!rsvpModal || !rsvpModalDetails) return;
    rsvpModalDetails.innerHTML = `
      <p><strong>Name:</strong> ${guest.guest_name}</p>
      <p><strong>Attendance:</strong> ${guest.attendance}</p>
      <p><strong>Meal Preference:</strong>
        ${guest.meal_preference || "N/A"}
      </p>
  
      <div class="rsvp-thank-you">
        <h3>🎉 Thank You for Confirming!</h3>
        <p>We can't wait to celebrate with you.</p>
        <p>See you on our special day ❤️</p>
      </div>
    `;

    rsvpModal.classList.add("show");

    if (typeof confetti === "function") {

        confetti({
          particleCount: 120,
          spread: 90,
          origin: { x: 0 }
        });

        confetti({
          particleCount: 120,
          spread: 90,
          origin: { x: 1 }
        });

        confetti({
          particleCount: 150,
          spread: 140,
          origin: { y: 0.7 }
        });
      }
  }

  // Search RSVP confirmation
  if (statusSearch && statusSuggestions) {
    statusSearch.addEventListener("input", async function () {
      const name = this.value.trim();

      statusSuggestions.innerHTML = "";

      if (name.length < 2) {
        statusSuggestions.style.display = "none";
        return;
      }

      try {
        const response = await fetch(`/api/check-rsvp?name=${encodeURIComponent(name)}`);
        const data = await response.json();

        if (!data.success || data.results.length === 0) {
          statusSuggestions.style.display = "none";
          return;
        }

        data.results.forEach((guest) => {
          const item = document.createElement("div");
          item.className = "status-suggestion";
          item.textContent = guest.guest_name;

          item.addEventListener("click", function (e) {

            e.preventDefault();
            e.stopPropagation();

            statusSearch.value = guest.guest_name;
            statusSuggestions.style.display = "none";

            showRsvpModal(guest);
          });

          statusSuggestions.appendChild(item);
        });

        statusSuggestions.style.display = "block";

      } catch (error) {
        console.error("RSVP status check error:", error);
      }
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".status-search-wrapper")) {
        statusSuggestions.style.display = "none";
      }
    });
  }
  if (closeRsvpModal && rsvpModal) {

    closeRsvpModal.addEventListener("click", (e) => {
      e.stopPropagation();
      rsvpModal.classList.remove("show");
    });

    rsvpModal.addEventListener("click", (e) => {
      e.stopPropagation();

      if (e.target === rsvpModal) {
        rsvpModal.classList.remove("show");
      }
    });

  }

  document
      .querySelector(".rsvp-modal-content")
      ?.addEventListener("click", (e) => {
        e.stopPropagation();
      });
  // Lightbox functionality
  galleryItems.forEach((item) => {
    item.addEventListener("click", function () {
      const imgSrc = this.querySelector("img").src;
      if (!lightbox || !lightboxImg) return;

      lightboxImg.src = imgSrc;
      lightbox.classList.add("active");
      document.body.style.overflow = "hidden";
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("active");
    document.body.style.overflow = "auto";
  }

  const cubeGallery = document.getElementById("cubeGallery");
  const cubeTrack = document.getElementById("cubeTrack");
  const cubePrev = document.getElementById("cubePrev");
  const cubeNext = document.getElementById("cubeNext");
  const cubeDots = document.getElementById("cubeDots");
  const cubeFaces = document.querySelectorAll(".cube-face");

  let cubeIndex = 0;
  let cubeStartX = 0;
  let cubeStartY = 0;
  let cubeStartTransform = 0;
  let cubeCurrentTransform = 0;
  let cubeIsDragging = false;
  let cubeIsMoving = false;
  let cubeDragThreshold = 60;
  let cubeTouchDirection = null;
  const cubeTotal = cubeFaces.length;

  function createCubeDots() {
    if (!cubeDots) return;

    cubeDots.innerHTML = "";

    cubeFaces.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = "cube-dot";
      dot.setAttribute("aria-label", `Go to photo ${index + 1}`);

      dot.addEventListener("click", function () {
        goToCube(index);
      });

      cubeDots.appendChild(dot);
    });
  }

  function updateCube(instant = false) {
    if (!cubeTrack) return;

    if (instant && cubeTrack) {
      cubeTrack.style.transition = "none";
      cubeTrack.style.transform = `rotateY(${-cubeIndex * 90}deg)`;
      // Force reflow
      void cubeTrack.offsetHeight;
      cubeTrack.style.transition = "";
    } else {
      cubeTrack.style.transform = `rotateY(${-cubeIndex * 90}deg)`;
    }

    document.querySelectorAll(".cube-dot").forEach((dot, index) => {
      dot.classList.toggle("active", index === cubeIndex);
    });
  }

  function goToCube(index, useTransition = true) {
    if (cubeIsMoving || index === cubeIndex) return;

    cubeIsMoving = true;
    cubeIndex = index;

    if (!useTransition && cubeTrack) {
      cubeTrack.style.transition = "none";
      updateCube();
      void cubeTrack.offsetHeight;
      cubeTrack.style.transition = "";
    } else {
      updateCube();
    }

    setTimeout(() => {
      cubeIsMoving = false;
    }, 600);
  }

  function nextCube() {
    if (cubeTotal === 0) return;
    goToCube((cubeIndex + 1) % cubeTotal);
  }

  function prevCube() {
    if (cubeTotal === 0) return;
    goToCube((cubeIndex - 1 + cubeTotal) % cubeTotal);
  }

  if (cubeNext) {
    cubeNext.addEventListener("click", nextCube);
  }

  if (cubePrev) {
    cubePrev.addEventListener("click", prevCube);
  }

  // ========== SMOOTH DRAG TO SWIPE IMPLEMENTATION ==========
  if (cubeGallery) {
    // Touch start - begin dragging
    cubeGallery.addEventListener(
      "touchstart",
      function (e) {
        if (cubeIsMoving) return;

        cubeStartX = e.touches[0].clientX;
        cubeStartY = e.touches[0].clientY;
        cubeIsDragging = true;

        /*
         Reset direction for every new touch.
         Direction will be identified in touchmove.
        */
        cubeTouchDirection = null;

        // Store the current transform angle
        cubeStartTransform = -cubeIndex * 90;
        cubeCurrentTransform = cubeStartTransform;

        // Add dragging class for visual feedback
        cubeGallery.classList.add("dragging");
      },
      { passive: true }
    );

    cubeGallery.addEventListener(
      "touchmove",
      function (e) {
        if (!cubeIsDragging || cubeIsMoving) return;

        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;

        const diffX = currentX - cubeStartX;
        const diffY = currentY - cubeStartY;

        /*
         Wait for a small amount of movement before deciding
         whether the gesture is horizontal or vertical.
        */
        if (!cubeTouchDirection) {
          if (Math.abs(diffX) < 8 && Math.abs(diffY) < 8) {
            return;
          }

          cubeTouchDirection =
            Math.abs(diffX) > Math.abs(diffY)
              ? "horizontal"
              : "vertical";
        }

        /*
         Vertical movement:
         allow normal page scrolling and stop cube dragging.
        */
        if (cubeTouchDirection === "vertical") {
          cubeIsDragging = false;
          cubeGallery.classList.remove("dragging");

          if (cubeTrack) {
            cubeTrack.style.transition = "";
            cubeTrack.style.transform =
              `rotateY(${-cubeIndex * 90}deg)`;
          }

          return;
        }

        /*
         Horizontal movement:
         stop browser movement and control the cube.
        */
        e.preventDefault();

        // Remove transition only during horizontal dragging
        if (cubeTrack) {
          cubeTrack.style.transition = "none";

          const dragAngle = diffX / 2.2;
          const newAngle = cubeStartTransform + dragAngle;

          cubeTrack.style.transform = `rotateY(${newAngle}deg)`;
          cubeCurrentTransform = newAngle;
        }
      },
      { passive: false }
    );

    cubeGallery.addEventListener(
      "touchend",
      function (e) {
        /*
         If the gesture was vertical, normal page scrolling
         was already allowed. Reset only the touch state.
        */
        if (
          !cubeIsDragging ||
          cubeIsMoving ||
          cubeTouchDirection === "vertical"
        ) {
          cubeIsDragging = false;
          cubeTouchDirection = null;
          cubeGallery.classList.remove("dragging");
          return;
        }

        cubeIsDragging = false;
        cubeGallery.classList.remove("dragging");

        // Calculate how far the finger moved horizontally
        const endX = e.changedTouches[0].clientX;
        const diffX = endX - cubeStartX;

        // Keep your existing slide-change logic
        let newIndex = cubeIndex;

        if (Math.abs(diffX) > cubeDragThreshold) {
          if (diffX > 0) {
            // Dragged right - go to previous
            newIndex =
              (cubeIndex - 1 + cubeTotal) % cubeTotal;
          } else {
            // Dragged left - go to next
            newIndex =
              (cubeIndex + 1) % cubeTotal;
          }
        }

        // Re-enable transition for smooth snap
        if (cubeTrack) {
          cubeTrack.style.transition =
            "transform 500ms cubic-bezier(0.2, 0.9, 0.4, 1.1)";
        }

        if (newIndex === cubeIndex) {
          // Snap back to current photo
          if (cubeTrack) {
            cubeTrack.style.transform =
              `rotateY(${-cubeIndex * 90}deg)`;
          }

          setTimeout(() => {
            if (cubeTrack) {
              cubeTrack.style.transition = "";
            }
          }, 500);
        } else {
          // Change to the selected photo
          cubeIsMoving = true;
          cubeIndex = newIndex;
          updateCube();

          setTimeout(() => {
            cubeIsMoving = false;

            if (cubeTrack) {
              cubeTrack.style.transition = "";
            }
          }, 600);
        }

        // Reset direction after completing the gesture
        cubeTouchDirection = null;
      },
      { passive: true }
    );

    // Optional: Mouse support for desktop
    let mouseIsDragging = false;
    let mouseStartX = 0;
    let mouseStartTransform = 0;

    cubeGallery.addEventListener("mousedown", function (e) {
      if (e.button !== 0 || cubeIsMoving) return;

      mouseIsDragging = true;
      mouseStartX = e.clientX;
      mouseStartTransform = -cubeIndex * 90;

      if (cubeTrack) {
        cubeTrack.style.transition = "none";
      }

      cubeGallery.classList.add("dragging");
      e.preventDefault();
    });

    window.addEventListener("mousemove", function (e) {
      if (!mouseIsDragging || cubeIsMoving) return;

      const diffX = e.clientX - mouseStartX;
      let dragAngle = diffX / 2.2;
      let newAngle = mouseStartTransform + dragAngle;

      if (cubeTrack) {
        cubeTrack.style.transform = `rotateY(${newAngle}deg)`;
      }
    });

    window.addEventListener("mouseup", function (e) {
      if (!mouseIsDragging) return;

      mouseIsDragging = false;
      cubeGallery.classList.remove("dragging");

      const diffX = e.clientX - mouseStartX;
      let newIndex = cubeIndex;

      if (Math.abs(diffX) > cubeDragThreshold) {
        if (diffX > 0) {
          newIndex = (cubeIndex - 1 + cubeTotal) % cubeTotal;
        } else {
          newIndex = (cubeIndex + 1) % cubeTotal;
        }
      }

      if (cubeTrack) {
        cubeTrack.style.transition = "transform 500ms cubic-bezier(0.2, 0.9, 0.4, 1.1)";
      }

      if (newIndex === cubeIndex) {
        if (cubeTrack) {
          cubeTrack.style.transform = `rotateY(${-cubeIndex * 90}deg)`;
        }
        setTimeout(() => {
          if (cubeTrack) {
            cubeTrack.style.transition = "";
          }
        }, 500);
      } else {
        cubeIsMoving = true;
        cubeIndex = newIndex;
        updateCube();

        setTimeout(() => {
          cubeIsMoving = false;
          if (cubeTrack) {
            cubeTrack.style.transition = "";
          }
        }, 600);
      }
    });
  }

  createCubeDots();
  updateCube();
  const openFullGalleryBtn = document.getElementById("openFullGallery");

  // Open the existing secondary pages inside the invitation, not in place of it.
  // The original audio element, playlist, and wedding content remain mounted.
  let weddingSubpageOverlay = null;
  let weddingSubpageUrl = null;
  let weddingSubpageFocus = null;
  let weddingSubpageScroll = null;
  let weddingSubpageOverflow = "";
  let weddingSubpagePlayerZ = "";
  let weddingSubpageInert = [];
  let weddingSubpageClosing = false;

  function validWeddingSubpage(value) {
    if (typeof value !== "string") return null;
    try {
      const url = new URL(value, window.location.href);
      if (url.origin !== window.location.origin) return null;
      if (url.pathname === "/full-gallery.html" && !url.hash && !url.search) return url;
      if (url.pathname === "/attire-sample.html" && !url.search &&
          ["#parents", "#maid-bestman", "#secondary-sponsors", "#bridesmaids-groomsmen",
            "#godparents", "#kids", "#guests"].includes(url.hash)) return url;
    } catch (error) {}
    return null;
  }

  function hideWeddingSubpage() {
    if (!weddingSubpageOverlay) return;
    weddingSubpageOverlay.remove();
    weddingSubpageOverlay = null;
    weddingSubpageUrl = null;
    weddingSubpageInert.forEach(([element, previous]) => { element.inert = previous; });
    weddingSubpageInert = [];
    document.documentElement.style.overflow = weddingSubpageOverflow;
    if (spotifyPlayer) spotifyPlayer.style.zIndex = weddingSubpagePlayerZ;
    if (weddingSubpageScroll) {
      window.scrollTo({ left: weddingSubpageScroll.x, top: weddingSubpageScroll.y, behavior: "instant" });
    }
    if (weddingSubpageFocus?.isConnected) weddingSubpageFocus.focus({ preventScroll: true });
    weddingSubpageFocus = null;
    weddingSubpageScroll = null;
  }

  function showWeddingSubpage(url) {
    if (weddingSubpageUrl === url.href && weddingSubpageOverlay) return;
    hideWeddingSubpage();
    weddingSubpageUrl = url.href;
    weddingSubpageFocus = document.activeElement;
    weddingSubpageScroll = { x: window.scrollX, y: window.scrollY };
    weddingSubpageOverflow = document.documentElement.style.overflow;
    weddingSubpagePlayerZ = spotifyPlayer?.style.zIndex || "";

    const overlay = document.createElement("div");
    overlay.id = "weddingSubpageOverlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", url.pathname === "/full-gallery.html" ? "Prenup Gallery" : "Wedding Attire Guide");
    Object.assign(overlay.style, {
      position: "fixed", inset: "0", zIndex: "100000", background: "#013402",
      overflow: "hidden", overscrollBehavior: "contain"
    });

    const frame = document.createElement("iframe");
    frame.title = overlay.getAttribute("aria-label");
    Object.assign(frame.style, { display: "block", width: "100%", height: "100%", border: "0" });
    // Assign the initial URL before insertion, avoiding an extra frame history step.
    frame.src = url.href;
    overlay.appendChild(frame);
    weddingSubpageOverlay = overlay;

    // Lock the underlying page without removing or pausing its audio player.
    weddingSubpageInert = Array.from(document.body.children)
      .filter(element => element !== spotifyPlayer && !["SCRIPT", "STYLE", "LINK"].includes(element.tagName))
      .map(element => [element, element.inert]);
    weddingSubpageInert.forEach(([element]) => { element.inert = true; });
    document.documentElement.style.overflow = "hidden";
    if (spotifyPlayer) spotifyPlayer.style.zIndex = "100001";
    document.body.appendChild(overlay);
    frame.focus();
  }

  function openWeddingSubpage(value) {
    const url = validWeddingSubpage(value);
    if (!url || weddingSubpageOverlay) return;
    history.pushState({
      ...history.state,
      weddingEnvelopeOpened: true,
      weddingSubpage: url.pathname + url.hash
    }, "");
    showWeddingSubpage(url);
  }

  // Called by the existing Back buttons in the same-origin embedded pages.
  window.closeWeddingSubpage = function () {
    if (!weddingSubpageOverlay || weddingSubpageClosing) return;
    weddingSubpageClosing = true;
    history.back();
  };

  window.addEventListener("popstate", function () {
    weddingSubpageClosing = false;
    const url = validWeddingSubpage(history.state?.weddingSubpage);
    if (url) showWeddingSubpage(url);
    else hideWeddingSubpage();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && weddingSubpageOverlay) {
      event.preventDefault();
      window.closeWeddingSubpage();
    }
  });

  if (openFullGalleryBtn) {
    openFullGalleryBtn.addEventListener("click", function () {
      openWeddingSubpage("full-gallery.html");
    });
  }

  document.querySelectorAll(".attire-sample-btn").forEach((link) => {
    link.addEventListener("click", (event) => {
      // Preserve normal browser behavior for opening links in another tab.
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      openWeddingSubpage(link.href);
    });
  });

  // Restore an open overlay after an actual reload, using V8 music restoration.
  const initialWeddingSubpage = validWeddingSubpage(history.state?.weddingSubpage);
  if (initialWeddingSubpage) showWeddingSubpage(initialWeddingSubpage);

  // Show message
  function showMessage(text, type) {
    if (!messageDiv) return;

    messageDiv.innerHTML = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = "block";

    setTimeout(() => {
      messageDiv.style.display = "none";
    }, 5000);
  }

  function showToast(message, type = "success") {
    let toast = document.querySelector(".toast-notification");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast-notification";
      document.body.appendChild(toast);
    }

    const icon =
        type === "success"
            ? '<i class="fas fa-heart"></i>'
            : '<i class="fas fa-exclamation-circle"></i>';

    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `${icon}<span>${message}</span>`;

    setTimeout(() => {
      toast.classList.add("show");
    }, 50);

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3500);
  }

  // Loading state
  function showLoading(show) {
    if (!submitBtn || !spinner) return;

    if (show) {
      submitBtn.disabled = true;
      spinner.style.display = "block";
      submitBtn.innerHTML = "Submitting...";
    } else {
      submitBtn.disabled = false;
      spinner.style.display = "none";
      submitBtn.innerHTML = 'Submit RSVP <i class="fas fa-paper-plane"></i>';
    }
  }

  // Scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("section-visible");
      }
    });
  }, observerOptions);

  document.querySelectorAll("section").forEach((section) => {
    section.classList.add("section-hidden");
    observer.observe(section);
  });

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");

      // Skip if it's just "#"
      if (targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: "smooth"
        });

        // Update URL hash for direct linking
        history.pushState({
          weddingEnvelopeOpened: history.state?.weddingEnvelopeOpened === true
        }, null, targetId);
      }
    });
  });

  // Mobile menu toggle
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      navMenu.classList.toggle("active");
      this.innerHTML = navMenu.classList.contains("active")
          ? '<i class="fas fa-times"></i>'
          : '<i class="fas fa-bars"></i>';
    });

    // Close menu when clicking outside on mobile
    document.addEventListener("click", function (e) {
      if (window.innerWidth <= 768 && navMenu.classList.contains("active")) {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
          navMenu.classList.remove("active");
          navToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
      }
    });

    // Close menu when clicking on a link
    document.querySelectorAll(".nav-menu a").forEach((link) => {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 768 && navMenu.classList.contains("active")) {
          navMenu.classList.remove("active");
          navToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
      });
    });
  }

  setInterval(updateSecondaryCountdown, 1000);
  updateSecondaryCountdown();


  // Admin Panel Functions
  if (adminLink) {
    // Override default behavior to scroll to home AND show admin panel
    adminLink.addEventListener("click", function (e) {
      e.preventDefault();

      // Scroll to home section smoothly
      const homeSection = document.querySelector("#home");
      if (homeSection) {
        window.scrollTo({
          top: homeSection.offsetTop - 80,
          behavior: "smooth"
        });
      }

      // Then show admin panel
      showAdminPanel();
    });
  }

  // Keep the header action in sync with the visible, authenticated view.
  function setAdminLoggedIn(isLoggedIn) {
    const loginFormContainer = document.getElementById("loginFormContainer");
    const adminContent = document.getElementById("adminContent");
    if (loginFormContainer) loginFormContainer.style.display = isLoggedIn ? "none" : "block";
    if (adminContent) adminContent.style.display = isLoggedIn ? "block" : "none";
    if (logoutBtn) logoutBtn.hidden = !isLoggedIn;
    if (!isLoggedIn) {
      clearGuestManagement();
      deadlineEditorDirty = false;
      deadlineAdminFeedback("");
      renderDeadlineState();
    }
  }

  async function showAdminPanel() {
    if (!adminPanel) return;
    adminPanel.style.display = "block";

    const token = localStorage.getItem("adminToken");
    const user = localStorage.getItem("adminUser");

    // Do not display private dashboard content or Logout until data loads.
    setAdminLoggedIn(false);
    if (token && user) {
      await loadAdminData();
    }
  }

  // LOAD ADMIN DATA
  async function loadAdminData() {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setAdminLoggedIn(false);
      return;
    }

    const res = await fetch("/api/stats", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      // Invalid or expired credentials must return to the login view.
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        setAdminLoggedIn(false);
        showMessage("Your admin session has expired. Please log in again.", "error");
      } else {
        setAdminLoggedIn(false);
        showMessage("Unable to load the RSVP dashboard. Please try again.", "error");
      }
      return;
    }

    const data = await res.json();

    updateStats(data.stats);
    renderDashboardCharts(data.stats);
    // Keep all returned RSVP rows for full-list client-side search and paging.
    adminAllRsvps = data.stats.all_rsvps || data.stats.recent_rsvps || [];
    updateRSVPTable(adminAllRsvps);
    setAdminLoggedIn(true);
    void loadGuestManagement();
    void checkRSVPDeadline();
  }

  // Guest List Management. Keeps invitation records separate from the RSVP table.
  const guestManagement = document.getElementById("guestManagement");
  const guestManagementCount = document.getElementById("guestManagementCount");
  const guestAddForm = document.getElementById("guestAddForm");
  const guestAddName = document.getElementById("guestAddName");
  const guestAddButton = document.getElementById("guestAddButton");
  const guestCancelEdit = document.getElementById("guestCancelEdit");
  const guestImportForm = document.getElementById("guestImportForm");
  const guestCsvFile = document.getElementById("guestCsvFile");
  const guestManagementSearch = document.getElementById("guestManagementSearch");
  const guestManagementFilter = document.getElementById("guestManagementFilter");
  const guestManagementRefresh = document.getElementById("guestManagementRefresh");
  const guestManagementNotice = document.getElementById("guestManagementNotice");
  const guestManagementRows = document.getElementById("guestManagementRows");
  const guestManagementRange = document.getElementById("guestManagementRange");
  const guestManagementPrev = document.getElementById("guestManagementPrev");
  const guestManagementNext = document.getElementById("guestManagementNext");
  let managedGuests = [];
  let guestManagementPage = 1;
  let editingGuestId = null;
  let guestManagementBusy = false;
  let guestManagementVersion = 0;

  function guestNotice(message, error = false) {
    if (!guestManagementNotice) return;
    guestManagementNotice.textContent = message;
    guestManagementNotice.classList.toggle("is-error", error);
  }

  function resetGuestEdit() {
    editingGuestId = null;
    if (!guestAddForm) return;
    guestAddForm.reset();
    guestAddButton.textContent = "Add Guest";
    guestCancelEdit.hidden = true;
  }

  function clearGuestManagement() {
    if (!guestManagement) return;
    guestManagementVersion++;
    managedGuests = [];
    setGuestBusy(false);
    guestManagementPage = 1;
    resetGuestEdit();
    guestImportForm.reset();
    guestManagementSearch.value = "";
    guestManagementFilter.value = "all";
    guestManagementRows.replaceChildren();
    guestManagementCount.textContent = "Invited guests";
    guestManagementRange.textContent = "";
    guestNotice("");
    guestManagement.open = false;
  }

  async function guestApi(method = "GET", body) {
    const token = localStorage.getItem("adminToken");
    if (!token) throw new Error("Please log in again.");
    const response = await fetch("/api/guests?mode=admin", {
      method, cache: "no-store",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const result = await response.json();
    if (response.status === 401 && localStorage.getItem("adminToken") === token) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");
      setAdminLoggedIn(false);
      showMessage("Your admin session has expired. Please log in again.", "error");
    }
    if (!response.ok || !result.success) throw new Error(result.error || "Guest list request failed.");
    return result;
  }

  function setGuestBusy(busy) {
    guestManagementBusy = busy;
    if (!guestManagement) return;
    guestManagement.querySelectorAll("button, input, select").forEach(element => { element.disabled = busy; });
    if (!busy) renderGuestManagement();
  }

  function renderGuestManagement() {
    if (!guestManagementRows) return;
    const active = managedGuests.filter(guest => guest.is_active).length;
    const pending = managedGuests.filter(guest => guest.is_active && !guest.attendance).length;
    guestManagementCount.textContent = `${managedGuests.length} total · ${active} active · ${pending} awaiting RSVP`;
    const search = guestManagementSearch.value.trim().toLowerCase();
    const filter = guestManagementFilter.value;
    const filtered = managedGuests.filter(guest => {
      if (!guest.guest_name.toLowerCase().includes(search)) return false;
      if (filter === "active") return guest.is_active;
      if (filter === "inactive") return !guest.is_active;
      if (filter === "pending") return !guest.attendance;
      if (filter === "attending") return guest.attendance === "Accepts with pleasure";
      if (filter === "declining") return guest.attendance === "Regretfully declines";
      return true;
    });
    const pageSize = 20;
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    guestManagementPage = Math.min(Math.max(1, guestManagementPage), pages);
    const start = (guestManagementPage - 1) * pageSize;
    guestManagementRows.replaceChildren();
    if (!filtered.length) {
      const row = guestManagementRows.insertRow();
      const cell = row.insertCell();
      cell.colSpan = 4;
      cell.textContent = "No matching invited guests.";
    }
    filtered.slice(start, start + pageSize).forEach(guest => {
      const row = guestManagementRows.insertRow();
      row.insertCell().textContent = guest.guest_name;
      const invitation = row.insertCell();
      invitation.textContent = guest.is_active ? "Active" : "Inactive";
      invitation.className = guest.is_active ? "guest-status-active" : "guest-status-inactive";
      row.insertCell().textContent = guest.attendance || "Not responded";
      const actions = row.insertCell();
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "guest-action";
      edit.textContent = "Edit";
      edit.disabled = guestManagementBusy || Boolean(guest.attendance);
      if (guest.attendance) edit.title = "Names with a submitted RSVP cannot be renamed here.";
      edit.addEventListener("click", () => {
        editingGuestId = guest.id;
        guestAddName.value = guest.guest_name;
        guestAddButton.textContent = "Save Name";
        guestCancelEdit.hidden = false;
        guestAddName.focus();
      });
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = `guest-action ${guest.is_active ? "guest-action-warning" : "guest-action-primary"}`;
      toggle.textContent = guest.is_active ? "Deactivate" : "Reactivate";
      toggle.disabled = guestManagementBusy;
      toggle.addEventListener("click", () => {
        if (guest.is_active && !window.confirm(`Hide ${guest.guest_name} from RSVP name suggestions? Existing RSVPs are kept.`)) return;
        void runGuestChange(async () => {
          await guestApi("PATCH", { id: guest.id, is_active: !guest.is_active });
          return guest.is_active ? "Guest deactivated." : "Guest reactivated.";
        });
      });
      actions.append(edit, toggle);
    });
    guestManagementRange.textContent = filtered.length ? `Showing ${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length}` : "0 guests";
    guestManagementPrev.disabled = guestManagementBusy || guestManagementPage === 1;
    guestManagementNext.disabled = guestManagementBusy || guestManagementPage === pages;
  }

  async function loadGuestManagement(showLoading = true) {
    if (!guestManagement || guestManagementBusy) return;
    const version = ++guestManagementVersion;
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    if (showLoading) guestNotice("Loading invited guests…");
    setGuestBusy(true);
    try {
      const result = await guestApi();
      if (version !== guestManagementVersion || localStorage.getItem("adminToken") !== token) return;
      managedGuests = result.guests;
      guestNotice("");
    } catch (error) {
      if (version === guestManagementVersion && localStorage.getItem("adminToken") === token) guestNotice(error.message, true);
    } finally {
      if (version === guestManagementVersion) setGuestBusy(false);
    }
  }

  async function runGuestChange(change) {
    if (guestManagementBusy) return;
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    const version = ++guestManagementVersion;
    setGuestBusy(true);
    guestNotice("Saving…");
    let savedMessage = "";
    try {
      savedMessage = await change();
      if (version !== guestManagementVersion || localStorage.getItem("adminToken") !== token) return;
      const result = await guestApi();
      if (version !== guestManagementVersion || localStorage.getItem("adminToken") !== token) return;
      managedGuests = result.guests;
      guestNotice(savedMessage);
    } catch (error) {
      if (version === guestManagementVersion && localStorage.getItem("adminToken") === token) guestNotice(savedMessage ? `${savedMessage} List refresh failed; use Refresh.` : error.message, true);
    } finally {
      if (version === guestManagementVersion) setGuestBusy(false);
    }
  }

  // One-column CSV reader with quoted fields, escaped quotes, CRLF and UTF-8 BOM support.
  function parseGuestCsv(text) {
    const rows = [];
    let row = [], field = "", quoted = false, closed = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') { quoted = false; closed = true; }
        else field += c;
      } else if (c === ',' || c === '\r' || c === '\n') {
        row.push(field); field = ""; closed = false;
        if (c !== ',') {
          if (c === '\r' && text[i + 1] === '\n') i++;
          rows.push(row); row = [];
        }
      } else if (c === '"' && !field && !closed) quoted = true;
      else if (c === '"' || closed) throw new Error("Invalid CSV quoting.");
      else field += c;
    }
    if (quoted) throw new Error("Invalid CSV: unclosed quotation mark.");
    row.push(field); rows.push(row);
    const nonempty = rows.filter(row => row.some(field => field.trim()));
    if (nonempty.some(row => row.length !== 1)) throw new Error("CSV must contain exactly one column of guest names. Quote names containing commas.");
    const names = nonempty.map(row => row[0].trim());
    if (names.length && /^(guest[ _]name|full[ _]name|name)$/i.test(names[0])) names.shift();
    if (!names.length || names.length > 500) throw new Error("CSV must contain 1–500 guest names.");
    return names;
  }

  if (guestManagement) {
    guestAddForm.addEventListener("submit", event => {
      event.preventDefault();
      const name = guestAddName.value.trim();
      const id = editingGuestId;
      const token = localStorage.getItem("adminToken");
      void runGuestChange(async () => {
        const result = await guestApi(id ? "PATCH" : "POST", id ? { id, guest_name: name } : { guest_name: name });
        if (localStorage.getItem("adminToken") === token) resetGuestEdit();
        return id ? "Guest name updated." : result.added ? "Guest added to RSVP suggestions." : "Guest already exists. Reactivate it if it is inactive.";
      });
    });
    guestCancelEdit.addEventListener("click", resetGuestEdit);
    guestImportForm.addEventListener("submit", event => {
      event.preventDefault();
      const file = guestCsvFile.files[0];
      if (!file) return;
      const token = localStorage.getItem("adminToken");
      void runGuestChange(async () => {
        if (file.size > 1024 * 1024) throw new Error("CSV must be smaller than 1 MB.");
        const names = parseGuestCsv(await file.text());
        if (localStorage.getItem("adminToken") !== token) throw new Error("Admin session changed.");
        const result = await guestApi("POST", { names });
        if (localStorage.getItem("adminToken") === token) guestImportForm.reset();
        return `${result.added} added; ${result.skipped} duplicates skipped.`;
      });
    });
    guestManagementSearch.addEventListener("input", () => { guestManagementPage = 1; renderGuestManagement(); });
    guestManagementFilter.addEventListener("change", () => { guestManagementPage = 1; renderGuestManagement(); });
    guestManagementRefresh.addEventListener("click", () => { void loadGuestManagement(); });
    guestManagementPrev.addEventListener("click", () => { guestManagementPage--; renderGuestManagement(); });
    guestManagementNext.addEventListener("click", () => { guestManagementPage++; renderGuestManagement(); });
  }

  // Update admin login form
  if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const formData = new FormData(this);
      const data = {
        username: formData.get("username"),
        password: formData.get("password")
      };

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
          '<i class="fas fa-spinner fa-spin"></i> Logging in...';

      try {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Store token in localStorage
          localStorage.setItem("adminToken", result.token);
          localStorage.setItem("adminUser", result.username);

          // Load admin data
          await loadAdminData();
          showMessage("Login successful!", "success");
        } else {
          showMessage(result.error || "Login failed", "error");
        }
      } catch (error) {
        console.error("Login error:", error);
        showMessage("Network error. Please try again.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // Update logout function
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");

      setAdminLoggedIn(false);
      adminAllRsvps = [];
      rsvpCurrentPage = 1;
      if (rsvpSearchInput) rsvpSearchInput.value = "";
      if (rsvpTableBody) rsvpTableBody.replaceChildren();
      if (rsvpPagination) rsvpPagination.hidden = true;

      showMessage("Logged out successfully", "success");
    });
  }

  // EXPORT
  if (exportBtn){
    exportBtn.addEventListener("click", async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const res = await fetch("/api/export", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!res.ok) {
          throw new Error("Export failed");
        }

        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);

        // Manila Time Filename
        const now = new Date();

        const timestamp = now.toLocaleString("en-US", {
          timeZone: "Asia/Manila",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        })
            .replace(/[/:]/g, "-")
            .replace(", ", "_");

        const a = document.createElement("a");
        a.href = url;
        a.download = `rsvps_${timestamp}.csv`;

        document.body.appendChild(a);
        a.click();

        a.remove();
        window.URL.revokeObjectURL(url);

        showMessage("RSVP export downloaded successfully!", "success");

      } catch (error) {
        console.error("Export error:", error);
        showMessage("Failed to export RSVP data", "error");
      }
    });
  }
  // Visual changes are scoped to the admin dashboard only.
  function dashboardCount(value) {
    const count = Number(value);
    return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  }

  function updateStats(data) {
    if (!statsContainer || !data) return;

    const cards = [
      { key: "total_responses", label: "Total Responses", icon: "fa-clipboard-check", tone: "responses" },
      { key: "total_guests", label: "Total Guests", icon: "fa-users", tone: "guests" },
      { key: "attending_count", label: "Attending", icon: "fa-check-circle", tone: "attending" },
      { key: "declining_count", label: "Declining", icon: "fa-user-times", tone: "declining" },
      { key: "messages_count", label: "Messages", icon: "fa-envelope-open-text", tone: "messages" }
    ];
    statsContainer.innerHTML = cards.map(card => `
      <div class="stat-card dashboard-stat dashboard-stat--${card.tone}">
        <span class="dashboard-stat-icon"><i class="fas ${card.icon}" aria-hidden="true"></i></span>
        <span class="stat-number">${dashboardCount(data[card.key]).toLocaleString()}</span>
        <span class="dashboard-stat-label">${card.label}</span>
      </div>
    `).join("");
  }

  function renderDashboardCharts(data) {
    if (!data) return;
    const total = dashboardCount(data.total_responses);
    const accepted = dashboardCount(data.attending_count);
    const declined = dashboardCount(data.declining_count);
    const other = Math.max(0, total - accepted - declined);
    const acceptedPercent = total ? Math.min(100, accepted / total * 100) : 0;
    const declinedEnd = total ? Math.min(100, (accepted + declined) / total * 100) : 0;
    const donut = document.getElementById("attendanceDonut");

    if (donut) {
      donut.style.background = total
        ? `conic-gradient(#138045 0% ${acceptedPercent}%, #cb5264 ${acceptedPercent}% ${declinedEnd}%, #cbd5d1 ${declinedEnd}% 100%)`
        : "conic-gradient(#e6ebe8 0% 100%)";
      donut.setAttribute("aria-label", `${accepted} attending, ${declined} declining, ${other} other responses out of ${total} RSVPs`);
    }
    const percentText = document.getElementById("attendancePercent");
    if (percentText) percentText.textContent = `${Math.round(acceptedPercent)}%`;
    const countTargets = { attendanceAccepted: accepted, attendanceDeclined: declined, attendanceOther: other };
    Object.entries(countTargets).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value.toLocaleString();
    });

    const trendChart = document.getElementById("rsvpTrendChart");
    const monthly = Array.isArray(data.monthly_rsvps) ? data.monthly_rsvps : [];
    if (trendChart) {
      const max = Math.max(1, ...monthly.map(entry => dashboardCount(entry.count)));
      trendChart.innerHTML = monthly.length ? monthly.map(entry => {
        const value = dashboardCount(entry.count);
        const label = escapeHtml(String(entry.label || ""));
        // Chart labels come from the server; counts/heights are sanitized numbers.
        const height = value ? Math.max(5, Math.round(value / max * 100)) : 0;
        return `<div class="dashboard-trend-month" title="${label}: ${value} RSVPs">
          <div class="dashboard-trend-bar-area">
            <span class="dashboard-trend-value">${value}</span>
            <span class="dashboard-trend-bar" style="height:${height}%" aria-hidden="true"></span>
          </div>
          <span class="dashboard-trend-label">${label}</span>
        </div>`;
      }).join("") : '<p class="dashboard-chart-empty">No RSVP activity yet.</p>';
      trendChart.setAttribute("aria-label", monthly.map(entry => `${entry.label}: ${dashboardCount(entry.count)}`).join(", ") || "No monthly RSVP submissions");
    }
    const trendSubtitle = document.getElementById("rsvpTrendSubtitle");
    if (trendSubtitle) trendSubtitle.textContent = data.trend_description || "Monthly submissions";

    const mealChart = document.getElementById("mealPreferenceChart");
    if (mealChart) {
      const meals = Array.isArray(data.meal_preferences) ? data.meal_preferences : [];
      const mealTotal = meals.reduce((sum, entry) => sum + dashboardCount(entry.count), 0);
      mealChart.innerHTML = meals.length ? meals.map(entry => {
        const value = dashboardCount(entry.count);
        const name = escapeHtml(String(entry.name || "Not specified"));
        const width = mealTotal ? Math.min(100, value / mealTotal * 100) : 0;
        return `<div class="dashboard-meal-row">
          <div class="dashboard-meal-label"><span>${name}</span><strong>${value}</strong></div>
          <div class="dashboard-meal-track"><span class="dashboard-meal-fill" style="width:${width}%"></span></div>
        </div>`;
      }).join("") : '<p class="dashboard-chart-empty">No attending guest meal preferences yet.</p>';
    }
  }

  // DELETE RSVP: separate admin-only feature; existing RSVP and export logic remains intact.
  const deleteRsvpDialog = document.getElementById("deleteRsvpDialog");
  const deleteRsvpForm = document.getElementById("deleteRsvpForm");
  const deleteRsvpPassword = document.getElementById("deleteRsvpPassword");
  const deleteRsvpTarget = document.getElementById("deleteRsvpTarget");
  const deleteRsvpError = document.getElementById("deleteRsvpError");
  const confirmDeleteRsvp = document.getElementById("confirmDeleteRsvp");
  const cancelDeleteRsvp = document.getElementById("cancelDeleteRsvp");
  let pendingDeleteRsvpId = null;

  if (rsvpTableBody && deleteRsvpDialog) {
    rsvpTableBody.addEventListener("click", (event) => {
      const button = event.target.closest(".delete-rsvp-btn");
      if (!button || !rsvpTableBody.contains(button)) return;

      pendingDeleteRsvpId = button.dataset.rsvpId;
      deleteRsvpTarget.textContent = `Guest: ${button.dataset.guestName}`;
      deleteRsvpError.textContent = "";
      deleteRsvpForm.reset();
      deleteRsvpDialog.showModal();
      deleteRsvpPassword.focus();
    });

    // Keep Escape from also closing the entire admin panel.
    deleteRsvpDialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") event.stopPropagation();
    });

    deleteRsvpDialog.addEventListener("close", () => {
      pendingDeleteRsvpId = null;
      deleteRsvpForm.reset();
      deleteRsvpError.textContent = "";
    });
  }

  if (cancelDeleteRsvp) {
    cancelDeleteRsvp.addEventListener("click", () => deleteRsvpDialog.close());
  }

  if (deleteRsvpForm) {
    deleteRsvpForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!pendingDeleteRsvpId) return;

      const id = pendingDeleteRsvpId;
      const token = localStorage.getItem("adminToken");
      deleteRsvpError.textContent = "";
      confirmDeleteRsvp.disabled = true;
      cancelDeleteRsvp.disabled = true;

      try {
        const response = await fetch("/api/delete-rsvp", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token || ""}`
          },
          body: JSON.stringify({ id, password: deleteRsvpPassword.value })
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Could not delete RSVP.");
        }

        deleteRsvpDialog.close();
        await loadAdminData();
        showMessage("RSVP deleted successfully.", "success");
      } catch (error) {
        console.error("RSVP deletion error:", error);
        deleteRsvpError.textContent = error.message || "Deletion failed. Please try again.";
      } finally {
        confirmDeleteRsvp.disabled = false;
        cancelDeleteRsvp.disabled = false;
      }
    });
  }

  // Pagination applies to the filtered guest list, not to statistics or exports.
  if (rsvpSearchInput) {
    rsvpSearchInput.addEventListener("input", () => {
      rsvpCurrentPage = 1;
      updateRSVPTable(adminAllRsvps);
    });
  }
  if (rsvpPageSizeSelect) {
    rsvpPageSizeSelect.addEventListener("change", () => {
      rsvpPageSize = Number(rsvpPageSizeSelect.value) || 10;
      rsvpCurrentPage = 1;
      updateRSVPTable(adminAllRsvps);
    });
  }
  if (rsvpPrevPage) {
    rsvpPrevPage.addEventListener("click", () => {
      if (rsvpCurrentPage <= 1) return;
      rsvpCurrentPage--;
      updateRSVPTable(adminAllRsvps);
    });
  }
  if (rsvpNextPage) {
    rsvpNextPage.addEventListener("click", () => {
      rsvpCurrentPage++;
      updateRSVPTable(adminAllRsvps);
    });
  }

  function renderRSVPPagination(total, pageCount, startIndex, endIndex) {
    if (!rsvpPagination) return;
    rsvpPagination.hidden = total === 0;
    if (total === 0) return;

    if (rsvpPageRange) {
      rsvpPageRange.textContent = `Showing ${startIndex + 1}–${endIndex} of ${total} matching RSVPs`;
    }
    if (rsvpPrevPage) rsvpPrevPage.disabled = rsvpCurrentPage === 1;
    if (rsvpNextPage) rsvpNextPage.disabled = rsvpCurrentPage === pageCount;
    if (!rsvpPageNumbers) return;

    rsvpPageNumbers.replaceChildren();
    // Show nearby page numbers plus first/last for long guest lists.
    const pages = new Set([1, pageCount]);
    for (let page = Math.max(1, rsvpCurrentPage - 1);
      page <= Math.min(pageCount, rsvpCurrentPage + 1); page++) {
      pages.add(page);
    }
    let lastPage = 0;
    [...pages].sort((a, b) => a - b).forEach((page) => {
      if (lastPage && page > lastPage + 1) {
        const dots = document.createElement("span");
        dots.className = "dashboard-page-ellipsis";
        dots.textContent = "…";
        dots.setAttribute("aria-hidden", "true");
        rsvpPageNumbers.appendChild(dots);
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dashboard-page-number";
      button.textContent = String(page);
      button.setAttribute("aria-label", `Page ${page}`);
      if (page === rsvpCurrentPage) {
        button.classList.add("is-current");
        button.setAttribute("aria-current", "page");
      }
      button.addEventListener("click", () => {
        if (rsvpCurrentPage === page) return;
        rsvpCurrentPage = page;
        updateRSVPTable(adminAllRsvps);
      });
      rsvpPageNumbers.appendChild(button);
      lastPage = page;
    });
  }

  function updateRSVPTable(rsvps) {
    if (!rsvpTableBody) return;

    const all = Array.isArray(rsvps) ? rsvps : [];
    const query = (rsvpSearchInput?.value || "").trim().toLocaleLowerCase();
    const filtered = query ? all.filter(rsvp => [
      rsvp.guest_name, rsvp.attendance, rsvp.meal_preference, rsvp.message
    ].some(field => String(field || "").toLocaleLowerCase().includes(query))) : all;

    const pageCount = Math.max(1, Math.ceil(filtered.length / rsvpPageSize));
    rsvpCurrentPage = Math.max(1, Math.min(rsvpCurrentPage, pageCount));
    const startIndex = (rsvpCurrentPage - 1) * rsvpPageSize;
    const endIndex = Math.min(startIndex + rsvpPageSize, filtered.length);
    const visible = filtered.slice(startIndex, endIndex);

    if (rsvpVisibleCount) {
      rsvpVisibleCount.textContent = query
        ? `${filtered.length} matching of ${all.length} total RSVPs`
        : `${all.length} RSVP entries`;
    }
    rsvpTableBody.innerHTML = "";
    renderRSVPPagination(filtered.length, pageCount, startIndex, endIndex);

    if (!filtered.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.className = "dashboard-empty-row";
      cell.textContent = query ? "No RSVPs match your search." : "No RSVPs received yet.";
      row.appendChild(cell);
      rsvpTableBody.appendChild(row);
      return;
    }

    visible.forEach((rsvp) => {
      const row = document.createElement("tr");
      const submitted = rsvp.submission_date ? new Date(rsvp.submission_date) : null;
      const date = submitted && !Number.isNaN(submitted.getTime())
        ? submitted.toLocaleDateString() : "-";
      row.innerHTML = `
        <td>${escapeHtml(rsvp.guest_name || "")}</td>
        <td>${escapeHtml(rsvp.attendance || "")}</td>
        <td>${escapeHtml(rsvp.meal_preference || "-")}</td>
        <td>${escapeHtml(rsvp.message || "-")}</td>
        <td>${escapeHtml(date)}</td>
      `;
      // Preserve the existing admin delete flow: ID, guest name, and click handler.
      const actionCell = document.createElement("td");
      if (rsvp.id !== null && rsvp.id !== undefined) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-rsvp-btn";
        deleteButton.dataset.rsvpId = String(rsvp.id);
        deleteButton.dataset.guestName = rsvp.guest_name || "this guest";
        deleteButton.innerHTML = '<i class="fas fa-trash-alt" aria-hidden="true"></i> Delete';
        deleteButton.setAttribute("aria-label", `Delete RSVP for ${rsvp.guest_name || "guest"}`);
        actionCell.appendChild(deleteButton);
      }
      row.appendChild(actionCell);
      rsvpTableBody.appendChild(row);
    });
  }

  // Also add this escapeHtml function if not already defined
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // Close admin panel when clicking outside
  if (adminPanel) {
    adminPanel.addEventListener("click", function (e) {
      if (e.target === adminPanel) {
        adminPanel.style.display = "none";
      }
    });
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeLightbox();
      if (adminPanel && adminPanel.style.display === "block") {
        adminPanel.style.display = "none";
      }
    }
  });

  // FAQ Question
  function initFAQ() {
    document.querySelectorAll(".faq-question").forEach((question) => {
      question.addEventListener("click", function () {
        const item = this.parentElement;

        document.querySelectorAll(".faq-item").forEach((other) => {
          if (other !== item) {
            other.classList.remove("active");
          }
        });

        item.classList.toggle("active");
      });
    });
  }
  let allMessages = [];
  let visibleMessages = 20;
  async function loadMessages() {
    const messagesGrid = document.getElementById("messagesGrid");
    const loadMoreBtn = document.getElementById("loadMoreMessagesBtn");

    if (!messagesGrid) return;

    try {
      const response = await fetch("/api/messages");
      const data = await response.json();

      allMessages = data;

      const messagesCount = document.getElementById("messagesCount");

      if (messagesCount) {
        messagesCount.textContent = allMessages.length;
      }

      renderMessages();

      if (loadMoreBtn) {
        loadMoreBtn.style.display =
          visibleMessages < allMessages.length ? "inline-flex" : "none";
      }

    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  }
  function renderMessages() {
    const messagesGrid = document.getElementById("messagesGrid");
    const loadMoreBtn = document.getElementById("loadMoreMessagesBtn");

    if (!messagesGrid) return;

    messagesGrid.innerHTML = "";

    allMessages
      .slice(0, visibleMessages)
      .forEach((msg) => {
        addMessageToGrid(msg);
      });

    if (loadMoreBtn) {
      loadMoreBtn.style.display =
        visibleMessages < allMessages.length ? "inline-flex" : "none";
    }
  }

  function timeAgo(dateString) {
    const now = new Date();
    const past = new Date(dateString);
    const diff = Math.floor((now - past) / 1000);

    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + " min ago";
    if (diff < 86400) return Math.floor(diff / 3600) + " hrs ago";
    if (diff < 604800) return Math.floor(diff / 86400) + " days ago";

    return past.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function addMessageToGrid(message) {
    const messagesGrid = document.getElementById("messagesGrid");
    if (!messagesGrid) return;

    const messageCard = document.createElement("div");
    messageCard.className = "message-card";

    const shortDate = timeAgo(message.date);

    const fullDate = new Date(message.date).toLocaleString("en-PH", {
      timeZone: "Asia/Manila",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    messageCard.innerHTML = `
      <div class="message-header">
    
        <div class="message-avatar">
          ${escapeHtml(message.name)
            .split(" ")
            .map(word => word[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </div>
    
        <div class="message-author">
          <h4>${escapeHtml(message.name)}</h4>
    
          <div class="message-meta">
            <span class="message-relation">
              ${escapeHtml(message.relationship || "Guest")}
            </span>
    
            <span class="message-date">
              ${new Date(message.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              })}
              •
              ${new Date(message.date).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit"
              })}
            </span>
          </div>
        </div>
    
      </div>
    
      <div class="message-content">
        <p>${escapeHtml(message.content)}</p>
      </div>
    `;

    messagesGrid.insertBefore(messageCard, messagesGrid.firstChild);

  }

  // Message Form
  function initMessageForm() {
    const messageForm = document.getElementById("messageForm");

    if (!messageForm) return;

    messageForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name = document.getElementById("messageName").value.trim();
      const relationship = document.getElementById("messageRelation").value;
      const content = document.getElementById("messageContent").value.trim();

      if (!name || !relationship || !content) {
        showToast("Please fill in all fields before sharing your message.", "error");
        return;
      }

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Posting...';

      try {
        const response = await fetch("/api/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            relationship,
            content
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to post message");
        }

        showToast("Thank you for your message! Your love has been shared.", "success");
        this.reset();
        await loadMessages();

      } catch (error) {
        console.error("Message post error:", error);
        showToast("Message not posted. Please check your API or Supabase table.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // Add home link functionality - this handles the scrolling
  document.querySelectorAll('a[href="#home"]').forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

      // Close mobile menu if open (optional - add this to the existing handler)
      const navMenu = document.getElementById("navMenu");
      const navToggle = document.getElementById("navToggle");
      if (navMenu && navMenu.classList.contains("active")) {
        navMenu.classList.remove("active");
        if (navToggle) {
          navToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
      }
    });
  });

  // No separate nav-brand click handler needed!
  // Initialize FAQ and Message Form
  initFAQ();
  initMessageForm();
  loadMessages();

  const loadMoreMessagesBtn =
    document.getElementById("loadMoreMessagesBtn");

  if (loadMoreMessagesBtn) {
    loadMoreMessagesBtn.addEventListener("click", function () {
      visibleMessages += 20;
      renderMessages();
    });
  }

  setInterval(() => {
    loadMessages();
  }, 60000);

  // Enhanced scroll animations for cards
  const enhancedObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
        }
      });
    },
    {
      threshold: 0.1
    }
  );

  document
    .querySelectorAll(".detail-card, .sponsor-card, .message-card")
    .forEach((card) => {
      enhancedObserver.observe(card);
    });

  // Initialize story timeline animations
  function initStoryTimeline() {
    const timelineItems = document.querySelectorAll(".timeline-item");

    const timelineObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
          }
        });
      },
      {
        threshold: 0.3
      }
    );

    timelineItems.forEach((item, index) => {
      item.style.opacity = "0";
      item.style.transform = "translateY(30px)";
      item.style.transition = `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${
        index * 0.2
      }s`;
      timelineObserver.observe(item);
    });
  }

  initStoryTimeline();

  function initParallax() {
    window.addEventListener("scroll", () => {
      const scrolled = window.pageYOffset;
      const hero = document.querySelector(".hero");
      const countdown = document.querySelector(".countdown-section");

      if (hero) {
        hero.style.backgroundPosition = `center ${scrolled * 0.5}px`;
      }

      if (countdown) {
        countdown.style.backgroundPositionY = `${scrolled * 0.3}px`;
      }
    });
  }

  initParallax();

  // Floating elements
  function createFloatingElements() {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const floatingElements = document.createElement("div");
    floatingElements.className = "floating-elements";

    for (let i = 0; i < 4; i++) {
      const element = document.createElement("div");
      element.className = "floating-element";
      element.innerHTML = "❖";
      element.style.fontSize = `${Math.random() * 2 + 1}rem`;
      element.style.color = `rgba(212, 175, 55, ${Math.random() * 0.3 + 0.1})`;
      floatingElements.appendChild(element);
    }

    hero.appendChild(floatingElements);
  }

  createFloatingElements();

  // Simple Background Slider with Door Animation
  function initBackgroundSlider() {
    const bgSlides = document.querySelectorAll(".bg-slide");
    const leftDoor = document.querySelector(".door.left");
    const rightDoor = document.querySelector(".door.right");
    let currentBg = 0;
    let autoSlideInterval;
    let animationStarted = false;

    function openDoors() {
      if (animationStarted) return;
      animationStarted = true;

      // Start door opening animation
      setTimeout(() => {
        if (leftDoor) leftDoor.classList.add("open-left");
        if (rightDoor) rightDoor.classList.add("open-right");

        // Start background slideshow after doors open
        setTimeout(() => {
          startAutoSlide();
        }, 800);
      }, 500);
    }

    function updateBackground() {
      bgSlides.forEach((slide, index) => {
        slide.classList.remove("active");
        if (index === currentBg) {
          slide.classList.add("active");
        }
      });
    }

    function nextBackground() {
      currentBg = (currentBg + 1) % bgSlides.length;
      updateBackground();
    }

    function startAutoSlide() {
      autoSlideInterval = setInterval(nextBackground, 5000); // Change every 5 seconds
    }

    // Initialize
    if (bgSlides.length > 0) {
      // Preload images for smooth transition
      const images = [
        "/images/ONE.jpg",
        "/images/TWO.jpg",
        "/images/THREE.jpeg"
      ];

      let loadedImages = 0;
      let allImagesLoaded = false;

      images.forEach((src) => {
        const img = new Image();
        img.onload = () => {
          loadedImages++;
          if (loadedImages === images.length) {
            allImagesLoaded = true;
            // Start animation when all images are loaded
            setTimeout(openDoors, 300);
          }
        };
        img.onerror = () => {
          loadedImages++;
          console.warn(`Failed to load image: ${src}`);
          if (loadedImages === images.length && !allImagesLoaded) {
            // Still start animation even if some images fail
            setTimeout(openDoors, 300);
          }
        };
        img.src = src;
      });

      // Fallback: start animation after 3 seconds even if images not loaded
      setTimeout(() => {
        if (!animationStarted) {
          openDoors();
        }
      }, 3000);

      updateBackground();
    }
  }

  document.addEventListener("click", async function (e) {
    const button = e.target.closest(".copy-btn");
    if (!button) return;

    e.preventDefault();

    const textToCopy =
      button.getAttribute("data-copy-text") ||
      document
        .getElementById(button.getAttribute("data-copy"))
        ?.textContent.trim();

    if (!textToCopy) {
      alert("No address found to copy.");
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = textToCopy;
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.focus();
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }

      const originalText = button.innerHTML;
      button.innerHTML = '<i class="fas fa-check"></i> Copied!';
      button.style.background = "linear-gradient(135deg, #28a745, #1e7e34)";
      button.style.color = "white";

      setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = "";
        button.style.color = "";
      }, 2000);
    } catch (err) {
      alert("Please copy manually: " + textToCopy);
    }
  });

  // ========== GIFT GRID TOGGLE FUNCTIONALITY ==========
  const toggleBtn = document.getElementById("toggleGiftGridBtn");
  const giftGridWrapper = document.getElementById("giftGridWrapper");
  const giftGrid = document.getElementById("giftGrid");
  const emptyMessage = document.getElementById("emptyGiftMessage");

  let toggleIcon = null;
  let toggleText = null;

  if (toggleBtn) {
    toggleIcon = toggleBtn.querySelector("i");
    toggleText = toggleBtn.querySelector("span");
  }

  // Load saved preference from localStorage
  function loadGridPreference() {
      const savedState = localStorage.getItem("giftGridHidden");
      const isHidden = savedState === null ? true : savedState === "true";

      if (isHidden) {
        if (giftGridWrapper) giftGridWrapper.style.display = "none";
        if (emptyMessage) emptyMessage.style.display = "block";

        if (toggleIcon) {
          toggleIcon.className = "fas fa-eye";
        }

        if (toggleText) {
          toggleText.textContent = "Show Gift Registry";
        }
      } else {
        if (giftGridWrapper) giftGridWrapper.style.display = "block";
        if (emptyMessage) emptyMessage.style.display = "none";

        if (toggleIcon) {
          toggleIcon.className = "fas fa-eye-slash";
        }

        if (toggleText) {
          toggleText.textContent = "Hide Gift Registry";
        }
      }
    }

  // Toggle grid visibility with animation
  function toggleGiftGrid() {
    const savedState = localStorage.getItem("giftGridHidden");
    const isHidden = savedState === null || savedState === "true";

    if (isHidden) {
      // Show grid
      if (giftGridWrapper) {
        giftGridWrapper.style.display = "block";
        // Add animation class to cards
        const cards = document.querySelectorAll(".gift-card");
        cards.forEach((card, index) => {
          card.style.animation = "none";
          setTimeout(() => {
            card.style.animation = "cardFadeIn 0.6s ease forwards";
          }, 10);
        });
      }
      if (emptyMessage) emptyMessage.style.display = "none";
      if (toggleIcon) toggleIcon.className = "fas fa-eye-slash";
      if (toggleText) toggleText.textContent = "Hide Gift Registry";
      localStorage.setItem("giftGridHidden", "false");
    } else {
      // Hide grid
      if (giftGridWrapper) {
        giftGridWrapper.style.display = "none";
      }
      if (emptyMessage) emptyMessage.style.display = "block";
      if (toggleIcon) toggleIcon.className = "fas fa-eye";
      if (toggleText) toggleText.textContent = "Show Gift Registry";
      localStorage.setItem("giftGridHidden", "true");
    }

    // Add button click animation
    toggleBtn.style.transform = "scale(0.98)";
    setTimeout(() => {
      toggleBtn.style.transform = "";
    }, 150);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", toggleGiftGrid);
    loadGridPreference();
  }
  initVideoParallax();
  startWeatherRefresh();
  console.log("Wedding RSVP App initialized");

  // Secret: Tap the S&J logo 3 times quickly to access admin panel
  let tapCount = 0;
  let tapTimer;

  const secretLogo = document.querySelector('.nav-monogram-img');
  if (secretLogo) {
    secretLogo.addEventListener('click', function(e) {
      e.stopPropagation();
      tapCount++;

      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => {
        tapCount = 0;
      }, 800); // Reset after 800ms

      if (tapCount >= 3) {
        const adminPanel = document.getElementById('adminPanel');
        if (adminPanel) {
          showAdminPanel();
          showToast('🔓 Admin Access Granted', 'success');
        }
        tapCount = 0;
      }
    });
  }
});
