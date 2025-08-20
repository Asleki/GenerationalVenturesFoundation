document.addEventListener("DOMContentLoaded", () => {
    const playersContainer = document.getElementById("player-cards-container");
    const loadingState = document.querySelector(".loading-state");
    const errorState = document.querySelector(".error-state");
    const noResults = document.querySelector(".no-results");
    const teamFilter = document.getElementById("team-filter");
    const positionFilter = document.getElementById("position-filter");
    const playerSearch = document.getElementById("player-search");

    let allPlayers = [];
    let allTeams = [];

    async function fetchAllPlayers() {
        try {
            const [playersResponse, teamsResponse] = await Promise.all([
                fetch('data/players.json'),
                fetch('data/teams.json')
            ]);
            
            allPlayers = await playersResponse.json();
            allTeams = await teamsResponse.json();

            loadingState.classList.add("hidden");
            playersContainer.classList.remove("hidden");

            populateTeamFilter(allTeams);
            renderPlayers(allPlayers);
        } catch (error) {
            console.error("Error fetching data:", error);
            loadingState.classList.add("hidden");
            errorState.classList.remove("hidden");
        }
    }

    function populateTeamFilter(teams) {
        teams.forEach(team => {
            const option = document.createElement('option');
            option.value = team.id;
            option.textContent = team.name;
            teamFilter.appendChild(option);
        });
    }

    function renderPlayers(playersToRender) {
        playersContainer.innerHTML = '';
        if (playersToRender.length === 0) {
            noResults.classList.remove("hidden");
            return;
        }
        noResults.classList.add("hidden");

        playersToRender.forEach(player => {
            const team = allTeams.find(t => t.id === player.team_id);
            const teamName = team ? team.name : 'Unknown Team';
            
            const playerCard = document.createElement('div');
            playerCard.classList.add('player-card');
            playerCard.innerHTML = `
                <div class="player-image-container">
                    <img src="${player.image}" alt="${player.name} Image">
                </div>
                <div class="player-info">
                    <h4>${player.name}</h4>
                    <p class="player-team">${teamName}</p>
                    <p class="player-position">${player.position}</p>
                    <div class="player-stats">
                        <span>Goals: <strong>${player.stats.goals}</strong></span>
                        <span>Assists: <strong>${player.stats.assists}</strong></span>
                    </div>
                </div>
                <div class="player-rating-circle">
                    ${player.rating}
                </div>
                <a href="player-detail.html?id=${player.id}" class="card-link" aria-label="View profile for ${player.name}"></a>
            `;
            playersContainer.appendChild(playerCard);
        });
    }

    function filterAndSearchPlayers() {
        const searchTerm = playerSearch.value.toLowerCase();
        const selectedTeam = teamFilter.value;
        const selectedPosition = positionFilter.value;

        const filteredPlayers = allPlayers.filter(player => {
            const nameMatch = player.name.toLowerCase().includes(searchTerm);
            const teamMatch = !selectedTeam || player.team_id === selectedTeam;
            const positionMatch = !selectedPosition || player.position === selectedPosition;
            return nameMatch && teamMatch && positionMatch;
        });

        renderPlayers(filteredPlayers);
    }

    playerSearch.addEventListener('input', filterAndSearchPlayers);
    teamFilter.addEventListener('change', filterAndSearchPlayers);
    positionFilter.addEventListener('change', filterAndSearchPlayers);

    fetchAllPlayers();
});