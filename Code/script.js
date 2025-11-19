const moodPlaylists = {
    happy: {
      music: "https://open.spotify.com/embed/playlist/37i9dQZF1DXdPec7aLTmlC",
      quote: "Happiness is contagious — share it!",
      title: "Happy Vibes"
    },
    sad: {
      music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX7qK8ma5wgG1",
      quote: "It's okay to feel sad. Music heals.",
      title: "Melancholy Mood"
    },
    angry: {
      music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX1s9knjP51Oa",
      quote: "Breathe. Let your anger flow into the beat.",
      title: "Release the Fire"
    },
    relaxed: {
      music: "https://open.spotify.com/embed/playlist/37i9dQZF1DXaXB8fQg7xif",
      quote: "Take a deep breath. Relax and enjoy.",
      title: "Chill Vibes"
    },
    love: {
      music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX50QitC6Oqtn",
      quote: "Love makes the world brighter.",
      title: "Romantic Mood"
    },
    focus: {
      music: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO",
      quote: "Channel your energy into productivity.",
      title: "Deep Focus"
    }
  };
  
  let currentMood = null;
  
  let isPlayerExpanded = false;

  function testMood(mood) {
    const playlist = moodPlaylists[mood];
    if (!playlist) {
      console.error(`No playlist found for mood: ${mood}`);
      return;
    }

    document.querySelector('.fixed .text-xs').textContent = `Playing ${playlist.title}`;
 
    if (!isPlayerExpanded) {
      togglePlayer();
    }
    
    updateSpotifyPlayer(playlist.music);
  }

  function togglePlayer() {
    const container = document.getElementById('spotify-player-container');
    const toggleBtn = document.getElementById('toggle-player-btn');
    const icon = toggleBtn.querySelector('i');
    
    if (isPlayerExpanded) {
      container.style.height = '0px';
      icon.className = 'fas fa-chevron-up text-lg';
      isPlayerExpanded = false;
    } else {
      container.style.height = '152px';
      icon.className = 'fas fa-chevron-down text-lg';
      isPlayerExpanded = true;
    }
  }
  
  function updateSpotifyPlayer(playlistUrl) {
    const iframe = document.getElementById('spotify-player');
    const container = document.getElementById('spotify-player-container');
    
    if (iframe && container) {
      container.style.opacity = '0.5';
      container.style.transition = 'opacity 0.3s ease';

      iframe.src = '';

      setTimeout(() => {
        iframe.src = playlistUrl;

        setTimeout(() => {
          container.style.opacity = '1';
        }, 500);
      }, 100);
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    console.log('Moodable Music Player loaded successfully');

    const toggleBtn = document.getElementById('toggle-player-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', togglePlayer);
    }
  });