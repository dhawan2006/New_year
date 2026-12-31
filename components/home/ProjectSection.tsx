import type { ProjectBlockData } from "@/lib/types";
import MediaBlockPlayer from "@/components/interactions/MediaBlockPlayer";

export default function ProjectSection({ project }: { project: ProjectBlockData }) {
  return (
    <section
      className="projectBlock"
      data-name={project.title}
      data-uri={project.uri}
      data-v-2bb8aacb=""
      data-v-db560c12=""
    >
      {project.blocks.map((block, i) => (
        <div
          key={`${project.slug}-${i}`}
          className={block.outerClass}
          data-v-db560c12=""
          data-v-9333bfec=""
        >
          <div className="gridWrapper padding mediaBlock__grid" data-v-9333bfec="" data-v-ad74c4db="">
            {block.media && <MediaBlockPlayer media={block.media} />}
            {block.text && (
              <div
                className={block.text.className}
                style={{ opacity: 1, pointerEvents: "auto" }}
                data-v-9333bfec=""
              >
                <p data-v-9333bfec="">{block.text.legend}</p>
                <a href={block.text.url} className="text__mobileLink" data-v-9333bfec="">
                  <p className="title" data-v-9333bfec="">
                    {block.text.title}
                  </p>
                  <p className="type" data-v-9333bfec="">
                    {block.text.type}
                  </p>
                </a>
              </div>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
