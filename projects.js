/**
 * Portfolio Projects Data
 * -----------------------
 * To add a new video:
 * 1. Copy one object block inside `PROJECTS` below.
 * 2. Paste it at the top or bottom of the array (remember the comma between blocks).
 * 3. Fill in title, tags, role, goal, videoUrl, thumbnail, and orientation ("9:16" or "16:9").
 *    - Supported videoUrl formats:
 *      * YouTube / Unlisted YouTube: "https://www.youtube.com/watch?v=VIDEO_ID" or "https://youtu.be/VIDEO_ID"
 *      * YouTube Shorts: "https://www.youtube.com/shorts/VIDEO_ID"
 *      * Local MP4 file: "videos/my-reel.mp4"
 *      * Leave "" if not uploaded yet (a placeholder will be shown).
 */

const SITE_CONFIG = {
  name: "Dhiraj Shinde",
  title: "Video Editor & Content Creator",
  tagline: "Crafting high-retention reels, training visuals, and brand stories.",
  email: "dhiraj862000@gmail.com",
  whatsappNumber: "918390329596", // digits with country code, no + or spaces
  whatsappDisplay: "+91 8390329596",
  instagramHandle: "dhirajshinde4818",
  linkedinUrl: "", // Leave empty to hide the LinkedIn button
  showreelUrl: "https://www.youtube.com/watch?v=3MkP3bzlChA&t=1s",
  showreelPoster: "https://i.ytimg.com/vi/3MkP3bzlChA/hqdefault.jpg"
};

const FILTER_CATEGORIES = ["All", "Reels", "Promotional"];

const PROJECTS = [
  /*
  // Uncomment and add your videoUrl when ready:
  {
    id: "hydroponic-farm-training-reel",
    title: "Hydroponic Farm Training Reel",
    tags: ["Reels"],
    role: "",
    goal: "Promote practical hydroponic farm training",
    videoUrl: "", // Paste YouTube / Shorts URL or local MP4 path
    thumbnail: "",
    orientation: "9:16"
  },
  {
    id: "polyhouse-construction-reel",
    title: "Polyhouse Construction Reel",
    tags: ["Reels", "Promotional"],
    role: "",
    goal: "Show polyhouse construction and invite enquiries",
    videoUrl: "", // Paste YouTube / Shorts URL or local MP4 path
    thumbnail: "",
    orientation: "9:16"
  }
  */
];
