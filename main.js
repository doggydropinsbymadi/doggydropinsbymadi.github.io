// About panel (holds the build number)
const about = document.getElementById('about');
document.getElementById('about-open').addEventListener('click', () => about.showModal());
// Tapping outside the panel closes it
about.addEventListener('click', (e) => { if (e.target === about) about.close(); });

// Availability: show Madi's public Google Calendar once its ID is filled in
const slot = document.getElementById('calendar');
const id = slot && slot.dataset.calendar.trim();
if (id) {
  const frame = document.createElement('iframe');
  frame.title = "Madi's availability";
  frame.src = 'https://calendar.google.com/calendar/embed?' + new URLSearchParams({
    src: id, ctz: 'America/New_York', mode: 'MONTH',
    showTitle: 0, showPrint: 0, showTabs: 0, showCalendars: 0, showTz: 0,
  });
  slot.replaceChildren(frame);
}

// Tap the photo, hear a woof (browsers only allow sound after a tap)
const woofButton = document.getElementById('woof');
if (woofButton) {
  const woof = new Audio('assets/woof.wav?v=2');
  woof.preload = 'auto';
  woofButton.addEventListener('click', () => {
    woof.currentTime = 0;
    woof.play().catch(() => {});
    woofButton.classList.remove('rise', 'woofed');
    void woofButton.offsetWidth; // restart the wiggle
    woofButton.classList.add('woofed');
  });
}
