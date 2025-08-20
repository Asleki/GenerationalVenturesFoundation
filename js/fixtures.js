document.addEventListener("DOMContentLoaded", () => {
    const fixturesTableBody = document.getElementById("fixtures-table-body");
    const loadingState = document.querySelector(".loading-state");
    const errorState = document.querySelector(".error-state");
    const fixturesTable = document.getElementById("fixtures-table");

    async function fetchAllFixtures() {
        try {
            const [fixturesResponse, teamsResponse, tournamentsResponse] = await Promise.all([
                fetch('data/fixtures.json'),
                fetch('data/teams.json'),
                fetch('data/tournaments.json')
            ]);

            const fixtures = await fixturesResponse.json();
            const teams = await teamsResponse.json();
            const tournaments = await tournamentsResponse.json();

            loadingState.classList.add("hidden");

            if (fixtures.length > 0) {
                fixturesTable.classList.remove("hidden");
                renderFixturesTable(fixtures, teams, tournaments);
            } else {
                errorState.textContent = "No fixtures found.";
                errorState.classList.remove("hidden");
            }

        } catch (error) {
            console.error("Error fetching fixtures:", error);
            loadingState.classList.add("hidden");
            errorState.classList.remove("hidden");
        }
    }

    function renderFixturesTable(fixtures, allTeams, allTournaments) {
        fixturesTableBody.innerHTML = '';
        fixtures.forEach(fixture => {
            const homeTeam = allTeams.find(t => t.id === fixture.home_team_id);
            const awayTeam = allTeams.find(t => t.id === fixture.away_team_id);
            const tournament = allTournaments.find(t => t.id === fixture.tournament_id);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${fixture.date}</td>
                <td>${fixture.time || 'N/A'}</td>
                <td><a href="teams-detail.html?id=${homeTeam.id}">${homeTeam.name}</a></td>
                <td><a href="teams-detail.html?id=${awayTeam.id}">${awayTeam.name}</a></td>
                <td>${fixture.location}</td>
                <td>${tournament ? tournament.name : 'N/A'}</td>
            `;
            fixturesTableBody.appendChild(row);
        });
    }

    fetchAllFixtures();
});