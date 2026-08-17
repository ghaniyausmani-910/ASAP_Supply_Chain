import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";

// Direct-contact row — the "don't make me fill in a form" escape hatch.
//
// Each cell is one route to a person, and the whole cell is the target: the
// wrapping link means the hit area is the full cell rather than a small line of
// text, which comfortably clears the 44px minimum (WCAG 2.5.8) without padding
// a tiny button.
//
// External protocols (tel:, mailto:) use a plain <a>; internal routes use
// next/link so client navigation still applies.

function Cell({ channel, delay }) {
  const external = /^(tel:|mailto:)/.test(channel.href);
  const Tag = external ? "a" : Link;
  const props = external ? { href: channel.href } : { href: channel.href };

  return (
    <Reveal as="li" variant="up" delay={delay} className="bg-bg">
      <Tag
        {...props}
        className="group flex h-full flex-col p-6 transition-colors duration-fast ease-out hover:bg-surface sm:p-7"
      >
        <Icon name={channel.icon} size={20} className="shrink-0 text-ink" />
        <h3 className="mt-5 text-subhead font-medium text-ink">{channel.label}</h3>
        <p className="mt-2.5 flex-1 text-body-sm text-muted">{channel.body}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-body-sm font-medium text-ink underline decoration-border-control underline-offset-4 transition-colors group-hover:decoration-ink">
          {channel.actionLabel}
          <Icon name="arrow" size={14} className="shrink-0" />
        </span>
      </Tag>
    </Reveal>
  );
}

// `stacked` forces a single column. The auto-fit default would mostly do the
// right thing in a narrow container, but "mostly" isn't good enough for a
// sidebar: the breakpoint where 260px cells stop fitting two-up depends on the
// gutter and the grid split, so it flickers to two cramped columns at some
// widths. When the caller knows it wants a column, it says so.
export default function ContactChannels({ channels, stacked = false }) {
  return (
    <ul
      className="hairline-cells"
      style={{
        gridTemplateColumns: stacked ? "1fr" : "repeat(auto-fit, minmax(260px, 1fr))",
      }}
    >
      {channels.map((c, i) => (
        <Cell key={c.label} channel={c} delay={Math.min(i, 4) * 70} />
      ))}
    </ul>
  );
}
