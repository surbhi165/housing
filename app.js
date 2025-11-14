// app.js (FINAL CODE - AI ASSISTANT AND SMART RANKING INTEGRATED)

document.addEventListener("DOMContentLoaded", () => {
    
    // --- COMMON: LOGIC CHECKER ---
    const pageTitleElement = document.body.parentElement.querySelector('title');
    const pageId = pageTitleElement ? pageTitleElement.innerText.split(' - ')[0].trim() : 'BinaBroker';

    if (pageId === 'BinaBroker') {
        document.getElementById('login-form').addEventListener('submit', handleLogin);
    } 
    
    if (pageId !== 'BinaBroker') { 
        checkLoginStatus();
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
        const userEmailSpan = document.getElementById('user-email');
        if (userEmailSpan) {
            userEmailSpan.innerText = localStorage.getItem('userEmail');
        }
    }


    // --- PAGE SPECIFIC LOGIC ---
    if (pageId === 'Home') {
        populateFlats(allFlats);
        document.getElementById('search-btn').addEventListener('click', handleSearch);
        document.getElementById('rank-btn').addEventListener('click', handleSmartRanking); // NEW AI FEATURE
    }

    if (pageId === 'Flat Details') {
        loadFlatDetails();
        const virtualTourBtn = document.getElementById('virtual-tour-btn');
        if (virtualTourBtn) {
             virtualTourBtn.addEventListener('click', handleVirtualTourBooking);
        }
        document.getElementById('book-now-btn').addEventListener('click', handleBooking);
        
        // NEW AI CHATBOT LISTENERS
        document.getElementById('ai-chat-toggle').addEventListener('click', toggleAIChat);
        document.getElementById('ai-chat-close').addEventListener('click', toggleAIChat);
        document.getElementById('ai-chat-send').addEventListener('click', handleAIChatInteraction);
        document.getElementById('ai-chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleAIChatInteraction();
        });
    }

    if (pageId === 'My Dashboard') {
        loadBookingsDashboard();
    }
    
    if (pageId === 'Payment') {
        loadPaymentDetails();
        document.getElementById('payment-form').addEventListener('submit', handlePayment);
    }
});


// ----------------------------------------------------------------------
// --- COMMON Functions (Login, Logout, Status) ---
// ----------------------------------------------------------------------

function handleLogin(e) {
    e.preventDefault(); 
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    if (email && password) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', email);
        window.location.href = 'home.html';
    } else {
        document.getElementById('error-msg').innerText = 'Please enter email and password.';
    }
}

function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
        window.location.href = 'index.html';
    }
}

function handleLogout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

// ----------------------------------------------------------------------
// --- Home/Search & Smart Ranking Functions (Step 2 & AI Feature 2) ---
// ----------------------------------------------------------------------

function getCommuteValue(commuteString) {
    const matches = commuteString.match(/(\d+)/);
    return matches ? parseInt(matches[0]) : 999; // 999 is a high value for unknown
}

function handleSmartRanking() {
    const p1 = document.getElementById('priority-1').value;
    const p2 = document.getElementById('priority-2').value;
    const p3 = document.getElementById('priority-3').value;
    
    let rankingPriorities = [p1, p2, p3].filter(p => p !== 'none');
    
    if (rankingPriorities.length === 0) {
        alert('Please select at least one priority for smart ranking.');
        return;
    }

    // Weights: P1=50%, P2=30%, P3=20%
    const weights = [0.5, 0.3, 0.2];
    
    let rankedFlats = allFlats.map(flat => {
        let totalScore = 0;
        
        rankingPriorities.forEach((priority, index) => {
            const weight = weights[index];
            let value = 0;

            if (priority === 'price_rent') {
                // Lower price is better, so we use max_price - current_price for scoring
                const MAX_PRICE = 90000000; // Max price from data.js
                value = (MAX_PRICE - flat.price) / MAX_PRICE; // Normalise inverse score
            } else if (priority === 'commuteTime') {
                // Lower commute time is better, so we use max_commute - current_commute for scoring
                const commuteVal = getCommuteValue(flat.neighborhoodScore.commuteTime);
                const MAX_COMMUTE = 60; // Assume 60 mins max commute
                value = (MAX_COMMUTE - commuteVal) / MAX_COMMUTE; // Normalise inverse score
            } else if (flat.neighborhoodScore && flat.neighborhoodScore[priority]) {
                // Direct scores (Safety/Walkability)
                value = flat.neighborhoodScore[priority] / 10; // Normalise 1-10 to 0-1
            }

            totalScore += value * weight;
        });
        
        return { ...flat, smartScore: totalScore };
    });
    
    // Sort by smartScore descending
    rankedFlats.sort((a, b) => b.smartScore - a.smartScore);

    populateFlats(rankedFlats);
    document.getElementById('listing-title').innerText = `Showing results by AI Smart Ranking (Top Score: ${rankedFlats[0].smartScore.toFixed(3)})`;
}

function populateFlats(flatsArray) {
    const propertyGrid = document.getElementById('property-grid');
    propertyGrid.innerHTML = ''; 

    if (flatsArray.length === 0) {
        propertyGrid.innerHTML = '<p>Sorry, no flats match your search.</p>';
        return;
    }

    flatsArray.forEach(flat => {
        const card = document.createElement('div');
        card.className = 'property-card';
        card.setAttribute('data-id', flat.id); 

        let priceText = (flat.type === 'Rent') 
            ? `₹${flat.price.toLocaleString()}/month` 
            : `₹${flat.price.toLocaleString()}`;
            
        let scoreDisplay = '';
        if (flat.smartScore !== undefined) {
            scoreDisplay = `<div style="font-weight: bold; color: green; margin-bottom: 5px;">AI Score: ${flat.smartScore.toFixed(3)}</div>`;
        }

        card.innerHTML = `
            <img src="${flat.img}" alt="${flat.name}">
            <div class="property-details">
                <h3>${flat.name}</h3>
                ${scoreDisplay}
                <div class="property-price">${priceText}</div>
                <div class="property-info">
                    <span>${flat.bhk} BHK</span>
                    <span>${flat.furnished}</span>
                </div>
                <div class="owner-info">
                    <strong>Direct Owner:</strong> ${flat.owner} (Bina Broker)
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            window.location.href = `details.html?id=${flat.id}`;
        });
        propertyGrid.appendChild(card);
    });
}

function handleSearch() {
    const city = document.getElementById('search-city').value;
    const type = document.getElementById('search-type').value;

    let filteredFlats = allFlats; 

    if (city) {
        filteredFlats = filteredFlats.filter(flat => flat.city === city);
    }
    if (type) {
        filteredFlats = filteredFlats.filter(flat => flat.type === type);
    }

    // Reset smartScore on regular search
    filteredFlats = filteredFlats.map(f => {
        const { smartScore, ...rest } = f;
        return rest;
    });

    populateFlats(filteredFlats);
    document.getElementById('listing-title').innerText = `Showing results...`;
}

// ----------------------------------------------------------------------
// --- Details/Booking & AI Chatbot Functions (AI Feature 1) ---
// ----------------------------------------------------------------------

// Function to handle AI Chatbot interactions
function toggleAIChat() {
    const chatbot = document.getElementById('ai-chatbot');
    chatbot.style.display = chatbot.style.display === 'flex' ? 'none' : 'flex';
}

function addMessageToChat(message, sender) {
    const chatWindow = document.getElementById('ai-chat-window');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerText = message;
    chatWindow.appendChild(messageDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight; // Auto-scroll to bottom
}

function handleAIChatInteraction() {
    const inputField = document.getElementById('ai-chat-input');
    const userMessage = inputField.value.trim();
    if (!userMessage) return;

    addMessageToChat(userMessage, 'user');
    inputField.value = '';

    // Get current flat details for context
    const urlParams = new URLSearchParams(window.location.search);
    const flatId = urlParams.get('id');
    const flat = allFlats.find(f => f.id == flatId);

    // Simulate AI thinking time
    addMessageToChat('AI is thinking...', 'ai');
    
    setTimeout(() => {
        // Remove 'thinking' message
        const thinkingMsg = document.querySelector('.ai-message:last-child');
        if (thinkingMsg && thinkingMsg.innerText === 'AI is thinking...') {
            thinkingMsg.remove();
        }
        
        const aiResponse = getAIResponse(userMessage, flat);
        addMessageToChat(aiResponse, 'ai');
    }, 1000); // 1 second delay
}

function getAIResponse(query, flat) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
        return "Hello! I am the BinaBroker AI. I can tell you anything about this property. Try asking about the price, security, or owner.";
    }

    if (lowerQuery.includes('price') || lowerQuery.includes('cost')) {
        const priceType = flat.type === 'Rent' ? 'monthly rent' : 'selling price';
        return `The ${priceType} is ₹${flat.price.toLocaleString()}. Plus, the initial move-in cost is ₹${(flat.price * 3).toLocaleString()} (for rent) or contact the owner for purchase advance details.`;
    }
    
    if (lowerQuery.includes('owner') || lowerQuery.includes('contact')) {
        return `The owner is ${flat.owner}. Their response rate is ${flat.ownerResponseRate}, so expect a quick reply!`;
    }

    if (lowerQuery.includes('safe') || lowerQuery.includes('security')) {
        return `The safety rating for this neighborhood is ${flat.neighborhoodScore.safetyRating}/10. It's a very secure area according to our data.`;
    }

    if (lowerQuery.includes('commute') || lowerQuery.includes('travel')) {
        return `Your average commute time from this location is about ${flat.neighborhoodScore.commuteTime}.`;
    }
    
    if (lowerQuery.includes('amenities') || lowerQuery.includes('facilities')) {
        return `This flat comes with several amenities including: ${flat.amenities.join(', ')}.`;
    }
    
    if (lowerQuery.includes('suggest') || lowerQuery.includes('recommend')) {
        // Simple suggestion based on the current flat's type and city
        const similarFlat = allFlats.find(f => f.id != flat.id && f.type === flat.type && f.city === flat.city);
        if (similarFlat) {
            return `Based on your interest in ${flat.city} ${flat.type} properties, I recommend checking out Flat ID ${similarFlat.id} (${similarFlat.name}). It has a high Walkability Score of ${similarFlat.neighborhoodScore.walkabilityScore}/10.`;
        }
        return "I can't find a similar flat in the same city right now, but feel free to check other cities on the home page!";
    }

    return "I'm still learning! Please ask me a specific question about the flat's price, security, commute, or the owner. (Tip: Try 'Suggest similar flats')";
}


// --- REST OF THE CODE REMAINS THE SAME ---

function loadFlatDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const flatId = urlParams.get('id');

    if (!flatId) {
        window.location.href = 'home.html';
        return;
    }
    const flat = allFlats.find(f => f.id == flatId);
    if (!flat) {
        document.getElementById('flat-details-content').innerHTML = '<h1>Flat not found.</h1>';
        return;
    }

    let priceText = (flat.type === 'Rent') 
        ? `₹${flat.price.toLocaleString()}/month` 
        : `₹${flat.price.toLocaleString()}`;

    let amenitiesHtml = flat.amenities.map(item => `<li>${item}</li>`).join('');
    
    let mainImgUrl = flat.images[0];
    let thumbnailHtml = flat.images.slice(1).map(img => `<img src="${img}" alt="Thumbnail">`).join('');

    // --- UNIQUE FEATURE 1: NEIGHBORHOOD SCORE ---
    const score = flat.neighborhoodScore;
    const neighborhoodHtml = `
        <div class="score-card">
            <h4>Neighbourhood Score (KYN)</h4>
            <div class="score-item">
                <span>Safety Rating (1-10)</span>
                <span class="score-value">${score.safetyRating}</span>
            </div>
            <div class="score-item">
                <span>Commute Time</span>
                <span class="score-value">${score.commuteTime}</span>
            </div>
            <div class="score-item">
                <span>Walkability Score</span>
                <span class="score-value">${score.walkabilityScore}</span>
            </div>
            <div class="score-item">
                <span>Greenery Index</span>
                <span class="score-value">${score.greeneryIndex}</span>
            </div>
        </div>
    `;

    // --- UNIQUE FEATURE 2: PRICE BREAKDOWN ---
    const initialDeposit = flat.type === 'Rent' ? (flat.price * 2) : 0;
    const moveInCost = flat.type === 'Rent' ? (flat.price + initialDeposit + flat.maintenanceFee) : flat.price;
    const priceBreakdownHtml = `
        <div class="price-breakdown-card">
            <h4>${flat.type === 'Rent' ? 'Move-In Cost Breakdown' : 'Cost Breakdown'}</h4>
            <div class="price-item">
                <span>Monthly ${flat.type} Price:</span>
                <span>₹${flat.price.toLocaleString()}</span>
            </div>
            ${flat.type === 'Rent' ? `
                <div class="price-item">
                    <span>Maintenance Fee:</span>
                    <span>+ ₹${flat.maintenanceFee.toLocaleString()}</span>
                </div>
                <div class="price-item">
                    <span>2 Months Security Deposit:</span>
                    <span>+ ₹${initialDeposit.toLocaleString()}</span>
                </div>
            ` : ''}
            
            <div class="total-cost">
                <span>${flat.type === 'Rent' ? 'Total Move-In Cost' : 'Property Price'}</span>
                <span>₹${moveInCost.toLocaleString()}</span>
            </div>
        </div>
    `;

    document.getElementById('flat-details-content').innerHTML = `
        <section class="card-style">
            <div class="flat-header">
                <h1>${flat.name}</h1>
                <div class="price">${priceText}</div>
            </div>

            <div class="image-gallery">
                <div class="main-image">
                    <img src="${mainImgUrl}" id="main-display-img" alt="Main flat image">
                </div>
                <div class="thumbnail-images">
                    ${thumbnailHtml}
                </div>
            </div>

            <div class="kyp-section">
                <div class="kyp-details">
                    <h3>KYP (Know Your Property)</h3>
                    <p>${flat.details}</p>
                    
                    <h4>Amenities:</h4>
                    <ul class="amenities-list">
                        ${amenitiesHtml}
                    </ul>
                </div>
                <div class="kyp-owner">
                    <h3>Owner Details</h3>
                    <div class="owner-name">${flat.owner}</div>
                    <div class="owner-response-badge">Response Rate: ${flat.ownerResponseRate}</div>
                    <p class="no-broker">Contact owner directly. <br> <strong>Zero Brokerage!</strong></p>
                </div>
            </div>

            <div class="unique-features-grid">
                ${neighborhoodHtml}
                ${priceBreakdownHtml}
            </div>

            <div id="flat-reviews" class="card-style" style="margin-top:20px;">
                <h3>User Reviews</h3>
                <p id="review-list-content">No reviews yet for this property.</p>
            </div>
        </section>
    `;
    
    const mainImgDisplay = document.getElementById('main-display-img');
    document.querySelectorAll('.thumbnail-images img').forEach(img => {
        img.addEventListener('click', (e) => {
            mainImgDisplay.src = e.target.src;
        });
    });
    
    loadFlatReviews(flatId);
}

function handleVirtualTourBooking() {
    const bookingDate = document.getElementById('booking-date').value;
    const msg = document.getElementById('booking-msg');

    if (!bookingDate) {
        msg.innerText = 'Please select a date first.';
        msg.style.color = 'red';
        return;
    }
    
    msg.innerText = `Virtual Tour Confirmed for ${bookingDate}! Link: (Simulated Zoom Link)`;
    msg.style.color = 'blue';
}

function handleBooking() {
    const dateInput = document.getElementById('booking-date');
    const bookingDate = dateInput.value;

    if (!bookingDate) {
        alert('Please select a booking date.');
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const flatId = urlParams.get('id');
    const flat = allFlats.find(f => f.id == flatId);
    
    const paymentAmount = flat.type === 'Rent' ? (flat.price + flat.maintenanceFee) : (flat.price * 0.1); 

    localStorage.setItem('tempBooking', JSON.stringify({
        flatId: flatId, 
        flatName: flat.name, 
        date: bookingDate, 
        img: flat.img,
        price: paymentAmount.toFixed(0), 
        isRent: flat.type === 'Rent' 
    }));
    
    window.location.href = 'payment.html'; 
}


// ----------------------------------------------------------------------
// --- Payment Page Functions (Step 5) ---
// ----------------------------------------------------------------------

function loadPaymentDetails() {
    const tempBooking = JSON.parse(localStorage.getItem('tempBooking'));

    if (!tempBooking) {
        alert('Booking details missing. Redirecting home.');
        window.location.href = 'home.html';
        return;
    }

    const paymentType = tempBooking.isRent 
        ? '1st Month Rent + Maintenance Fee (Advance)' 
        : '10% Advance Payment';
        
    const summaryDetails = document.getElementById('summary-details');
    summaryDetails.innerHTML = `
        <p><strong>Property:</strong> ${tempBooking.flatName}</p>
        <p><strong>Scheduled Date:</strong> ${tempBooking.date}</p>
        <p><strong>Payment Type:</strong> ${paymentType}</p>
    `;

    const payBtn = document.getElementById('pay-now-btn');
    payBtn.innerText = `Pay Now (₹${tempBooking.price.toLocaleString()})`;
    document.getElementById('total-price').innerText = `₹${tempBooking.price.toLocaleString()}`;
}

function handlePayment(e) {
    e.preventDefault(); 
    
    const tempBooking = JSON.parse(localStorage.getItem('tempBooking'));
    
    let myBookings = JSON.parse(localStorage.getItem('myBookings')) || [];

    const newBooking = {
        bookingId: Date.now(),
        flatId: tempBooking.flatId,
        flatName: tempBooking.flatName,
        flatImg: tempBooking.img,
        bookingDate: tempBooking.date,
        status: 'Confirmed',
        hasReviewed: false
    };
    myBookings.push(newBooking);
    localStorage.setItem('myBookings', JSON.stringify(myBookings));

    localStorage.removeItem('tempBooking');

    document.getElementById('payment-msg').innerText = 'Payment successful! Redirecting to dashboard...';
    
    setTimeout(() => {
        alert(`Payment Successful for Booking #${newBooking.bookingId}.`);
        window.location.href = 'dashboard.html';
    }, 1500);
}


// ----------------------------------------------------------------------
// --- Dashboard & Review Functions (Step 4 & 6) ---
// ----------------------------------------------------------------------

function loadBookingsDashboard() {
    const bookingsList = document.getElementById('bookings-list');
    let myBookings = JSON.parse(localStorage.getItem('myBookings')) || [];

    if (myBookings.length === 0) {
        bookingsList.innerHTML = '<div class="card-style"><p>You have no current or past bookings.</p></div>';
        return;
    }
    
    bookingsList.innerHTML = '';
    myBookings.forEach(booking => {
        const item = document.createElement('div');
        item.className = 'booking-item';

        let statusClass = '';
        let statusText = '';
        let refundMessage = '';
        let actionButton = '';

        
        if (booking.status === 'Confirmed') {
            
            if (!booking.hasReviewed) { 
                statusClass = 'status-confirmed';
                statusText = 'Confirmed';
                
                // Show both buttons side-by-side (FIX for cancel/review issue)
                actionButton = `
                    <button class="btn btn-danger cancel-btn" data-id="${booking.bookingId}" style="margin-right: 5px;">Cancel</button>
                    <button class="btn btn-primary review-btn" data-id="${booking.bookingId}">Rate & Review</button>
                `;

            } else { 
                 statusClass = 'status-completed';
                 statusText = 'Completed (Reviewed)';
                 actionButton = `<button class="btn" disabled>Reviewed</button>`;
            }

        } else if (booking.status === 'Cancelled') {
            statusClass = 'status-cancelled';
            statusText = 'Cancelled';
            refundMessage = '<p class="refund-msg">Full Refund Processed. (5-7 working days)</p>';
            actionButton = '<button class="btn" disabled>Refunded</button>';
        }
        
        item.innerHTML = `
            <img src="${booking.flatImg}" alt="${booking.flatName}">
            <div class="booking-details">
                <h4>${booking.flatName}</h4>
                <p><strong>Scheduled Date:</strong> ${booking.bookingDate}</p>
                <p><strong>Booking ID:</strong> #${booking.bookingId}</p>
                <div class="status-badge ${statusClass}">${statusText}</div>
                ${refundMessage}
            </div>
            <div class="action-section">
                ${actionButton}
            </div>
        `;
        bookingsList.appendChild(item);
    });
    
    document.querySelectorAll('.cancel-btn').forEach(btn => {
        btn.addEventListener('click', handleCancelBooking);
    });
    document.querySelectorAll('.review-btn').forEach(btn => {
        btn.addEventListener('click', showReviewForm);
    });
}

function handleCancelBooking(e) {
    const bookingIdToCancel = e.target.getAttribute('data-id');
    
    let myBookings = JSON.parse(localStorage.getItem('myBookings')) || [];
    
    myBookings = myBookings.map(booking => {
        if (booking.bookingId == bookingIdToCancel) {
            booking.status = 'Cancelled';
        }
        return booking;
    });

    localStorage.setItem('myBookings', JSON.stringify(myBookings));
    
    loadBookingsDashboard();
    alert(`Booking #${bookingIdToCancel} has been cancelled. Full refund initiated.`);
}

function loadFlatReviews(flatId) {
    const allReviews = JSON.parse(localStorage.getItem('reviews')) || [];
    const flatReviews = allReviews.filter(review => review.flatId == flatId);
    const reviewContent = document.getElementById('review-list-content');
    
    if (flatReviews.length === 0) {
        reviewContent.innerText = 'No reviews yet for this property.';
        return;
    }
    
    let totalRating = 0;
    let reviewHtml = '';
    
    flatReviews.forEach(review => {
        totalRating += review.rating;
        const stars = '⭐'.repeat(review.rating);
        reviewHtml += `
            <div style="border-bottom: 1px dashed #eee; padding: 10px 0;">
                <p><strong>Rating:</strong> ${stars} (${review.rating}/5)</p>
                <p>${review.comment}</p>
                <p style="font-size:0.8em; color:#999;">- ${review.userEmail}</p>
            </div>
        `;
    });
    
    const avgRating = (totalRating / flatReviews.length).toFixed(1);
    reviewContent.innerHTML = `
        <p style="font-size:1.2em; font-weight:600; margin-bottom:10px;">
            Average Rating: ${avgRating}/5 (${flatReviews.length} reviews)
        </p>
        ${reviewHtml}
    `;
}

function showReviewForm(e) {
    const bookingId = e.target.getAttribute('data-id');
    const formContainer = document.getElementById(`review-modal-${bookingId}`);
    
    if (formContainer) {
        formContainer.remove();
        e.target.innerText = 'Rate & Review';
        return;
    }

    const formHtml = `
        <div id="review-modal-${bookingId}" class="card-style" style="margin-top:20px; border-left: 5px solid var(--primary-color);">
            <h4>Leave a Review for Booking #${bookingId}</h4>
            <form id="review-form-${bookingId}">
                <div class="input-group">
                    <label for="rating-${bookingId}">Rating (1-5)</label>
                    <input type="number" id="rating-${bookingId}" min="1" max="5" value="5" required>
                </div>
                <div class="input-group">
                    <label for="comment-${bookingId}">Comment</label>
                    <textarea id="comment-${bookingId}" rows="3" required></textarea>
                </div>
                <button type="submit" class="btn btn-primary">Submit Review</button>
            </form>
        </div>
    `;
    
    e.target.closest('.booking-item').insertAdjacentHTML('afterend', formHtml);
    e.target.innerText = 'Close Review';

    document.getElementById(`review-form-${bookingId}`).addEventListener('submit', (event) => {
        event.preventDefault();
        submitReview(bookingId);
    });
}

function submitReview(bookingId) {
    const rating = document.getElementById(`rating-${bookingId}`).value;
    const comment = document.getElementById(`comment-${bookingId}`).value;
    
    if (!rating || !comment) return alert('Please fill in all fields.');

    let allReviews = JSON.parse(localStorage.getItem('reviews')) || [];
    let myBookings = JSON.parse(localStorage.getItem('myBookings')) || [];
    const booking = myBookings.find(b => b.bookingId == bookingId);

    const newReview = {
        reviewId: Date.now(),
        bookingId: parseInt(bookingId),
        flatId: booking.flatId,
        userEmail: localStorage.getItem('userEmail'),
        rating: parseInt(rating),
        comment: comment,
        date: new Date().toLocaleDateString()
    };
    allReviews.push(newReview);
    localStorage.setItem('reviews', JSON.stringify(allReviews));

    myBookings = myBookings.map(b => {
        if (b.bookingId == bookingId) {
            b.hasReviewed = true;
        }
        return b;
    });
    localStorage.setItem('myBookings', JSON.stringify(myBookings));

    alert('Review submitted successfully!');
    
    loadBookingsDashboard();
}