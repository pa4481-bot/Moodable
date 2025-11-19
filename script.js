// Authentication check - redirect to login if not authenticated
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is authenticated using the new storage keys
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
    } else {
        document.getElementById('welcomeMessage').textContent = 'Welcome to MoodTunes!';
    }
    
    // Setup logout functionality
    document.getElementById('logoutBtn').addEventListener('click', function() {
        // Clear authentication data using the new storage keys
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        localStorage.removeItem('isLoggedIn');
        
        // Redirect to login page
        window.location.href = 'login.html';
    });
    
    // Initialize the music app functionality
    initializeMusicApp();
});

// Music App Functionality
function initializeMusicApp() {
    // Mood data with Spotify embed links
    const moods = {
        happy: {
            music: "https://open.spotify.com/embed/playlist/37i9dQZF1DXdPec7aLTmlC",
            quote: "Happiness is contagious — share it!",
            title: "Happy Vibes",
            description: "Your selected mood: <strong>Happy</strong>. This playlist is filled with upbeat and cheerful songs to match your current mood. Perfect for lifting your spirits and keeping you in a positive state of mind.",
            cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
        },
        sad: {
            music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX7qK8ma5wgG1",
            quote: "It's okay to feel sad. Music heals.",
            title: "Melancholy Mood",
            description: "Your selected mood: <strong>Sad</strong>. This collection of emotional and comforting songs is here to accompany you through difficult moments and help process your feelings.",
            cover: "https://images.unsplash.com/photo-1571974599782-87624638275f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
        },
        energetic: {
            music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX70RN3TfWWJh",
            quote: "Fuel your fire. Move with the rhythm!",
            title: "Energy Boost",
            description: "Your selected mood: <strong>Energetic</strong>. Get ready to move with these high-energy tracks that will fuel your workouts, dance sessions, or any activity requiring an extra boost.",
            cover: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
        },
        relaxed: {
            music: "https://open.spotify.com/embed/playlist/37i9dQZF1DXaXB8fQg7xif",
            quote: "Take a deep breath. Relax and enjoy.",
            title: "Chill Vibes",
            description: "Your selected mood: <strong>Relaxed</strong>. Unwind with these calming melodies perfect for meditation, reading, or simply taking a moment to breathe and decompress.",
            cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
        },
        love: {
            music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX50QitC6Oqtn",
            quote: "Love makes the world brighter.",
            title: "Romantic Mood",
            description: "Your selected mood: <strong>Romantic</strong>. Set the mood with these intimate ballads and love songs perfect for date nights, anniversaries, or simply celebrating love.",
            cover: "https://images.unsplash.com/photo-1516487106395-f3d756daf54c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
        },
        focus: {
            music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO",
            quote: "Channel your energy into productivity.",
            title: "Deep Focus",
            description: "Your selected mood: <strong>Focused</strong>. Enhance your concentration with these instrumental and ambient tracks designed to minimize distractions and maximize productivity.",
            cover: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1469&q=80"
        }
    };

    // Mood selection functionality
    const moodCards = document.querySelectorAll('.mood-card');
    
    moodCards.forEach(card => {
        card.addEventListener('click', () => {
            // Remove active class from all cards
            moodCards.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked card
            card.classList.add('active');
            
            // Get the selected mood
            const selectedMood = card.dataset.mood;
            
            // Update the playlist based on mood
            updatePlaylist(selectedMood);
            
            // Track the mood selection
            trackMoodSelection(selectedMood);
        });
    });

    function updatePlaylist(mood) {
        const playlistTitle = document.querySelector('.playlist-details h3');
        const playlistDesc = document.querySelector('.playlist-details p');
        const playlistCover = document.querySelector('.playlist-cover');
        const spotifyPlayer = document.querySelector('.spotify-player');
        const moodQuote = document.querySelector('.mood-quote');
        
        if (moods[mood]) {
            playlistTitle.textContent = moods[mood].title;
            playlistDesc.innerHTML = moods[mood].description;
            playlistCover.src = moods[mood].cover;
            spotifyPlayer.src = moods[mood].music;
            moodQuote.textContent = moods[mood].quote;
        }
    }
    
    // Track mood selection in localStorage
    function trackMoodSelection(mood) {
        const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
        const now = new Date();
        
        const moodEntry = {
            mood: mood,
            timestamp: now.toISOString(),
            hour: now.getHours(),
            day: now.getDay(),
            date: now.toDateString()
        };
        
        moodHistory.push(moodEntry);
        localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
        
        console.log(`Mood tracked: ${mood} at ${now.toLocaleString()}`);
    }
    
    // Mood Data button functionality
    const moodDataBtn = document.getElementById('moodDataBtn');
    
    moodDataBtn.addEventListener('click', () => {
        window.location.href = 'mooddata.html';
    });
}