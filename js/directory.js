document.addEventListener("DOMContentLoaded", () => {
    const membersContainer = document.getElementById("member-cards-container");
    const loadingState = document.querySelector(".loading-state");
    const errorState = document.querySelector(".error-state");
    const noResults = document.querySelector(".no-results");
    const memberSearch = document.getElementById("member-search");

    let allMembers = [];

    async function fetchMembers() {
        try {
            const response = await fetch('data/members.json');
            allMembers = await response.json();

            loadingState.classList.add("hidden");
            membersContainer.classList.remove("hidden");

            renderMembers(allMembers);
        } catch (error) {
            console.error("Error fetching members data:", error);
            loadingState.classList.add("hidden");
            errorState.classList.remove("hidden");
        }
    }

    function renderStarRating(rating) {
        let stars = '';
        for (let i = 0; i < 5; i++) {
            if (i < rating) {
                stars += '<i class="fas fa-star filled"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    function renderMembers(membersToRender) {
        membersContainer.innerHTML = '';
        if (membersToRender.length === 0) {
            noResults.classList.remove("hidden");
            return;
        }
        noResults.classList.add("hidden");

        membersToRender.forEach(member => {
            const memberCard = document.createElement('a');
            memberCard.href = `directory-detail.html?id=${member.id}`;
            memberCard.classList.add('member-card');
            memberCard.innerHTML = `
                <div class="member-logo-container">
                    <img src="${member.logo}" alt="${member.name} Logo">
                </div>
                <div class="member-info">
                    <h4>${member.name}</h4>
                    <p class="member-type">${member.type}</p>
                    <div class="member-stats">
                        <span>Staff: <strong>${member.staff}</strong></span>
                        <span class="member-rating-stars">${renderStarRating(member.ratings)}</span>
                    </div>
                    <p class="membership-level ${member.membership_level.toLowerCase()}">Level: <strong>${member.membership_level}</strong></p>
                </div>
            `;
            membersContainer.appendChild(memberCard);
        });
    }

    function searchMembers() {
        const searchTerm = memberSearch.value.toLowerCase();
        const filteredMembers = allMembers.filter(member => {
            return member.name.toLowerCase().includes(searchTerm) || 
                   member.type.toLowerCase().includes(searchTerm);
        });
        renderMembers(filteredMembers);
    }

    memberSearch.addEventListener('input', searchMembers);
    
    fetchMembers();
});