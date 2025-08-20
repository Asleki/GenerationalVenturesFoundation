document.addEventListener("DOMContentLoaded", async () => {
    const detailSection = document.getElementById("member-detail-section");
    const loadingState = detailSection.querySelector(".loading-state");
    const errorState = detailSection.querySelector(".error-state");

    const urlParams = new URLSearchParams(window.location.search);
    const memberId = parseInt(urlParams.get('id'));

    if (!memberId) {
        loadingState.classList.add("hidden");
        errorState.textContent = "Invalid member ID.";
        errorState.classList.remove("hidden");
        return;
    }

    try {
        const response = await fetch('data/members.json');
        const allMembers = await response.json();
        const member = allMembers.find(m => m.id === memberId);

        loadingState.classList.add("hidden");

        if (member) {
            renderMemberDetail(member);
            detailSection.classList.remove("hidden");
        } else {
            errorState.textContent = "Member not found.";
            errorState.classList.remove("hidden");
        }
    } catch (error) {
        console.error("Error fetching member details:", error);
        loadingState.classList.add("hidden");
        errorState.classList.remove("hidden");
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

    function renderMemberDetail(member) {
        detailSection.innerHTML = `
            <div class="member-detail-header">
                <img src="${member.logo}" alt="${member.name} Logo" class="member-detail-logo">
                <div class="member-header-info">
                    <h1>${member.name}</h1>
                    <p class="member-type">${member.type}</p>
                    <div class="member-rating-stars">${renderStarRating(member.ratings)}</div>
                    <p class="membership-level ${member.membership_level.toLowerCase()}">Level: <strong>${member.membership_level}</strong></p>
                </div>
            </div>

            <div class="member-detail-sections">
                <div class="detail-block">
                    <h3>General Information</h3>
                    <p><strong>Year Founded:</strong> ${member.year_founded || 'N/A'}</p>
                    <p><strong>Staff Count:</strong> ${member.staff || 'N/A'}</p>
                    <p><strong>Awards:</strong> ${member.awards.length > 0 ? member.awards.join(', ') : 'None'}</p>
                </div>

                <div class="detail-block">
                    <h3>Popularity</h3>
                    <div class="popularity-bar">
                        <div class="popularity-fill" style="width: ${member.popularity / 100}%;"></div>
                    </div>
                    <p class="popularity-text"><strong>${member.popularity}</strong> engagements</p>
                </div>

                <div class="detail-block">
                    <h3>Reviews (${member.reviews.length})</h3>
                    <div class="reviews-list">
                        ${member.reviews.map(review => `
                            <div class="review-item">
                                <div class="review-author"><strong>${review.review_author}</strong> - <span class="review-relationship">${review.relationship}</span></div>
                                <div class="review-rating">${renderStarRating(review.rating)}</div>
                                <p class="review-date">${review.date}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }
});