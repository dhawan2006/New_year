export interface UnlockedContent {
  senderLabel: string;
  senderName: string;
  scrollIndicator: string;
  message: string;
  messageLines: string[];
  wish: string;
  wishLines: string[];
  closingNote: string;
  finalLine: string;
  replyNote: string;
}

export interface ExperienceContent {
  meta: {
    title: string;
    description: string;
  };
  entry: {
    heading: string;
    supporting: string;
    dobLabel: string;
    dobPlaceholder: string;
    cgpaLabel: string;
    cgpaPlaceholder: string;
    submitLabel: string;
    verifyingLabel: string;
    unlockedLabel: string;
    errorMessage: string;
  };
}

// Legacy types retained for preserved components in components/home & components/interactions.
export interface MediaItem {
  kind: "video" | "image" | "glb";
  src: string;
  className: string;
  width: number;
  height: number;
  gridWidth: number;
  position: number;
  offsetY: string;
  offsetX: string;
  portrait: boolean;
  blockIndex: number;
  mediaIndex: number;
}

export interface ProjectText {
  className: string;
  legend: string;
  title: string;
  type: string;
  url: string;
}

export interface ProjectMediaBlock {
  outerClass: string;
  media: MediaItem | null;
  text: ProjectText | null;
}

export interface HeroBlockData {
  type: "hero";
  blockIndex: number;
  lines: string[];
}

export interface MediaBlockData {
  type: "media";
  blockIndex: number;
  media: MediaItem;
}

export interface TextBlockData {
  type: "text";
  id: string;
  blockIndex: number;
  label: string;
  body: string;
}

export interface ProjectBlockData {
  type: "project";
  title: string;
  shortTitle: string;
  uri: string;
  slug: string;
  specs: string;
  blocks: ProjectMediaBlock[];
}

export type HomeBlock = HeroBlockData | MediaBlockData | TextBlockData | ProjectBlockData;

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  loader: {
    baseline: string;
    scrollDown: string;
  };
  nav: {
    menuLabel: string;
    menuUrl: string;
    allProjectsLabel: string;
    allProjectsUrl: string;
    allProjectsCount: number;
  };
  footer: {
    projectsCta: string;
    projectsCount: string;
    projectsUrl: string;
    email: string;
    addressLines: string[];
    newsletterLabel: string;
    newsletterCloseLabel: string;
    newsletterDone: string;
    socials: { label: string; url: string }[];
  };
  blocks: HomeBlock[];
}
