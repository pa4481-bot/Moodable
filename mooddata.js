// Authentication check and mood data functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is authenticated
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const authToken = localStorage.getItem('authToken');
    const username = localStorage.getItem('username');
    
    if (!isLoggedIn || isLoggedIn !== 'true' || !authToken) {
        window.location.href = 'login.html';
        return;
    }
    
    // Show welcome message with username
    if (username) {
        document.getElementById('welcomeMessage').textContent = `Welcome, ${username}!`;
    }

    // Setup navigation buttons
    document.getElementById('backBtn').addEventListener('click', function() {
        window.location.href = 'index.html';
    });

    document.getElementById('logoutBtn').addEventListener('click', function() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('moodHistory'); // Also clear mood history on logout if desired
        window.location.href = 'login.html';
    });

    // Initialize mood analytics
    initializeMoodAnalytics();
});

function initializeMoodAnalytics() {
    // Get mood history from localStorage
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    
    // Display analytics based on real data
    displayRecentMoods(moodHistory);
    displayMoodFrequencyChart(moodHistory);
    displayWeeklyTrendsChart(moodHistory);
    displayMostFrequentMood(moodHistory);
    displayDailyPatternChart(moodHistory);
    displayMoodInsights(moodHistory);
    
    // Update data summary
    updateDataSummary(moodHistory);
}

function displayRecentMoods(moodHistory) {
    const recentMoodsContainer = document.getElementById('recentMoods');
    const recentMoods = moodHistory.slice(-10).reverse(); // Get last 10, most recent first
    
    if (recentMoods.length === 0) {
        recentMoodsContainer.innerHTML = `
            <div class="no-data">
                <i class="fas fa-music" style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>No mood data yet</p>
                <p style="font-size: 14px; margin-top: 10px;">Start selecting moods on the main page to see your analytics!</p>
            </div>
        `;
        return;
    }
    
    const moodIcons = {
        happy: '😊',
        sad: '😢',
        energetic: '⚡',
        relaxed: '😌',
        focus: '🎯',
        love: '❤️'
    };
    
    const moodLabels = {
        happy: 'Happy',
        sad: 'Sad',
        energetic: 'Energetic',
        relaxed: 'Relaxed',
        focus: 'Focused',
        love: 'Romantic'
    };
    
    let html = '';
    recentMoods.forEach(entry => {
        const date = new Date(entry.timestamp);
        const timeString = date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
        const dateString = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        html += `
            <div class="recent-mood-item">
                <div class="mood-icon-small">${moodIcons[entry.mood]}</div>
                <div class="mood-info">
                    <span class="mood-name">${moodLabels[entry.mood]}</span>
                    <span class="mood-time">${dateString} • ${timeString}</span>
                </div>
            </div>
        `;
    });
    
    recentMoodsContainer.innerHTML = html;
}

function displayMoodFrequencyChart(moodHistory) {
    const ctx = document.getElementById('moodFrequencyChart').getContext('2d');
    
    if (moodHistory.length === 0) {
        ctx.canvas.style.display = 'none';
        document.querySelector('#moodFrequencyChart').parentElement.innerHTML = `
            <div class="no-data">
                <p>No data for chart</p>
                <p style="font-size: 14px; margin-top: 10px;">Select some moods to see your frequency distribution</p>
            </div>
        `;
        return;
    }
    
    // Count mood frequencies
    const moodCounts = {};
    moodHistory.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });
    
    const moodLabels = {
        happy: 'Happy',
        sad: 'Sad',
        energetic: 'Energetic',
        relaxed: 'Relaxed',
        focus: 'Focused',
        love: 'Romantic'
    };
    
    const moodColors = {
        happy: '#FFD93D',
        sad: '#6BC5D2',
        energetic: '#FF6B6B',
        relaxed: '#4ECDC4',
        focus: '#45B7D1',
        love: '#FF9FF3'
    };
    
    const labels = Object.keys(moodCounts).map(mood => moodLabels[mood]);
    const data = Object.values(moodCounts);
    const backgroundColors = Object.keys(moodCounts).map(mood => moodColors[mood]);
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 2,
                borderColor: '#181818'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#FFFFFF',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = moodHistory.length;
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function displayWeeklyTrendsChart(moodHistory) {
    const ctx = document.getElementById('weeklyTrendsChart').getContext('2d');
    
    if (moodHistory.length === 0) {
        ctx.canvas.style.display = 'none';
        document.querySelector('#weeklyTrendsChart').parentElement.innerHTML = `
            <div class="no-data">
                <p>No data for weekly trends</p>
            </div>
        `;
        return;
    }
    
    // Group by day of week (0 = Sunday, 1 = Monday, etc.)
    const dayCounts = [0, 0, 0, 0, 0, 0, 0]; // Sunday to Saturday
    
    moodHistory.forEach(entry => {
        const date = new Date(entry.timestamp);
        dayCounts[date.getDay()]++;
    });
    
    // Reorder to start with Monday
    const reorderedCounts = [
        dayCounts[1], // Monday
        dayCounts[2], // Tuesday
        dayCounts[3], // Wednesday
        dayCounts[4], // Thursday
        dayCounts[5], // Friday
        dayCounts[6], // Saturday
        dayCounts[0]  // Sunday
    ];
    
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Mood Selections',
                data: reorderedCounts,
                borderColor: '#1DB954',
                backgroundColor: 'rgba(29, 185, 84, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#1DB954',
                pointBorderColor: '#FFFFFF',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#B3B3B3'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#B3B3B3'
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: '#FFFFFF'
                    }
                }
            }
        }
    });
}

function displayMostFrequentMood(moodHistory) {
    const container = document.getElementById('mostFrequentMood');
    
    if (moodHistory.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-chart-bar" style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>No data yet</p>
            </div>
        `;
        return;
    }
    
    // Count mood frequencies
    const moodCounts = {};
    moodHistory.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });
    
    // Find most frequent mood
    let mostFrequent = '';
    let maxCount = 0;
    
    Object.keys(moodCounts).forEach(mood => {
        if (moodCounts[mood] > maxCount) {
            mostFrequent = mood;
            maxCount = moodCounts[mood];
        }
    });
    
    const moodIcons = {
        happy: '😊',
        sad: '😢',
        energetic: '⚡',
        relaxed: '😌',
        focus: '🎯',
        love: '❤️'
    };
    
    const moodLabels = {
        happy: 'Happy',
        sad: 'Sad',
        energetic: 'Energetic',
        relaxed: 'Relaxed',
        focus: 'Focused',
        love: 'Romantic'
    };
    
    container.innerHTML = `
        <div class="frequent-mood-display">
            <div class="mood-icon-large">${moodIcons[mostFrequent]}</div>
            <div class="mood-stats">
                <h3>${moodLabels[mostFrequent]}</h3>
                <p>Selected ${maxCount} times</p>
                <p class="percentage">${Math.round((maxCount / moodHistory.length) * 100)}% of your moods</p>
            </div>
        </div>
    `;
}

function displayDailyPatternChart(moodHistory) {
    const ctx = document.getElementById('dailyPatternChart').getContext('2d');
    
    if (moodHistory.length === 0) {
        ctx.canvas.style.display = 'none';
        document.querySelector('#dailyPatternChart').parentElement.innerHTML = `
            <div class="no-data">
                <p>No data for daily pattern</p>
            </div>
        `;
        return;
    }
    
    // Group by hour of day
    const hourCounts = Array(24).fill(0);
    moodHistory.forEach(entry => {
        const hour = new Date(entry.timestamp).getHours();
        hourCounts[hour]++;
    });
    
    const hours = Array.from({length: 24}, (_, i) => {
        const hour = i % 12 || 12;
        const period = i < 12 ? 'AM' : 'PM';
        return `${hour}${period}`;
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: hours,
            datasets: [{
                label: 'Mood Selections',
                data: hourCounts,
                backgroundColor: 'rgba(29, 185, 84, 0.6)',
                borderColor: '#1DB954',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#B3B3B3'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#B3B3B3',
                        maxRotation: 0
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function displayMoodInsights(moodHistory) {
    const container = document.getElementById('moodInsights');
    
    if (moodHistory.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-lightbulb" style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>No insights available yet</p>
                <p style="font-size: 14px; margin-top: 10px;">Start selecting moods to discover your patterns!</p>
            </div>
        `;
        return;
    }
    
    // Calculate insights
    const totalMoods = moodHistory.length;
    const moodCounts = {};
    const hourCounts = Array(24).fill(0);
    const dayCounts = Array(7).fill(0);
    
    moodHistory.forEach(entry => {
        const date = new Date(entry.timestamp);
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        hourCounts[date.getHours()]++;
        dayCounts[date.getDay()]++;
    });
    
    // Find peak hour
    const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
    const peakHourFormatted = `${peakHour % 12 || 12}${peakHour < 12 ? 'AM' : 'PM'}`;
    
    // Find most active day
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const mostActiveDayIndex = dayCounts.indexOf(Math.max(...dayCounts));
    const mostActiveDay = dayNames[mostActiveDayIndex];
    
    // Find mood diversity
    const uniqueMoods = Object.keys(moodCounts).length;
    
    // Calculate average moods per day
    const firstDate = new Date(moodHistory[0].timestamp);
    const lastDate = new Date(moodHistory[moodHistory.length - 1].timestamp);
    const daysTracked = Math.max(1, Math.ceil((lastDate - firstDate) / (1000 * 60 * 60 * 24)));
    const avgMoodsPerDay = (totalMoods / daysTracked).toFixed(1);
    
    const insights = [
        `You've tracked <strong>${totalMoods} mood selections</strong> so far!`,
        `Your most active time is around <strong>${peakHourFormatted}</strong>`,
        `<strong>${mostActiveDay}s</strong> are your most mood-active days`,
        `You've experienced <strong>${uniqueMoods} different mood patterns</strong>`,
        `Average of <strong>${avgMoodsPerDay} moods per day</strong>`
    ];
    
    let html = '<div class="insights-list">';
    insights.forEach(insight => {
        html += `
            <div class="insight-item">
                <i class="fas fa-lightbulb"></i>
                <span>${insight}</span>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

function updateDataSummary(moodHistory) {
    // Update the analytics header with summary info
    const analyticsHeader = document.querySelector('.analytics-header p');
    if (moodHistory.length > 0) {
        const firstDate = new Date(moodHistory[0].timestamp);
        const daysTracked = Math.ceil((new Date() - firstDate) / (1000 * 60 * 60 * 24));
        analyticsHeader.textContent = `Tracking ${moodHistory.length} mood selections over ${daysTracked} days. Discover your emotional patterns!`;
    }
}