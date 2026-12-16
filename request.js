// Sends the request to the Google Form without leaving the site
const form = document.getElementById('request');
// "Other" opens a box to type the animal
const other = document.getElementById('other');
const petName = document.getElementById('pet-name');
const breed = document.getElementById('breed');
const list = document.getElementById('pets');
const pets = [];
const showOther = () => { other.hidden = form.elements.animal.value !== 'Other'; };
form.addEventListener('change', showOther);

// Photos stay switched off until data-photos holds the upload script's address (see photo-upload.gs)
const uploadUrl = form.dataset.photos;
const picker = document.getElementById('photo');
const photoText = document.getElementById('photo-text');
const preview = document.getElementById('preview');
const petIcon = document.getElementById('pet-icon');
let photo = '';
let reading = Promise.resolve();
picker.disabled = !uploadUrl;
photoText.hidden = !uploadUrl;

// The picture for a kind of animal, including common ones typed under "Other"
function iconFor(kind) {
  const match = [
    ['dog', /dog|pup/i], ['cat', /cat|kitt/i], ['rabbit', /rabbit|bunn/i],
    ['bird', /bird|parr|chicken|duck|cockat|budg/i], ['fish', /fish|betta|koi/i],
    ['lizard', /lizard|dragon|gecko|iguana|reptile|chameleon|skink/i],
  ].find(([, words]) => words.test(kind));
  return match ? match[0] : 'paw';
}

function showSpot() {
  petIcon.setAttribute('href', `#i-${iconFor(typedKind())}`);
  preview.hidden = !photo;
  if (photo) preview.src = photo;
  if (uploadUrl) photoText.textContent = photo ? 'Change photo' : 'Add a photo';
}

// Shrinks the photo before sending. Redrawing it also drops the location data phones tuck inside
async function shrink(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

picker.addEventListener('change', () => {
  const file = picker.files[0];
  if (!file) return;
  reading = shrink(file)
    .then((data) => { photo = data; showSpot(); })
    .catch(() => { photoText.textContent = "Couldn't open that one, try another"; });
});

// Returns the Drive link for a photo, or a note that it didn't make it. The request still goes either way
async function upload(pet) {
  try {
    const reply = await fetch(uploadUrl, { method: 'POST', signal: AbortSignal.timeout(30000), body: JSON.stringify({ name: petLine(pet), image: pet.photo.split(',')[1] }) });
    const { url } = await reply.json();
    if (url) return url;
  } catch { /* falls through to the note */ }
  return 'photo did not upload';
}

function typedKind() {
  const kind = form.elements.animal.value;
  return (kind === 'Other' && other.value.trim()) || kind;
}

// What's typed in the pet boxes, or null if they're empty
function typedPet() {
  const kind = typedKind();
  const custom = form.elements.animal.value === 'Other' && kind !== 'Other';
  const pet = { name: petName.value.trim(), kind, custom, breed: breed.value.trim(), photo };
  return pet.name || pet.kind || pet.breed || pet.photo ? pet : null;
}

// One pet as a line in the response sheet: "Hector - (Lizard) - bearded dragon"
const petLine = (pet) => [pet.name, pet.custom ? `(${pet.kind})` : pet.kind, pet.breed].filter(Boolean).join(' - ');

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function showPets() {
  list.replaceChildren(...pets.map((pet, i) => {
    const card = el('li', '', '');
    const info = el('div', 'info', '');
    const title = pet.name || pet.kind || pet.breed || 'Your pet';
    info.append(el('strong', '', title));
    if (pet.kind && pet.kind !== title) info.append(el('span', 'kind', pet.kind));
    if (pet.breed && pet.breed !== title) info.append(el('span', 'breed', pet.breed));
    const remove = el('button', '', '\u00d7');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove ${title}`);
    remove.addEventListener('click', () => { pets.splice(i, 1); showPets(); });
    const avatar = el('span', 'avatar', '');
    if (pet.photo) {
      const img = el('img', '', '');
      img.src = pet.photo;
      img.alt = `Photo of ${title}`;
      avatar.append(img);
    } else {
      avatar.innerHTML = `<svg aria-hidden="true"><use href="#i-${iconFor(pet.kind)}"/></svg>`;
    }
    card.append(avatar, info, remove);
    return card;
  }));
}

async function addPet() {
  await reading;
  const pet = typedPet();
  if (pet) {
    pets.push(pet);
    showPets();
    petName.value = breed.value = other.value = picker.value = photo = '';
    form.querySelectorAll('[name=animal]').forEach((chip) => { chip.checked = false; });
    showOther();
    showSpot();
  }
  petName.focus();
}
document.getElementById('add-pet').addEventListener('click', addPet);
// Enter in a pet box adds the pet instead of sending the whole request
form.querySelector('.pet').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); addPet(); }
});
showOther();
form.addEventListener('change', showSpot);
other.addEventListener('input', showSpot);
showSpot();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('.send');
  const error = form.querySelector('.error');
  button.disabled = true;
  button.lastChild.textContent = 'Sending...';
  error.hidden = true;
  await reading;
  const data = new URLSearchParams(new FormData(form));
  // The Google Form only has a "pet's name" box, so every pet goes in it on one line.
  // A pet typed in but not added yet still counts.
  const lines = [];
  for (const pet of [...pets, typedPet()].filter(Boolean)) {
    const line = petLine(pet);
    lines.push(uploadUrl && pet.photo ? [line, await upload(pet)].filter(Boolean).join(' - ') : line);
  }
  data.set('entry.1144914545', lines.join(' | '));
  ['animal', 'other', 'breed'].forEach((key) => data.delete(key));
  try {
    // Google doesn't let other sites read the reply, so only a failed connection shows up here
    await fetch(form.action, { method: 'POST', mode: 'no-cors', body: data });
    form.hidden = true;
    const sent = document.getElementById('sent');
    sent.hidden = false;
    sent.focus();
  } catch {
    error.hidden = false;
    button.disabled = false;
    button.lastChild.textContent = 'Send request';
  }
});
