document.addEventListener("DOMContentLoaded", () => {
    const teamDetailContainer = document.getElementById("team-detail-container");
    const fixturesSection = document.getElementById("team-fixtures");
    const fixturesTableBody = document.getElementById("fixtures-table-body");
    const loadingFixtures = fixturesSection.querySelector(".loading-fixtures");
    const noFixtures = fixturesSection.querySelector(".no-fixtures");
    const fixturesTable = fixturesSection.querySelector(".fixtures-table");

    // Get the team ID from the URL query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const teamId = urlParams.get('id');

    if (!teamId) {
        teamDetailContainer.innerHTML = '<div class="not-found-state">Team ID not specified.</div>';
        fixturesSection.classList.add("hidden");
        return;
    }

    async function fetchData() {
        try {
            const [teamsResponse, fixturesResponse, tournamentsResponse] = await Promise.all([
                fetch('data/teams.json'),
                fetch('data/fixtures.json'),
                fetch('data/tournaments.json')
            ]);

            const teams = await teamsResponse.json();
            const fixtures = await fixturesResponse.json();
            const tournaments = await tournamentsResponse.json();

            const team = teams.find(t => t.id === teamId);

            if (team) {
                renderTeamDetails(team);
                renderFixtures(team.id, fixtures, teams, tournaments);
            } else {
                teamDetailContainer.innerHTML = '<div class="not-found-state">Team not found.</div>';
                fixturesSection.classList.add("hidden");
            }
        } catch (error) {
            console.error("Could not fetch data:", error);
            teamDetailContainer.innerHTML = '<div class="not-found-state">Error loading team data.</div>';
            fixturesSection.classList.add("hidden");
        }
    }

    // Render team details on the page
    function renderTeamDetails(team) {
        const ratingStars = generateRatingStars(team.team_rating);

        const officialsList = team.officials.map(official => 
            `<li><strong>${official.role}:</strong> ${official.name}</li>`
        ).join('');

        const physiosList = team.physios.map(physio => `<li>${physio}</li>`).join('');
        const formationsList = team.formations.map(formation => `<li>${formation}</li>`).join('');

        teamDetailContainer.innerHTML = `
            <section class="team-profile-header">
                <img src="${team.logo}" alt="${team.name} Logo">
                <div class="team-header-content">
                    <h1>${team.name}</h1>
                    <p class="team-city">City: <strong>${team.city}</strong></p>
                    <div class="team-rating">
                        ${ratingStars}
                    </div>
                </div>
            </section>

            <section class="team-details-grid">
                <div class="detail-card">
                    <h3>Team Statistics</h3>
                    <table class="team-stats-table">
                        <tr>
                            <th>Metric</th>
                            <th>Value</th>
                        </tr>
                        <tr>
                            <td>Games Played</td>
                            <td>${team.games_played}</td>
                        </tr>
                        <tr>
                            <td>Wins</td>
                            <td>${team.wins}</td>
                        </tr>
                        <tr>
                            <td>Losses</td>
                            <td>${team.losses}</td>
                        </tr>
                        <tr>
                            <td>Draws</td>
                            <td>${team.draws}</td>
                        </tr>
                        <tr>
                            <td>Goals Scored</td>
                            <td>${team.goals_scored}</td>
                        </tr>
                        <tr>
                            <td>Goals Conceded</td>
                            <td>${team.goals_conceded}</td>
                        </tr>
                    </table>
                </div>

                <div class="detail-card">
                    <h3>Team Officials</h3>
                    <ul>
                        ${officialsList}
                    </ul>
                </div>

                <div class="detail-card">
                    <h3>Team Info</h3>
                    <ul>
                        <li><strong>Home Jersey:</strong> ${team.jerseys.home}</li>
                        <li><strong>Away Jersey:</strong> ${team.jerseys.away}</li>
                        <li><strong>Boots:</strong> ${team.boots}</li>
                        <li><strong>Socks:</strong> ${team.socks}</li>
                    </ul>
                </div>

                <div class="detail-card">
                    <h3>Formations & Physios</h3>
                    <h4>Formations</h4>
                    <ul>
                        ${formationsList}
                    </ul>
                    <h4>Physios</h4>
                    <ul>
                        ${physiosList}
                    </ul>
                </div>
            </section>
        `;
    }

    // Render team's fixtures
    function renderFixtures(teamId, allFixtures, allTeams, allTournaments) {
        const teamFixtures = allFixtures.filter(fixture => 
            fixture.home_team_id === teamId || fixture.away_team_id === teamId
        );

        loadingFixtures.classList.add("hidden");

        if (teamFixtures.length === 0) {
            noFixtures.classList.remove("hidden");
            fixturesTable.classList.add("hidden");
            return;
        }

        fixturesTable.classList.remove("hidden");
        noFixtures.classList.add("hidden");

        fixturesTableBody.innerHTML = '';
        teamFixtures.forEach(fixture => {
            const opponentId = fixture.home_team_id === teamId ? fixture.away_team_id : fixture.home_team_id;
            const opponentTeam = allTeams.find(t => t.id === opponentId);
            const tournament = allTournaments.find(t => t.id === fixture.tournament_id);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${fixture.date}</td>
                <td>${fixture.location}</td>
                <td>${opponentTeam ? opponentTeam.name : 'Unknown Team'}</td>
                <td>${tournament ? tournament.name : 'Unknown Tournament'}</td>
            `;
            fixturesTableBody.appendChild(row);
        });
    }

    // Generate star icons for rating
    function generateRatingStars(rating) {
        let stars = '';
        const roundedRating = Math.round(rating / 20);
        for (let i = 0; i < 5; i++) {
            if (i < roundedRating) {
                stars += '<i class="fa-solid fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    fetchData();
});