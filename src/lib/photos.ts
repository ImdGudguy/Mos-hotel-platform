// Sample photography for the demo. Unsplash photos are free to use under the
// Unsplash License; the Ayodhya photo is CC BY-SA 4.0 and must stay credited.
// Real partner-hotel photos replace ROOM_PHOTOS before launch.

const unsplash = (id: string, w: number) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=72`;

export type Photo = { src: (w: number) => string; alt: string; position?: string };

const AYODHYA_FILE = "Sarayu_River_night_view%2C_Ayodhya_001.jpg";
const commons = (w: number) =>
  `https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/${AYODHYA_FILE}/${w >= 1200 ? 1280 : 960}px-${AYODHYA_FILE}`;

export const HERO_PHOTO: Photo = {
  src: (w) => unsplash("photo-1627894483216-2138af692e32", w),
  alt: "Ganga aarti at the ghats in Varanasi",
  position: "60% 30%",
};

export const CITY_PHOTOS: Record<string, { card: Photo; banner: Photo }> = {
  varanasi: {
    card: { src: (w) => unsplash("photo-1561359313-0639aad49ca6", w), alt: "Boats in front of the ghats in Varanasi", position: "40% 50%" },
    banner: { src: (w) => unsplash("photo-1561361058-c24cecae35ca", w), alt: "The ghats of Varanasi from the Ganga", position: "50% 55%" },
  },
  ayodhya: {
    card: { src: commons, alt: "Ram ki Paidi ghats in Ayodhya lit up at night", position: "45% 50%" },
    banner: { src: commons, alt: "Ram ki Paidi ghats in Ayodhya lit up at night", position: "50% 45%" },
  },
  prayagraj: {
    card: { src: (w) => unsplash("photo-1742316963892-2b6fee25dfc5", w), alt: "Pilgrims crossing a pontoon bridge at the Sangam in Prayagraj", position: "50% 55%" },
    banner: { src: (w) => unsplash("photo-1645344273898-7fd1e33803c2", w), alt: "Boats on the Yamuna by the bridge in Prayagraj", position: "50% 60%" },
  },
  lucknow: {
    card: { src: (w) => unsplash("photo-1770915252472-71c8b2c16d10", w), alt: "Rumi Darwaza in Lucknow", position: "50% 35%" },
    banner: { src: (w) => unsplash("photo-1770915252472-71c8b2c16d10", w), alt: "Rumi Darwaza in Lucknow", position: "50% 30%" },
  },
};

export const ROOM_PHOTOS: Photo[] = [
  { src: (w) => unsplash("photo-1698927100805-2a32718a7e05", w), alt: "Sample hotel room with a beige headboard", position: "50% 60%" },
  { src: (w) => unsplash("photo-1731336250970-dc942b5e0746", w), alt: "Sample hotel room with a double bed and two lamps", position: "50% 55%" },
  { src: (w) => unsplash("photo-1639678349557-ffe5bed73ce7", w), alt: "Sample hotel room with a warm reading lamp", position: "50% 65%" },
  { src: (w) => unsplash("photo-1711059985570-4c32ed12a12c", w), alt: "Sample hotel room with a navy wall and pendant light", position: "50% 55%" },
  { src: (w) => unsplash("photo-1605346434674-a440ca4dc4c0", w), alt: "Sample hotel room with a tufted headboard", position: "50% 60%" },
];

export const roomPhoto = (seed: number) => ROOM_PHOTOS[((seed % ROOM_PHOTOS.length) + ROOM_PHOTOS.length) % ROOM_PHOTOS.length];

export const PHOTO_CREDITS = {
  unsplash: "https://unsplash.com/license",
  ayodhya: {
    author: "रूही (Ruhi)",
    page: "https://commons.wikimedia.org/wiki/File:Sarayu_River_night_view,_Ayodhya_001.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
};
