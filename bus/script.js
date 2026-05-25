// --- State Management ---
const state = {
    search: {
        source: 'New York',
        destination: 'Boston',
        date: ''
    },
    selectedBus: null,
    selectedSeats: [],
    basePrice: 0,
    taxes: 0,
    totalPrice: 0
};

// --- Mock Data ---
const mockBuses = [
    { id: 1, operator: 'Swift Premium', type: 'A/C Sleeper', departure: '08:00 AM', arrival: '02:00 PM', duration: '6h 00m', price: 45, totalSeats: 40, bookedSeats: [2, 5, 12, 14, 25] },
    { id: 2, operator: 'Nova Express', type: 'A/C Seater', departure: '09:30 AM', arrival: '04:00 PM', duration: '6h 30m', price: 35, totalSeats: 40, bookedSeats: [1, 2, 3, 10, 20, 21] },
    { id: 3, operator: 'LuxeLine', type: 'Volvo A/C Semi-Sleeper', departure: '11:00 AM', arrival: '05:30 PM', duration: '6h 30m', price: 55, totalSeats: 40, bookedSeats: [5, 6, 15, 16] },
    { id: 4, operator: 'NightRider', type: 'A/C Sleeper', departure: '10:00 PM', arrival: '05:00 AM', duration: '7h 00m', price: 50, totalSeats: 40, bookedSeats: [1, 4, 8, 9, 30, 31, 32] }
];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Set default date to today
    const dateInput = document.getElementById('journey-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.min = today;

    // Attach Event Listeners
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    document.getElementById('proceed-payment-btn').addEventListener('click', proceedToPayment);
    document.getElementById('pay-now-btn').addEventListener('click', processPayment);
    
    // Payment Method Selection
    document.querySelectorAll('.method-card').forEach(card => {
        card.addEventListener('click', function() {
            document.querySelectorAll('.method-card').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            this.querySelector('input').checked = true;
        });
    });

    // Formatting Card Number
    document.getElementById('card-number').addEventListener('input', function (e) {
        let value = e.target.value.replace(/\D/g, '');
        let formattedValue = '';
        for (let i = 0; i < value.length; i++) {
            if (i > 0 && i % 4 === 0) formattedValue += ' ';
            formattedValue += value[i];
        }
        e.target.value = formattedValue;
    });

    // Formatting Expiry Date
    document.getElementById('card-expiry').addEventListener('input', function (e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });
});

// --- View Navigation ---
function switchView(viewId, navElement = null) {
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
    
    if (navElement) {
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        navElement.classList.add('active');
    }

    window.scrollTo(0, 0);
}

function goBack(viewId) {
    switchView(viewId);
}

// --- Search Logic ---
function handleSearch() {
    const source = document.getElementById('source').value;
    const destination = document.getElementById('destination').value;
    const dateStr = document.getElementById('journey-date').value;

    if (!source || !destination || !dateStr) {
        alert("Please fill in all search fields.");
        return;
    }

    state.search = { source, destination, date: new Date(dateStr) };
    
    // Update Results Header
    document.getElementById('display-route').textContent = `${source} to ${destination}`;
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    document.getElementById('display-date').textContent = state.search.date.toLocaleDateString('en-GB', options);

    renderBusList();
    switchView('results-view');
}

// --- Render Bus List ---
function renderBusList() {
    const container = document.getElementById('bus-list-container');
    container.innerHTML = '';

    mockBuses.forEach(bus => {
        const card = document.createElement('div');
        card.className = 'bus-card';
        card.innerHTML = `
            <div class="bus-operator">
                <h3>${bus.operator}</h3>
                <span class="bus-type">${bus.type}</span>
                <p style="margin-top: 10px; font-size: 0.9rem; color: var(--text-muted);">
                    <i class="fa-solid fa-star" style="color: #fbbf24;"></i> 4.5 | ${bus.totalSeats - bus.bookedSeats.length} Seats Left
                </p>
            </div>
            <div class="bus-timing">
                <div class="time-block">
                    <div class="time">${bus.departure}</div>
                    <div class="place">${state.search.source}</div>
                </div>
                <div class="duration">${bus.duration}</div>
                <div class="time-block">
                    <div class="time">${bus.arrival}</div>
                    <div class="place">${state.search.destination}</div>
                </div>
            </div>
            <div class="bus-action">
                <div class="price">$${bus.price}</div>
                <button class="btn-primary glow-effect" onclick="selectBus(${bus.id})">View Seats</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// --- Seat Selection Logic ---
function selectBus(busId) {
    state.selectedBus = mockBuses.find(b => b.id === busId);
    state.selectedSeats = [];
    updateBookingSummary();
    
    document.getElementById('selected-bus-name').textContent = `${state.selectedBus.operator} - ${state.selectedBus.type}`;
    
    renderSeatGrid();
    switchView('seat-view');
}

function renderSeatGrid() {
    const grid = document.getElementById('seat-grid');
    grid.innerHTML = '';
    
    const totalSeats = state.selectedBus.totalSeats;
    const bookedSeats = state.selectedBus.bookedSeats;

    for (let i = 1; i <= totalSeats; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat seat-row-item';
        seat.textContent = i;
        seat.dataset.seatNumber = i;

        if (bookedSeats.includes(i)) {
            seat.classList.add('booked');
        } else {
            seat.addEventListener('click', () => toggleSeat(i, seat));
        }

        grid.appendChild(seat);
    }
}

function toggleSeat(seatNumber, seatElement) {
    const index = state.selectedSeats.indexOf(seatNumber);
    if (index === -1) {
        // Limit max seats to 6
        if (state.selectedSeats.length >= 6) {
            alert("You can only select up to 6 seats per booking.");
            return;
        }
        state.selectedSeats.push(seatNumber);
        seatElement.classList.add('selected');
    } else {
        state.selectedSeats.splice(index, 1);
        seatElement.classList.remove('selected');
    }
    
    updateBookingSummary();
}

function updateBookingSummary() {
    const seatCount = state.selectedSeats.length;
    
    state.basePrice = seatCount * state.selectedBus.price;
    state.taxes = state.basePrice * 0.1; // 10% tax
    state.totalPrice = state.basePrice + state.taxes;

    document.getElementById('summary-seats').textContent = seatCount > 0 ? state.selectedSeats.join(', ') : 'None';
    document.getElementById('summary-fare').textContent = `$${state.basePrice.toFixed(2)}`;
    document.getElementById('summary-taxes').textContent = `$${state.taxes.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${state.totalPrice.toFixed(2)}`;
    
    const proceedBtn = document.getElementById('proceed-payment-btn');
    if (seatCount > 0) {
        proceedBtn.disabled = false;
        proceedBtn.textContent = `Proceed to Pay $${state.totalPrice.toFixed(2)}`;
    } else {
        proceedBtn.disabled = true;
        proceedBtn.textContent = 'Proceed to Payment';
    }
}

// --- Payment Logic ---
function proceedToPayment() {
    const email = document.getElementById('passenger-email').value;
    const phone = document.getElementById('passenger-phone').value;

    if (!email || !phone) {
        alert("Please provide contact details.");
        return;
    }

    document.getElementById('final-pay-amount').textContent = `$${state.totalPrice.toFixed(2)}`;
    switchView('payment-view');
}

function processPayment() {
    const btn = document.getElementById('pay-now-btn');
    
    // Simple Validation
    const activeMethod = document.querySelector('.method-card.active input').parentNode.innerText.trim();
    if(activeMethod === "Credit / Debit Card") {
        const name = document.getElementById('card-name').value;
        const number = document.getElementById('card-number').value;
        const expiry = document.getElementById('card-expiry').value;
        const cvv = document.getElementById('card-cvv').value;

        if(!name || number.length < 19 || expiry.length < 5 || cvv.length < 3) {
            alert("Please fill in all card details correctly.");
            return;
        }
    }

    // Simulate Processing
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    btn.disabled = true;

    setTimeout(() => {
        btn.innerHTML = 'Pay Now';
        btn.disabled = false;
        showSuccess();
    }, 2000);
}

// --- Success Logic ---
function showSuccess() {
    // Fill Ticket Details
    document.getElementById('ticket-source').textContent = state.search.source;
    document.getElementById('ticket-dest').textContent = state.search.destination;
    
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    document.getElementById('ticket-date').textContent = state.search.date.toLocaleDateString('en-GB', options);
    
    document.getElementById('ticket-seats').textContent = state.selectedSeats.join(', ');
    document.getElementById('ticket-bus').textContent = state.selectedBus.operator;
    
    // Generate Random Ticket ID
    const randomId = Math.floor(Math.random() * 90000) + 10000;
    const randomChar = String.fromCharCode(65 + Math.floor(Math.random() * 26));
    document.getElementById('ticket-id').textContent = `#BSW-${randomId}${randomChar}`;

    switchView('success-view');
}

// --- Manage Booking Logic ---
function retrieveBooking() {
    const pnr = document.getElementById('search-pnr').value;
    const email = document.getElementById('search-email').value;
    const displayArea = document.getElementById('retrieved-ticket-details');

    if (!pnr || !email) {
        alert("Please enter both Ticket Number and Email.");
        return;
    }

    // Mocking a retrieved ticket
    displayArea.classList.remove('hidden');
    displayArea.innerHTML = `
        <div class="ticket-preview" style="margin-bottom: 0;">
            <div class="ticket-header">
                <span>VoyageLines Ticket</span>
                <span>${pnr.toUpperCase()}</span>
            </div>
            <div class="ticket-body">
                <div class="ticket-route">
                    <div class="city">New York</div>
                    <i class="fa-solid fa-arrow-right-long"></i>
                    <div class="city">Boston</div>
                </div>
                <div class="ticket-info">
                    <div>
                        <small>Date</small>
                        <strong>24 May 2026</strong>
                    </div>
                    <div>
                        <small>Seats</small>
                        <strong>1A, 1B</strong>
                    </div>
                    <div>
                        <small>Status</small>
                        <strong style="color: var(--success);">Confirmed</strong>
                    </div>
                </div>
                <div style="margin-top: 20px; display: flex; gap: 10px;">
                    <button class="btn-secondary" onclick="window.print()">Print Ticket</button>
                    <button class="btn-primary" style="background: var(--danger);" onclick="cancelBooking()">Cancel Trip</button>
                </div>
            </div>
        </div>
    `;
}

function cancelBooking() {
    if(confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) {
        alert("Booking cancelled successfully. Refund initiated to original payment method.");
        document.getElementById('retrieved-ticket-details').classList.add('hidden');
        document.getElementById('search-pnr').value = '';
        document.getElementById('search-email').value = '';
    }
}

// --- Auth Logic ---
function toggleAuth(type) {
    document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.auth-form-container').forEach(form => form.classList.remove('active'));

    if (type === 'login') {
        document.querySelectorAll('.auth-tab')[0].classList.add('active');
        document.getElementById('login-form').classList.add('active');
    } else {
        document.querySelectorAll('.auth-tab')[1].classList.add('active');
        document.getElementById('signup-form').classList.add('active');
    }
}

function simulateAuth(type) {
    const btnText = type === 'login' ? 'Logging in...' : 'Creating Account...';
    const originalText = type === 'login' ? 'Login to Account' : 'Create Account';
    const activeForm = document.getElementById(type + '-form');
    const inputs = activeForm.querySelectorAll('input');
    const btn = activeForm.querySelector('.btn-primary');

    let isValid = true;
    inputs.forEach(input => {
        if (input.type !== 'checkbox' && !input.value) isValid = false;
    });

    if (!isValid) {
        alert("Please fill in all required fields.");
        return;
    }

    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + btnText;
    btn.disabled = true;

    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
        alert(type === 'login' ? "Logged in successfully!" : "Account created successfully!");
        
        // Change Nav Button Text
        const loginBtn = document.querySelector('.btn-login');
        loginBtn.innerHTML = '<i class="fa-solid fa-user"></i> My Account';
        loginBtn.setAttribute('onclick', "switchView('profile-view', this); return false;");
        
        switchView('home-view', document.querySelector('.nav-item')); // Switch to home
        
        // Reset forms
        inputs.forEach(input => {
            if (input.type !== 'checkbox') input.value = '';
        });
    }, 1500);
}

function logout() {
    if(confirm("Are you sure you want to logout?")) {
        const loginBtn = document.querySelector('.btn-login');
        loginBtn.innerHTML = 'Login / Sign Up';
        loginBtn.setAttribute('onclick', "switchView('auth-view', this); return false;");
        switchView('home-view', document.querySelector('.nav-item'));
        alert("Logged out successfully.");
    }
}
