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

document.addEventListener('DOMContentLoaded', async () => {
    // Select the HTML elements for the list and calendar views
    const listView = document.getElementById('list-view');
    const calendarView = document.getElementById('calendar-view');
    const listViewBtn = document.getElementById('list-view-btn');
    const calendarViewBtn = document.getElementById('calendar-view-btn');
    const calendarElement = document.getElementById('calendar');

    let eventsData = [];

    // Fetches and renders both the list view and the calendar view
    async function renderEvents() {
        // Fetch event data from the events.json file
        eventsData = await fetchJsonData('data/events.json');

        if (!eventsData || eventsData.length === 0) {
            // Display a message if no events are found
            listView.innerHTML = '<p>No upcoming events found.</p>';
            return;
        }

        // Sort events by date to ensure they are in chronological order
        eventsData.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Render the list view
        listView.innerHTML = ''; // Clear previous list content
        eventsData.forEach(event => {
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.innerHTML = `
                <h3>${event.name}</h3>
                <p class="event-type">${event.type}</p>
                <div class="event-info">
                    <span class="event-date">
                        <i class="fa fa-calendar-alt"></i> ${event.date}
                    </span>
                    <span class="event-location">
                        <i class="fa fa-map-marker-alt"></i> ${event.location}
                    </span>
                </div>
                <p class="event-details">${event.details}</p>
            `;
            listView.appendChild(eventCard);
        });

        // Prepare events data for the FullCalendar
        // The `events` array expects objects with `title` and `start`
        const calendarEvents = eventsData.map(event => ({
            title: event.name,
            start: event.date,
            description: event.details,
            // You can add a color based on event type if you'd like
            color: getEventTypeColor(event.type)
        }));

        // A helper function to get a consistent color for each event type
        function getEventTypeColor(type) {
            switch(type) {
                case 'Sports': return '#FF4500'; // OrangeRed
                case 'Education': return '#4682B4'; // SteelBlue
                case 'Community': return '#32CD32'; // LimeGreen
                case 'Business': return '#FFD700'; // Gold
                default: return '#0077b6';
            }
        }

        // Initialize the FullCalendar with the new events data
        const calendar = new FullCalendar.Calendar(calendarElement, {
            initialView: 'dayGridMonth',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            // Pass the mapped events to the calendar
            events: calendarEvents,
            eventClick: function(info) {
                // Display event details in an alert or custom modal
                alert('Event: ' + info.event.title + '\nDate: ' + info.event.start.toLocaleDateString() + '\nDetails: ' + info.event.extendedProps.description);
            },
            eventDidMount: function(info) {
                // This function can be used to add a tooltip or other custom behavior
                // For now, we'll just add a title attribute for a simple tooltip
                info.el.title = info.event.extendedProps.description || info.event.title;
            }
        });

        // Render the calendar on the page
        calendar.render();
    }

    // Function to toggle between the list and calendar views
    function toggleViews(view) {
        if (view === 'list') {
            listView.classList.remove('hidden');
            calendarView.classList.add('hidden');
            listViewBtn.classList.add('active');
            calendarViewBtn.classList.remove('active');
        } else {
            calendarView.classList.remove('hidden');
            listView.classList.add('hidden');
            calendarViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
        }
    }

    // Add event listeners for the view toggle buttons
    listViewBtn.addEventListener('click', () => toggleViews('list'));
    calendarViewBtn.addEventListener('click', () => toggleViews('calendar'));

    // Initial render and view setting when the page loads
    await renderEvents();
    toggleViews('calendar'); // Start with the calendar view
});
