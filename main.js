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
