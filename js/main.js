// This ensures all the HTML is loaded before the script runs.
document.addEventListener('DOMContentLoaded', () => {
    // ========================================
    // 1. Dark/Light Mode Toggle
    // ========================================
    const modeToggleBtn = document.getElementById('mode-toggle');
    const body = document.body;
    const localStorageKey = 'dark-mode-enabled';

    // This function toggles the 'dark-mode' class on the body and saves the preference to localStorage.
    function toggleDarkMode() {
        body.classList.toggle('dark-mode');
        const isEnabled = body.classList.contains('dark-mode');
        localStorage.setItem(localStorageKey, isEnabled);
    }

    // On page load, it checks for a saved preference.
    // If no preference is saved, 'isDarkModeEnabled' will be false, and the light mode (default) will be applied.
    const isDarkModeEnabled = localStorage.getItem(localStorageKey) === 'true';
    if (isDarkModeEnabled) {
        body.classList.add('dark-mode');
    }

    // The single mode toggle button listens for a click to run the toggleDarkMode function.
    if (modeToggleBtn) {
        modeToggleBtn.addEventListener('click', toggleDarkMode);
    }

    // ========================================
    // 2. Hamburger Menu for Mobile
    // ========================================
    const menuToggle = document.getElementById('menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    // This checks if both the hamburger menu and main navigation exist
    // and adds a click event listener to toggle the 'active' class on both elements.
    // The CSS file (main.css from the previous response) handles the visual
    // changes for these classes on small screens.
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            mainNav.classList.toggle('active');
        });
    }

    // This ensures that when a user clicks a link in the mobile nav,
    // the menu automatically closes for a better user experience.
    if (mainNav) {
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                mainNav.classList.remove('active');
            });
        });
    }

    // Fix: Close mobile nav when the window is resized to desktop size
    window.addEventListener('resize', () => {
        if (window.innerWidth > 992 && mainNav.classList.contains('active')) {
            mainNav.classList.remove('active');
            menuToggle.classList.remove('active');
        }
    });

    // ========================================
    // 3. Dynamic Content Loading
    // ========================================
    const featuredMembersContainer = document.querySelector('.partners-grid');
    const newsCarousel = document.querySelector('.news-carousel-inner');
    const weatherWidget = document.querySelector('.weather-widget');
    const carouselPagination = document.querySelector('.carousel-pagination');

    // Function to render featured members from a fetched data file
    function renderFeaturedMembers() {
        if (!featuredMembersContainer) return; // This line is the crucial fix!

        fetch('../data/members.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(membersData => {
                // Filter for only 'Gold' members first
                const goldMembers = membersData.filter(member => member.membership_level === 'Gold');
                // Then, randomly sort and take the first 3
                const featuredMembers = goldMembers.sort(() => 0.5 - Math.random()).slice(0, 3);

                featuredMembers.forEach(member => {
                    const memberCard = document.createElement('div');
                    memberCard.classList.add('partner-card');

                    const logoPath = `../${member.logo}`;

                    memberCard.innerHTML = `
                        <div class="card-header">
                            <img src="${logoPath}" alt="${member.name} Logo" class="partner-logo">
                            <div class="partner-info">
                                <h4>${member.name}</h4>
                                <span class="partner-type">${member.type}</span>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="ratings">
                                ${'<i class="fa fa-star"></i>'.repeat(member.ratings)}
                            </div>
                            <span class="membership-level">Level: ${member.membership_level}</span>
                        </div>
                    `;
                    featuredMembersContainer.appendChild(memberCard);
                });
            })
            .catch(error => {
                console.error('Error fetching members data:', error);
                featuredMembersContainer.innerHTML = `<p class="error-message">Failed to load members data.</p>`;
            });
    }

    // Function to render news carousel items from a fetched data file
    function renderNewsCarousel() {
        if (!newsCarousel) return;

        fetch('../data/news&updates.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(newsData => {
                // Filter for 'High' priority and then sort by date
                const highPriorityNews = newsData.filter(news => news.priority === 'High');
                const sortedNews = highPriorityNews.sort((a, b) => new Date(b.date) - new Date(a.date));
                const recentNews = sortedNews.slice(0, 3); // Get only the 3 most recent, high-priority news

                recentNews.forEach((news, index) => {
                    const newsItem = document.createElement('div');
                    newsItem.classList.add('news-item', 'carousel-item');

                    const imagePath = `../${news.image}`;

                    newsItem.innerHTML = `
                        <img src="${imagePath}" alt="${news.title}">
                        <div class="news-content">
                            <h4>${news.title}</h4>
                            <a href="news.html?id=${news.id}" class="read-more-btn">Read More</a>
                        </div>
                    `;
                    newsCarousel.appendChild(newsItem);

                    // Create pagination dot
                    const dot = document.createElement('span');
                    dot.classList.add('carousel-dot');
                    dot.addEventListener('click', () => {
                        newsCarousel.scrollTo({
                            left: index * newsCarousel.offsetWidth,
                            behavior: 'smooth'
                        });
                        updatePaginationDots(index);
                    });
                    carouselPagination.appendChild(dot);
                });

                let currentIndex = 0;
                const items = document.querySelectorAll('.carousel-item');

                function updatePaginationDots(index) {
                    const dots = document.querySelectorAll('.carousel-dot');
                    dots.forEach(dot => dot.classList.remove('active'));
                    if (dots[index]) {
                        dots[index].classList.add('active');
                    }
                }

                function showNextSlide() {
                    currentIndex = (currentIndex + 1) % items.length;
                    newsCarousel.scrollTo({
                        left: currentIndex * items[0].offsetWidth,
                        behavior: 'smooth'
                    });
                    updatePaginationDots(currentIndex);
                }

                if (items.length > 0) {
                    updatePaginationDots(currentIndex); // Set initial active dot
                    setInterval(showNextSlide, 5000); // Auto-slide every 5 seconds
                }
            })
            .catch(error => {
                console.error('Error fetching news data:', error);
                newsCarousel.innerHTML = `<p class="error-message">Failed to load news data.</p>`;
            });
    }

    // Function to render a dynamic weather widget with a 3-day forecast
    function renderWeatherWidget() {
        if (!weatherWidget) return;

        const apiKey = 'c8d5db76fb55df0628b2ea568d5d200b';
        const city = 'Bungoma';
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city},KE&appid=${apiKey}&units=metric`;

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Weather data not available.');
                }
                return response.json();
            })
            .then(data => {
                const forecastList = data.list;
                const dailyForecasts = [];
                const seenDates = new Set();

                for (let i = 0; i < forecastList.length; i++) {
                    const forecast = forecastList[i];
                    const date = new Date(forecast.dt * 1000);
                    const dateString = date.toISOString().split('T')[0];

                    if (dailyForecasts.length < 3 && !seenDates.has(dateString)) {
                        dailyForecasts.push(forecast);
                        seenDates.add(dateString);
                    }
                }

                if (dailyForecasts.length > 0) {
                    let weatherHtml = '<div class="weather-forecast-grid">';

                    dailyForecasts.forEach((forecast, index) => {
                        const date = new Date(forecast.dt * 1000);
                        const dayName = (index === 0) ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'long' });
                        const temp = Math.round(forecast.main.temp);
                        const description = forecast.weather[0].description;
                        const iconCode = forecast.weather[0].icon;
                        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}.png`;
                        const cardClass = (index === 0) ? 'today-card' : 'forecast-card';

                        weatherHtml += `
                            <div class="forecast-day ${cardClass}">
                                <h4>${dayName}</h4>
                                <img src="${iconUrl}" alt="${description}" class="weather-icon">
                                <p class="weather-temp">${temp}°C</p>
                                <p class="weather-desc">${description}</p>
                            </div>
                        `;
                    });

                    weatherHtml += '</div>';
                    weatherWidget.innerHTML = weatherHtml;
                } else {
                    weatherWidget.innerHTML = `<h3>Weather in ${city}</h3><p class="error-message">Failed to load weather data.</p>`;
                }
            })
            .catch(error => {
                console.error('Error fetching weather data:', error);
                weatherWidget.innerHTML = `<h3>Weather in ${city}</h3><p class="error-message">Failed to load weather data.</p>`;
            });
    }

    // ========================================
    // 4. Hero Slider Functionality
    // ========================================
    function setupHeroSlider() {
        const heroSlides = document.querySelectorAll('.hero-slide');
        const heroDotsContainer = document.querySelector('.hero-dots');

        if (!heroSlides.length || !heroDotsContainer) {
            return;
        }

        let currentSlide = 0;

        // Create pagination dots dynamically
        heroSlides.forEach((_, index) => {
            const dot = document.createElement('span');
            dot.classList.add('hero-dot');
            if (index === 0) {
                dot.classList.add('active');
            }
            dot.addEventListener('click', () => {
                showSlide(index);
            });
            heroDotsContainer.appendChild(dot);
        });

        const heroDots = document.querySelectorAll('.hero-dot');

        function showSlide(index) {
            // Hide all slides and remove active class from dots
            heroSlides.forEach(slide => {
                slide.classList.remove('active');
            });
            heroDots.forEach(dot => {
                dot.classList.remove('active');
            });

            // Show the selected slide and activate its dot
            heroSlides[index].classList.add('active');
            heroDots[index].classList.add('active');
            currentSlide = index;
        }

        function nextSlide() {
            currentSlide = (currentSlide + 1) % heroSlides.length;
            showSlide(currentSlide);
        }

        // Auto-slide every 7 seconds
        setInterval(nextSlide, 7000);
    }

    // ========================================
    // 5. Footer Year and Last Modified Date
    // ========================================
    const currentYearSpan = document.getElementById('current-year');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    const lastModifiedSpan = document.getElementById('last-modified');
    if (lastModifiedSpan) {
        lastModifiedSpan.textContent = document.lastModified;
    }

    // Initialize all sections
    renderFeaturedMembers();
    renderNewsCarousel();
    renderWeatherWidget();
    setupHeroSlider();
});