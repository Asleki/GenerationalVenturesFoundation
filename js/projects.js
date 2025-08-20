// A simple helper function to fetch JSON data from a given path
async function fetchJsonData(path) {
    try {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Could not fetch data:", error);
        return null;
    }
}

// Function to format the date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

const projectsContainer = document.getElementById('projects-container');

async function renderProjects() {
    const projects = await fetchJsonData('data/projects.json');

    if (!projects) {
        projectsContainer.innerHTML = '<p>No projects found. Please check your data source.</p>';
        return;
    }

    projects.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'project-card';
        
        // Determine status class for styling
        let statusClass = '';
        if (project.status === 'ongoing') {
            statusClass = 'status-ongoing';
        } else if (project.status === 'ended') {
            statusClass = 'status-ended';
        } else if (project.status === 'upcoming') {
            statusClass = 'status-upcoming';
        }

        const membersList = project.members_involved.map(member => `
            <li>${member.name} - ${member.role}</li>
        `).join('');

        const formattedStartDate = formatDate(project.start_date);
        const formattedEndDate = formatDate(project.end_date);

        projectCard.innerHTML = `
            <img src="images/placeholder.webp" alt="${project.name}" class="project-image">
            <div class="project-details">
                <h3>${project.name}</h3>
                <p class="project-status ${statusClass}">Status: ${project.status}</p>
                <p class="project-description">${project.description}</p>
                <p><strong>Location:</strong> ${project.location}</p>
                <p><strong>Started:</strong> ${formattedStartDate}</p>
                ${project.end_date ? `<p><strong>Ended:</strong> ${formattedEndDate}</p>` : ''}
                <div class="members-involved">
                    <h4>Members Involved:</h4>
                    <ul>
                        ${membersList}
                    </ul>
                </div>
            </div>
        `;
        projectsContainer.appendChild(projectCard);
    });
}

renderProjects();