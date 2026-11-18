"use client";

import Image from "next/image";

export type AboutConfig = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  visionTitle?: string | null;
  visionBody?: string | null;
  missionTitle?: string | null;
  missionBody?: string | null;
  mediaUrl?: string | null;
  altText?: string | null;
};

/** About section (id="about" in the reference). */
export function About({ config }: { config: AboutConfig }) {
  return (
    <section className="about" id="about">
      <div className="wrap about-grid">
        <div className="about-illustration" role="img" aria-label={config.altText ?? "Illustration of learning and opportunity"}>
          {config.mediaUrl ? (
            <Image src={config.mediaUrl} alt="" width={390} height={300} loading="lazy" decoding="async" />
          ) : (
            <svg viewBox="0 0 420 300" role="img" aria-hidden="true">
              <path d="M35 195 Q112 154 205 205 Q300 154 385 195 L385 265 Q295 220 205 270 Q110 220 35 265Z" fill="#fff" stroke="#1B3FA0" strokeWidth={8} strokeLinejoin="round" />
              <path d="M205 205V267" stroke="#1B3FA0" strokeWidth={7} />
              <path d="M205 180 Q162 125 133 78 Q170 94 205 143 Q240 94 278 78 Q248 130 205 180" fill="#2E9E4F" />
              <circle cx={205} cy={54} r={27} fill="#FFC83D" />
              <path d="M104 206 Q150 189 185 219 M306 206 Q260 189 225 219" fill="none" stroke="#1B3FA0" strokeWidth={6} strokeLinecap="round" />
              <circle cx={72} cy={70} r={8} fill="#F47768" />
              <path d="M330 45l9 15 17 3-13 12 3 17-16-8-15 8 3-17-13-12 18-3z" fill="#FFC83D" />
            </svg>
          )}
        </div>
        <div className="about-copy">
          {config.eyebrow ? <span className="eyebrow">{config.eyebrow}</span> : null}
          {config.heading ? <h2>{config.heading}</h2> : null}
          {config.intro ? <p>{config.intro}</p> : null}
          {config.visionTitle || config.visionBody ? (
            <div className="mission-card">
              <strong>{config.visionTitle ?? "Our vision"}</strong>
              <p>{config.visionBody ?? ""}</p>
            </div>
          ) : null}
          {config.missionTitle || config.missionBody ? (
            <div className="mission-card">
              <strong>{config.missionTitle ?? "Our mission"}</strong>
              <p>{config.missionBody ?? ""}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
