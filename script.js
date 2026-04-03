const woodenFish = document.getElementById('wooden-fish');
const meritCount = document.getElementById('merit-count');
const meritDisplay = document.getElementById('merit-display');
const imageFileInput = document.getElementById('image-file-input');
const settingsBtn = document.querySelector('.bottom-controls #settings-btn');
const settingsPanel = document.getElementById('settings-panel');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const customSentenceInput = document.getElementById('custom-sentence-input');
const soundFileInput = document.getElementById('sound-file-input');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const woodenFishSizeInput = document.getElementById('wooden-fish-size-input');
const meritSentenceInput = document.getElementById('merit-sentence-input');
const darkModeCheckbox = document.getElementById('dark-mode-checkbox');
const autoClickBtn = document.getElementById('auto-click-btn');
const lotusFlower = document.getElementById('lotus-flower');

let merit = 0;
let customSentence = "功德 + 1";
let autoClickInterval = null;

// Initialize howler.js with multiple sounds
// Note: Currently using single sound file twice - consider adding sound2.mp3 for variation
const soundFiles = ['asset/sound1.mp3', 'asset/sound1.mp3'];
let knockSounds = soundFiles.map(file => new Howl({ src: [file] }));

function knock() {
    merit++;
    meritCount.textContent = merit;
    showMeritPopUp();

    // 更新莲花的绽放程度（透明度）
    // 设定功德上限 1000，达到时莲花完全绽放
    // 公式：opacity = (merit / 1000) * 0.8 + 0.1, capped at 0.9
    // 即：功德为 0 时透明度 0.1，功德达 1000 时透明度 0.9，线性增长
    const maxMeritForLotus = 1000;
    const lotusOpacity = Math.min((merit / maxMeritForLotus) * 0.8 + 0.1, 0.9);
    lotusFlower.style.opacity = lotusOpacity;

    // Play a random sound from the list
    const randomIndex = Math.floor(Math.random() * knockSounds.length);
    knockSounds[randomIndex].play();

    // 触发新的敲击动画
    woodenFish.classList.add('knocking');
    // 动画结束后移除类，以便下次点击时能再次触发
    // Read animation duration from CSS to avoid magic numbers
    const animDuration = parseFloat(getComputedStyle(woodenFish).animationDuration) * 1000;
    setTimeout(() => {
        woodenFish.classList.remove('knocking');
    }, animDuration || 400);
}

woodenFish.addEventListener('click', knock);

function showMeritPopUp() {
    const popUp = document.createElement('div');
    popUp.textContent = customSentence;
    popUp.className = 'merit-popup';

    document.querySelector('.container').appendChild(popUp);

    // Position popup above wooden fish with safe spacing
    // Use viewport-relative positioning to avoid overlap on small screens
    const fishRect = woodenFish.getBoundingClientRect();
    const popupHeight = popUp.offsetHeight;
    const safeSpacing = 10;
    const topOffset = fishRect.top - popupHeight - safeSpacing;

    popUp.style.top = Math.max(0, topOffset) + 'px';

    setTimeout(() => {
        popUp.remove();
    }, 1000);
}

imageFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            woodenFish.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});

soundFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            // Unload and destroy the old sounds to free up resources
            knockSounds.forEach(sound => sound.unload());

            // Create a new Howl instance from the uploaded file and make it the only sound
            const newSound = new Howl({
                src: [e.target.result],
                format: [file.name.split('.').pop()]
            });
            knockSounds = [newSound];
        };
        reader.readAsDataURL(file);
    }
});

settingsBtn.addEventListener('click', () => {
    settingsPanel.style.display = 'block';
});

closeSettingsBtn.addEventListener('click', () => {
    settingsPanel.style.display = 'none';
});

saveSettingsBtn.addEventListener('click', () => {
    // Muyu Size
    const newSize = woodenFishSizeInput.value;
    if (newSize) {
        woodenFish.style.width = newSize + 'px';
    }

    // Merit Sentence
    const newMeritSentence = meritSentenceInput.value;
    if (newMeritSentence) {
        meritDisplay.childNodes[0].nodeValue = newMeritSentence + ': ';
    }

    // Pop-up Sentence
    customSentence = customSentenceInput.value || "功德 + 1";

    // Dark Mode
    if (darkModeCheckbox.checked) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }

    settingsPanel.style.display = 'none';
});

autoClickBtn.addEventListener('click', () => {
    if (autoClickInterval) {
        clearInterval(autoClickInterval);
        autoClickInterval = null;
        autoClickBtn.textContent = '自动点击';
    } else {
        autoClickInterval = setInterval(knock, 1000);
        autoClickBtn.textContent = '停止';
    }
});
