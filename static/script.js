// ========================================
// DOM ELEMENTS
// ========================================
const form = document.getElementById('careerForm');
const loading = document.getElementById('loading');
const resultsDiv = document.getElementById('results');
const submitBtn = form.querySelector('.submit-btn');

// Form inputs
const skillsInput = document.getElementById('skills');
const interestsInput = document.getElementById('interests');
const educationSelect = document.getElementById('education');

// ========================================
// FORM SUBMISSION HANDLER
// ========================================
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get form values
    const skills = skillsInput.value.trim();
    const interests = interestsInput.value.trim();
    const education = educationSelect.value;

    // Validate inputs
    if (!skills || !interests || !education) {
        showAlert('Please fill in all fields', 'error');
        return;
    }

    // Show loading state
    showLoading(true);
    clearResults();
    disableSubmitButton(true);

    try {
        // Make API request
        const response = await fetch('/recommend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                skills: skills,
                interests: interests,
                education: education
            })
        });

        const data = await response.json();

        // Hide loading
        showLoading(false);
        disableSubmitButton(false);

        // Handle errors
        if (data.error) {
            showErrorMessage(data.error);
            return;
        }

        // Handle empty results
        if (!data || data.length === 0) {
            showNoResults();
            return;
        }

        // Display results
        displayResults(data);

    } catch (error) {
        // Handle connection errors
        showLoading(false);
        disableSubmitButton(false);
        showConnectionError();
        console.error('Error:', error);
    }
});

// ========================================
// DISPLAY RESULTS FUNCTION
// ========================================
function displayResults(careers) {
    // Create results grid
    resultsDiv.innerHTML = '<div class="results"></div>';
    const resultsGrid = resultsDiv.querySelector('.results');

    // Create career cards
    careers.forEach((career, index) => {
        const card = createCareerCard(career, index);
        resultsGrid.appendChild(card);
    });

    // Smooth scroll to results
    setTimeout(() => {
        resultsDiv.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest' 
        });
    }, 100);
}

// ========================================
// CREATE CAREER CARD
// ========================================
function createCareerCard(career, index) {
    const card = document.createElement('div');
    card.className = 'career-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    card.innerHTML = `
        <div class="career-header">
            <div class="career-name">${escapeHtml(career.name)}</div>
            <div class="match-score">${career.score}% Match</div>
        </div>
        <div class="career-description">${escapeHtml(career.description)}</div>
        <div class="career-details">
            <div class="detail-item">
                <span class="detail-icon">💰</span>
                <span><span class="detail-label">Salary:</span> ${escapeHtml(career.salary)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-icon">📈</span>
                <span><span class="detail-label">Growth:</span> ${escapeHtml(career.growth)}</span>
            </div>
        </div>
    `;
    
    return card;
}

// ========================================
// ERROR & MESSAGE DISPLAYS
// ========================================
function showNoResults() {
    resultsDiv.innerHTML = `
        <div class="no-results fade-in">
            <h2>🔍 No Matches Found</h2>
            <p>We couldn't find any careers matching your profile.</p>
            <p style="margin-top: 10px; color: #666;">
                Try adjusting your skills, interests, or education level to find better matches.
            </p>
        </div>
    `;
}

function showErrorMessage(message) {
    resultsDiv.innerHTML = `
        <div class="no-results fade-in">
            <h2>⚠️ Error</h2>
            <p>${escapeHtml(message)}</p>
        </div>
    `;
}

function showConnectionError() {
    resultsDiv.innerHTML = `
        <div class="no-results fade-in">
            <h2>⚠️ Connection Error</h2>
            <p>Unable to connect to the server. Please check your connection and try again.</p>
        </div>
    `;
}

function showAlert(message, type = 'info') {
    alert(message);
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
}

function clearResults() {
    resultsDiv.innerHTML = '';
}

function disableSubmitButton(disabled) {
    submitBtn.disabled = disabled;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// INPUT ENHANCEMENTS
// ========================================

// Auto-capitalize first letter of each skill/interest
skillsInput.addEventListener('blur', formatInput);
interestsInput.addEventListener('blur', formatInput);

function formatInput(e) {
    const input = e.target;
    const values = input.value.split(',').map(v => {
        v = v.trim();
        return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
    });
    input.value = values.join(', ');
}

// Add input validation styling
skillsInput.addEventListener('input', validateSkillsInput);
interestsInput.addEventListener('input', validateInterestsInput);

function validateSkillsInput(e) {
    const value = e.target.value.trim();
    if (value && value.split(',').filter(s => s.trim()).length > 0) {
        e.target.style.borderColor = '#667eea';
    } else {
        e.target.style.borderColor = '#e0e0e0';
    }
}

function validateInterestsInput(e) {
    const value = e.target.value.trim();
    if (value && value.split(',').filter(i => i.trim()).length > 0) {
        e.target.style.borderColor = '#667eea';
    } else {
        e.target.style.borderColor = '#e0e0e0';
    }
}

// ========================================
// KEYBOARD SHORTCUTS
// ========================================
document.addEventListener('keydown', (e) => {
    // Submit form with Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (!submitBtn.disabled) {
            form.dispatchEvent(new Event('submit'));
        }
    }
});

// ========================================
// PAGE LOAD ANIMATIONS
// ========================================
window.addEventListener('load', () => {
    // Add fade-in class to form card
    const formCard = document.querySelector('.form-card');
    if (formCard) {
        formCard.classList.add('fade-in');
    }
    
    // Focus on first input
    skillsInput.focus();
});

// ========================================
// CONSOLE WELCOME MESSAGE
// ========================================
console.log('%c🧭 CareerCompass', 'color: #667eea; font-size: 24px; font-weight: bold;');
console.log('%cWelcome to CareerCompass! Find your perfect career path.', 'color: #764ba2; font-size: 14px;');