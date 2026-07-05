import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Briefcase, BookOpen, Target, Compass } from "lucide-react";
import { useRoleCards } from "@/hooks/useRoleCards";

interface Props {
  roleName?: string | null;
  sector?: string | null;
  sourceTable?: string | null;
}

const CardShell = ({
  icon: Icon,
  label,
  tone,
  title,
  body,
}: {
  icon: any;
  label: string;
  tone: string;
  title: string;
  body?: string | null;
}) => (
  <div className={`rounded-xl border p-3.5 ${tone}`}>
    <div className="flex items-center gap-1.5 mb-1.5">
      <Icon size={13} />
      <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
    </div>
    <p className="font-display text-sm font-semibold text-foreground leading-snug">{title}</p>
    {body && (
      <p className="font-body text-xs text-muted-foreground mt-1 line-clamp-3">{body}</p>
    )}
  </div>
);

/**
 * Renders the 4-card bundle for a role: career, story, challenge, and explore.
 * Backed by the get_role_cards RPC + the explore_cards backfill.
 */
const RoleCardsBundle = ({ roleName, sector, sourceTable }: Props) => {
  const { data, loading, error } = useRoleCards({ roleName, sector, sourceTable });

  if (!roleName) return null;

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 flex items-start gap-2 text-xs text-destructive">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        <span>Couldn't load related cards. {error}</span>
      </div>
    );
  }

  if (!data) return null;

  const career = data.career_card;
  const story = data.story_card;
  const challenge = data.challenge_card;
  const explore = data.explore_card;

  const anyCard = career || story || challenge || explore;
  if (!anyCard) {
    return (
      <div className="rounded-xl border border-dashed p-3 text-xs text-muted-foreground text-center">
        No related cards yet for <Badge variant="secondary" className="mx-1 text-[10px]">{roleName}</Badge>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          For this role
        </span>
        {data.sector && (
          <Badge variant="secondary" className="text-[10px]">{data.sector}</Badge>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {career && (
          <CardShell
            icon={Briefcase}
            label="Career Card"
            tone="border-blue-200 bg-blue-50/60"
            title={career.title || career.role_name || roleName}
            body={career.summary || career.description}
          />
        )}
        {story && (
          <CardShell
            icon={BookOpen}
            label="Story"
            tone="border-amber-200 bg-amber-50/60"
            title={story.title || story.headline || `A day as ${roleName}`}
            body={story.summary || story.excerpt || story.body}
          />
        )}
        {challenge && (
          <CardShell
            icon={Target}
            label="Challenge"
            tone="border-rose-200 bg-rose-50/60"
            title={challenge.title || challenge.name || `Try a ${roleName} task`}
            body={challenge.summary || challenge.description}
          />
        )}
        {explore && (
          <CardShell
            icon={Compass}
            label="Explore"
            tone="border-emerald-200 bg-emerald-50/60"
            title={explore.summary || `Explore ${roleName}`}
            body={
              Array.isArray(explore.keywords) && explore.keywords.length
                ? explore.keywords.slice(0, 6).join(" · ")
                : null
            }
          />
        )}
      </div>
    </div>
  );
};

export default RoleCardsBundle;
