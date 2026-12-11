const comparison = document.querySelector('.comparison');
const slider = comparison.querySelector('input[type="range"]');

function revealComparison() {
  const off = Number(slider.value);
  comparison.style.setProperty('--split', off + '%');
  slider.setAttribute('aria-valuetext', off + '% DeArrow off, ' + (100 - off) + '% DeArrow on');
}

slider.addEventListener('input', revealComparison);
revealComparison();
slider.hidden = false;
document.querySelector('#comparison-help').hidden = false;
comparison.classList.add('interactive');
