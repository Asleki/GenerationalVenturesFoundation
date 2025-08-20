/* ======================== */
/* ABOUT PAGE SCRIPT - about.js */
/* ======================== */
document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the team-member-details page
    const urlParams = new URLSearchParams(window.location.search);
    const memberId = urlParams.get('id');

    if (window.location.pathname.includes('team-member-details.html') && memberId) {
        loadMemberDetails(memberId);
    } else {
        loadAboutContent();
    }
});

async function loadAboutContent() {
    const container = document.getElementById('about-container');
    const loadingState = container.querySelector('.loading-state');
    const errorState = container.querySelector('.error-state');

    try {
        const [projectsResponse, partnersResponse, teamsResponse] = await Promise.all([
            fetch('data/projects.json'),
            fetch('data/partners.json'),
            fetch('data/team_members.json')
        ]);

        if (!projectsResponse.ok || !partnersResponse.ok || !teamsResponse.ok) {
            throw new Error('Failed to fetch data from one or more files.');
        }

        const projects = await projectsResponse.json();
        const partners = await partnersResponse.json();
        const teamMembers = await teamsResponse.json();

        container.innerHTML = generateAboutHTML(projects, partners, teamMembers);
        
    } catch (error) {
        console.error('Failed to load About Us content:', error);
        loadingState.classList.add('hidden');
        errorState.classList.remove('hidden');

    } finally {
        loadingState.classList.add('hidden');
    }
}

async function loadMemberDetails(memberId) {
    const container = document.getElementById('team-member-details-container');
    const loadingState = container.querySelector('.loading-state');
    const errorState = container.querySelector('.error-state');

    try {
        const teamsResponse = await fetch('data/team_members.json');
        if (!teamsResponse.ok) {
            throw new Error('Failed to fetch team members data.');
        }

        const teamMembers = await teamsResponse.json();
        const member = teamMembers.find(m => m.id === memberId);

        if (!member) {
            errorState.textContent = 'Team member not found.';
            errorState.classList.remove('hidden');
            return;
        }

        container.innerHTML = generateMemberDetailsHTML(member);

    } catch (error) {
        console.error('Failed to load team member details:', error);
        errorState.classList.remove('hidden');
    } finally {
        loadingState.classList.add('hidden');
    }
}


function generateAboutHTML(projects, partners, teamMembers) {
    const ongoingProjects = projects.filter(p => p.status === 'ongoing');
    const upcomingProjects = projects.filter(p => p.status === 'upcoming');
    const completedProjects = projects.filter(p => p.status === 'ended');

    const renderProjects = (projectArray) => {
        return projectArray.map(project => `
            <div class="project-item">
                <h4>${project.name}</h4>
                <p>${project.description}</p>
                ${project.location ? `<p><strong>Location:</strong> ${project.location}</p>` : ''}
                ${project.start_date ? `<p><strong>Started:</strong> ${project.start_date}</p>` : ''}
                ${project.end_date ? `<p><strong>Completed:</strong> ${project.end_date}</p>` : ''}
            </div>
        `).join('');
    };

    const renderPartners = (partnersArray) => {
        return partnersArray.map(partner => `
            <div class="partner-item">
                <h4>${partner.name}</h4>
                <p>${partner.type}</p>
            </div>
        `).join('');
    };

    const renderTeamMembers = (memberArray) => {
        return memberArray.map(member => `
            <div class="team-member-card" onclick="window.location.href='team-member-details.html?id=${member.id}'">
                <img src="${member.image}" alt="Profile picture of ${member.name}" class="member-image">
                <h3>${member.name}</h3>
                <p class="member-role">${member.role}</p>
                <div class="member-rating">${generateStars(member.rating)}</div>
                <p class="member-review">"${member.review}"</p>
            </div>
        `).join('');
    };

    const generateStars = (rating) => {
        let stars = '';
        for (let i = 0; i < 5; i++) {
            stars += `<i class="fa fa-star ${i < rating ? 'checked' : ''}"></i>`;
        }
        return stars;
    };
    
    return `
        <article class="about-content">
            <section class="about-hero-section">
                <img src="images/placeholder.webp" alt="Group of people working together on a community project" class="hero-image">
                <div class="hero-text">
                    <h2>Empowering Communities, One Project at a Time.</h2>
                    <p>We believe in the power of collaboration and action to create lasting change.</p>
                </div>
            </section>

            <section class="mission-vision-section">
                <h2>Our Mission & Vision</h2>
                <div class="mv-grid">
                    <div class="mv-card">
                        <img src="images/placeholder.webp" alt="Mission icon" class="mv-icon">
                        <h3>Our Mission</h3>
                        <p>To foster sustainable community development in Bungoma County, Kenya, by leveraging sports and education as tools for social change and empowerment.</p>
                    </div>
                    <div class="mv-card">
                        <img src="images/placeholder.webp" alt="Vision icon" class="mv-icon">
                        <h3>Our Vision</h3>
                        <p>To create a generation of confident, skilled, and community-minded individuals who lead positive change and build a brighter future for all.</p>
                    </div>
                </div>
            </section>

            <section class="team-section">
                <h2>Our Leadership</h2>
                <div class="team-grid">
                    ${renderTeamMembers(teamMembers)}
                </div>
            </section>

            <section class="projects-section">
                <h2>Our Projects</h2>
                <div class="project-category">
                    <h3>Ongoing Projects</h3>
                    ${renderProjects(ongoingProjects)}
                </div>
                <div class="project-category">
                    <h3>Upcoming Projects</h3>
                    ${renderProjects(upcomingProjects)}
                </div>
                <div class="project-category">
                    <h3>Completed Projects</h3>
                    ${renderProjects(completedProjects)}
                </div>
                <a href="projects.html" class="view-all-link">View All Projects &rarr;</a>
            </section>

            <section class="partners-section">
                <h2>Our Partners and Supporters</h2>
                <div class="partners-grid">
                    ${renderPartners(partners)}
                </div>
                <a href="partners.html" class="view-all-link">View All Partners &rarr;</a>
            </section>

            <section class="cta-section">
                <div class="cta-content">
                    <h3>Ready to get involved?</h3>
                    <p>Whether you want to volunteer, donate, or just say hello, we'd love to hear from you. Contact us to learn more about our work and how you can make a difference.</p>
                    <a href="contact.html" class="cta-btn">Contact Us Today</a>
                </div>
            </section>
        </article>
    `;
}

function generateMemberDetailsHTML(member) {
    const generateStars = (rating) => {
        let stars = '';
        for (let i = 0; i < 5; i++) {
            stars += `<i class="fa fa-star ${i < rating ? 'checked' : ''}"></i>`;
        }
        return stars;
    };

    return `
        <div class="member-detail-container">
            <div class="member-header">
                <img src="${member.image}" alt="Profile picture of ${member.name}" class="member-image-full">
                <div class="member-info-main">
                    <h2>${member.name}</h2>
                    <p class="member-role">${member.role}</p>
                    <div class="member-rating-large">${generateStars(member.rating)}</div>
                    <div class="member-social-links">
                        ${member.social.twitter ? `<a href="${member.social.twitter}" target="_blank" aria-label="Twitter"><i class="fa-brands fa-twitter"></i></a>` : ''}
                        ${member.social.linkedin ? `<a href="${member.social.linkedin}" target="_blank" aria-label="LinkedIn"><i class="fa-brands fa-linkedin"></i></a>` : ''}
                    </div>
                </div>
            </div>
            <div class="member-bio-section">
                <h3>About ${member.name.split(' ')[0]}</h3>
                <p>${member.bio}</p>
            </div>
            <div class="member-review-section">
                <h3>What people say</h3>
                <p class="review-text">"${member.review}"</p>
                <div class="review-meta">
                    <span class="review-author">- Alex Malunda, Lead Developer</span>
                </div>
            </div>
        </div>
    `;
}