// Script for reviews and simple interactions

const sampleReviewsKey = 'sugarloom_reviews_v1';

const sampleReviews = [
  {
    name: "Ava R.",
    rating: 5,
    message: "Ordered a 8\" vanilla cake for my daughter's birthday — moist, beautiful decoration, and everyone loved it!",
    date: "2026-06-01"
  },
  {
    name: "Miguel P.",
    rating: 5,
    message: "Friendly staff and the chocolate ganache cake was out of this world. Great value for the quality.",
    date: "2026-05-16"
  },
  {
    name: "Zoe L.",
    rating: 4,
    message: "Tried the fruit tart — fresh and balanced. Would love a bit more tartness next time, still delicious.",
    date: "2026-04-28"
  }
];

function getStoredReviews(){
  try{
    const raw = localStorage.getItem(sampleReviewsKey);
    if(!raw) return [...sampleReviews];
    const parsed = JSON.parse(raw);
    if(!Array.isArray(parsed)) return [...sampleReviews];
    return parsed;
  }catch(e){
    console.error('Could not read reviews from localStorage', e);
    return [...sampleReviews];
  }
}

function storeReviews(list){
  try{
    localStorage.setItem(sampleReviewsKey, JSON.stringify(list));
  }catch(e){
    console.error('Could not store reviews', e);
  }
}

function renderStars(rating){
  // simple unicode star string; can be replaced with icons
  const star = '★';
  const empty = '☆';
  return star.repeat(rating) + empty.repeat(5 - rating);
}

function createReviewCard(r){
  const el = document.createElement('div');
  el.className = 'review-card';
  el.innerHTML = `
    <div class="review-header">
      <div>
        <div class="reviewer">${escapeHtml(r.name)}</div>
        <div class="muted small" style="color:var(--muted); font-size:0.86rem">${escapeHtml(r.date || '')}</div>
      </div>
      <div class="rating" aria-hidden="true">${renderStars(r.rating)}</div>
    </div>
    <div class="review-message">${escapeHtml(r.message)}</div>
  `;
  return el;
}

function renderReviews(){
  const list = getStoredReviews();
  const container = document.getElementById('reviews-list');
  container.innerHTML = '';
  if(!list.length){
    container.innerHTML = '<p class="muted">No reviews yet — be the first to leave one!</p>';
    return;
  }

  // show newest first
  list.slice().reverse().forEach(r => {
    const card = createReviewCard(r);
    container.appendChild(card);
  });
}

function escapeHtml(text){
  if(!text) return '';
  return text
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}

document.addEventListener('DOMContentLoaded', () => {
  // year in footer
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // initialize storage (only if nothing in storage)
  if(!localStorage.getItem(sampleReviewsKey)){
    storeReviews(sampleReviews);
  }

  renderReviews();

  // form handling
  const form = document.getElementById('review-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.reviewer.value.trim();
    const rating = parseInt(form.rating.value, 10);
    const message = form.message.value.trim();
    if(!name || !rating || !message){
      alert('Please complete all fields.');
      return;
    }
    const newReview = {
      name,
      rating,
      message,
      date: new Date().toISOString().slice(0,10)
    };
    const current = getStoredReviews();
    current.push(newReview);
    storeReviews(current);
    form.reset();
    renderReviews();

    // subtle success feedback
    const btn = form.querySelector('button[type="submit"]');
    if(btn){
      const original = btn.textContent;
      btn.textContent = 'Posted ✓';
      setTimeout(()=>btn.textContent = original, 1400);
    }
  });

  // clear reviews (for demo)
  const clearBtn = document.getElementById('clear-reviews');
  clearBtn.addEventListener('click', () => {
    if(!confirm('Clear all stored reviews and reset to sample reviews?')) return;
    storeReviews([...sampleReviews]);
    renderReviews();
  });

});