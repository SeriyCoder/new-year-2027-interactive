const quizData = window.QUIZ_DATA;

if (!quizData || !Array.isArray(quizData.rounds) || quizData.rounds.length !== 5) {
  throw new Error('Quiz data must provide all five rounds before the quiz can start.');
}

const roundSelector = document.getElementById('round-selector');
const roundList = document.getElementById('round-list');
const questionScreen = document.getElementById('question-screen');
const roundHeading = document.getElementById('rounds-heading');
const roundLabel = document.getElementById('round-label');
const questionPrompt = document.getElementById('question-prompt');
const questionCounter = document.getElementById('question-counter');
const questionTimerPanel = document.getElementById('question-timer-panel');
const questionTimer = document.getElementById('question-timer');
const questionTimerStatus = document.getElementById('question-timer-status');
const timerStartButton = document.getElementById('timer-start-button');
const timerResetButton = document.getElementById('timer-reset-button');
const timerDurationSelect = document.getElementById('timer-duration');
const hintPanel = document.getElementById('hint-panel');
const hintText = document.getElementById('hint-text');
const answerPanel = document.getElementById('answer-panel');
const answerText = document.getElementById('answer-text');
const fullscreenGuidance = document.getElementById('fullscreen-guidance');
const previousButton = document.getElementById('previous-button');
const nextButton = document.getElementById('next-button');
const hintButton = document.getElementById('hint-button');
const answerButton = document.getElementById('answer-button');
const questionImage = document.getElementById('question-image');
const questionImageFrame = document.getElementById('question-image-frame');
const revealTilesContainer = document.getElementById('reveal-tiles');
const revealTiles = [...revealTilesContainer.querySelectorAll('.reveal-tile')];
const questionAudio = document.getElementById('question-audio');
const questionVideo = document.getElementById('question-video');
const replayAudioButton = document.getElementById('replay-audio-button');
const replayVideoButton = document.getElementById('replay-video-button');
const originalLink = document.getElementById('original-link');
const mediaFallback = document.getElementById('media-fallback');
const mediaFallbackTitle = document.querySelector('.media-fallback-title');
const mediaFallbackPath = document.getElementById('media-fallback-path');
const mediaFallbackDescription = document.getElementById('media-fallback-description');
const backgroundMusic = document.getElementById('background-music');
const backgroundMusicButton = document.getElementById('background-music-button');
const backgroundMusicControls = document.getElementById('background-music-controls');
const backgroundMusicSeek = document.getElementById('background-music-seek');
const backgroundMusicTime = document.getElementById('background-music-time');
const fullscreenButton = document.getElementById('fullscreen-button');
const backgroundMusicStatus = document.getElementById('background-music-status');

const TILE_ROUND_IDS = [1, 3];
const MOSAIC_ROUND_ID = 3;
const FIRST_TILE_FADE_MS = 600;

let selectedRound = null;
let questionIndex = 0;
let hintVisible = false;
let answerVisible = false;
let activeQuestion = null;
let activeQuestionMedia = null;
let activeMediaRecord = null;
let mediaGeneration = 0;
let backgroundMusicMuted = false;
let backgroundMusicFailed = false;
let backgroundMusicSeeking = false;
let questionTimerInterval = null;
let questionTimerDeadline = null;
let questionTimerStartedAt = null;
let questionTimerDurationSeconds = 40;
let questionTimerRemainingSeconds = questionTimerDurationSeconds;
let questionTimerExpired = false;
let tileOrder = revealTiles.map((_, index) => index);
let tileAnimationFrame = null;

for (const round of quizData.rounds) {
  const listItem = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = round.title;
  button.addEventListener('click', () => startRound(round));
  listItem.append(button);
  roundList.append(listItem);
}

function renderQuestion() {
  const question = selectedRound.questions[questionIndex];

  roundLabel.textContent = `Раунд ${selectedRound.id}: ${selectedRound.title}`;
  questionPrompt.textContent = question.prompt;
  questionCounter.textContent = `Вопрос ${questionIndex + 1} из ${selectedRound.questions.length}`;
  hintText.textContent = question.hint;
  answerText.textContent = question.answer;
  hintPanel.hidden = !hintVisible;
  answerPanel.hidden = !answerVisible;
  hintButton.setAttribute('aria-expanded', String(hintVisible));
  answerButton.setAttribute('aria-expanded', String(answerVisible));
  previousButton.disabled = questionIndex === 0;
  nextButton.disabled = questionIndex === selectedRound.questions.length - 1;
  questionTimerPanel.hidden = !roundUsesTimer();
  fullscreenGuidance.hidden = true;
  fullscreenGuidance.textContent = '';
  prepareQuestionMedia(question);
  renderRevealTiles();
}

function usesRevealTiles() {
  return Boolean(selectedRound) && TILE_ROUND_IDS.includes(selectedRound.id);
}

function shuffleTileOrder() {
  tileOrder = revealTiles.map((_, index) => index);
  for (let index = tileOrder.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [tileOrder[index], tileOrder[swap]] = [tileOrder[swap], tileOrder[index]];
  }
}

// The first tile vanishes quickly; each later tile fades over its own tenth of the timer.
function tileOpacity(rank, elapsedMilliseconds, durationMilliseconds) {
  const tenth = durationMilliseconds / revealTiles.length;
  const fadeStart = rank === 0 ? 0 : rank * tenth;
  const fadeLength = rank === 0 ? Math.min(FIRST_TILE_FADE_MS, tenth) : tenth;
  return Math.min(1, Math.max(0, 1 - (elapsedMilliseconds - fadeStart) / fadeLength));
}

function renderRevealTiles() {
  revealTilesContainer.hidden = !usesRevealTiles();
  if (revealTilesContainer.hidden) {
    return;
  }
  revealTilesContainer.dataset.shape = selectedRound.id === MOSAIC_ROUND_ID ? 'mosaic' : 'strips';

  const uncovered = answerVisible || questionTimerExpired;
  const elapsed = questionTimerStartedAt === null ? null : performance.now() - questionTimerStartedAt;
  tileOrder.forEach((tileIndex, rank) => {
    let opacity = 1;
    if (uncovered) {
      opacity = 0;
    } else if (elapsed !== null) {
      opacity = tileOpacity(rank, elapsed, questionTimerDurationSeconds * 1000);
    }
    revealTiles[tileIndex].style.opacity = String(opacity);
  });
}

function stopTileAnimation() {
  if (tileAnimationFrame !== null) {
    window.cancelAnimationFrame(tileAnimationFrame);
    tileAnimationFrame = null;
  }
}

function animateRevealTiles() {
  renderRevealTiles();
  tileAnimationFrame = questionTimerStartedAt === null || questionTimerExpired
    ? null
    : window.requestAnimationFrame(animateRevealTiles);
}

function setQuestionImageHidden(hidden) {
  questionImage.hidden = hidden;
  questionImageFrame.hidden = hidden;
}

function renderQuestionTimer() {
  const minutes = Math.floor(questionTimerRemainingSeconds / 60);
  const seconds = String(questionTimerRemainingSeconds % 60).padStart(2, '0');
  questionTimer.textContent = `${minutes}:${seconds}`;
  questionTimer.dataset.expired = String(questionTimerExpired);
}

function stopQuestionTimer() {
  if (questionTimerInterval !== null) {
    window.clearInterval(questionTimerInterval);
    questionTimerInterval = null;
  }
}

function updateQuestionTimer() {
  if (questionTimerDeadline === null) {
    return;
  }

  const remainingMilliseconds = Math.max(0, questionTimerDeadline - performance.now());
  questionTimerRemainingSeconds = Math.ceil(remainingMilliseconds / 1000);
  renderQuestionTimer();

  if (remainingMilliseconds === 0) {
    stopQuestionTimer();
    stopTileAnimation();
    questionTimerDeadline = null;
    questionTimerStartedAt = null;
    questionTimerExpired = true;
    timerDurationSelect.disabled = false;
    questionTimer.dataset.expired = 'true';
    questionTimerStatus.textContent = 'Время вышло!';
    questionTimerStatus.hidden = false;
    renderRevealTiles();
  }
}

function roundUsesTimer() {
  return selectedRound?.mediaType === 'image';
}

function startQuestionTimer() {
  if (!roundUsesTimer() || questionTimerInterval !== null || questionTimerExpired) {
    return;
  }

  questionTimerStartedAt = performance.now();
  questionTimerDeadline = questionTimerStartedAt + questionTimerDurationSeconds * 1000;
  timerDurationSelect.disabled = true;
  questionTimerStatus.textContent = 'Таймер запущен';
  questionTimerStatus.hidden = false;
  questionTimerInterval = window.setInterval(updateQuestionTimer, 250);
  shuffleTileOrder();
  stopTileAnimation();
  animateRevealTiles();
}

function resetQuestionTimer(announce = false) {
  stopQuestionTimer();
  stopTileAnimation();
  questionTimerDeadline = null;
  questionTimerStartedAt = null;
  questionTimerRemainingSeconds = questionTimerDurationSeconds;
  questionTimerExpired = false;
  timerDurationSelect.disabled = false;
  renderQuestionTimer();
  questionTimerStatus.textContent = announce ? 'Таймер сброшен' : '';
  questionTimerStatus.hidden = !announce;
  renderRevealTiles();
}

function changeQuestionTimerDuration() {
  if (questionTimerInterval !== null) {
    timerDurationSelect.value = String(questionTimerDurationSeconds);
    return;
  }

  const seconds = Number(timerDurationSelect.value);
  if (!Number.isInteger(seconds) || seconds < 10 || seconds > 60) {
    timerDurationSelect.value = String(questionTimerDurationSeconds);
    return;
  }

  questionTimerDurationSeconds = seconds;
  resetQuestionTimer();
}

function startRound(round) {
  resetQuestionTimer();
  selectedRound = round;
  questionIndex = 0;
  hintVisible = false;
  answerVisible = false;
  roundSelector.hidden = true;
  questionScreen.hidden = false;
  renderQuestion();
  questionPrompt.focus();
}

function enterQuestion(nextIndex) {
  if (!selectedRound || nextIndex < 0 || nextIndex >= selectedRound.questions.length) {
    return;
  }

  resetQuestionTimer();
  questionIndex = nextIndex;
  hintVisible = false;
  answerVisible = false;
  renderQuestion();
  questionPrompt.focus();
}

function stopQuestionMedia() {
  mediaGeneration += 1;
  activeQuestion = null;
  activeQuestionMedia = null;
  activeMediaRecord = null;

  questionImage.onload = null;
  questionImage.onerror = null;
  setQuestionImageHidden(true);
  questionImage.removeAttribute('src');

  for (const media of [questionAudio, questionVideo]) {
    media.onloadedmetadata = null;
    media.onerror = null;
    media.onplay = null;
    media.onpause = null;
    media.onended = null;
    if (!media.paused) {
      media.pause();
    }
    if (media.readyState > 0 && Number.isFinite(media.duration)) {
      media.currentTime = 0;
    }
    media.hidden = true;
    media.removeAttribute('src');
    media.load();
  }

  replayAudioButton.hidden = true;
  replayVideoButton.hidden = true;
  originalLink.hidden = true;
  originalLink.removeAttribute('href');
  mediaFallback.hidden = true;
  syncBackgroundMusic();
}

function showQuestionMediaFallback(question, media, error) {
  if (media !== activeQuestionMedia) {
    return;
  }

  if (media instanceof HTMLMediaElement && !media.paused) {
    media.pause();
  }
  media.hidden = true;
  if (media === questionImage) {
    questionImageFrame.hidden = true;
  }
  replayAudioButton.hidden = true;
  replayVideoButton.hidden = true;
  mediaFallbackTitle.textContent = error
    ? 'Браузер не смог воспроизвести этот файл.'
    : 'Файл отсутствует, повреждён или не поддерживается.';
  mediaFallbackPath.textContent = question.mediaPath;
  mediaFallbackDescription.textContent = question.mediaDescription;
  mediaFallback.hidden = false;
  syncBackgroundMusic();
}

function showBackgroundMusicError() {
  backgroundMusicFailed = true;
  backgroundMusic.pause();
  backgroundMusicStatus.textContent = 'Фоновая музыка недоступна: media/r2/bg.mp3';
  backgroundMusicStatus.hidden = !roundUsesBackgroundMusic();
  syncBackgroundMusic();
}

function requestPlayback(media, onRejected) {
  let playback;
  try {
    playback = media.play();
  } catch (error) {
    onRejected(error);
    return;
  }

  if (playback && typeof playback.catch === 'function') {
    playback.catch((error) => {
      if (error.name !== 'AbortError') {
        onRejected(error);
      }
    });
  }
}

// Image rounds play under the looping mix; the music and video rounds stay silent.
function roundUsesBackgroundMusic() {
  return Boolean(selectedRound) && selectedRound.mediaType === 'image';
}

function questionClipPlaying() {
  return [questionAudio, questionVideo].some((media) => !media.paused && !media.ended);
}

function syncBackgroundMusic() {
  const available = roundUsesBackgroundMusic();
  backgroundMusicControls.hidden = !available;
  backgroundMusicSeek.hidden = backgroundMusicFailed;
  backgroundMusicTime.hidden = backgroundMusicFailed;
  backgroundMusicButton.dataset.muted = String(backgroundMusicMuted);
  backgroundMusicButton.setAttribute('aria-label', backgroundMusicMuted
    ? 'Включить фоновую музыку'
    : 'Выключить фоновую музыку');
  backgroundMusicButton.title = backgroundMusicButton.getAttribute('aria-label');
  backgroundMusicStatus.hidden = !available || !backgroundMusicFailed;

  const shouldPlay = available && !backgroundMusicMuted && !backgroundMusicFailed && !questionClipPlaying();
  if (!shouldPlay) {
    if (!backgroundMusic.paused) {
      backgroundMusic.pause();
    }
    return;
  }

  if (backgroundMusic.paused) {
    backgroundMusic.loop = true;
    backgroundMusic.onerror = showBackgroundMusicError;
    if (!backgroundMusic.getAttribute('src')) {
      backgroundMusic.src = 'media/r2/bg.mp3';
    }
    requestPlayback(backgroundMusic, showBackgroundMusicError);
  }
}

function toggleBackgroundMusic() {
  if (!roundUsesBackgroundMusic()) {
    return;
  }

  if (backgroundMusicFailed) {
    backgroundMusicFailed = false;
    backgroundMusicMuted = false;
    backgroundMusicStatus.textContent = '';
    backgroundMusic.removeAttribute('src');
    backgroundMusic.load();
    renderBackgroundMusicPosition();
  } else {
    backgroundMusicMuted = !backgroundMusicMuted;
  }
  syncBackgroundMusic();
}

function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

function renderBackgroundMusicPosition() {
  const duration = Number.isFinite(backgroundMusic.duration) ? backgroundMusic.duration : 0;
  backgroundMusicSeek.max = String(Math.floor(duration));
  backgroundMusicSeek.disabled = duration <= 0;
  if (!backgroundMusicSeeking) {
    backgroundMusicSeek.value = String(Math.floor(backgroundMusic.currentTime || 0));
  }
  const position = backgroundMusicSeeking ? Number(backgroundMusicSeek.value) : backgroundMusic.currentTime;
  backgroundMusicTime.textContent = `${formatClock(position)} / ${formatClock(duration)}`;
  backgroundMusicSeek.setAttribute('aria-valuetext', `${formatClock(position)} из ${formatClock(duration)}`);
}

function seekBackgroundMusic() {
  const target = Number(backgroundMusicSeek.value);
  if (Number.isFinite(target) && backgroundMusic.readyState > 0) {
    backgroundMusic.currentTime = target;
  }
  renderBackgroundMusicPosition();
}

function loadQuestionImage(illustration) {
  const generation = mediaGeneration;
  activeQuestionMedia = questionImage;
  questionImage.alt = illustration.mediaDescription;
  questionImage.onerror = () => {
    if (generation === mediaGeneration) {
      showQuestionMediaFallback(illustration, questionImage);
    }
  };
  questionImage.onload = () => {
    if (generation === mediaGeneration && !questionImage.hidden) {
      mediaFallback.hidden = true;
    }
  };
  setQuestionImageHidden(false);
  questionImage.src = illustration.mediaPath;
}

function prepareQuestionMedia(question) {
  stopQuestionMedia();
  activeQuestion = question;
  const mediaType = question.mediaType || selectedRound.mediaType;
  mediaFallbackPath.textContent = question.mediaPath;
  mediaFallbackDescription.textContent = question.mediaDescription;

  if (mediaType === 'image') {
    loadQuestionImage(question);
    return;
  }

  const generation = mediaGeneration;
  const isAudio = mediaType === 'audio';
  const media = isAudio ? questionAudio : questionVideo;
  const replayButton = isAudio ? replayAudioButton : replayVideoButton;
  activeQuestionMedia = media;
  activeMediaRecord = question;
  media.onerror = () => {
    if (generation === mediaGeneration) {
      showQuestionMediaFallback(question, media);
    }
  };
  media.onloadedmetadata = () => {
    if (generation === mediaGeneration && !media.hidden) {
      mediaFallback.hidden = true;
    }
  };
  media.onplay = () => {
    if (generation === mediaGeneration) {
      syncBackgroundMusic();
    }
  };
  media.onpause = syncBackgroundMusic;
  media.onended = syncBackgroundMusic;
  media.controls = true;
  media.hidden = false;
  replayButton.hidden = false;
  if (question.originalUrl) {
    originalLink.href = question.originalUrl;
    originalLink.hidden = false;
  }
  media.src = question.mediaPath;
  media.load();
}

// Replaces the question clip in the same player; the host starts it explicitly.
function loadAnswerVideo(answerVideo) {
  const generation = mediaGeneration;
  const media = questionVideo;
  if (!media.paused) {
    media.pause();
  }
  activeMediaRecord = answerVideo;
  mediaFallbackPath.textContent = answerVideo.mediaPath;
  mediaFallbackDescription.textContent = answerVideo.mediaDescription;
  media.onerror = () => {
    if (generation === mediaGeneration) {
      showQuestionMediaFallback(answerVideo, media);
    }
  };
  media.hidden = false;
  replayVideoButton.hidden = false;
  media.src = answerVideo.mediaPath;
  media.load();
}

function replayQuestionMedia(media) {
  if (media !== activeQuestionMedia || media.hidden || !activeMediaRecord) {
    return;
  }

  if (!media.paused) {
    media.pause();
  }
  if (media.readyState > 0 && Number.isFinite(media.duration)) {
    media.currentTime = 0;
  }
  const record = activeMediaRecord;
  const generation = mediaGeneration;
  requestPlayback(media, (error) => {
    if (generation === mediaGeneration) {
      showQuestionMediaFallback(record, media, error);
    }
  });
}

function returnToRounds() {
  resetQuestionTimer();
  stopQuestionMedia();
  selectedRound = null;
  syncBackgroundMusic();
  questionIndex = 0;
  hintVisible = false;
  answerVisible = false;
  questionScreen.hidden = true;
  roundSelector.hidden = false;
  roundHeading.focus();
}

function toggleHint() {
  if (!selectedRound) {
    return;
  }

  hintVisible = !hintVisible;
  hintPanel.hidden = !hintVisible;
  hintButton.setAttribute('aria-expanded', String(hintVisible));
}

function revealAnswer() {
  if (!selectedRound || answerVisible) {
    return;
  }

  answerVisible = true;
  answerPanel.hidden = false;
  answerButton.setAttribute('aria-expanded', 'true');
  if (activeQuestionMedia === questionImage && activeQuestion?.answerImage) {
    loadQuestionImage(activeQuestion.answerImage);
  }
  if (activeQuestionMedia === questionVideo && activeQuestion?.answerVideo) {
    loadAnswerVideo(activeQuestion.answerVideo);
  }
  renderRevealTiles();
}

function isFullscreen() {
  return Boolean(document.fullscreenElement);
}

function renderFullscreenButton() {
  fullscreenButton.textContent = isFullscreen() ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим';
}

function showFullscreenGuidance() {
  fullscreenGuidance.textContent = 'Браузер не разрешил полноэкранный режим. Нажмите F11 или откройте меню браузера. Нажмите F11 ещё раз, чтобы выйти.';
  fullscreenGuidance.hidden = false;
}

function toggleFullscreen() {
  if (!selectedRound) {
    return;
  }

  fullscreenGuidance.hidden = true;
  let request;
  try {
    if (isFullscreen()) {
      request = document.exitFullscreen();
    } else if (typeof document.documentElement.requestFullscreen === 'function') {
      request = document.documentElement.requestFullscreen();
    } else {
      showFullscreenGuidance();
      return;
    }
  } catch (error) {
    showFullscreenGuidance();
    return;
  }

  if (request && typeof request.catch === 'function') {
    request.catch(showFullscreenGuidance);
  }
}

function isTextEntryTarget(target) {
  return target instanceof Element && (
    target.matches('input, textarea, select, [role="textbox"], [contenteditable=""], [contenteditable="true"]')
    || target.isContentEditable
  );
}

function isNativeActivationTarget(target) {
  return target instanceof Element && target.matches(
    'button, a[href], input, select, textarea, [role="button"], [role="link"]',
  );
}

function isMediaControlTarget(target) {
  return target instanceof Element && target.matches('audio[controls], video[controls]');
}

document.getElementById('return-button').addEventListener('click', returnToRounds);
previousButton.addEventListener('click', () => enterQuestion(questionIndex - 1));
nextButton.addEventListener('click', () => enterQuestion(questionIndex + 1));
timerStartButton.addEventListener('click', startQuestionTimer);
timerResetButton.addEventListener('click', () => resetQuestionTimer(true));
timerDurationSelect.addEventListener('change', changeQuestionTimerDuration);
hintButton.addEventListener('click', toggleHint);
answerButton.addEventListener('click', revealAnswer);
fullscreenButton.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', renderFullscreenButton);
replayAudioButton.addEventListener('click', () => replayQuestionMedia(questionAudio));
replayVideoButton.addEventListener('click', () => replayQuestionMedia(questionVideo));
originalLink.addEventListener('click', () => questionAudio.pause());
backgroundMusicButton.addEventListener('click', toggleBackgroundMusic);
backgroundMusicSeek.addEventListener('pointerdown', () => { backgroundMusicSeeking = true; });
backgroundMusicSeek.addEventListener('input', seekBackgroundMusic);
backgroundMusicSeek.addEventListener('change', () => {
  backgroundMusicSeeking = false;
  seekBackgroundMusic();
});
backgroundMusic.addEventListener('loadedmetadata', renderBackgroundMusicPosition);
backgroundMusic.addEventListener('durationchange', renderBackgroundMusicPosition);
backgroundMusic.addEventListener('timeupdate', renderBackgroundMusicPosition);

document.addEventListener('keydown', (event) => {
  if (!selectedRound || isTextEntryTarget(event.target) || isMediaControlTarget(event.target)) {
    return;
  }

  const key = event.key.toLowerCase();

  if (key === 'arrowright') {
    event.preventDefault();
    enterQuestion(questionIndex + 1);
  } else if (key === 'arrowleft') {
    event.preventDefault();
    enterQuestion(questionIndex - 1);
  } else if (key === 'h') {
    toggleHint();
  } else if (key === 'f') {
    toggleFullscreen();
  } else if (event.code === 'Space' && !isNativeActivationTarget(event.target)) {
    event.preventDefault();
    revealAnswer();
  }
});
