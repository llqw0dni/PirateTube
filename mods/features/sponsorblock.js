import sha256 from '../tiny-sha256.js';
import { configRead } from '../config.js';
import { showToast } from '../ui/ytUI.js';
import { t } from 'i18next';

// Copied from https://github.com/ajayyy/SponsorBlock/blob/da1a535de784540ee10166a75a3eb8537073838c/src/config.ts#L113-L134
const barTypes = {
  sponsor: {
    color: '#00d400',
    opacity: '0.7',
    name: t('sponsorblock.segments.sponsor') || 'sponsored segment'
  },
  intro: {
    color: '#00ffff',
    opacity: '0.7',
    name: t('sponsorblock.segments.intro') || 'intro'
  },
  outro: {
    color: '#0202ed',
    opacity: '0.7',
    name: t('sponsorblock.segments.outro') || 'outro'
  },
  interaction: {
    color: '#cc00ff',
    opacity: '0.7',
    name: t('sponsorblock.segments.interaction') || 'interaction reminder'
  },
  selfpromo: {
    color: '#ffff00',
    opacity: '0.7',
    name: t('sponsorblock.segments.selfpromo') || 'self-promotion'
  },
  preview: {
    color: '#008fd6',
    opacity: '0.7',
    name: t('sponsorblock.segments.preview') || 'recap or preview'
  },
  filler: {
    color: "#7300FF",
    opacity: "0.9",
    name: t('sponsorblock.segments.filler') || 'tangents'
  },
  music_offtopic: {
    color: '#ff9900',
    opacity: '0.7',
    name: t('sponsorblock.segments.music_offtopic') || 'non-music part'
  },
  poi_highlight: {
    color: '#9b044c',
    opacity: '0.7',
    name: t('sponsorblock.segments.poi_highlight') || 'highlight'
  }
};

const sponsorblockAPI = 'https://sponsor.ajay.app/api';

class SponsorBlockHandler {
  video = null;
  active = true;

  attachVideoTimeout = null;
  nextSkipTimeout = null;
  overlayTimeout = null;
  sliderInterval = null;
  requestController = typeof AbortController === 'function' ? new AbortController() : null;

  observer = null;
  scheduleSkipHandler = null;
  durationChangeHandler = null;
  segments = null;
  skippableCategories = [];
  manualSkippableCategories = [];
  skippedCategories = new Map();

  constructor(videoID) {
    this.videoID = videoID;
  }

  async init() {
    const videoHash = sha256(this.videoID).substring(0, 4);
    const categories = [
      'sponsor',
      'intro',
      'outro',
      'interaction',
      'selfpromo',
      'preview',
      'filler',
      'music_offtopic',
      'poi_highlight',
      'exclusive_access'
    ];
    const resp = await fetch(
      `${sponsorblockAPI}/skipSegments/${videoHash}?categories=${encodeURIComponent(
        JSON.stringify(categories)
      )}&actionTypes=${encodeURIComponent(JSON.stringify(['skip', 'poi', 'full']))}`,
      this.requestController ? { signal: this.requestController.signal } : undefined
    );
    if (resp.status === 404) return;
    if (!resp.ok) throw new Error(`SponsorBlock returned HTTP ${resp.status}`);
    const results = await resp.json();
    if (!this.active || !Array.isArray(results)) return;

    const result = results.find((v) => v.videoID === this.videoID);
    console.info(this.videoID, 'Got it:', result);

    if (!result || !result.segments || !result.segments.length) {
      console.info(this.videoID, 'No segments found.');
      return;
    }

    if (configRead('enableSponsorBlockExclusiveAccess') &&
        result.segments.some(({ category, actionType }) => category === 'exclusive_access' && actionType === 'full')) {
      showToast('SponsorBlock', t('settings.options.sponsorblock.options.categories.exclusive_access'));
    }

    this.segments = result.segments.filter(({ segment, actionType }) =>
      actionType !== 'full' &&
      Number.isFinite(segment?.[0]) && Number.isFinite(segment?.[1]) && segment[1] >= segment[0]
    ).sort((first, second) => first.segment[0] - second.segment[0]);
    if (!this.segments.length) return;
    this.manualSkippableCategories = configRead('sponsorBlockManualSkips') || [];
    this.skippableCategories = this.getSkippableCategories();

    this.scheduleSkipHandler = () => {
      const slider = document.querySelector('div[idomkey="slider"]');
      const sliderRect = slider?.getBoundingClientRect();
      const isOldUI = !document.querySelector('div[idomkey="Metadata-Section"]');
      if (this.segmentsoverlay && isOldUI && sliderRect) {
        this.segmentsoverlay.style.setProperty('top', `${sliderRect.top}px`, 'important');
      }
      this.scheduleSkip();
    }
    this.durationChangeHandler = () => this.buildOverlay();

    this.attachVideo();
  }

  getSkippableCategories() {
    const skippableCategories = [];
    if (configRead('enableSponsorBlockSponsor')) {
      skippableCategories.push('sponsor');
    }
    if (configRead('enableSponsorBlockIntro')) {
      skippableCategories.push('intro');
    }
    if (configRead('enableSponsorBlockOutro')) {
      skippableCategories.push('outro');
    }
    if (configRead('enableSponsorBlockInteraction')) {
      skippableCategories.push('interaction');
    }
    if (configRead('enableSponsorBlockSelfPromo')) {
      skippableCategories.push('selfpromo');
    }
    if (configRead('enableSponsorBlockPreview')) {
      skippableCategories.push('preview');
    }
    if (configRead('enableSponsorBlockFiller')) {
      skippableCategories.push('filler');
    }
    if (configRead('enableSponsorBlockMusicOfftopic')) {
      skippableCategories.push('music_offtopic');
    }
    return skippableCategories;
  }

  attachVideo() {
    clearTimeout(this.attachVideoTimeout);
    this.attachVideoTimeout = null;

    if (!this.active) return;
    this.video = document.querySelector('video');
    if (!this.video) {
      console.info(this.videoID, 'No video yet...');
      this.attachVideoTimeout = setTimeout(() => this.attachVideo(), 100);
      return;
    }

    console.info(this.videoID, 'Video found, binding...');

    this.video.addEventListener('play', this.scheduleSkipHandler);
    this.video.addEventListener('pause', this.scheduleSkipHandler);
    this.video.addEventListener('timeupdate', this.scheduleSkipHandler);
    this.video.addEventListener('seeked', this.scheduleSkipHandler);
    this.video.addEventListener('ratechange', this.scheduleSkipHandler);
    this.video.addEventListener('durationchange', this.durationChangeHandler);
    this.buildOverlay();
    this.scheduleSkip();
  }

  buildOverlay() {
    if (!this.active || this.overlayTimeout) return;
    if (this.segmentsoverlay) {
      console.info('Overlay already built');
      return;
    }

    if (!Number.isFinite(this.video?.duration) || this.video.duration <= 0) {
      console.info('No video duration yet');
      return;
    }

    const videoDuration = this.video.duration;
    const slider = document.querySelector('div[idomkey="slider"]');
    if (!slider) {
      this.overlayTimeout = setTimeout(() => {
        this.overlayTimeout = null;
        this.buildOverlay();
      }, 250);
      return;
    }

    this.segmentsoverlay = document.createElement('div');

    this.segmentsoverlay.classList.add('ytLrProgressBarSlider', 'ytLrProgressBarSliderRectangularProgressBar');
    this.segmentsoverlay.style.setProperty('z-index', '10', 'important');
    this.segmentsoverlay.style.setProperty('background-color', 'rgba(0, 0, 0, 0)', 'important');
    this.segmentsoverlay.style.setProperty('width', '72rem', 'important');
    this.segmentsoverlay.style.setProperty('left', '4rem', 'important');
    const sliderRect = slider.getBoundingClientRect();
    if (!slider.classList.contains('ytLrProgressBarSlider')) {
      for (let i = 0; i < slider.classList.length; i++) {
        this.segmentsoverlay.classList.add(slider.classList[i]);
      }
      this.segmentsoverlay.style.setProperty('height', `${sliderRect.height}px`, 'important');
      this.segmentsoverlay.style.setProperty('bottom', `${sliderRect.bottom - sliderRect.top}px`, 'important');      
    }
    this.segments.forEach((segment) => {
      const [start, end] = segment.segment;
      const barType = barTypes[segment.category] || {
        color: 'blue',
        opacity: 0.7
      };

      const leftPercent = videoDuration ? (100.0 * start) / videoDuration : 0;
      const widthPercent = videoDuration ? (100.0 * (end - start)) / videoDuration : 0;

      const elm = document.createElement('div');
      elm.style.setProperty('background-color', barType.color, 'important');
      elm.style.setProperty('opacity', barType.opacity, 'important');
      elm.style.setProperty('height', '100%', 'important');
      elm.style.setProperty('width', `${segment.category === 'poi_highlight' ? 1 : widthPercent}%`, 'important');
      elm.style.setProperty('left', `${leftPercent}%`, 'important');
      elm.style.setProperty('position', 'absolute', 'important');
      console.info('Generated element', elm, 'from', segment);
      this.segmentsoverlay.appendChild(elm);
    });

    this.observer = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        if (m.removedNodes) {
          for (const node of m.removedNodes) {
            if (node === this.segmentsoverlay) {
              console.info('bringing back segments overlay');
              this.slider.appendChild(this.segmentsoverlay);
            }
          }
        }

        if (document.querySelector('ytlr-progress-bar')?.getAttribute('hybridnavfocusable') === 'false') {
          this.segmentsoverlay.style.setProperty('display', 'none', 'important');
        } else {
          this.segmentsoverlay.style.setProperty('display', 'block', 'important');
        }
      });
    });

    this.sliderInterval = setInterval(() => {
      this.slider = document.querySelector('ytlr-redux-connect-ytlr-progress-bar');
      if (this.slider) {
        clearInterval(this.sliderInterval);
        this.sliderInterval = null;
        this.observer.observe(this.slider, {
          childList: true,
          subtree: true
        });
        this.slider.appendChild(this.segmentsoverlay);
      }
    }, 500);
  }

  scheduleSkip() {
    clearTimeout(this.nextSkipTimeout);
    this.nextSkipTimeout = null;


    if (!this.active || !configRead('enableSponsorBlock') || this.video.paused ||
        this.video.seeking || this.video.playbackRate <= 0) return;

    const time = this.video.currentTime;
    const segment = this.segments.find(({ segment: [start, end], category }) =>
      end > time && end > start && this.skippableCategories.includes(category) &&
      !this.manualSkippableCategories.includes(category)
    );
    if (!segment) return;

    const [start, end] = segment.segment;
    if (time < start) {
      this.nextSkipTimeout = setTimeout(() => this.scheduleSkip(),
        Math.max(20, (start - time) * 1000 / this.video.playbackRate));
      return;
    }

    const lastAttempt = this.skippedCategories.get(segment.UUID);
    if (lastAttempt !== undefined && Date.now() - lastAttempt < 1000) return;
    this.skippedCategories.set(segment.UUID, Date.now());
    this.video.currentTime = Math.min(end, this.video.duration || end);
    if (configRead('enableSponsorBlockToasts')) {
      const segmentName = barTypes[segment.category]?.name || segment.category;
      showToast('SponsorBlock', t('sponsorblock.toasts.skipping', { segment: segmentName }));
    }
  }

  destroy() {
    console.info(this.videoID, 'Destroying');

    this.active = false;
    this.requestController?.abort();
    clearTimeout(this.overlayTimeout);
    this.overlayTimeout = null;

    if (this.nextSkipTimeout) {
      clearTimeout(this.nextSkipTimeout);
      this.nextSkipTimeout = null;
    }

    if (this.attachVideoTimeout) {
      clearTimeout(this.attachVideoTimeout);
      this.attachVideoTimeout = null;
    }

    if (this.sliderInterval) {
      clearInterval(this.sliderInterval);
      this.sliderInterval = null;
    }

    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }

    if (this.segmentsoverlay) {
      this.segmentsoverlay.remove();
      this.segmentsoverlay = null;
    }

    if (this.video) {
      this.video.removeEventListener('play', this.scheduleSkipHandler);
      this.video.removeEventListener('pause', this.scheduleSkipHandler);
      this.video.removeEventListener('timeupdate', this.scheduleSkipHandler);
      this.video.removeEventListener('seeked', this.scheduleSkipHandler);
      this.video.removeEventListener('ratechange', this.scheduleSkipHandler);
      this.video.removeEventListener(
        'durationchange',
        this.durationChangeHandler
      );
    }

    this.skippedCategories.clear();
  }
}

window.sponsorblock = null;

function updateSponsorBlock() {
  const page = new URL(location.href);
  const route = page.hash ? new URL(page.hash.slice(1), page) : page;
  const videoID = route.searchParams.get('v');
  const current = window.sponsorblock;
  const enabled = configRead('enableSponsorBlock') && /^[\w-]{11}$/.test(videoID || '');
  if (enabled && current?.videoID === videoID) return;

  current?.destroy();
  window.sponsorblock = null;
  if (!enabled) return;

  const handler = new SponsorBlockHandler(videoID);
  window.sponsorblock = handler;
  handler.init().catch(error => {
    if (!handler.active) return;
    console.warn('SponsorBlock could not load segments', error);
    handler.destroy();
    if (window.sponsorblock === handler) window.sponsorblock = null;
  });
}

window.addEventListener('hashchange', updateSponsorBlock);
window.addEventListener('popstate', updateSponsorBlock);
window.navigation?.addEventListener('currententrychange', updateSponsorBlock);
document.addEventListener('loadstart', updateSponsorBlock, true);
updateSponsorBlock();
