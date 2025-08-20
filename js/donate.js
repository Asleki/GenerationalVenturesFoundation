document.addEventListener('DOMContentLoaded', () => {
    const donationTypeSelect = document.getElementById('donation-type');
    const specificDonationOptionsDiv = document.getElementById('specific-donation-options');
    const specificItemSelect = document.getElementById('specific-item');
    const donationForm = document.getElementById('donation-form');
    const thankYouMessage = document.getElementById('thank-you-message');

    // Function to fetch data from a JSON file
    async function fetchData(filePath) {
        try {
            const response = await fetch(filePath);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error("Could not fetch data:", error);
            return [];
        }
    }

    // Function to populate the specific item dropdown
    async function populateSpecificItems(type) {
        let data = [];
        let filePath = '';
        const itemNames = {
            'projects': 'name',
            'members': 'name',
            'events': 'name',
            'tournaments': 'name',
            'teams': 'name',
            'players': 'name'
        };

        if (type !== 'general') {
            filePath = `data/${type}.json`;
            data = await fetchData(filePath);
        }

        // Clear previous options and add default
        specificItemSelect.innerHTML = '<option value="">-- Select one --</option>';

        if (data.length > 0) {
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item[itemNames[type]];
                specificItemSelect.appendChild(option);
            });
            specificItemSelect.disabled = false;
        } else {
            specificItemSelect.disabled = true;
        }
    }

    // Event listener for the main donation type dropdown
    donationTypeSelect.addEventListener('change', (event) => {
        const selectedValue = event.target.value;
        if (selectedValue && selectedValue !== 'general') {
            specificDonationOptionsDiv.classList.remove('hidden');
            populateSpecificItems(selectedValue);
        } else {
            specificDonationOptionsDiv.classList.add('hidden');
            specificItemSelect.innerHTML = '<option value="">-- Select one --</option>';
            specificItemSelect.disabled = true;
        }
    });

    // Event listener for form submission
    donationForm.addEventListener('submit', (event) => {
        event.preventDefault();

        // Collect form data
        const formData = new FormData(donationForm);
        const donationData = Object.fromEntries(formData.entries());

        // Log data to console for testing purposes
        console.log("Donation Details:", donationData);

        // Hide form and show thank you message
        donationForm.classList.add('hidden');
        thankYouMessage.classList.remove('hidden');
    });
});