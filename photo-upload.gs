// Saves pet photos from the request page into a private Drive folder.
// Runs as a Google Apps Script on Madi's account:
//   1. script.google.com, signed in as Madi > New project > paste this file over what's there > Save
//   2. Deploy > New deployment > type: Web app > Execute as: Me > Who has access: Anyone > Deploy
//   3. Approve the Drive access it asks for, then copy the Web app URL
//   4. Put that URL in data-photos="" in request.html and publish the site
const FOLDER = 'Doggy Drop-Ins pet photos';

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  // The address is public, so only take small JPEGs
  if (!data.image || data.image.length > 2e6) return reply({});
  const bytes = Utilities.base64Decode(data.image);
  if ((bytes[0] & 0xff) !== 0xff || (bytes[1] & 0xff) !== 0xd8) return reply({});

  const found = DriveApp.getFoldersByName(FOLDER);
  const folder = found.hasNext() ? found.next() : DriveApp.createFolder(FOLDER);
  const pet = String(data.name || 'pet').replace(/[^\w ()-]/g, '').slice(0, 60);
  const day = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd');
  const file = folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', day + ' ' + pet + '.jpg'));
  return reply({ url: file.getUrl() });
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
