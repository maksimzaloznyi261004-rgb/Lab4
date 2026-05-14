// Переконуємось, що DOM повністю завантажений
document.addEventListener('DOMContentLoaded', () => {

    const bpmSlider = document.getElementById('bpm-slider');
    const bpmValue = document.getElementById('bpm-value');
    const metronomeToggle = document.getElementById('metronome-toggle');
    const beatIndicator = document.getElementById('beat-indicator');

    const timerInput = document.getElementById('timer-input');
    const timerError = document.getElementById('timer-error');
    const timeDisplay = document.getElementById('time-display');
    const timerToggle = document.getElementById('timer-toggle');
    const timerReset = document.getElementById('timer-reset');

    let metronomeIntervalId = null;
    let timerIntervalId = null;
    let isMetronomePlaying = false;
    let isTimerRunning = false;
    let remainingTimeInSeconds = parseInt(timerInput.value, 10) * 60;
    let audioCtx = null;

    const playBeat = () => {

        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);

        beatIndicator.classList.add('active');
        setTimeout(() => {
            beatIndicator.classList.remove('active');
        }, 80); 
    };

    const toggleMetronome = () => {
        if (isMetronomePlaying) {
            clearInterval(metronomeIntervalId);
            metronomeToggle.textContent = 'Старт';
            metronomeToggle.className = 'btn btn-start';
            isMetronomePlaying = false;
        } else {
            const bpm = parseInt(bpmSlider.value, 10);
            const intervalMs = (60 / bpm) * 1000;

            playBeat(); 
            metronomeIntervalId = setInterval(playBeat, intervalMs);
            
            metronomeToggle.textContent = 'Стоп';
            metronomeToggle.className = 'btn btn-stop';
            isMetronomePlaying = true;
        }
    };

    const formatTime = (totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    const validateTimerInput = () => {
        const val = parseInt(timerInput.value, 10);
        if (isNaN(val) || val < 1 || val > 180) {
            timerError.classList.remove('hidden');
            timerToggle.disabled = true;
            return false;
        } else {
            timerError.classList.add('hidden');
            timerToggle.disabled = false;
            return false || true;
        }
    };

    const toggleTimer = () => {
        if (!validateTimerInput()) return;

        if (isTimerRunning) {
            clearInterval(timerIntervalId);
            timerToggle.textContent = 'Продовжити';
            timerToggle.className = 'btn btn-start';
            isTimerRunning = false;
        } else {
            timerIntervalId = setInterval(() => {
                if (remainingTimeInSeconds <= 0) {
                    clearInterval(timerIntervalId);
                    isTimerRunning = false;
                    timerToggle.textContent = 'Почати заняття';
                    timerToggle.className = 'btn btn-start';
                    timeDisplay.textContent = 'Завершено! 🎉';
                    return;
                }
                remainingTimeInSeconds--;
                timeDisplay.textContent = formatTime(remainingTimeInSeconds);
            }, 1000);
            timerToggle.textContent = 'Пауза';
            timerToggle.className = 'btn btn-stop';
            isTimerRunning = true;
        }
    };

    const resetTimer = () => {
        clearInterval(timerIntervalId);
        isTimerRunning = false;
        timerToggle.textContent = 'Почати заняття';
        timerToggle.className = 'btn btn-start';
        timerToggle.disabled = false;
        timerError.classList.add('hidden');
        
        const initialMinutes = parseInt(timerInput.value, 10);
        remainingTimeInSeconds = (!isNaN(initialMinutes) && initialMinutes >= 1 && initialMinutes <= 180) 
            ? initialMinutes * 60 
            : 15 * 60;
            
        timeDisplay.textContent = formatTime(remainingTimeInSeconds);
    };

    bpmSlider.addEventListener('input', (e) => {
        bpmValue.textContent = e.target.value;
        if (isMetronomePlaying) {
            clearInterval(metronomeIntervalId);
            metronomeIntervalId = setInterval(playBeat, (60 / parseInt(e.target.value, 10)) * 1000);
        }
    });

    metronomeToggle.addEventListener('click', toggleMetronome);

    timerInput.addEventListener('input', () => {
        if (validateTimerInput() && !isTimerRunning) {
            remainingTimeInSeconds = parseInt(timerInput.value, 10) * 60;
            timeDisplay.textContent = formatTime(remainingTimeInSeconds);
        }
    });

    timerToggle.addEventListener('click', toggleTimer);
    timerReset.addEventListener('click', resetTimer);
});
