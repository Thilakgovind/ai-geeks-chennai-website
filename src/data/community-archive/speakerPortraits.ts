// Coordinates identify portraits on labeled organizer posters. The original assets stay intact.
type Crop = { x: number; y: number; size: number; width: number; height: number };
type Portrait = { src: string; source: string; crop?: Crop };
const asset = "/community-assets/speaker-portraits/";
const pearson = (x: number, y: number): Portrait => ({
  src: asset + "pearson.jpg", source: "https://luma.com/z9tbxf4a", crop: { x, y, size: 190, width: 1280, height: 1600 },
});
const ibm = (x: number, y: number): Portrait => ({
  src: asset + "ibm-announcement.jpg", source: "https://luma.com/utimfusc", crop: { x, y, size: 198, width: 1200, height: 1200 },
});
const talentship = (x: number, y: number): Portrait => ({
  src: asset + "talentship.jpg", source: "https://www.linkedin.com/posts/ai-geeks-chennai_aigeeks-aicommunity-langchain-activity-7432084896128512000-NXKF", crop: { x, y, size: 218, width: 1085, height: 1536 },
});
const sangamam = (file: string, x: number, y: number, size: number, width: number): Portrait => ({
  src: asset + file, source: "https://in.linkedin.com/company/digitaldreamersden", crop: { x, y, size, width, height: 1536 },
});
export const speakerPortraits: Record<string, Portrait> = {
  "Vasanth Kumar Thulasidass": { src: asset + "vasanth-kumar-thulasidass.jpg", source: "https://www.linkedin.com/in/vasanth-kumar-thulasidass" },
  "Shreya Suresh": { src: asset + "shreya-suresh.jpg", source: "https://www.linkedin.com/in/shreyasuresh2005" },
  // Photo supplied by the AI Geeks Chennai team; link identifies the speaker.
  "Hariharan Padmanaban": { src: asset + "hariharan-padmanaban.jpg", source: "https://www.linkedin.com/in/hariharan-padmanaban-558984257", crop: { x: 425, y: 34, size: 743, width: 1536, height: 2048 } },
  "Keerthivasan S": { src: asset + "keerthivasan-s.jpg", source: "https://keerthivasan-ai.github.io/" },
  "Muruganandan Kandasamy": { src: asset + "muruganandan-kandasamy-aegis.jpg", source: "https://www.linkedin.com/posts/aegis-graham-bell-award_agba2026-aegisgrahambellawards-innovationinindustryai-activity-7490270809635323904-4b4X", crop: { x: 15, y: 211, size: 306, width: 800, height: 800 } },
  "Vishvam S": { src: asset + "vishvam-s.jpg", source: "https://github.com/Vishvam10" },
  "Taradepan R": { src: asset + "taradepan-r.jpg", source: "https://taiconnect.talentship.io/v2/" },
  "Srini Damodaran": { src: asset + "srini-damodaran.jpg", source: "https://www.synergech.com/about/leadership/" },
  "Gopinath Rajagopal": { src: asset + "gopinath-rajagopal.jpg", source: "https://www.synergech.com/about/leadership/" },
  "Amal Francis": { src: asset + "amal-francis.jpg", source: "https://geekcoders-community.pages.dev/about" },
  "Mukundan Gopalachary": { src: asset + "mukundan-gopalachary.jpg", source: "https://geekcoders-community.pages.dev/about" },
  "Adarsh Velmurugan": { src: asset + "adarsh-velmurugan.jpg", source: "https://devpost.com/theadarsh-ai" },
  "D. Meenakshi Sundaram": { src: asset + "yuniq-meenakshi.jpg", source: "https://www.linkedin.com/posts/ai-geeks-chennai_hello-geeks-we-have-organized-a-ai-meetup-activity-7269249507408637953-m7Qw", crop: { x: 206, y: 674, size: 515, width: 1085, height: 1536 } },
  "Pryadarshne Dharmaraj": { src: asset + "yuniq-pryadarshne.jpg", source: "https://www.linkedin.com/posts/ai-geeks-chennai_hello-geeks-we-have-organized-a-ai-meetup-activity-7269249507408637953-m7Qw", crop: { x: 323, y: 705, size: 386, width: 1085, height: 1536 } },
  "Samvardhan V G": { src: asset + "yuniq-samvardhan.jpg", source: "https://www.linkedin.com/posts/ai-geeks-chennai_hello-geeks-we-have-organized-a-ai-meetup-activity-7269249507408637953-m7Qw", crop: { x: 304, y: 692, size: 510, width: 1085, height: 1536 } },
  "Navin Balaji": { src: asset + "navin-balaji.jpg", source: "https://www.linkedin.com/in/navinbalaji" },
  "Aakash Dhakshnamoorthy": talentship(69, 265),
  "Jai Gayatiri Ramkumar": talentship(68, 692),
  "Jothika Ravichandran": talentship(457, 694),
  "Vivek Baskaran": talentship(451, 1035),
  "Shathis Kannan V": talentship(67, 1036),
  "Muthukumaran Navaneethakrishnan": sangamam("sangamam-context.jpg", 64, 681, 280, 1152),
  "Shaama M": sangamam("sangamam-context.jpg", 410, 689, 240, 1152),
  "Vennila G.": sangamam("sangamam-caching.jpg", 201, 477, 300, 1145),
  "Tazim Sheriff R.": sangamam("sangamam-robotics.jpg", 192, 471, 287, 1145),
  "Sowbarnigaa Shanmugavadivel": { src: asset + "sowbarnigaa.jpg", source: "https://confengine.com/user/sowbarnigaa-shanmugavadivel" },
  "Crystal Darling": pearson(664, 833),
  "Kaviyakavi Baskaran": pearson(115, 832),
  "Sareeka Achuthan Geetha": pearson(389, 833),
  "Rajesh Kumar Sampath": pearson(389, 403),
  "Ashwin Radhakrishnan": pearson(115, 403),
  "Sathi B. (moderator)": pearson(940, 832),
  "Sathya Shanmugam": pearson(664, 403),
  "Mohammed Hussain": pearson(940, 403),
  "Kanagasabapathy Rajkumar": ibm(105, 506),
  "Madhavan Kidambi Varadan": ibm(366, 470),
  "Vallab Chandrasekaran": ibm(635, 473),
  "Pragadeesh Thamizh Amudhan": ibm(891, 530),
  "Hari Nikesh R": { src: asset + "hari-nikesh.png", source: "https://harinikeshr.dev/" },
};

