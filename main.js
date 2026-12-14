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

// Woof: a "Tap to meet Madi" screen on arrival (phones only allow sound after a
// tap), and again whenever her photo is tapped
const woofButton = document.getElementById('woof');
if (woofButton) {
  const greet = document.getElementById('greet');
  const woof = new Audio('assets/woof.mp3?v=7');
  woof.preload = 'auto';
  const bark = () => {
    woof.currentTime = 0;
    return woof.play().then(() => {
      woofButton.classList.remove('rise', 'woofed');
      void woofButton.offsetWidth; // restart the wiggle
      woofButton.classList.add('woofed');
    });
  };
  woofButton.addEventListener('click', () => bark().catch(() => {}));
  if (greet) {
    greet.hidden = false;
    // The screen always closes on a tap, even if the sound fails
    greet.addEventListener('click', () => { greet.hidden = true; bark().catch(() => {}); });
    // Phones that do allow sound on load bark by themselves and skip the screen
    setTimeout(() => { if (!greet.hidden) bark().then(() => { greet.hidden = true; }, () => {}); }, 500);
  }
}
