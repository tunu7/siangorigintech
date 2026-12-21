import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import type { Project } from "@/lib/projects";
import ImageAccordion from "./ImageAccordion";
import { tone } from "./tones";

// Panels per accordion; more would leave the closed ones too thin.
const ROW = 5;

export default function ProjectAccordion({ projects }: { projects: Project[] }) {
  const items = projects.map((project, index) => ({
    key: project.id,
    title: project.title,
    label: project.category,
    text: project.description,
    media: project.image ? (
      <Image
        src={mediaUrl(project.image)}
        alt=""
        fill
        sizes="(min-width: 1024px) 640px, 100vw"
        className="object-cover"
      />
    ) : (
      // Without a picture, the project's letters on its colour.
      <span
        className="font-display flex h-full w-full items-start justify-center pt-28 text-5xl"
        style={{ background: tone(index).bg, color: tone(index).fg }}
      >
        {project.mark}
      </span>
    ),
    links: project.url
      ? [{ href: project.url, label: "Visit project", external: true }]
      : [],
  }));

  const rows = Array.from({ length: Math.ceil(items.length / ROW) }, (_, row) =>
    items.slice(row * ROW, (row + 1) * ROW)
  );

  return (
    <div className="space-y-2 lg:space-y-3">
      {rows.map((row) => (
        <ImageAccordion key={row[0].key} items={row} />
      ))}
    </div>
  );
}
