import contentJson from "@/content/site.json";
import type { ExperienceContent } from "@/lib/types";
import RomanticExperience from "@/components/experience/RomanticExperience";

const content = contentJson as ExperienceContent;

export default function Home() {
  return <RomanticExperience content={content} />;
}
