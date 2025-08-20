document.addEventListener('DOMContentLoaded', () => {
    const partnersContainer = document.getElementById('partners-page-container');
    const modal = document.getElementById('testimonial-modal');
    const modalContent = document.getElementById('modal-text');
    const closeModalBtn = document.querySelector('.close-modal-btn');
    const testimonialsContainer = document.getElementById('testimonials-options');

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    if (partnersContainer) {
        fetch('../data/partners.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(partnersData => {
                partnersData.forEach(partner => {
                    const partnerCard = document.createElement('div');
                    partnerCard.classList.add('partner-card', 'horizontal-card');

                    const logoHtml = `<img src="../${partner.logo}" alt="${partner.name} Logo" class="partner-logo">`;
                    const testimonialBtnHtml = partner.testimonial_about_gvf || partner.testimonial_about_partner ?
                        `<button class="testimonials-btn">Testimonials</button>` : '';

                    const phoneHtml = partner.contact && partner.contact.phone ? `<p><i class="fa fa-phone"></i> <strong>Phone:</strong> ${partner.contact.phone}</p>` : '';
                    const emailHtml = partner.contact && partner.contact.email ? `<p><i class="fa fa-envelope"></i> <strong>Email:</strong> ${partner.contact.email}</p>` : '';
                    const websiteHtml = partner.contact && partner.contact.website ? `<p><i class="fa fa-globe"></i> <strong>Website:</strong> <a href="${partner.contact.website}" target="_blank">${partner.contact.website}</a></p>` : '';

                    partnerCard.innerHTML = `
                        <div class="card-image-container">
                            ${logoHtml}
                        </div>
                        <div class="card-content">
                            <div class="card-header-content">
                                <h3>${partner.name}</h3>
                                <span class="partner-type">${partner.type}</span>
                            </div>
                            <div class="card-details">
                                <p><strong>Joined:</strong> ${partner.date_joined || 'N/A'}</p>
                                ${phoneHtml}
                                ${emailHtml}
                                ${websiteHtml}
                            </div>
                            <div class="card-actions">
                                ${testimonialBtnHtml}
                            </div>
                        </div>
                    `;
                    partnersContainer.appendChild(partnerCard);

                    const testimonialsBtn = partnerCard.querySelector('.testimonials-btn');
                    if (testimonialsBtn) {
                        testimonialsBtn.addEventListener('click', () => {
                            modal.style.display = 'block';
                            testimonialsContainer.style.display = 'flex';
                            modalContent.style.display = 'none';

                            const modalGvfBtn = document.getElementById('testimonial-gvf-btn');
                            const modalPartnerBtn = document.getElementById('testimonial-partner-btn');

                            modalGvfBtn.onclick = () => {
                                testimonialsContainer.style.display = 'none';
                                modalContent.innerHTML = `
                                    <p><strong>Testimonial About Generational Ventures Foundation:</strong></p>
                                    <p>"${partner.testimonial_about_gvf}"</p>
                                `;
                                modalContent.style.display = 'block';
                            };

                            modalPartnerBtn.onclick = () => {
                                testimonialsContainer.style.display = 'none';
                                modalContent.innerHTML = `
                                    <p><strong>Testimonial About Partner:</strong></p>
                                    <p>"${partner.testimonial_about_partner}"</p>
                                `;
                                modalContent.style.display = 'block';
                            };
                        });
                    }
                });
            })
            .catch(error => {
                console.error('Error fetching partners data:', error);
                partnersContainer.innerHTML = `<p class="error-message">Failed to load partners data.</p>`;
            });
    }
});