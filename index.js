// DOM Elements
const musicPlayer = document.querySelector('.music-player');
const albumArt = document.getElementById('album-art');
const songTitle = document.getElementById('song-title');
const songArtist = document.getElementById('song-artist');
const progress = document.getElementById('progress');
const progressContainer = document.getElementById('progress-container');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');
const sleepTimerBtn = document.getElementById('sleep-timer-btn');
const playlistBtn = document.getElementById('playlist-btn');
const favoriteBtn = document.getElementById('favorite-btn');
const shareBtn = document.getElementById('share-btn');
const speedBtn = document.getElementById('speed-btn');
const settingsBtn = document.getElementById('settings-btn');
const backgroundOptions = document.getElementById('background-options');

// Modal elements
const sleepTimerModal = document.getElementById('sleep-timer-modal');
const playlistModal = document.getElementById('playlist-modal');
const speedModal = document.getElementById('speed-modal');
const closeSleepTimer = document.getElementById('close-sleep-timer');
const closePlaylist = document.getElementById('close-playlist');
const closeSpeed = document.getElementById('close-speed');
const sleepTimerDisplay = document.getElementById('sleep-timer-display');
const cancelSleepTimer = document.getElementById('cancel-sleep-timer');
const playlistContainer = document.getElementById('playlist-container');
const notification = document.getElementById('notification');

// Music data
// Music data
const defaultSongs = [
    {
        title: "Blinding Lights",
        artist: "kk",
        src: "kk_songs.m4a",  // Fixed file name
        duration: 3201,
        cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
        favorite: false
    },
    {
        title: "Levitating",
        artist: "kk",
        src: "kk_songs.m4a",  // Fixed file name
        duration: 3201,
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
        favorite: true
    },
    {
        title: "Stay",
        artist: "The Kid LAROI, Justin Bieber",
        src: "kk_songs.m4a",  // Using your file
        duration: 3201,
        cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
        favorite: false
    },
    {
        title: "Good 4 U",
        artist: "Olivia Rodrigo",
        src: "kk_songs.m4a",  // Using your file
        duration: 3201,
        cover: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
        favorite: true
    },
    {
        title: "Save Your Tears",
        artist: "The Weeknd",
        src: "kk_songs.m4a",  // Using your file
        duration: 3201,
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
        favorite: false
    }
];

// Player state
let songs = [];
let currentSongIndex = 0;
let isPlaying = false;
let isShuffled = false;
let repeatMode = 0; // 0: no repeat, 1: repeat all, 2: repeat one
let sleepTimer = null;
let playbackSpeed = 1;
let currentPlaylist = [];
let playbackInterval;
let currentTime = 0;

// Initialize the player
function initPlayer() {
    // Load songs from localStorage or use default
    const savedSongs = localStorage.getItem('musicPlayerSongs');
    if (savedSongs) {
        songs = JSON.parse(savedSongs);
    } else {
        songs = [...defaultSongs];
        localStorage.setItem('musicPlayerSongs', JSON.stringify(songs));
    }
    
    // Load player settings
    const settings = localStorage.getItem('musicPlayerSettings');
    if (settings) {
        const parsedSettings = JSON.parse(settings);
        isShuffled = parsedSettings.isShuffled || false;
        repeatMode = parsedSettings.repeatMode || 0;
        playbackSpeed = parsedSettings.playbackSpeed || 1;
        currentSongIndex = parsedSettings.currentSongIndex || 0;
    }
    
    // Update UI based on settings
    updateRepeatButton();
    updateShuffleButton();
    updateSpeedButton();
    
    // Set up the current playlist
    currentPlaylist = [...songs];
    if (isShuffled) {
        shufflePlaylist();
    }
    
    // Load the current song
    loadSong(currentSongIndex);
    
    // Render playlist
    renderPlaylist();
    
    // Setup background options
    setupBackgroundOptions();
    
    // Load and apply saved background
    const savedBackground = localStorage.getItem('musicPlayerBackground') || 'gradient';
    changeBackground(savedBackground);
    
    // Mark the active background option
    const activeOption = document.querySelector(`.bg-option[data-type="${savedBackground}"]`);
    if (activeOption) {
        activeOption.classList.add('active');
    }
}

// Setup background options functionality
function setupBackgroundOptions() {
    const bgOptions = document.querySelectorAll('.bg-option');
    
    bgOptions.forEach(option => {
        option.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            changeBackground(type);
            
            // Add active class to selected option
            bgOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Background changing functionality
function toggleBackgroundOptions() {
    backgroundOptions.classList.toggle('show');
}

function changeBackground(type) {
    const body = document.body;
    
    // Remove all background classes
    body.classList.remove('gradient-bg', 'particles-bg', 'night-sky-bg', 'geometric-bg', 'wave-bg');
    
    // Add the selected background class
    body.classList.add(`${type}-bg`);
    
    // Hide background options
    backgroundOptions.classList.remove('show');
    
    // Save background preference
    localStorage.setItem('musicPlayerBackground', type);
    
    // Create background effects based on type
    createBackgroundEffects(type);
    
    showNotification(`Background changed to ${type.replace('-', ' ')}`);
}

// Background effects creation function
function createBackgroundEffects(type) {
    // Clear existing effects
    document.querySelectorAll('.particle, .star, .shape, .wave').forEach(el => {
        el.remove();
    });
    
    switch(type) {
        case 'particles':
            createParticles(30);
            break;
        case 'night-sky':
            createStars(50);
            break;
        case 'geometric':
            createShapes(8);
            break;
        case 'wave':
            createWaves(3);
            break;
        // For gradient, no additional effects needed
    }
}

// Background effect functions
function createParticles(count) {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 10 + 5;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.borderRadius = '50%';
        particle.style.position = 'fixed';
        particle.style.opacity = Math.random() * 0.6 + 0.2;
        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.top = `${Math.random() * 100}vh`;
        
        document.body.appendChild(particle);
        
        // Animate particles
        animateParticle(particle);
    }
}

function animateParticle(particle) {
    let x = parseFloat(particle.style.left);
    let y = parseFloat(particle.style.top);
    let xSpeed = (Math.random() - 0.5) * 2;
    let ySpeed = (Math.random() - 0.5) * 2;
    
    function move() {
        x += xSpeed;
        y += ySpeed;
        
        // Bounce off edges
        if (x <= 0 || x >= 100) xSpeed *= -1;
        if (y <= 0 || y >= 100) ySpeed *= -1;
        
        particle.style.left = `${x}vw`;
        particle.style.top = `${y}vh`;
        
        requestAnimationFrame(move);
    }
    
    move();
}

function createStars(count) {
    for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        const size = Math.random() * 3 + 1;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.background = 'white';
        star.style.borderRadius = '50%';
        star.style.position = 'fixed';
        star.style.opacity = Math.random() * 0.8 + 0.2;
        star.style.left = `${Math.random() * 100}vw`;
        star.style.top = `${Math.random() * 100}vh`;
        star.style.boxShadow = '0 0 10px white';
        
        document.body.appendChild(star);
        
        // Twinkle effect
        twinkleStar(star);
    }
}

function twinkleStar(star) {
    let opacity = parseFloat(star.style.opacity);
    let direction = 1;
    
    function twinkle() {
        opacity += 0.02 * direction;
        
        if (opacity >= 0.8) direction = -1;
        if (opacity <= 0.2) direction = 1;
        
        star.style.opacity = opacity;
        
        setTimeout(twinkle, 100);
    }
    
    twinkle();
}

function createShapes(count) {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
    
    for (let i = 0; i < count; i++) {
        const shape = document.createElement('div');
        shape.className = 'shape';
        
        const size = Math.random() * 60 + 20;
        shape.style.width = `${size}px`;
        shape.style.height = `${size}px`;
        shape.style.background = colors[Math.floor(Math.random() * colors.length)];
        shape.style.position = 'fixed';
        shape.style.opacity = 0.1;
        shape.style.left = `${Math.random() * 100}vw`;
        shape.style.top = `${Math.random() * 100}vh`;
        
        // Random shape
        if (Math.random() > 0.5) {
            shape.style.borderRadius = '50%';
        } else {
            shape.style.transform = `rotate(${Math.random() * 360}deg)`;
        }
        
        document.body.appendChild(shape);
        
        // Float animation
        floatShape(shape);
    }
}

function floatShape(shape) {
    let x = parseFloat(shape.style.left);
    let y = parseFloat(shape.style.top);
    let xSpeed = (Math.random() - 0.5) * 0.5;
    let ySpeed = (Math.random() - 0.1) * 0.5;
    
    function float() {
        x += xSpeed;
        y += ySpeed;
        
        // Wrap around edges
        if (x < -10) x = 110;
        if (x > 110) x = -10;
        if (y < -10) y = 110;
        if (y > 110) y = -10;
        
        shape.style.left = `${x}vw`;
        shape.style.top = `${y}vh`;
        
        requestAnimationFrame(float);
    }
    
    float();
}

function createWaves(count) {
    for (let i = 0; i < count; i++) {
        const wave = document.createElement('div');
        wave.className = 'wave';
        
        wave.style.position = 'fixed';
        wave.style.bottom = '0';
        wave.style.left = '0';
        wave.style.width = '200%';
        wave.style.height = `${Math.random() * 100 + 100}px`;
        wave.style.background = `rgba(255, 255, 255, ${Math.random() * 0.1 + 0.05})`;
        wave.style.borderRadius = '50% 50% 0 0';
        wave.style.transform = `translateX(${i * -50}%)`;
        
        document.body.appendChild(wave);
        
        // Wave animation
        animateWave(wave, i);
    }
}

function animateWave(wave, index) {
    let x = index * -50;
    
    function move() {
        x += 0.1;
        if (x >= 0) x = -100;
        
        wave.style.transform = `translateX(${x}%)`;
        
        requestAnimationFrame(move);
    }
    
    move();
}

// Load a song
function loadSong(index) {
    if (index < 0 || index >= currentPlaylist.length) return;
    
    currentSongIndex = index;
    const song = currentPlaylist[index];
    
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    albumArt.src = song.cover;
    durationEl.textContent = formatTime(song.duration);
    
    // Update favorite button
    const heartIcon = favoriteBtn.querySelector('i');
    if (song.favorite) {
        heartIcon.className = 'fas fa-heart';
        favoriteBtn.classList.add('active');
    } else {
        heartIcon.className = 'far fa-heart';
        favoriteBtn.classList.remove('active');
    }
    
    // Reset progress
    progress.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    currentTime = 0;
    
    // Save current song index
    saveSettings();
}

// Play/pause functionality
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    isPlaying = true;
    musicPlayer.classList.add('playing');
    playIcon.className = 'fas fa-pause';
    
    // Start playback simulation
    startPlaybackSimulation();
}

function pauseSong() {
    isPlaying = false;
    musicPlayer.classList.remove('playing');
    playIcon.className = 'fas fa-play';
    
    // Stop the playback simulation
    clearInterval(playbackInterval);
}

// Playback simulation
function startPlaybackSimulation() {
    clearInterval(playbackInterval);
    const song = currentPlaylist[currentSongIndex];
    
    playbackInterval = setInterval(() => {
        if (currentTime < song.duration) {
            currentTime += playbackSpeed;
            updateProgress();
            
            // Check sleep timer
            if (sleepTimer && sleepTimer > 0) {
                sleepTimer -= playbackSpeed;
                if (sleepTimer <= 0) {
                    sleepTimer = 0;
                    pauseSong();
                    showNotification("Sleep timer ended playback");
                    updateSleepTimerDisplay();
                } else {
                    updateSleepTimerDisplay();
                }
            }
        } else {
            // Song ended
            currentTime = 0;
            if (repeatMode === 2) {
                // Repeat one - play the same song again
                playSong();
            } else {
                // Go to next song or stop
                nextSong();
            }
        }
    }, 1000);
}

function updateProgress() {
    const song = currentPlaylist[currentSongIndex];
    const progressPercent = (currentTime / song.duration) * 100;
    progress.style.width = `${progressPercent}%`;
    currentTimeEl.textContent = formatTime(currentTime);
}

function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const song = currentPlaylist[currentSongIndex];
    
    currentTime = (clickX / width) * song.duration;
    updateProgress();
}

// Navigation functions
function prevSong() {
    currentSongIndex--;
    if (currentSongIndex < 0) {
        if (repeatMode === 1) {
            currentSongIndex = currentPlaylist.length - 1;
        } else {
            currentSongIndex = 0;
            pauseSong();
            return;
        }
    }
    currentTime = 0;
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

function nextSong() {
    currentSongIndex++;
    if (currentSongIndex >= currentPlaylist.length) {
        if (repeatMode === 1) {
            currentSongIndex = 0;
        } else {
            currentSongIndex = currentPlaylist.length - 1;
            pauseSong();
            return;
        }
    }
    currentTime = 0;
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

// Repeat mode cycling
function cycleRepeatMode() {
    repeatMode = (repeatMode + 1) % 3;
    updateRepeatButton();
    saveSettings();
}

function updateRepeatButton() {
    const icon = repeatBtn.querySelector('i');
    switch(repeatMode) {
        case 0:
            icon.className = 'fas fa-redo';
            repeatBtn.title = 'No Repeat';
            repeatBtn.style.color = 'white';
            break;
        case 1:
            icon.className = 'fas fa-redo';
            repeatBtn.style.color = 'var(--primary)';
            repeatBtn.title = 'Repeat All';
            break;
        case 2:
            icon.className = 'fas fa-redo';
            repeatBtn.style.color = 'var(--accent)';
            repeatBtn.title = 'Repeat One';
            break;
    }
}

// Shuffle functionality
function toggleShuffle() {
    isShuffled = !isShuffled;
    
    if (isShuffled) {
        shufflePlaylist();
    } else {
        // Restore original order
        currentPlaylist = [...songs];
        // Find the current song in the original list
        const currentSong = currentPlaylist[currentSongIndex];
        currentSongIndex = songs.findIndex(song => song.title === currentSong.title);
    }
    
    updateShuffleButton();
    saveSettings();
}

function shufflePlaylist() {
    // Create a copy of the songs array
    currentPlaylist = [...songs];
    
    // Fisher-Yates shuffle algorithm
    for (let i = currentPlaylist.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [currentPlaylist[i], currentPlaylist[j]] = [currentPlaylist[j], currentPlaylist[i]];
    }
    
    // Find the current song in the shuffled list
    const currentSongTitle = songs[currentSongIndex].title;
    currentSongIndex = currentPlaylist.findIndex(song => song.title === currentSongTitle);
}

function updateShuffleButton() {
    if (isShuffled) {
        shuffleBtn.style.color = 'var(--primary)';
    } else {
        shuffleBtn.style.color = 'white';
    }
}

// Sleep timer functionality
function setSleepTimer(minutes) {
    if (minutes === 0) {
        // Set timer to end of current song
        const song = currentPlaylist[currentSongIndex];
        sleepTimer = song.duration - currentTime;
    } else {
        sleepTimer = minutes * 60;
    }
    updateSleepTimerDisplay();
    showNotification(`Sleep timer set for ${minutes > 0 ? minutes + ' minutes' : 'end of song'}`);
}

function cancelSleepTimerFunc() {
    sleepTimer = null;
    sleepTimerDisplay.textContent = '';
    showNotification('Sleep timer cancelled');
}

function updateSleepTimerDisplay() {
    if (sleepTimer) {
        const minutes = Math.floor(sleepTimer / 60);
        const seconds = Math.floor(sleepTimer % 60);
        sleepTimerDisplay.textContent = `Timer: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    } else {
        sleepTimerDisplay.textContent = '';
    }
}

// Playlist functionality
function renderPlaylist() {
    playlistContainer.innerHTML = '';
    currentPlaylist.forEach((song, index) => {
        const playlistItem = document.createElement('div');
        playlistItem.className = `playlist-item ${index === currentSongIndex ? 'active' : ''}`;
        playlistItem.innerHTML = `
            <div>
                <div>${song.title}</div>
                <div style="font-size: 0.8rem; color: rgba(255,255,255,0.7)">${song.artist}</div>
            </div>
            <div>${formatTime(song.duration)}</div>
        `;
        playlistItem.addEventListener('click', () => {
            currentTime = 0;
            loadSong(index);
            if (isPlaying) playSong();
            closeModal(playlistModal);
        });
        playlistContainer.appendChild(playlistItem);
    });
}

// Favorite functionality
function toggleFavorite() {
    const songIndex = songs.findIndex(s => s.title === currentPlaylist[currentSongIndex].title);
    if (songIndex !== -1) {
        songs[songIndex].favorite = !songs[songIndex].favorite;
        
        // Also update the current playlist
        const currentPlaylistIndex = currentPlaylist.findIndex(s => s.title === songs[songIndex].title);
        if (currentPlaylistIndex !== -1) {
            currentPlaylist[currentPlaylistIndex].favorite = songs[songIndex].favorite;
        }
        
        localStorage.setItem('musicPlayerSongs', JSON.stringify(songs));
        
        // Update UI
        const heartIcon = favoriteBtn.querySelector('i');
        if (songs[songIndex].favorite) {
            heartIcon.className = 'fas fa-heart';
            favoriteBtn.classList.add('active');
            showNotification('Added to favorites');
        } else {
            heartIcon.className = 'far fa-heart';
            favoriteBtn.classList.remove('active');
            showNotification('Removed from favorites');
        }
    }
}

// Share functionality
function shareSong() {
    const song = currentPlaylist[currentSongIndex];
    if (navigator.share) {
        navigator.share({
            title: song.title,
            text: `Check out "${song.title}" by ${song.artist}`,
            url: window.location.href,
        })
        .then(() => showNotification('Song shared successfully'))
        .catch((error) => showNotification('Error sharing song'));
    } else {
        // Fallback for browsers that don't support Web Share API
        navigator.clipboard.writeText(`${song.title} by ${song.artist}`)
            .then(() => showNotification('Song info copied to clipboard'))
            .catch(() => showNotification('Could not share song'));
    }
}

// Speed control functionality
function setPlaybackSpeed(speed) {
    playbackSpeed = speed;
    updateSpeedButton();
    
    // If currently playing, restart the playback simulation with new speed
    if (isPlaying) {
        pauseSong();
        playSong();
    }
    
    saveSettings();
    showNotification(`Playback speed set to ${speed}x`);
}

function updateSpeedButton() {
    // Remove active class from all speed options
    document.querySelectorAll('.speed-option').forEach(option => {
        option.classList.remove('active');
    });
    
    // Add active class to current speed
    const currentSpeedOption = document.querySelector(`.speed-option[data-speed="${playbackSpeed}"]`);
    if (currentSpeedOption) {
        currentSpeedOption.classList.add('active');
    }
    
    // Update speed button text
    speedBtn.innerHTML = `<i class="fas fa-tachometer-alt"></i> ${playbackSpeed}x`;
}

// Utility functions
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showNotification(message) {
    notification.textContent = message;
    notification.style.display = 'block';
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function openModal(modal) {
    modal.style.display = 'flex';
}

function closeModal(modal) {
    modal.style.display = 'none';
}

function saveSettings() {
    const settings = {
        isShuffled,
        repeatMode,
        playbackSpeed,
        currentSongIndex
    };
    localStorage.setItem('musicPlayerSettings', JSON.stringify(settings));
}

// Event listeners
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
repeatBtn.addEventListener('click', cycleRepeatMode);
shuffleBtn.addEventListener('click', toggleShuffle);
progressContainer.addEventListener('click', setProgress);

// Additional controls
sleepTimerBtn.addEventListener('click', () => openModal(sleepTimerModal));
playlistBtn.addEventListener('click', () => {
    renderPlaylist();
    openModal(playlistModal);
});
favoriteBtn.addEventListener('click', toggleFavorite);
shareBtn.addEventListener('click', shareSong);
speedBtn.addEventListener('click', () => openModal(speedModal));

// Settings and background options
settingsBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    toggleBackgroundOptions();
});

// Close background options when clicking outside
document.addEventListener('click', function(e) {
    if (!settingsBtn.contains(e.target) && !backgroundOptions.contains(e.target)) {
        backgroundOptions.classList.remove('show');
    }
});

// Prevent background options from closing when clicking inside them
backgroundOptions.addEventListener('click', function(e) {
    e.stopPropagation();
});

// Sleep timer options
document.querySelectorAll('.timer-option').forEach(option => {
    option.addEventListener('click', () => {
        const minutes = parseInt(option.getAttribute('data-minutes'));
        setSleepTimer(minutes);
    });
});

cancelSleepTimer.addEventListener('click', () => {
    cancelSleepTimerFunc();
    closeModal(sleepTimerModal);
});

// Speed options
document.querySelectorAll('.speed-option').forEach(option => {
    option.addEventListener('click', () => {
        const speed = parseFloat(option.getAttribute('data-speed'));
        setPlaybackSpeed(speed);
        closeModal(speedModal);
    });
});

// Modal close buttons
closeSleepTimer.addEventListener('click', () => closeModal(sleepTimerModal));
closePlaylist.addEventListener('click', () => closeModal(playlistModal));
closeSpeed.addEventListener('click', () => closeModal(speedModal));

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === sleepTimerModal) closeModal(sleepTimerModal);
    if (e.target === playlistModal) closeModal(playlistModal);
    if (e.target === speedModal) closeModal(speedModal);
});

// Add CSS for background elements
const style = document.createElement('style');
style.textContent = `
    .particle, .star, .shape, .wave {
        pointer-events: none;
        z-index: 1;
    }
    
    .bg-option.active {
        border: 3px solid var(--primary) !important;
        box-shadow: 0 0 10px var(--primary) !important;
        transform: scale(1.1);
    }
`;
document.head.appendChild(style);

// Initialize the player
initPlayer();