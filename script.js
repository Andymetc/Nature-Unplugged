// --- 1. Data Model ---
const DB = {
    events: [
        {
            id: 1, day: 'TUE', date: '1',
            title: 'Hike-a-thon',
            intro: 'Our biggest community fundraiser of the year.',
            desc: 'Join us for a full-day trek through the canyon with rest stops, live music, and local food vendors at every checkpoint. All skill levels welcome.',
            tags: ['Hiking', 'Community'],
            location: 'Canyon Trail',
            time: '8:00 AM'
        },
        {
            id: 2, day: 'SAT', date: '5',
            title: 'Summit Sunrise',
            intro: 'A rigorous morning climb to the peak.',
            desc: 'Witness the 6:00 AM sunrise from the highest point in the park. Gear and guides provided for all skill levels. Photography welcome.',
            tags: ['Expert', 'Photography'],
            location: 'Eagle Peak',
            time: '5:30 AM'
        }
    ],
    milestones: [
        { cx: 30,  cy: 300, label: 'Base Camp',     desc: 'Where every journey begins.',     side: 'below' },
        { cx: 200, cy: 100, label: 'Eagle Ridge',   desc: 'Panoramic views of the valley.',  side: 'above' },
        { cx: 380, cy: 320, label: 'Dry Creek',     desc: 'Rest and refuel at the crossing.', side: 'below' },
        { cx: 560, cy: 80,  label: 'Summit Point',  desc: 'The highest point on the route.',  side: 'above' },
        { cx: 730, cy: 300, label: 'Valley Rest',   desc: 'A gentle descent to flat ground.', side: 'below' },
        { cx: 930, cy: 150, label: 'Finish Line',   desc: 'Cross the line. You made it.',     side: 'above' }
    ],
    quotes: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas blandit blandit dolor, eu porta justo fringilla et. In lacinia dignissim dolor vitae maximus.',
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas blandit blandit dolor, eu porta justo fringilla et. In lacinia dignissim dolor vitae maximus. Nunc eu neque fringilla arcu tincidunt tempor.',
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas blandit blandit dolor, eu porta justo fringilla et.',
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas blandit blandit dolor, eu porta justo fringilla et. In lacinia dignissim dolor vitae maximus.'
    ],
    testimonials: [
        { name: 'Mike', age: 25, text: 'This organization changed how I view the outdoors. Every hike has been an unforgettable experience with amazing people.', rating: 5 },
        { name: 'Sarah', age: 32, text: 'The 28 day challenge pushed me beyond what I thought was possible. I went from weekend walks to summit climbs.', rating: 4 },
        { name: 'James', age: 28, text: 'I joined for the fitness and stayed for the community. The guides are knowledgeable and the trails are always well picked.', rating: 5 },
        { name: 'Elena', age: 22, text: 'As a newcomer to hiking, I felt welcomed from day one. The beginner events gave me confidence on the trail.', rating: 4 }
    ]
};

// --- 2. State Management ---
let state = {
    activeEventId: 1,
    carouselIndex: 0,
    carouselTimer: null
};

// --- 3. Render Functions ---

function renderEvent(eventId) {
    const event = DB.events.find(e => e.id === eventId);
    state.activeEventId = eventId;

    const content = document.getElementById('event-content');
    content.innerHTML = `
        <ul class="event-meta">
            <li><span class="meta-icon"></span>${event.tags.join(', ')}</li>
            <li><span class="meta-icon"></span>${event.location}</li>
        </ul>
        <h1 class="event-title">${event.title}</h1>
        <p class="event-intro">${event.intro}</p>
        <p class="event-description">${event.desc}</p>
        <button class="event-cta" onclick="trackClick('signup', ${event.id})">Sign Up Now</button>
    `;

    // Update active state on rail
    document.querySelectorAll('.date-item').forEach(item => {
        item.classList.toggle('active', parseInt(item.dataset.id) === eventId);
    });
}

function initDateRail() {
    const rail = document.getElementById('date-rail');
    rail.innerHTML = DB.events.map(e => `
        <div class="date-item" data-id="${e.id}" onclick="renderEvent(${e.id})">
            <span class="day">${e.day}</span>
            <span class="num">${e.date}</span>
        </div>
    `).join('');
}

function initHikeathon() {
    const svg = document.querySelector('.hikeathon-route .route-path');
    const milestoneList = document.getElementById('milestone-list');
    const routeContainer = document.querySelector('.hikeathon-route');

    // SVG viewBox dimensions for coordinate mapping
    const viewBoxW = 1000;
    const viewBoxH = 500;

    DB.milestones.forEach((m, i) => {
        // Add circle node to SVG
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', m.cx);
        circle.setAttribute('cy', m.cy);
        circle.setAttribute('r', '7');
        circle.setAttribute('class', 'route-node');
        circle.setAttribute('tabindex', '0');
        circle.setAttribute('role', 'button');
        circle.setAttribute('aria-label', `${m.label}: ${m.desc}`);
        circle.dataset.index = i;
        svg.appendChild(circle);

        // Create milestone card in the overlay
        const milestone = document.createElement('div');
        milestone.className = `milestone ${m.side}`;
        milestone.dataset.index = i;
        milestone.innerHTML = `
            <div class="milestone-card" data-index="${i}"></div>
            <p class="milestone-copy">${m.label}</p>
        `;
        milestoneList.appendChild(milestone);

        // Position milestone card based on SVG coordinates
        function positionMilestone() {
            const svgRect = svg.getBoundingClientRect();
            const containerRect = routeContainer.getBoundingClientRect();
            const scaleX = svgRect.width / viewBoxW;
            const scaleY = svgRect.height / viewBoxH;
            const offsetX = svgRect.left - containerRect.left;
            const offsetY = svgRect.top - containerRect.top;

            const px = offsetX + m.cx * scaleX;
            const py = offsetY + m.cy * scaleY;

            milestone.style.left = `${px}px`;
            milestone.style.top = `${py}px`;
        }

        positionMilestone();
        window.addEventListener('resize', positionMilestone);

        // Hover/focus sync between node and card
        const card = milestone.querySelector('.milestone-card');

        circle.addEventListener('mouseenter', () => card.classList.add('active'));
        circle.addEventListener('mouseleave', () => card.classList.remove('active'));
        circle.addEventListener('focus', () => card.classList.add('active'));
        circle.addEventListener('blur', () => card.classList.remove('active'));

        milestone.addEventListener('mouseenter', () => circle.setAttribute('r', '10'));
        milestone.addEventListener('mouseleave', () => circle.setAttribute('r', '7'));
    });
}

function initPhotoStrip() {
    const strip = document.getElementById('photo-strip');
    for (let i = 0; i < 7; i++) {
        const img = document.createElement('div');
        img.className = 'photo-item';
        strip.appendChild(img);
    }
}

function initQuotes() {
    const list = document.getElementById('quotes-list');
    list.innerHTML = DB.quotes.map(q => `
        <div class="quote-block">
            <span class="quote-mark">\u201C</span>
            <p class="quote-text">${q}</p>
        </div>
    `).join('');
}

function renderStars(rating) {
    const star = `<svg viewBox="0 0 24 24"><polygon points="12,2 15.1,8.3 22,9.2 17,14.1 18.2,21 12,17.8 5.8,21 7,14.1 2,9.2 8.9,8.3"/></svg>`;
    let html = '';
    for (let i = 0; i < 5; i++) {
        html += `<span class="${i < rating ? 'star-filled' : 'star-empty'}">${star}</span>`;
    }
    return html;
}

function renderTestimonial(index) {
    const track = document.getElementById('carousel-track');
    const t = DB.testimonials[index];
    const card = track.querySelector('.testimonial-card');

    if (card) {
        card.classList.add('fading');
        setTimeout(() => {
            card.innerHTML = testimonialMarkup(t);
            card.setAttribute('aria-label', `Testimonial from ${t.name}, age ${t.age}, rated ${t.rating} out of 5 stars`);
            card.classList.remove('fading');
        }, 300);
    } else {
        const article = document.createElement('article');
        article.className = 'testimonial-card';
        article.setAttribute('aria-label', `Testimonial from ${t.name}, age ${t.age}, rated ${t.rating} out of 5 stars`);
        article.innerHTML = testimonialMarkup(t);
        track.appendChild(article);
    }
}

function testimonialMarkup(t) {
    return `
        <div class="testimonial-avatar"></div>
        <div class="testimonial-content">
            <p class="testimonial-name">${t.name}, ${t.age}</p>
            <p class="testimonial-text">${t.text}</p>
            <div class="star-rating" aria-label="${t.rating} out of 5 stars">${renderStars(t.rating)}</div>
        </div>
    `;
}

function navigateCarousel(direction) {
    const len = DB.testimonials.length;
    state.carouselIndex = (state.carouselIndex + direction + len) % len;
    renderTestimonial(state.carouselIndex);
    resetAutoAdvance();
}

function resetAutoAdvance() {
    clearInterval(state.carouselTimer);
    state.carouselTimer = setInterval(() => navigateCarousel(1), 6000);
}

function initTestimonials() {
    renderTestimonial(state.carouselIndex);

    document.getElementById('carousel-prev').addEventListener('click', () => navigateCarousel(-1));
    document.getElementById('carousel-next').addEventListener('click', () => navigateCarousel(1));

    // Keyboard support
    document.getElementById('carousel-prev').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigateCarousel(-1); }
    });
    document.getElementById('carousel-next').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigateCarousel(1); }
    });

    // Auto-advance, pause on hover/focus
    const carousel = document.getElementById('testimonial-carousel');
    resetAutoAdvance();
    carousel.addEventListener('mouseenter', () => clearInterval(state.carouselTimer));
    carousel.addEventListener('mouseleave', () => resetAutoAdvance());
    carousel.addEventListener('focusin', () => clearInterval(state.carouselTimer));
    carousel.addEventListener('focusout', () => resetAutoAdvance());
}

// --- 4. Analytics ---
function trackClick(action, id) {
    console.log(`[Analytics] Action: ${action} | ID: ${id}`);
}

// --- 5. Initialize ---
document.addEventListener('DOMContentLoaded', () => {
    initDateRail();
    renderEvent(state.activeEventId);
    initHikeathon();
    initPhotoStrip();
    initQuotes();
    initTestimonials();
});
