document.addEventListener("DOMContentLoaded", () => {
    const leagueTableBody = document.getElementById("league-table-body");
    const topScorersList = document.getElementById("top-scorers-list");
    const loadingStates = document.querySelectorAll(".loading-state");
    const errorStates = document.querySelectorAll(".error-state");
    const leagueTable = document.getElementById("league-table");
    const topScorersSection = document.querySelector(".top-scorers-section");

    async function fetchDataAndRender() {
        try {
            const [teamsResponse, playersResponse] = await Promise.all([
                fetch('data/teams.json'),
                fetch('data/players.json')
            ]);

            const teams = await teamsResponse.json();
            const players = await playersResponse.json();

            // Hide loading messages and show content containers
            loadingStates.forEach(el => el.classList.add("hidden"));
            leagueTable.classList.remove("hidden");
            topScorersList.classList.remove("hidden");

            renderLeagueTable(teams);
            renderTopScorers(players);

        } catch (error) {
            console.error("Error fetching data:", error);
            loadingStates.forEach(el => el.classList.add("hidden"));
            errorStates.forEach(el => el.classList.remove("hidden"));
        }
    }

    function renderLeagueTable(teams) {
        // Calculate points (3 for win, 1 for draw, 0 for loss)
        const teamsWithPoints = teams.map(team => ({
            ...team,
            points: (team.wins * 3) + (team.draws * 1),
            goal_difference: team.goals_scored - team.goals_conceded
        }));

        // Sort teams based on points, then goal difference, then goals scored
        const sortedTeams = teamsWithPoints.sort((a, b) => {
            if (b.points !== a.points) {
                return b.points - a.points;
            }
            if (b.goal_difference !== a.goal_difference) {
                return b.goal_difference - a.goal_difference;
            }
            return b.goals_scored - a.goals_scored;
        });

        leagueTableBody.innerHTML = '';
        sortedTeams.forEach((team, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><a href="teams-detail.html?id=${team.id}">${team.name}</a></td>
                <td>${team.games_played}</td>
                <td>${team.wins}</td>
                <td>${team.draws}</td>
                <td>${team.losses}</td>
                <td>${team.goals_scored}</td>
                <td>${team.goals_conceded}</td>
                <td>${team.goal_difference}</td>
                <td><strong>${team.points}</strong></td>
            `;
            leagueTableBody.appendChild(row);
        });
    }

    function renderTopScorers(players) {
        // Sort players by goals in descending order
        const sortedPlayers = players.sort((a, b) => b.stats.goals - a.stats.goals);
        const top5Scorers = sortedPlayers.slice(0, 5);

        topScorersList.innerHTML = '';
        top5Scorers.forEach(player => {
            const scorerCard = document.createElement('div');
            scorerCard.classList.add('top-scorer-card');
            scorerCard.innerHTML = `
                <img src="${player.image}" alt="${player.name} Image">
                <div class="scorer-info">
                    <h4>${player.name}</h4>
                    <p class="scorer-team">${player.team_id}</p>
                    <p class="scorer-goals"><strong>${player.stats.goals}</strong> goals</p>
                </div>
            `;
            topScorersList.appendChild(scorerCard);
        });
    }

    fetchDataAndRender();
});