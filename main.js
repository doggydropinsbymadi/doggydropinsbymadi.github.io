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

// Woof half a second after the page loads, and again whenever the photo is tapped
const woofButton = document.getElementById('woof');
if (woofButton) {
  const woof = new Audio('assets/woof.wav?v=6');
  woof.preload = 'auto';
  const bark = () => {
    woof.currentTime = 0;
    return woof.play().then(() => {
      woofButton.classList.remove('rise', 'woofed');
      void woofButton.offsetWidth; // restart the wiggle
      woofButton.classList.add('woofed');
    });
  };
  // Most phones block sound until the visitor touches the page, so if the timed
  // woof is refused, bark on their first tap instead.
  const events = ['click', 'touchend'];
  const stopWaiting = () => events.forEach((e) => document.removeEventListener(e, onFirstTap));
  const onFirstTap = () => bark().then(stopWaiting, () => {});
  setTimeout(() => bark().catch(() => events.forEach((e) => document.addEventListener(e, onFirstTap))), 500);
  woofButton.addEventListener('click', () => { stopWaiting(); bark().catch(() => {}); });
}
