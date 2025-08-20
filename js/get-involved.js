document.addEventListener("DOMContentLoaded", () => {
    const contactTypeSelect = document.getElementById("contact-type");
    const partnershipOptionsDiv = document.getElementById("partnership-options");
    const memberTypeSelect = document.getElementById("member-type");
    const memberNameSelect = document.getElementById("member-name");

    // Fetch members.json data to populate the select options
    async function fetchMembersData() {
        try {
            // Corrected file path to the data subfolder
            const response = await fetch('data/members.json'); 
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const membersData = await response.json();
            return membersData;
        } catch (error) {
            console.error("Could not fetch members data:", error);
            return [];
        }
    }

    // Populate the member type dropdown
    async function populateMemberTypes() {
        const members = await fetchMembersData();
        const memberTypes = [...new Set(members.map(member => member.type))];

        memberTypes.forEach(type => {
            const option = document.createElement("option");
            option.value = type;
            option.textContent = type;
            memberTypeSelect.appendChild(option);
        });
    }

    // Populate the member name dropdown based on the selected type
    async function populateMemberNames(selectedType) {
        memberNameSelect.innerHTML = '<option value="">-- Select a member --</option>'; // Reset dropdown
        memberNameSelect.disabled = true;

        if (selectedType) {
            const members = await fetchMembersData();
            const filteredMembers = members.filter(member => member.type === selectedType);

            if (filteredMembers.length > 0) {
                filteredMembers.forEach(member => {
                    const option = document.createElement("option");
                    option.value = member.id;
                    option.textContent = member.name;
                    memberNameSelect.appendChild(option);
                });
                memberNameSelect.disabled = false;
            }
        }
    }

    // Event listener for the "contact-type" dropdown
    contactTypeSelect.addEventListener("change", (event) => {
        const selectedValue = event.target.value;
        if (selectedValue === "individual-partner" || selectedValue === "organization-partner" || selectedValue === "sponsorship") {
            partnershipOptionsDiv.classList.remove("hidden");
            populateMemberTypes();
        } else {
            partnershipOptionsDiv.classList.add("hidden");
            memberTypeSelect.innerHTML = '<option value="">-- Select a member type --</option>';
            memberNameSelect.innerHTML = '<option value="">-- Select a member --</option>';
            memberNameSelect.disabled = true;
        }
    });

    // Event listener for the "member-type" dropdown
    memberTypeSelect.addEventListener("change", (event) => {
        const selectedType = event.target.value;
        populateMemberNames(selectedType);
    });

    // Add a scroll feature to the select dropdowns by setting max-height
    const styleSelects = () => {
        const selects = document.querySelectorAll('select');
        selects.forEach(select => {
            if (select.options.length > 5) {
                select.style.maxHeight = '150px';
                select.style.overflowY = 'scroll';
            }
        });
    };
    
    // Call the style function after a short delay to ensure options are rendered
    setTimeout(styleSelects, 500);
});