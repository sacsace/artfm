import Image from "next/image";
import type { Content, Lang } from "@/lib/content";
import "./company-people.css";

type Props = Pick<Content, "greeting" | "members"> & {
  lang: Lang;
  greetingTitle: string;
  teamTitle: string;
};

function Portrait({ file, alt }: { file: string; alt: string }) {
  return (
    <div className="portrait">
      <Image unoptimized src={"/uploads/" + file} width={400} height={500} alt={alt} />
    </div>
  );
}

export function CompanyPeople({ greeting, members, lang, greetingTitle, teamTitle }: Props) {
  return (
    <>
      {greeting.visible && (
        <section className="company-greeting wrap block-space" id="greeting" aria-labelledby="greeting-title">
          <div>
            <h2 id="greeting-title">{greetingTitle}</h2>
            {greeting.image && <Portrait file={greeting.image} alt={greeting.name[lang] || greetingTitle} />}
          </div>
          <div>
            <p>{greeting.message[lang]}</p>
            {greeting.name[lang].trim() && <strong>{greeting.name[lang]}</strong>}
          </div>
        </section>
      )}
      {members.length > 0 && (
        <section className="company-team wrap block-space" id="team" aria-labelledby="team-title">
          <h2 id="team-title">{teamTitle}</h2>
          <ul>
            {members.map((member) => (
              <li key={member.id}>
                {member.image && (
                  <Portrait file={member.image} alt={member.alt[lang].trim() || member.title[lang]} />
                )}
                <div className="member-info">
                  <h3>{member.title[lang]}</h3>
                  {member.summary[lang].trim() && <span>{member.summary[lang]}</span>}
                  {member.detail[lang].trim() && <p>{member.detail[lang]}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
