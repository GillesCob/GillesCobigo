import type { ReactNode } from "react";
import { ExternalLink, FileText, Github, History } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useArticleCountByTag } from "@/hooks/useArticleCountByTag";

export interface IProjectCard {
  id: string;
  name: string;
  description: ReactNode;
  // Blurb court dédié à la ligne de liste /new (mockup .work-row p), distinct de `description`
  // (réservée à la modale, plus longue). Optionnel : si absent, la ligne retombe sur `description`
  // (cas des autres pages qui utilisent IProjectCard sans passer par /new).
  summary?: ReactNode;
  image?: string;
  // Visuel propre à la modale (fond sombre), quand `image` (filigrane de la liste) n'y est pas lisible.
  modalImage?: string;
  status?: string;
  stack?: string[];
  links?: {
    github?: string;
    live?: string;
    demo?: string;
  };
  comingSoon?: boolean;
}

interface IProjectCardProps {
  project: IProjectCard;
}

export default function ProjectCard({ project }: IProjectCardProps) {
  const articleCount = useArticleCountByTag(project.id);
  // Suivi des versions : dispo uniquement pour CocotteEclair pour le moment, cf src/data/cocotteVersions.ts.
  const hasVersionHistory = project.id === "cocotte-eclair";
  const hasLinks =
    articleCount > 0 ||
    project.comingSoon ||
    hasVersionHistory ||
    (project.links && (project.links.github || project.links.live || project.links.demo));

  return (
    <div className="rounded-xl border border-border p-6 flex flex-col gap-4 hover:border-border/60 transition-colors bg-card">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-base">{project.name}</h3>
          {project.status && (
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
              {project.status}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{project.description}</p>
      </div>
      {project.stack && project.stack.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <Badge key={tech} variant="secondary" className="text-xs">
              {tech}
            </Badge>
          ))}
        </div>
      )}
      {hasLinks && (
        <div className="flex flex-wrap gap-2 mt-auto pt-2">
          {project.links?.github && (
            <Button asChild variant="outline" size="sm">
              <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                <Github size={14} className="mr-1" /> GitHub
              </a>
            </Button>
          )}
          {project.links?.live && (
            <Button asChild variant="outline" size="sm">
              <a href={project.links.live} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} className="mr-1" /> Voir
              </a>
            </Button>
          )}
          {project.links?.demo && (
            <Button asChild variant="outline" size="sm">
              <a href={project.links.demo} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} className="mr-1" /> Démo
              </a>
            </Button>
          )}
          {!project.links?.live && !project.links?.demo && project.comingSoon && (
            <span className="inline-flex items-center text-xs text-muted-foreground italic px-2 py-1.5">
              Lien à venir
            </span>
          )}
          {articleCount > 0 && (
            <Button asChild variant="outline" size="sm">
              <Link to={`/articles?tag=${project.id}`}>
                <FileText size={14} className="mr-1" /> Articles
              </Link>
            </Button>
          )}
          {hasVersionHistory && (
            <Button asChild variant="outline" size="sm">
              <Link to="/projects/cocotte-eclair/versions">
                <History size={14} className="mr-1" /> Versions
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
