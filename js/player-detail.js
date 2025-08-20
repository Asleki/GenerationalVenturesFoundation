/* ======================== */
/* PLAYER DETAIL SCRIPT - player-detail.js */
/* ======================== */
document.addEventListener('DOMContentLoaded', () => {
    const playersUrl = 'data/players.json';
    loadPlayerDetail(playersUrl);
});

async function loadPlayerDetail(playersUrl) {
    const urlParams = new URLSearchParams(window.location.search);
    const playerId = urlParams.get('id');
    const detailContainer = document.getElementById('player-detail-container');
    const loadingState = detailContainer.querySelector('.loading-state');
    const errorState = detailContainer.querySelector('.error-state');

    if (!playerId) {
        loadingState.classList.add('hidden');
        errorState.classList.remove('hidden');
        errorState.textContent = 'Invalid player ID in URL.';
        return;
    }

    try {
        const response = await fetch(playersUrl);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const players = await response.json();
        const player = players.find(p => p.id === playerId);

        if (!player) {
            loadingState.classList.add('hidden');
            errorState.classList.remove('hidden');
            errorState.textContent = 'Player not found.';
            return;
        }

        // Fetch teams data to get the team name
        const teamsResponse = await fetch('data/teams.json');
        const teamsData = await teamsResponse.json();
        const team = teamsData.find(t => t.id === player.team_id);
        const teamName = team ? team.name : 'Unknown Team';
        
        loadingState.classList.add('hidden');
        detailContainer.innerHTML = generatePlayerDetailHTML(player, teamName);
        detailContainer.classList.remove('hidden');

    } catch (error) {
        console.error('Failed to load player data:', error);
        loadingState.classList.add('hidden');
        errorState.classList.remove('hidden');
    }
}

function generatePlayerDetailHTML(player, teamName) {
    const injuryAlert = player.injuries && player.injuries.length > 0
        ? `<div class="injury-alert"><i class="fa fa-exclamation-triangle"></i> Currently Injured: ${player.injuries.join(', ')}</div>`
        : '';

    const awardsList = player.awards && player.awards.length > 0
        ? `
            <div class="awards-section">
                <h3>Awards & Achievements</h3>
                <ul>
                    ${player.awards.map(award => `<li><i class="fa fa-trophy"></i> ${award}</li>`).join('')}
                </ul>
            </div>
          `
        : '';
    
    const captainBadge = player.is_captain
        ? `<span class="is-captain">(C) Captain</span>`
        : '';

    return `
        <div class="player-header">
            <div class="player-image-full-container">
                <img src="${player.image}" alt="Profile picture of ${player.name}" class="player-image-full">
            </div>
            <div class="player-rating-large">${player.rating}</div>
            <div class="player-info-main">
                <h2>${player.name}</h2>
                <p class="player-team">${teamName}</p>
                <p class="player-position">${player.position} ${captainBadge}</p>
            </div>
        </div>
        ${injuryAlert}
        <div class="player-detail-grid">
            <div class="stats-section">
                <h3>Season Stats</h3>
                <ul>
                    <li><strong>${player.stats.appearances}</strong> Appearances</li>
                    <li><strong>${player.stats.goals}</strong> Goals</li>
                    <li><strong>${player.stats.assists}</strong> Assists</li>
                    <li><strong>${player.stats.minutes_played}</strong> Mins Played</li>
                    <li><strong>${player.stats.shots}</strong> Shots</li>
                    <li><strong>${player.stats.shots_on_target}</strong> Shots on Target</li>
                    <li><strong>${player.stats.passes}</strong> Passes</li>
                    <li><strong>${player.stats.tackles}</strong> Tackles</li>
                </ul>
            </div>
            <div class="attributes-section">
                <h3>Player Attributes</h3>
                <ul>
                    <li><strong>${player.attributes.passing}</strong> Passing</li>
                    <li><strong>${player.attributes.shooting}</strong> Shooting</li>
                    <li><strong>${player.attributes.tackling}</strong> Tackling</li>
                    <li><strong>${player.attributes.stamina}</strong> Stamina</li>
                    <li><strong>${player.attributes.acceleration}</strong> Acceleration</li>
                    <li><strong>${player.attributes.control}</strong> Control</li>
                    <li><strong>${player.attributes.strength}</strong> Strength</li>
                </ul>
            </div>
            <div class="physical-section">
                <h3>Physical Profile</h3>
                <ul>
                    <li><strong>${player.physical.height_cm}cm</strong> Height</li>
                    <li><strong>${player.physical.foot}</strong> Preferred Foot</li>
                </ul>
            </div>
        </div>
        ${awardsList}
    `;
}