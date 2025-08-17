// Global variables
let isScrolling = false;
let isPaused = false;
let isFullscreen = false;
let isPlaying = true;
let currentSpeed = 5;
let currentSize = 4;
let currentColor = '#00ff00';
let currentFont = "'Orbitron', monospace";
let currentBrightness = 1;
let currentBlur = 0;
let currentBackground = 'matrix';
let bgAnimationSpeed = 1;
let particlesEnabled = true;
let particleInterval;
let audioContext;
let analyser;
let microphone;
let audioSource;
let animationId;
let recorder;
let recordedChunks = [];
let cornerLightsEnabled = true;

// DOM Elements
const elements = {
    textInput: document.getElementById('textInput'),
    scrollingText: document.getElementById('scrollingText'),
    scrollingTextFs: document.getElementById('scrollingTextFullscreen'),
    playPauseBtn: document.getElementById('playPauseBtn'),
    stopBtn: document.getElementById('stopBtn'),
    startBtn: document.getElementById('startBtn'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    fullscreenMode: document.getElementById('fullscreenMode'),
    fsPlayPauseBtn: document.getElementById('fsPlayPauseBtn'),
    fsExitBtn: document.getElementById('fsExitBtn'),
    ledDisplay: document.getElementById('ledDisplay'),
    ledBorder: document.querySelector('.led-border'),
    textReflection: document.getElementById('textReflection'),
    fullscreenReflection: document.getElementById('fullscreenReflection'),
    visualizer: document.getElementById('visualizer'),
    statusDot: document.getElementById('statusDot'),
    statusText: document.getElementById('statusText'),
    exportCanvas: document.getElementById('exportCanvas'),
    fullscreenDisplay: document.getElementById('fullscreenDisplay')
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeParticles();
    initializeBackground();
    setupEventListeners();
    createCornerLights();
    updateStatus('Ready to scroll', false);
    elements.textInput.focus();
    
    // Set initial values
    updateSliderDisplay('speedValue', currentSpeed);
    updateSliderDisplay('sizeValue', currentSize);
    updateSliderDisplay('brightnessValue', Math.round(currentBrightness * 100) + '%');
    updateSliderDisplay('blurValue', currentBlur);
    updateSliderDisplay('bgSpeedValue', bgAnimationSpeed + 'x');
    updateSliderDisplay('letterSpacingValue', document.getElementById('letterSpacingSlider').value + 'px');
    updateSliderDisplay('lineHeightValue', document.getElementById('lineHeightSlider').value);
    updateSliderDisplay('outlineWidthValue', document.getElementById('outlineWidthSlider').value + 'px');
    updateSliderDisplay('shadowBlurValue', document.getElementById('shadowBlurSlider').value + 'px');
    updateSliderDisplay('reflectionValue', document.getElementById('reflectionSlider').value + '%');
    updateSliderDisplay('delayValue', document.getElementById('delaySlider').value + 's');
    updateSliderDisplay('sensitivityValue', document.getElementById('sensitivitySlider').value + '%');
    updateSliderDisplay('intensityValue', document.getElementById('intensitySlider').value + '%');
});

// Setup all event listeners
function setupEventListeners() {
    // Control buttons
    elements.startBtn.addEventListener('click', startScroller);
    elements.playPauseBtn.addEventListener('click', togglePlayPause);
    elements.stopBtn.addEventListener('click', stopScroller);
    elements.fullscreenBtn.addEventListener('click', toggleFullscreen);
    elements.fsPlayPauseBtn.addEventListener('click', togglePlayPause);
    elements.fsExitBtn.addEventListener('click', exitFullscreen);
    
    // Text input
    elements.textInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            startScroller();
        }
    });
    
    // Sliders
    document.getElementById('speedSlider').addEventListener('input', function() {
        currentSpeed = parseInt(this.value);
        updateSliderDisplay('speedValue', currentSpeed);
        updateScrollSpeed();
    });
    
    document.getElementById('sizeSlider').addEventListener('input', function() {
        currentSize = parseInt(this.value);
        updateSliderDisplay('sizeValue', currentSize);
        updateTextSize();
    });
    
    document.getElementById('brightnessSlider').addEventListener('input', function() {
        currentBrightness = parseFloat(this.value);
        updateSliderDisplay('brightnessValue', Math.round(currentBrightness * 100) + '%');
        updateTextEffects();
    });
    
    document.getElementById('blurSlider').addEventListener('input', function() {
        currentBlur = parseInt(this.value);
        updateSliderDisplay('blurValue', currentBlur);
        updateTextEffects();
    });
    
    document.getElementById('letterSpacingSlider').addEventListener('input', function() {
        updateSliderDisplay('letterSpacingValue', this.value + 'px');
        updateTextStyles();
    });
    
    document.getElementById('lineHeightSlider').addEventListener('input', function() {
        updateSliderDisplay('lineHeightValue', this.value);
        updateTextStyles();
    });
    
    document.getElementById('outlineWidthSlider').addEventListener('input', function() {
        updateSliderDisplay('outlineWidthValue', this.value + 'px');
        updateTextEffects();
    });
    
    document.getElementById('shadowBlurSlider').addEventListener('input', function() {
        updateSliderDisplay('shadowBlurValue', this.value + 'px');
        updateTextEffects();
    });
    
    document.getElementById('reflectionSlider').addEventListener('input', function() {
        updateSliderDisplay('reflectionValue', this.value + '%');
        updateReflection();
    });
    
    document.getElementById('delaySlider').addEventListener('input', function() {
        updateSliderDisplay('delayValue', this.value + 's');
        updateScrollSpeed();
    });
    
    document.getElementById('sensitivitySlider').addEventListener('input', function() {
        updateSliderDisplay('sensitivityValue', this.value + '%');
    });
    
    document.getElementById('intensitySlider').addEventListener('input', function() {
        updateSliderDisplay('intensityValue', this.value + '%');
    });
    
    // Color pickers
    document.getElementById('colorPicker').addEventListener('input', function() {
        currentColor = this.value;
        updateTextColor();
    });
    
    document.getElementById('outlineColorPicker').addEventListener('input', function() {
        updateTextEffects();
    });
    
    document.getElementById('shadowColorPicker').addEventListener('input', function() {
        updateTextEffects();
    });
    
    document.getElementById('bgColorPicker').addEventListener('input', function() {
        document.documentElement.style.setProperty('--bg-color', this.value);
        if (currentBackground === 'solid') {
            updateBackground();
        }
    });
    
    // Select dropdowns
    document.getElementById('fontSelect').addEventListener('change', function() {
        currentFont = this.value;
        updateTextStyles();
    });
    
    document.getElementById('textCaseSelect').addEventListener('change', function() {
        updateTextStyles();
    });
    
    document.getElementById('directionSelect').addEventListener('change', function() {
        updateScrollDirection();
    });
    
    document.getElementById('easingSelect').addEventListener('change', function() {
        updateScrollSpeed();
    });
    
    document.getElementById('backgroundSelect').addEventListener('change', function() {
        currentBackground = this.value;
        updateBackground();
    });
    
    document.getElementById('frameSelect').addEventListener('change', function() {
        updateFrameStyle();
    });
    
    document.getElementById('audioSourceSelect').addEventListener('change', function() {
        handleAudioSourceChange(this.value);
    });
    
    document.getElementById('reactToSelect').addEventListener('change', function() {
        // Will be used in audio analysis
    });
    
    // Toggles
    document.getElementById('cornerLightsToggle').addEventListener('change', function() {
        cornerLightsEnabled = this.checked;
        document.querySelectorAll('.corner-light').forEach(light => {
            light.style.display = cornerLightsEnabled ? 'block' : 'none';
        });
    });
    
    document.getElementById('particlesToggle').addEventListener('change', function() {
        particlesEnabled = this.checked;
        if (!particlesEnabled) {
            clearInterval(particleInterval);
            document.querySelector('.particles').innerHTML = '';
        } else {
            initializeParticles();
        }
    });
    
    // Color presets
    document.querySelectorAll('.color-preset').forEach(preset => {
        preset.addEventListener('click', function() {
            const color = this.getAttribute('data-color');
            setPresetColor(color);
        });
    });
    
    // Export buttons
    document.getElementById('captureBtn').addEventListener('click', captureImage);
    document.getElementById('recordBtn').addEventListener('click', toggleRecording);
    document.getElementById('shareBtn').addEventListener('click', shareDisplay);
    document.getElementById('presetBtn').addEventListener('click', savePreset);
    document.getElementById('loadPresetBtn').addEventListener('click', loadPreset);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Fullscreen change events
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
}

// Initialize particles effect
function initializeParticles() {
    const particlesContainer = document.querySelector('.particles');
    
    function createParticle() {
        if (!particlesEnabled) return;
        
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 3 + 1;
        const left = Math.random() * 100;
        const animationDuration = Math.random() * 8 + 5;
        const delay = Math.random() * 2;
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${left}%;
            animation-duration: ${animationDuration}s;
            animation-delay: ${delay}s;
        `;
        
        const colors = ['#00ff00', '#0099ff', '#ff6600', '#ff00ff', '#00ffff'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        particlesContainer.appendChild(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, (animationDuration + delay) * 1000);
    }
    
    particleInterval = setInterval(createParticle, 500);
}

// Create corner lights
function createCornerLights() {
    const corners = ['tl', 'tr', 'bl', 'br'];
    corners.forEach(corner => {
        const light = document.createElement('div');
        light.className = `corner-light ${corner}`;
        elements.ledDisplay.appendChild(light);
    });
}

// Initialize background effects
function initializeBackground() {
    updateBackground();
}

// Update background effect
function updateBackground() {
    const bgAnimation = document.querySelector('.background-animation');
    bgAnimation.className = 'background-animation';
    
    if (currentBackground !== 'solid' && currentBackground !== 'custom') {
        bgAnimation.classList.add(`bg-${currentBackground}`);
    } else if (currentBackground === 'solid') {
        bgAnimation.style.background = document.getElementById('bgColorPicker').value;
    }
    
    if (currentBackground === 'custom') {
        // Handle custom background image
    }
}

// Update frame style
function updateFrameStyle() {
    const frameStyle = document.getElementById('frameSelect').value;
    elements.ledBorder.className = 'led-border';
    
    if (frameStyle !== 'none') {
        elements.ledBorder.classList.add(frameStyle);
    }
}

// Start the scroller
function startScroller() {
    const text = elements.textInput.value.trim();
    
    if (!text) {
        alert('Please enter some text to scroll!');
        elements.textInput.focus();
        return;
    }

    // Set the text content
    const textCase = document.getElementById('textCaseSelect').value;
    let displayText = text;
    
    switch(textCase) {
        case 'uppercase': displayText = text.toUpperCase(); break;
        case 'lowercase': displayText = text.toLowerCase(); break;
        case 'capitalize': 
            displayText = text.toLowerCase().split(' ').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' '); 
            break;
    }
    
    elements.scrollingText.textContent = displayText;
    if (elements.scrollingTextFs) elements.scrollingTextFs.textContent = displayText;
    
    // Apply styles
    updateTextStyles();
    
    // Show the scrolling text
    elements.scrollingText.classList.remove('hidden', 'paused');
    if (elements.scrollingTextFs) elements.scrollingTextFs.classList.remove('hidden', 'paused');
    
    // Update animation
    updateScrollSpeed();
    updateReflection();
    
    // Update UI state
    isScrolling = true;
    isPaused = false;
    isPlaying = true;
    elements.playPauseBtn.disabled = false;
    elements.playPauseBtn.textContent = '⏸️ PAUSE';
    if (elements.fsPlayPauseBtn) elements.fsPlayPauseBtn.textContent = '⏸️';
    
    updateStatus('Scrolling', true);
    
    // Start audio analysis if enabled
    const audioSource = document.getElementById('audioSourceSelect').value;
    if (audioSource !== 'none') {
        setupAudioAnalysis();
    }
}

// Update text styles
function updateTextStyles() {
    const letterSpacing = document.getElementById('letterSpacingSlider').value + 'px';
    const lineHeight = document.getElementById('lineHeightSlider').value;
    
    [elements.scrollingText, elements.scrollingTextFs].forEach(el => {
        if (!el) return;
        
        el.style.fontFamily = currentFont;
        el.style.fontSize = currentSize + 'rem';
        el.style.letterSpacing = letterSpacing;
        el.style.lineHeight = lineHeight;
        
        if (currentColor === 'rainbow') {
            el.classList.add('rainbow');
            el.style.color = '';
        } else {
            el.classList.remove('rainbow');
            el.style.color = currentColor;
        }
    });
    
    updateTextEffects();
}

// Update text effects
function updateTextEffects() {
    const outlineWidth = document.getElementById('outlineWidthSlider').value + 'px';
    const outlineColor = document.getElementById('outlineColorPicker').value;
    const shadowBlur = document.getElementById('shadowBlurSlider').value + 'px';
    const shadowColor = document.getElementById('shadowColorPicker').value;
    
    const textShadow = `0 0 ${shadowBlur} ${shadowColor}`;
    const textStroke = `${outlineWidth} ${outlineColor}`;
    const filter = `brightness(${currentBrightness}) blur(${currentBlur}px)`;
    
    [elements.scrollingText, elements.scrollingTextFs].forEach(el => {
        if (!el) return;
        
        el.style.textShadow = textShadow;
        el.style.webkitTextStroke = textStroke;
        el.style.filter = filter;
    });
}

// Update text color
function updateTextColor() {
    if (currentColor === 'rainbow') {
        elements.scrollingText.classList.add('rainbow');
        elements.scrollingText.style.color = '';
        if (elements.scrollingTextFs) {
            elements.scrollingTextFs.classList.add('rainbow');
            elements.scrollingTextFs.style.color = '';
        }
    } else {
        elements.scrollingText.classList.remove('rainbow');
        elements.scrollingText.style.color = currentColor;
        if (elements.scrollingTextFs) {
            elements.scrollingTextFs.classList.remove('rainbow');
            elements.scrollingTextFs.style.color = currentColor;
        }
    }
    
    updateActivePreset(currentColor);
}

// Set preset color
function setPresetColor(color) {
    currentColor = color;
    
    if (color !== 'rainbow') {
        document.getElementById('colorPicker').value = color;
    }
    
    updateTextColor();
}

// Update active preset indicator
function updateActivePreset(color) {
    document.querySelectorAll('.color-preset').forEach(preset => {
        preset.classList.remove('active');
        
        if (color === 'rainbow' && preset.title === 'Rainbow') {
            preset.classList.add('active');
        } else if (color !== 'rainbow') {
            const presetColor = preset.getAttribute('data-color');
            if (presetColor === color) {
                preset.classList.add('active');
            }
        }
    });
}

// Update text size
function updateTextSize() {
    elements.scrollingText.style.fontSize = currentSize + 'rem';
    if (elements.scrollingTextFs) {
        elements.scrollingTextFs.style.fontSize = currentSize * 2 + 'vw';
    }
    elements.ledDisplay.style.minHeight = 120 + (currentSize * 20) + 'px';
}

// Update scroll speed
function updateScrollSpeed() {
    if (!isScrolling) return;
    
    const direction = document.getElementById('directionSelect').value;
    const easing = document.getElementById('easingSelect').value;
    const delay = document.getElementById('delaySlider').value;
    
    // Speed range: 1 (slow) to 20 (fast)
    // Animation duration: 20s (slow) to 1s (fast)
    const duration = (21 - currentSpeed) * 1;
    
    let animationName;
    switch(direction) {
        case 'left': animationName = 'scroll-left'; break;
        case 'right': animationName = 'scroll-right'; break;
        case 'up': animationName = 'scroll-up'; break;
        case 'down': animationName = 'scroll-down'; break;
        case 'bounce': animationName = 'scroll-bounce'; break;
        case 'alternate': animationName = 'scroll-alternate'; break;
    }
    
    if (currentColor === 'rainbow') {
        animationName += ', rainbow';
    }
    
    const animation = `${animationName} ${duration}s ${easing} ${delay}s infinite`;
    
    elements.scrollingText.style.animation = animation;
    if (elements.scrollingTextFs) {
        elements.scrollingTextFs.style.animation = animation;
    }
    
    // Ensure animation plays correctly when unpausing
    if (isPlaying) {
        elements.scrollingText.style.animationPlayState = 'running';
        if (elements.scrollingTextFs) {
            elements.scrollingTextFs.style.animationPlayState = 'running';
        }
    }
}

// Update scroll direction
function updateScrollDirection() {
    updateScrollSpeed();
}

// Update reflection effect
function updateReflection() {
    const reflectionAmount = document.getElementById('reflectionSlider').value;
    
    if (reflectionAmount > 0) {
        elements.textReflection.classList.remove('hidden');
        elements.textReflection.style.opacity = reflectionAmount / 100;
        elements.textReflection.textContent = elements.scrollingText.textContent;
        
        if (elements.fullscreenReflection && isFullscreen) {
            elements.fullscreenReflection.classList.remove('hidden');
            elements.fullscreenReflection.style.opacity = reflectionAmount / 100;
            elements.fullscreenReflection.textContent = elements.scrollingTextFs.textContent;
        }
    } else {
        elements.textReflection.classList.add('hidden');
        if (elements.fullscreenReflection) {
            elements.fullscreenReflection.classList.add('hidden');
        }
    }
}

// Toggle play/pause
function togglePlayPause() {
    if (!isScrolling) return;
    
    isPlaying = !isPlaying;
    isPaused = !isPlaying;
    
    if (isPlaying) {
        elements.scrollingText.style.animationPlayState = 'running';
        if (elements.scrollingTextFs) elements.scrollingTextFs.style.animationPlayState = 'running';
        elements.playPauseBtn.textContent = '⏸️ PAUSE';
        if (elements.fsPlayPauseBtn) elements.fsPlayPauseBtn.textContent = '⏸️';
        updateStatus('Scrolling', true);
    } else {
        elements.scrollingText.style.animationPlayState = 'paused';
        if (elements.scrollingTextFs) elements.scrollingTextFs.style.animationPlayState = 'paused';
        elements.playPauseBtn.textContent = '▶️ PLAY';
        if (elements.fsPlayPauseBtn) elements.fsPlayPauseBtn.textContent = '▶️';
        updateStatus('Paused', false);
    }
}

// Stop the scroller
function stopScroller() {
    elements.scrollingText.classList.add('hidden');
    if (elements.scrollingTextFs) elements.scrollingTextFs.classList.add('hidden');
    
    isScrolling = false;
    isPaused = false;
    isPlaying = false;
    elements.playPauseBtn.disabled = true;
    elements.playPauseBtn.textContent = '⏸️ PAUSE';
    
    updateStatus('Ready to scroll', false);
    
    // Stop audio analysis if running
    if (analyser) {
        cancelAnimationFrame(animationId);
        if (microphone) {
            microphone.disconnect();
        }
        if (audioSource) {
            audioSource.disconnect();
        }
    }
}

// Toggle fullscreen mode
function toggleFullscreen() {
    if (!isScrolling) {
        alert('Please start scrolling first!');
        return;
    }
    
    if (isFullscreen) {
        exitFullscreen();
    } else {
        enterFullscreen();
    }
}

// Enter fullscreen mode
function enterFullscreen() {
    try {
        elements.fullscreenMode.classList.remove('hidden');
        isFullscreen = true;
        
        // Copy text to fullscreen display
        elements.scrollingTextFs.textContent = elements.scrollingText.textContent;
        updateTextStyles();
        
        if (isPaused) {
            elements.scrollingTextFs.classList.add('paused');
            elements.scrollingTextFs.style.animationPlayState = 'paused';
        } else {
            elements.scrollingTextFs.style.animationPlayState = 'running';
        }
        
        elements.scrollingTextFs.classList.remove('hidden');
        updateReflection();
        
        const elem = elements.fullscreenMode;
        if (elem.requestFullscreen) {
            elem.requestFullscreen().catch(err => {
                console.error('Fullscreen error:', err);
                // Fallback to fullscreen-like mode
                elem.style.position = 'fixed';
                elem.style.top = '0';
                elem.style.left = '0';
                elem.style.width = '100vw';
                elem.style.height = '100vh';
                elem.style.zIndex = '1000';
            });
        }
        
        updateStatus('Fullscreen Mode', true);
    } catch (err) {
        console.error('Enter fullscreen error:', err);
    }
}

// Exit fullscreen mode
function exitFullscreen() {
    if (isFullscreen) {
        elements.fullscreenMode.classList.add('hidden');
        isFullscreen = false;
        
        if (document.exitFullscreen) {
            document.exitFullscreen().catch(err => {
                console.log('Exit fullscreen error:', err);
            });
        }
        
        updateStatus(isScrolling ? (isPaused ? 'Paused' : 'Scrolling') : 'Ready to scroll', 
                    isScrolling && !isPaused);
    }
}

// Handle fullscreen change
function handleFullscreenChange() {
    const isInFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    
    if (!isInFullscreen && isFullscreen) {
        exitFullscreen();
    }
}

// Audio analysis setup
function setupAudioAnalysis() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
    }
    
    const audioSourceType = document.getElementById('audioSourceSelect').value;
    
    if (audioSourceType === 'mic') {
        navigator.mediaDevices.getUserMedia({ audio: true, video: false })
            .then(handleMicSuccess)
            .catch(handleMicError);
    } else if (audioSourceType === 'file') {
        const fileInput = document.getElementById('audioFileInput');
        fileInput.click();
    }
}

function handleMicSuccess(stream) {
    if (microphone) {
        microphone.disconnect();
    }
    
    microphone = audioContext.createMediaStreamSource(stream);
    microphone.connect(analyser);
    
    visualizeAudio();
}

function handleMicError(err) {
    console.log('Microphone error:', err);
    alert('Could not access microphone. Please check permissions.');
    document.getElementById('audioSourceSelect').value = 'none';
}

function handleAudioSourceChange(source) {
    if (source === 'file') {
        document.getElementById('audioFileInput').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const fileReader = new FileReader();
            fileReader.onload = function(e) {
                audioContext.decodeAudioData(e.target.result)
                    .then(buffer => {
                        if (audioSource) {
                            audioSource.disconnect();
                        }
                        
                        audioSource = audioContext.createBufferSource();
                        audioSource.buffer = buffer;
                        audioSource.connect(analyser);
                        audioSource.start();
                        
                        visualizeAudio();
                    })
                    .catch(err => {
                        console.log('Audio decoding error:', err);
                    });
            };
            fileReader.readAsArrayBuffer(file);
        });
    }
}

function visualizeAudio() {
    if (!analyser) return;
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const visualizer = elements.visualizer;
    
    visualizer.innerHTML = '';
    for (let i = 0; i < 64; i++) {
        const bar = document.createElement('div');
        bar.className = 'visualizer-bar';
        visualizer.appendChild(bar);
    }
    
    const bars = document.querySelectorAll('.visualizer-bar');
    
    function updateVisualizer() {
        analyser.getByteFrequencyData(dataArray);
        
        const sensitivity = document.getElementById('sensitivitySlider').value / 100;
        const reactTo = document.getElementById('reactToSelect').value;
        const intensity = document.getElementById('intensitySlider').value / 100;
        
        let bassValue = 0;
        for (let i = 0; i < 5; i++) {
            bassValue += dataArray[i];
        }
        bassValue = (bassValue / 5) * sensitivity;
        
        if (isScrolling && !isPaused) {
            switch(reactTo) {
                case 'brightness':
                    const brightness = 0.5 + (bassValue / 255) * intensity;
                    elements.scrollingText.style.filter = `brightness(${brightness}) blur(${currentBlur}px)`;
                    if (elements.scrollingTextFs) {
                        elements.scrollingTextFs.style.filter = `brightness(${brightness}) blur(${currentBlur}px)`;
                    }
                    break;
                    
                case 'size':
                    const sizeFactor = 1 + (bassValue / 255) * intensity;
                    elements.scrollingText.style.fontSize = `${currentSize * sizeFactor}rem`;
                    if (elements.scrollingTextFs) {
                        elements.scrollingTextFs.style.fontSize = `${currentSize * sizeFactor * 2}vw`;
                    }
                    break;
                    
                case 'color':
                    // Change color based on audio
                    break;
                    
                case 'blur':
                    const blurAmount = (bassValue / 255) * 10 * intensity;
                    elements.scrollingText.style.filter = `brightness(${currentBrightness}) blur(${blurAmount}px)`;
                    if (elements.scrollingTextFs) {
                        elements.scrollingTextFs.style.filter = `brightness(${currentBrightness}) blur(${blurAmount}px)`;
                    }
                    break;
            }
        }
        
        for (let i = 0; i < bars.length; i++) {
            const barValue = dataArray[i * 2] * sensitivity;
            bars[i].style.height = `${barValue}%`;
            bars[i].style.opacity = 0.1 + (barValue / 255) * 0.9;
        }
        
        animationId = requestAnimationFrame(updateVisualizer);
    }
    
    elements.visualizer.classList.remove('hidden');
    updateVisualizer();
}

// Capture image of display
function captureImage() {
    const display = isFullscreen ? elements.fullscreenMode : elements.ledDisplay;
    
    html2canvas(display).then(canvas => {
        const link = document.createElement('a');
        link.download = 'led-scroller-capture.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
}

// Record video of display
let isRecording = false;
function toggleRecording() {
    if (!isRecording) {
        startRecording();
    } else {
        stopRecording();
    }
}

function startRecording() {
    const display = isFullscreen ? elements.fullscreenMode : elements.ledDisplay;
    const stream = display.captureStream(30);
    recordedChunks = [];
    
    recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    
    recorder.ondataavailable = function(e) {
        if (e.data.size > 0) {
            recordedChunks.push(e.data);
        }
    };
    
    recorder.onstop = function() {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'led-scroller-recording.webm';
        link.href = url;
        link.click();
    };
    
    recorder.start();
    isRecording = true;
    document.getElementById('recordBtn').textContent = '⏹️ STOP RECORDING';
    updateStatus('Recording...', true);
}

function stopRecording() {
    if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
    }
    isRecording = false;
    document.getElementById('recordBtn').textContent = '🎥 RECORD VIDEO';
    updateStatus(isScrolling ? 'Scrolling' : 'Ready to scroll', isScrolling);
}

// Share display
function shareDisplay() {
    if (navigator.share) {
        navigator.share({
            title: 'Check out my LED Scroller creation!',
            text: 'I created this cool scrolling text display',
            url: window.location.href
        }).catch(err => {
            console.log('Share failed:', err);
            fallbackShare();
        });
    } else {
        fallbackShare();
    }
}

function fallbackShare() {
    alert('Share this URL: ' + window.location.href);
}

// Save/Load presets
function savePreset() {
    const preset = {
        text: elements.textInput.value,
        speed: currentSpeed,
        size: currentSize,
        color: currentColor,
        font: currentFont,
        brightness: currentBrightness,
        blur: currentBlur,
        background: currentBackground,
        bgSpeed: bgAnimationSpeed,
        particles: particlesEnabled,
        letterSpacing: document.getElementById('letterSpacingSlider').value,
        lineHeight: document.getElementById('lineHeightSlider').value,
        outlineWidth: document.getElementById('outlineWidthSlider').value,
        outlineColor: document.getElementById('outlineColorPicker').value,
        shadowBlur: document.getElementById('shadowBlurSlider').value,
        shadowColor: document.getElementById('shadowColorPicker').value,
        reflection: document.getElementById('reflectionSlider').value,
        direction: document.getElementById('directionSelect').value,
        easing: document.getElementById('easingSelect').value,
        delay: document.getElementById('delaySlider').value,
        frame: document.getElementById('frameSelect').value,
        cornerLights: cornerLightsEnabled
    };
    
    const presetName = prompt('Enter a name for this preset:');
    if (presetName) {
        localStorage.setItem(`ledscroller-preset-${presetName}`, JSON.stringify(preset));
        alert(`Preset "${presetName}" saved!`);
    }
}

function loadPreset() {
    const presetNames = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('ledscroller-preset-')) {
            presetNames.push(key.replace('ledscroller-preset-', ''));
        }
    }
    
    if (presetNames.length === 0) {
        alert('No presets found!');
        return;
    }
    
    const selectedPreset = prompt(`Available presets:\n${presetNames.join('\n')}\n\nEnter preset name to load:`);
    if (selectedPreset && presetNames.includes(selectedPreset)) {
        const preset = JSON.parse(localStorage.getItem(`ledscroller-preset-${selectedPreset}`));
        
        // Apply preset
        elements.textInput.value = preset.text;
        currentSpeed = preset.speed;
        currentSize = preset.size;
        currentColor = preset.color;
        currentFont = preset.font;
        currentBrightness = preset.brightness;
        currentBlur = preset.blur;
        currentBackground = preset.background;
        bgAnimationSpeed = preset.bgSpeed;
        particlesEnabled = preset.particles;
        cornerLightsEnabled = preset.cornerLights;
        
        // Update sliders
        document.getElementById('speedSlider').value = currentSpeed;
        document.getElementById('sizeSlider').value = currentSize;
        document.getElementById('brightnessSlider').value = currentBrightness;
        document.getElementById('blurSlider').value = currentBlur;
        document.getElementById('letterSpacingSlider').value = preset.letterSpacing;
        document.getElementById('lineHeightSlider').value = preset.lineHeight;
        document.getElementById('outlineWidthSlider').value = preset.outlineWidth;
        document.getElementById('outlineColorPicker').value = preset.outlineColor;
        document.getElementById('shadowBlurSlider').value = preset.shadowBlur;
        document.getElementById('shadowColorPicker').value = preset.shadowColor;
        document.getElementById('reflectionSlider').value = preset.reflection;
        document.getElementById('delaySlider').value = preset.delay;
        
        // Update selects
        document.getElementById('fontSelect').value = currentFont;
        document.getElementById('backgroundSelect').value = currentBackground;
        document.getElementById('directionSelect').value = preset.direction;
        document.getElementById('easingSelect').value = preset.easing;
        document.getElementById('frameSelect').value = preset.frame;
        
        // Update toggles
        document.getElementById('particlesToggle').checked = particlesEnabled;
        document.getElementById('cornerLightsToggle').checked = cornerLightsEnabled;
        
        // Update displays
        updateSliderDisplay('speedValue', currentSpeed);
        updateSliderDisplay('sizeValue', currentSize);
        updateSliderDisplay('brightnessValue', Math.round(currentBrightness * 100) + '%');
        updateSliderDisplay('blurValue', currentBlur);
        updateSliderDisplay('letterSpacingValue', preset.letterSpacing + 'px');
        updateSliderDisplay('lineHeightValue', preset.lineHeight);
        updateSliderDisplay('outlineWidthValue', preset.outlineWidth + 'px');
        updateSliderDisplay('shadowBlurValue', preset.shadowBlur + 'px');
        updateSliderDisplay('reflectionValue', preset.reflection + '%');
        updateSliderDisplay('delayValue', preset.delay + 's');
        
        // Update colors
        if (currentColor !== 'rainbow') {
            document.getElementById('colorPicker').value = currentColor;
        }
        updateActivePreset(currentColor);
        
        // Update effects
        updateBackground();
        updateFrameStyle();
        updateTextStyles();
        updateTextEffects();
        updateReflection();
        
        alert(`Preset "${selectedPreset}" loaded!`);
    } else if (selectedPreset) {
        alert(`Preset "${selectedPreset}" not found!`);
    }
}

// Update slider display value
function updateSliderDisplay(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

// Update status indicator
function updateStatus(text, active) {
    if (elements.statusText) elements.statusText.textContent = text;
    if (elements.statusDot) {
        if (active) {
            elements.statusDot.classList.add('active');
        } else {
            elements.statusDot.classList.remove('active');
        }
    }
}

// Handle keyboard shortcuts
function handleKeyboardShortcuts(e) {
    if (!e || !e.key) return;
    
    // Don't handle shortcuts when typing in input fields
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        return;
    }
    
    const key = e.key.toLowerCase();
    
    switch(key) {
        case ' ':
            e.preventDefault();
            if (isScrolling) togglePlayPause();
            break;
            
        case 'enter':
            e.preventDefault();
            startScroller();
            break;
            
        case 'escape':
            e.preventDefault();
            if (isFullscreen) {
                exitFullscreen();
            } else if (isScrolling) {
                stopScroller();
            }
            break;
            
        case 'f':
            e.preventDefault();
            if (isScrolling) {
                toggleFullscreen();
            }
            break;
            
        case 'arrowup':
            e.preventDefault();
            if (currentSpeed < 20) {
                document.getElementById('speedSlider').value = ++currentSpeed;
                updateSliderDisplay('speedValue', currentSpeed);
                updateScrollSpeed();
            }
            break;
            
        case 'arrowdown':
            e.preventDefault();
            if (currentSpeed > 1) {
                document.getElementById('speedSlider').value = --currentSpeed;
                updateSliderDisplay('speedValue', currentSpeed);
                updateScrollSpeed();
            }
            break;
            
        case 'arrowright':
            e.preventDefault();
            if (currentSize < 10) {
                document.getElementById('sizeSlider').value = ++currentSize;
                updateSliderDisplay('sizeValue', currentSize);
                updateTextSize();
            }
            break;
            
        case 'arrowleft':
            e.preventDefault();
            if (currentSize > 1) {
                document.getElementById('sizeSlider').value = --currentSize;
                updateSliderDisplay('sizeValue', currentSize);
                updateTextSize();
            }
            break;
    }
}

// Clean up on page unload
window.addEventListener('beforeunload', function() {
    if (particleInterval) {
        clearInterval(particleInterval);
    }
    
    if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
    }
    
    if (analyser) {
        cancelAnimationFrame(animationId);
    }
});