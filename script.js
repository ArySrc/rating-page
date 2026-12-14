const stars = [...document.querySelectorAll('.star')];
const starRow = document.getElementById('star-row');
const scoreNumber = document.getElementById('score-number');
const scoreDisplay = document.querySelector('.score-display');
const ratingLabel = document.getElementById('rating-label');
const ratingFill = document.getElementById('rating-fill');
const noteSection = document.getElementById('note-section');
const noteLabel = document.getElementById('note-label');
const note = document.getElementById('feedback-note');
const characterCount = document.getElementById('character-count');
const saveButton = document.getElementById('save-button');
const form = document.getElementById('rating-form');
const cardContent = document.getElementById('card-content');
const thanksView = document.getElementById('thanks-view');
const thanksCopy = document.getElementById('thanks-copy');
const againButton = document.getElementById('again-button');

const descriptions = ['Choose a rating', 'Poor', 'Could be better', 'Okay', 'Good', 'Excellent'];
let selectedRating = 0;

function render(value) {
  scoreNumber.textContent = value || '—';
  scoreDisplay.classList.toggle('is-rated', value > 0);
  ratingLabel.textContent = descriptions[value];
  ratingFill.style.width = `${value * 20}%`;
  stars.forEach((star, index) => {
    star.classList.toggle('is-active', index < value);
    star.setAttribute('aria-checked', String(index + 1 === selectedRating));
    star.tabIndex = index + 1 === (selectedRating || 1) ? 0 : -1;
  });
}

function selectRating(value) {
  selectedRating = value;
  render(value);
  noteSection.hidden = false;
  saveButton.disabled = false;
  const prompt = value <= 2 ? 'What should we improve?' : value === 3 ? 'What would make it better?' : 'What worked well?';
  noteLabel.firstChild.textContent = `${prompt} `;
}

stars.forEach((star) => {
  const value = Number(star.dataset.value);
  star.addEventListener('mouseenter', () => render(value));
  star.addEventListener('focus', () => render(value));
  star.addEventListener('click', () => selectRating(value));
});

starRow.addEventListener('mouseleave', () => render(selectedRating));
starRow.addEventListener('focusout', () => {
  window.setTimeout(() => {
    if (!starRow.contains(document.activeElement)) render(selectedRating);
  }, 0);
});

starRow.addEventListener('keydown', (event) => {
  const current = Number(document.activeElement?.dataset?.value) || selectedRating || 1;
  let next = current;
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(5, current + 1);
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, current - 1);
  else if (event.key === 'Home') next = 1;
  else if (event.key === 'End') next = 5;
  else return;
  event.preventDefault();
  selectRating(next);
  stars[next - 1].focus();
});

note.addEventListener('input', () => {
  characterCount.textContent = `${note.value.length} / 300`;
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!selectedRating) return;
  try {
    localStorage.setItem('experience-rating-feedback', JSON.stringify({
      rating: selectedRating,
      note: note.value.trim(),
      savedAt: new Date().toISOString(),
    }));
  } catch {
    ratingLabel.textContent = 'Could not save in this browser.';
    return;
  }
  thanksCopy.textContent = `Your ${selectedRating}-star rating was saved in this browser.`;
  cardContent.hidden = true;
  thanksView.hidden = false;
  thanksView.focus();
});

againButton.addEventListener('click', () => {
  selectedRating = 0;
  note.value = '';
  characterCount.textContent = '0 / 300';
  noteSection.hidden = true;
  saveButton.disabled = true;
  thanksView.hidden = true;
  cardContent.hidden = false;
  render(0);
  stars[0].focus();
  render(0);
});

render(0);
