document.addEventListener("DOMContentLoaded", () => {
    const teamsContainer = document.getElementById("teams-container");
    const loadMoreBtn = document.getElementById("load-more-btn");
    const teamCountElement = document.getElementById("team-count");
    const sortBySelect = document.getElementById("sort-by");
    const viewModeSelect = document.getElementById("view-mode");
    const teamSearchInput = document.getElementById("team-search");
    const suggestionsList = document.getElementById("suggestions-list");

    let allTeams = [];
    let displayedTeamsCount = 0;
    const teamsPerPage = 6;

    // Fetch team data from the JSON file
    async function fetchTeams() {
        try {
            const response = await fetch('data/teams.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            allTeams = await response.json();
            console.log("Fetched Teams:", allTeams); // Log the fetched data for debugging
            return allTeams;
        } catch (error) {
            console.error("Could not fetch teams data:", error);
            return [];
        }
    }

    // Render team cards
    function renderTeams(teams) {
        teamsContainer.innerHTML = '';
        teams.forEach(team => {
            const teamCard = document.createElement("div");
            teamCard.classList.add("team-card");
            teamCard.setAttribute("data-team-id", team.id);

            const ratingStars = generateRatingStars(team.team_rating);

            teamCard.innerHTML = `
                <img src="${team.logo}" alt="${team.name} Logo" class="team-card-image">
                <div class="team-card-content">
                    <h3>${team.name}</h3>
                    <p>${team.city}</p>
                    <div class="team-rating">
                        ${ratingStars}
                    </div>
                    <a href="teams-detail.html?id=${team.id}" class="view-team-btn">View Full Data</a>
                </div>
            `;
            teamsContainer.appendChild(teamCard);
        });
        updateTeamCount();
        updateLoadMoreButton();
    }

    // Generate star icons for rating
    function generateRatingStars(rating) {
        let stars = '';
        const roundedRating = Math.round(rating / 20); // Assuming rating is out of 100, scale to 5 stars
        for (let i = 0; i < 5; i++) {
            if (i < roundedRating) {
                stars += '<i class="fa-solid fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    // Update the team count and load more button visibility
    function updateTeamCount() {
        teamCountElement.textContent = `Showing ${displayedTeamsCount} of ${allTeams.length} teams`;
    }

    function updateLoadMoreButton() {
        if (displayedTeamsCount < allTeams.length) {
            loadMoreBtn.classList.remove("hidden");
        } else {
            loadMoreBtn.classList.add("hidden");
        }
    }

    // Filter, sort, and render teams
    function filterAndRenderTeams() {
        const searchTerm = teamSearchInput.value.toLowerCase();
        const sortedTeams = [...allTeams];

        // Filter based on search term
        const filteredTeams = sortedTeams.filter(team =>
            team.name.toLowerCase().includes(searchTerm)
        );

        // Sort based on selection
        const sortValue = sortBySelect.value;
        if (sortValue === "name") {
            filteredTeams.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortValue === "rating") {
            filteredTeams.sort((a, b) => b.team_rating - a.team_rating);
        } else if (sortValue === "wins") {
            filteredTeams.sort((a, b) => b.wins - a.wins);
        } else if (sortValue === "goals") {
            filteredTeams.sort((a, b) => b.goals_scored - a.goals_scored);
        }

        displayedTeamsCount = Math.min(filteredTeams.length, teamsPerPage);
        renderTeams(filteredTeams.slice(0, displayedTeamsCount));
    }

    // Load more teams
    loadMoreBtn.addEventListener("click", () => {
        const nextBatch = allTeams.slice(displayedTeamsCount, displayedTeamsCount + teamsPerPage);
        displayedTeamsCount += nextBatch.length;
        renderTeams(allTeams.slice(0, displayedTeamsCount));
    });

    // Handle view mode change (grid/list)
    viewModeSelect.addEventListener("change", (event) => {
        const mode = event.target.value;
        if (mode === "grid") {
            teamsContainer.classList.remove("teams-list-view");
            teamsContainer.classList.add("teams-grid-view");
        } else {
            teamsContainer.classList.remove("teams-grid-view");
            teamsContainer.classList.add("teams-list-view");
        }
    });

    // Handle search suggestions
    teamSearchInput.addEventListener('input', () => {
        const searchTerm = teamSearchInput.value.toLowerCase();
        suggestionsList.innerHTML = '';
        if (searchTerm.length > 0) {
            const matches = allTeams.filter(team => team.name.toLowerCase().includes(searchTerm));
            matches.forEach(team => {
                const li = document.createElement('li');
                li.textContent = team.name;
                li.addEventListener('click', () => {
                    teamSearchInput.value = team.name;
                    suggestionsList.classList.add('hidden');
                    window.location.href = `teams-detail.html?id=${team.id}`;
                });
                suggestionsList.appendChild(li);
            });
            suggestionsList.classList.remove('hidden');
        } else {
            suggestionsList.classList.add('hidden');
        }
    });

    // Handle initial load and filter changes
    fetchTeams().then(() => {
        filterAndRenderTeams();
    });

    sortBySelect.addEventListener("change", filterAndRenderTeams);
    teamSearchInput.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            const searchTerm = teamSearchInput.value.toLowerCase();
            const foundTeam = allTeams.find(team => team.name.toLowerCase() === searchTerm);
            if (foundTeam) {
                window.location.href = `teams-detail.html?id=${foundTeam.id}`;
            }
        }
    });
});