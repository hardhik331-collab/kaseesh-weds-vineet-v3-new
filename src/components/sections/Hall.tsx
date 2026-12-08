"use client";
import { couple } from "@/content/wedding";
import { live, chapterProgress } from "@/lib/store";
import { useCue } from "../hooks";
import { Chapter } from "./Chapter";

/** 5. The Pillar Hall, the cream paper invitation and the family scrolls. */
export default function Hall() {
  const hall = useCue<HTMLDivElement>((r) => r > 3.06 && r < 3.5);
  const paper = useCue<HTMLDivElement>((r) => r > 3.62 && r < 3.78);
  const fam = useCue<HTMLDivElement>((r) => r > 3.78 && r < 3.9);
  const famHint = useCue<HTMLDivElement>((r) => r > 3.78 && r < 3.9);
  const unroll = (i: 0 | 1) => {
    live.scrollGesture[i] = Math.min(1, Math.max(live.scrollGesture[i], chapterProgress(3) > 0.76 ? 0.5 : 0) + 0.5);
  };
  const { bride, groom } = couple;
  return (
    <Chapter id="hall" label="The Pillar Hall" height="420vh">
      <div ref={hall} className="bottom-stack cue">
        <p className="eyebrow">The Pillar Hall</p>
        <p className="lede">Carved marble, lamp after lamp. Move your light across the pillars.</p>
      </div>
      <div ref={paper} className="top-stack cue">
        <p className="eyebrow">The invitation</p>
        <p className="lede">A cream paper card, opened just for you.</p>
      </div>
      <div ref={fam} className="top-stack cue">
        <h2 className="title" style={{ fontSize: "clamp(28px, 6vw, 52px)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          The Two Families
        </h2>
      </div>
      <div ref={famHint} className="bottom-stack cue">
        <p className="lede" style={{ fontSize: 18 }}>
          Drag a scroll downward, or tap it, to unroll it.
        </p>
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <button className="btn small" onClick={() => unroll(0)}>
            Unroll the groom’s scroll
          </button>
          <button className="btn small" onClick={() => unroll(1)}>
            Unroll the bride’s scroll
          </button>
        </div>
      </div>
      {/* Full family names in reading order (also painted on the scrolls). */}
      <div className="sr-only">
        <h2>The Two Families</h2>
        <h3>The bride’s family</h3>
        <p>
          {bride.fullName}, {bride.relation} {bride.parents}; granddaughter of {bride.grandparents}.
        </p>
        <h3>The groom’s family</h3>
        <p>
          {groom.fullName}, {groom.relation} {groom.parents}; grandson of {groom.grandparents}.
        </p>
      </div>
    </Chapter>
  );
}
