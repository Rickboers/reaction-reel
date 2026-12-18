"use client";
import { usePathname } from "next/navigation";
import Icon from "./Icons";

const groups = [
  ["Library", [["/reactions", "Reactions", "smile"], ["/hooks", "Hooks", "text"], ["/discover", "Discover", "compass"]]],
  ["Build", [["/unlock", "API key", "code"], ["/docs", "Docs", "doc"]]],
  ["You", [["/account", "Account", "user"]]],
] as const;

export default function SideNav() {
  const path = usePathname();
  return (
    <nav className="side-nav">
      {groups.map(([title, links]) => (
        <div key={title}>
          <small>{title}</small>
          {links.map(([href, label, icon]) => (
            <a key={href} href={href} className={path === href || path.startsWith(href + "/") ? "on" : ""}><Icon name={icon} /> {label}</a>
          ))}
        </div>
      ))}
    </nav>
  );
}
