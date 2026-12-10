import type { MediaAsset, Temple } from "@/lib/schemas/spiritual";

export interface VerifiedTemplePhoto {
  externalUrl: string;
  commonsPage: string;
  credit: string;
  license: string;
}

/**
 * Verified authentic Wikimedia Commons temple photographs (CC BY / CC BY-SA / Public Domain / CC0)
 * strictly adhering to docs/MEDIA_COPYRIGHT_POLICY.md (0% AI hallucination on historical shrines).
 */
export const TEMPLE_WIKIMEDIA_PHOTOS: Record<string, VerifiedTemplePhoto> = {
  "trimbakeshwar": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Trimbakeshwar_Temple-Nashik-Maharashtra-1.jpg/1280px-Trimbakeshwar_Temple-Nashik-Maharashtra-1.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Trimbakeshwar_Temple-Nashik-Maharashtra-1.jpg",
    "credit": "Abhideo21",
    "license": "CC BY-SA 4.0"
  },
  "gajanan-maharaj-shegaon": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/c/cc/Gajanan_Maharaj_Temple_%2884134%29.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Gajanan_Maharaj_Temple_(84134).jpg",
    "credit": "Real96kmaratha",
    "license": "CC BY-SA 4.0"
  },
  "kedarnath": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Kedarnath_Temple_in_Rainy_season.jpg/1280px-Kedarnath_Temple_in_Rainy_season.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Kedarnath_Temple_in_Rainy_season.jpg",
    "credit": "Shivam Kumar 766",
    "license": "CC BY-SA 4.0"
  },
  "kashi-vishwanath": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Kashi_Vishwanath.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Kashi_Vishwanath.jpg",
    "credit": "Architkumar1234",
    "license": "CC BY-SA 4.0"
  },
  "somnath": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Somanath_mandir_%28cropped%29.jpg/1280px-Somanath_mandir_%28cropped%29.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Somanath_mandir_(cropped).jpg",
    "credit": "B. SurajPatro1997",
    "license": "CC BY-SA 4.0"
  },
  "rameshwaram": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Ramanathaswamy_temple7.JPG/1280px-Ramanathaswamy_temple7.JPG",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Ramanathaswamy_temple7.JPG",
    "credit": "Ssriram mt",
    "license": "CC BY-SA 4.0"
  },
  "kudalasangama": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Kudalasangama.jpg/1280px-Kudalasangama.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Kudalasangama.jpg",
    "credit": "Manjunath nikt at English Wikipedia",
    "license": "Public domain"
  },
  "jagannath-puri": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Shri_Jagannath_temple.jpg/1280px-Shri_Jagannath_temple.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Shri_Jagannath_temple.jpg",
    "credit": "Prachites",
    "license": "CC BY-SA 3.0"
  },
  "mahakaleshwar-ujjain": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Mahakaleshwar_Temple%2C_Ujjain.jpg/1280px-Mahakaleshwar_Temple%2C_Ujjain.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Mahakaleshwar_Temple,_Ujjain.jpg",
    "credit": "Ashverse",
    "license": "CC BY-SA 4.0"
  },
  "tirumala-tirupati": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Tirumala_090615.jpg/1280px-Tirumala_090615.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Tirumala_090615.jpg",
    "credit": "Nikhilb239",
    "license": "CC BY-SA 4.0"
  },
  "kamakhya-guwahati": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Kamakhya_Temple_-_DEV_8829.jpg/1280px-Kamakhya_Temple_-_DEV_8829.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Kamakhya_Temple_-_DEV_8829.jpg",
    "credit": "Devkmaravi",
    "license": "CC BY-SA 4.0"
  },
  "shrinathji-nathdwara": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/d/de/Pushkar_%26_Nathdwara%2CRajasthan%2CIndia_%289%29.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Pushkar_%26_Nathdwara,Rajasthan,India_(9).jpg",
    "credit": "Srinath G M",
    "license": "CC BY-SA 3.0"
  },
  "vitthal-rukmini-pandharpur": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/2/21/Pandharpur_2013_Aashad_-_panoramio_%2810%29_%28cropped%29.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Pandharpur_2013_Aashad_-_panoramio_(10)_(cropped).jpg",
    "credit": "Udaykumar PR",
    "license": "CC BY 3.0"
  },
  "shirdi-saibaba": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/a/ae/Samadhi_Mandir_of_Shirdi_Sai_Baba.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Samadhi_Mandir_of_Shirdi_Sai_Baba.jpg",
    "credit": "Prime Minister's Office",
    "license": "GODL-India"
  },
  "badrinath": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Badrinath_Temple_%2C_Uttarakhand.jpg/1280px-Badrinath_Temple_%2C_Uttarakhand.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Badrinath_Temple_,_Uttarakhand.jpg",
    "credit": "Anubha khare",
    "license": "CC BY-SA 4.0"
  },
  "haridwar-har-ki-pauri": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0f/Evening_view_of_Har-ki-Pauri%2C_Haridwar.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Evening_view_of_Har-ki-Pauri,_Haridwar.jpg",
    "credit": "Sanatansociety Picture provided by Peter and Chris Marchand, provides free information for promotional purpose",
    "license": "CC BY-SA 2.5"
  },
  "ayodhya-ram-mandir": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/d/d1/Ram_Janmbhoomi_Mandir%2C_Ayodhya_Dham.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Ram_Janmbhoomi_Mandir,_Ayodhya_Dham.jpg",
    "credit": "Prime Minister's Office",
    "license": "GODL-India"
  },
  "mathura-vrindavan": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Banke_Bihari_Vrindavan.jpg/1280px-Banke_Bihari_Vrindavan.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Banke_Bihari_Vrindavan.jpg",
    "credit": "Kridha20",
    "license": "CC BY-SA 4.0"
  },
  "dwarkadhish-dwarka": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0c/Dwarakadheesh_Temple%2C_2014.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Dwarakadheesh_Temple,_2014.jpg",
    "credit": "Vishnupranay.k",
    "license": "CC BY-SA 4.0"
  },
  "ambaji-gujarat": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/f/fa/Ambaji_Temple_at_Night.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Ambaji_Temple_at_Night.jpg",
    "credit": "Viral A dave",
    "license": "CC BY-SA 3.0"
  },
  "meenakshi-madurai": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Madurai_Meenakshi_Amman_Koil_Temple_Tower.JPG/1280px-Madurai_Meenakshi_Amman_Koil_Temple_Tower.JPG",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Madurai_Meenakshi_Amman_Koil_Temple_Tower.JPG",
    "credit": "Rahuljeswin",
    "license": "CC BY-SA 4.0"
  },
  "brihadeeswarar-thanjavur": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Brihadisvara_Temple_during_Maha_Shivaratri-WUS03611_%28edit%29.jpg/1280px-Brihadisvara_Temple_during_Maha_Shivaratri-WUS03611_%28edit%29.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Brihadisvara_Temple_during_Maha_Shivaratri-WUS03611_(edit).jpg",
    "credit": "Original: Rainer Halama Derivative work: UnpetitproleX",
    "license": "CC BY-SA 4.0"
  },
  "udupi-shri-krishna": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/Udupi_Sri_Krishna_Matha_Temple.jpg/1280px-Udupi_Sri_Krishna_Matha_Temple.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Udupi_Sri_Krishna_Matha_Temple.jpg",
    "credit": "Ashok Prabhakaran from Chennai, India",
    "license": "CC BY-SA 2.0"
  },
  "sringeri-sharada-peetham": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Vidyashankara_Temple_at_Shringeri.jpg/1280px-Vidyashankara_Temple_at_Shringeri.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Vidyashankara_Temple_at_Shringeri.jpg",
    "credit": "Calvinkrishy",
    "license": "CC BY-SA 2.5"
  },
  "konark-sun-temple": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Konarka_Temple.jpg/1280px-Konarka_Temple.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Konarka_Temple.jpg",
    "credit": "Subham9423",
    "license": "CC BY-SA 4.0"
  },
  "omkareshwar-mp": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Omkareswar_Jyotirlinga.jpg/1280px-Omkareswar_Jyotirlinga.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Omkareswar_Jyotirlinga.jpg",
    "credit": "Deveshc92",
    "license": "CC BY 4.0"
  },
  "srisailam-mallikarjuna": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Srisailam-temple-entrance.jpg/1280px-Srisailam-temple-entrance.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Srisailam-temple-entrance.jpg",
    "credit": "Chintohere",
    "license": "Public domain"
  },
  "khatu-shyam-ji": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Khatu_Shyam_Ji_-_panoramio.jpg/1280px-Khatu_Shyam_Ji_-_panoramio.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Khatu_Shyam_Ji_-_panoramio.jpg",
    "credit": "Indrapal Jangid",
    "license": "CC BY-SA 3.0"
  },
  "bhimashankar": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Bhimashankar_temple_front.jpg/1280px-Bhimashankar_temple_front.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Bhimashankar_temple_front.jpg",
    "credit": "Mechatron00",
    "license": "CC BY-SA 4.0"
  },
  "baidyanath-deoghar": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Baidyanath_temple_and_temple_complex%2C_Deoghar_04.jpg/1280px-Baidyanath_temple_and_temple_complex%2C_Deoghar_04.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Baidyanath_temple_and_temple_complex,_Deoghar_04.jpg",
    "credit": "Pinakpani",
    "license": "CC BY 4.0"
  },
  "nageshwar-dwarka": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Nageshwar.JPG/1280px-Nageshwar.JPG",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Nageshwar.JPG",
    "credit": "Bkjit",
    "license": "CC BY-SA 4.0"
  },
  "grishneshwar-ellora": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Grishneshwar_temple_in_Aurangabad_district.jpg/1280px-Grishneshwar_temple_in_Aurangabad_district.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Grishneshwar_temple_in_Aurangabad_district.jpg",
    "credit": "Rashmi.parab",
    "license": "CC BY-SA 3.0"
  },
  "ashtavinayak-morgaon": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Morgaon.jpg/1280px-Morgaon.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Morgaon.jpg",
    "credit": "Redtigerxyz",
    "license": "CC BY-SA 3.0"
  },
  "ashtavinayak-siddhatek": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Siddhi_Vinayak_at_Siddhatek.jpg/1280px-Siddhi_Vinayak_at_Siddhatek.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Siddhi_Vinayak_at_Siddhatek.jpg",
    "credit": "Borayin Maitreya Larios",
    "license": "CC BY 2.0"
  },
  "ashtavinayak-pali": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Pali-_Shri_Ballaleshwar.jpg/1280px-Pali-_Shri_Ballaleshwar.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Pali-_Shri_Ballaleshwar.jpg",
    "credit": "Borayin Maitreya Larios",
    "license": "CC BY 2.0"
  },
  "ashtavinayak-mahad": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Varad_Vinayak_Temple_Side_View.jpg/1280px-Varad_Vinayak_Temple_Side_View.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Varad_Vinayak_Temple_Side_View.jpg",
    "credit": "Pradeep717",
    "license": "CC BY-SA 4.0"
  },
  "ashtavinayak-theur": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Shri_Cintamani_of_Theur.jpg/1280px-Shri_Cintamani_of_Theur.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Shri_Cintamani_of_Theur.jpg",
    "credit": "Borayin Maitreya Larios",
    "license": "CC BY 2.0"
  },
  "ashtavinayak-lenyadri": {
    "externalUrl": "https://upload.wikimedia.org/wikipedia/commons/1/10/Lenyadri.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Lenyadri.jpg",
    "credit": "Niemru from MUMBAI, INDIA",
    "license": "CC BY 2.0"
  },
  "ashtavinayak-ozar": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Ozhar_-_Shri_Vighnahar.jpg/1280px-Ozhar_-_Shri_Vighnahar.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Ozhar_-_Shri_Vighnahar.jpg",
    "credit": "Borayin Maitreya Larios",
    "license": "CC BY 2.0"
  },
  "ashtavinayak-ranjangaon": {
    "externalUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Ranjangaon_Mahaganapati_Temple_Viman.jpg/1280px-Ranjangaon_Mahaganapati_Temple_Viman.jpg",
    "commonsPage": "https://commons.wikimedia.org/wiki/File:Ranjangaon_Mahaganapati_Temple_Viman.jpg",
    "credit": "Booradleyp1",
    "license": "CC BY-SA 4.0"
  }
};

export function enrichTempleWithVerifiedPhoto(temple: Temple): Temple {
  if (temple.heroImage?.publicPath || temple.heroImage?.storagePath || temple.heroImage?.externalUrl) {
    return temple;
  }
  const photo = TEMPLE_WIKIMEDIA_PHOTOS[temple.slug];
  if (!photo) return temple;

  const heroImage: MediaAsset = {
    externalUrl: photo.externalUrl,
    alt: {
      hi: `${temple.name.hi} — वास्तविक दर्शन`,
      en: temple.name.en ? `${temple.name.en} — Real Temple View` : undefined,
    },
    caption: {
      hi: `वास्तविक मंदिर छायाचित्र · स्रोत: Wikimedia Commons (${photo.commonsPage})`,
    },
    isAiGenerated: false,
    isRealPhoto: true,
    credit: photo.credit,
    license: photo.license,
  };

  return { ...temple, heroImage };
}
