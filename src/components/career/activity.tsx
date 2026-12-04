import { Search, Target, FileText, Sparkles, Check } from "lucide-react";

const events = [
  {
    Icon: Search,
    title: "Discovered 24 new opportunities",
    detail: "Across company career pages",
  },
  {
    Icon: Target,
    title: "Identified 6 strong matches",
    detail: "Based on your experience and preferences",
  },
  {
    Icon: FileText,
    title: "Prepared 3 tailored applications",
    detail: "Ready for your review",
  },
  {
    Icon: Sparkles,
    title: "Found an opportunity to stand out",
    detail: "A personalized approach beyond your resume",
  },
];

export function Activity() {
  return (
    <div className="activity glass">
      <div className="flex items-center gap-3 border-b border-[#edf0e9] pb-4">
        <span className="tile">
          <Sparkles size={20} />
        </span>
        <div className="flex-1">
          <strong className="text-sm">Your career agent</strong>
          <p className="text-xs muted mt-1">
            ● Working on your next opportunity
          </p>
        </div>
        <span className="muted text-[10px]">Example activity</span>
      </div>

      <ul>
        {events.map(({ Icon, title, detail }) => (
          <li key={title} className="event">
            <span className="event-icon">
              <Icon size={15} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium">{title}</p>
              <p className="muted text-xs mt-1">{detail}</p>
            </div>
            <Check
              size={16}
              className="text-[#64836b]"
              aria-hidden="true"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
