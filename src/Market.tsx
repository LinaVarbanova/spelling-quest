import { useId, useState } from "react";
import type { Progress } from "./game";
import {
  appearance,
  collectionFor,
  shopItems,
  wallet,
  xpPerToken,
  masteredCount,
  type Slot,
} from "./shop";
export function CharacterPortrait({
  equipped,
  focus,
}: {
  focus?: Slot;
  equipped: Record<Slot, string>;
}) {
  const glow = useId();
  const crops = {
    pet: "153 132 116 116",
    hat: "76 10 118 118",
    hair: "64 53 142 142",
    robe: "57 99 155 155",
    staff: "147 51 72 72",
    back: "26 36 218 218",
    aura: "13 48 248 248",
  };
  const look = appearance(equipped);
  return (
    <svg
      className="character-portrait"
      viewBox={focus ? crops[focus] : "0 0 280 270"}
      role="img"
      aria-label="Your customized spellkeeper"
    >
      <defs>
        <radialGradient id={glow}>
          <stop stopColor="#8276b1" stopOpacity=".55" />
          <stop offset="1" stopColor="#8276b1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g display={focus === "pet" ? "none" : undefined}>
        <circle cx="140" cy="138" r="120" fill={`url(#${glow})`} />
        <ellipse cx="137" cy="239" rx="71" ry="12" fill="#121526" />
        {look.aura !== "aura-none" && (
          <g
            className="portrait-aura"
            fill="none"
            stroke={look.aura === "aura-ring" ? "#a9e7e0" : "#ffe3a0"}
            strokeWidth="3"
          >
            <ellipse cx="137" cy="175" rx="88" ry="29" />
            {[55, 140, 225].map((x, i) => (
              <path
                key={x}
                transform={`translate(${x} ${165 + (i % 2) * 30})`}
                fill="#ffe3a0"
                d="M0-9 3-3 9 0 3 3 0 9-3 3-9 0-3-3Z"
              />
            ))}
          </g>
        )}
        {look.back !== "back-none" && (
          <g fill={look.backColor} stroke="#e8e4ff" strokeWidth="1.5">
            {look.back === "back-pack" ? (
              <rect x="106" y="138" width="60" height="66" rx="12" />
            ) : (
              <>
                {[-1, 1].map((side) => (
                  <path
                    key={side}
                    transform={`translate(135 151) scale(${side} 1)`}
                    d={
                      look.back === "back-fairy"
                        ? "M0 0C-102-108-118-14-42 9C-108 67-28 80 0 0Z"
                        : "M0 0-94-70-78 12-48-2-29 49Z"
                    }
                  />
                ))}
              </>
            )}
          </g>
        )}
        <path
          d="M123 124Q94 143 89 220L138 238 173 217 152 129Z"
          fill="#493e73"
        />
        <path d="M123 122 146 122 176 225Q139 246 100 224Z" fill={look.robe} />
        <path d="M145 138 162 215 148 224Z" fill="#ffffff" opacity=".13" />
        <path
          d="M116 132L136 163 154 131M103 217Q138 233 172 217"
          fill="none"
          stroke="#ffe0a2"
          strokeWidth="3"
        />
        <path d="M136 149l6 10-6 10-6-10Z" fill="#fff3ba" />
        <circle cx="135" cy="105" r="23" fill="#f0c9a5" />
        <path
          d="M119 108h5m20 0h5"
          stroke="#4b3b63"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {look.hair !== "hair-none" && (
          <g fill={look.hairColor}>
            <path d="M111 113Q98 66 135 74Q173 68 160 120L150 105 150 90Q133 108 118 98L118 119Z" />
            {look.hair !== "hair-chestnut" && (
              <path
                d={
                  look.hair === "hair-midnight"
                    ? "M153 105Q173 122 165 179L153 191 146 171 155 151 147 137Z"
                    : "M153 104Q185 115 168 147L154 143Z"
                }
              />
            )}
          </g>
        )}
        {!look.noHat &&
          (look.crown ? (
            <path
              d="M108 87 106 63 122 74 135 52 149 74 164 63 161 90Z"
              fill={look.hat}
              stroke="#fff0bf"
              strokeWidth="2"
            />
          ) : (
            <>
              <path d="M101 92 137 25 163 95Z" fill={look.hat} />
              <ellipse
                cx="133"
                cy="94"
                rx="39"
                ry="7"
                fill={equipped.hat === "hat-moon" ? "#e2f3ff" : "#f2d397"}
              />
            </>
          ))}
        <g display={focus && focus !== "staff" ? "none" : undefined}>
          <path
            d="M181 224 183 98"
            stroke="#997889"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M183 72 195 89 183 107 171 89Z"
            fill={look.staff}
            stroke="#fff5db"
            strokeWidth="2"
          />
        </g>
      </g>
      {look.pet !== "pet-none" && (
        <g className="portrait-pet" transform="translate(211 199)">
          {look.pet === "pet-fox" ? (
            <>
              <path d="M2 24Q47 31 37-2L23 3 12 18" fill="#efa779" />
              <path d="M-23-11-27-36-7-24 9-24 28-36 23-11Z" fill="#efa779" />
              <ellipse cy="2" rx="25" ry="24" fill="#efa779" />
              <path d="M-21 1Q0 23 21 1L0 22Z" fill="#fff0d6" />
            </>
          ) : look.pet === "pet-owl" ? (
            <>
              <ellipse rx="24" ry="30" fill="#b7c8ee" />
              <path d="M-21-2-32 18-19 15M21-2 32 18 19 15" fill="#8c9bc5" />
              <circle cx="-10" cy="-5" r="9" fill="#fff1d8" />
              <circle cx="10" cy="-5" r="9" fill="#fff1d8" />
            </>
          ) : look.pet === "pet-bunny" ? (
            <g fill="#eee0d2">
              <ellipse rx="22" ry="25" />
              <ellipse cx="-11" cy="-31" rx="7" ry="23" />
              <ellipse cx="11" cy="-31" rx="7" ry="23" />
            </g>
          ) : look.pet === "pet-cat" ? (
            <g fill="#b0a0dd">
              <ellipse rx="23" ry="26" />
              <path d="M-23-10-22-34-6-23 8-23 23-34 23-9Z" />
              <path
                d="M17 22Q49 9 35-8"
                fill="none"
                stroke="#b0a0dd"
                strokeWidth="9"
              />
            </g>
          ) : look.pet === "pet-phoenix" ? (
            <g fill="#f2ac72">
              <ellipse rx="21" ry="27" />
              <path
                d="M-15 0-40-18-29 17M15 0 40-18 29 17M-10-19-8-42 0-26 11-42 10-19"
                fill="#ffd28b"
              />
            </g>
          ) : (
            <>
              <path
                d="M-17 1-37-22-31 13-16 19M17 1 37-22 31 13 16 19"
                fill="#afa3ed"
              />
              <ellipse rx="21" ry="28" fill="#8fe0c9" />
              <path d="M-14-15-15-34-4-23M14-15 15-34 4-23" fill="#f4d48e" />
            </>
          )}
          <path
            d="M-5 5Q0 11 5 5"
            fill="none"
            stroke="#302b48"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="-8" cy="-4" r="3" fill="#302b48" />
          <circle cx="8" cy="-4" r="3" fill="#302b48" />
        </g>
      )}
    </svg>
  );
}
export default function Shop({
  progress,
  pending,
  onAction,
  goal,
  onGoal,
}: {
  progress: Progress;
  pending: boolean;
  goal: string;
  onGoal: (id: string) => void;
  onAction: (id: string, buy: boolean, equipNow?: boolean) => void;
}) {
  const [slot, setSlot] = useState<Slot | "mastery">(
      () =>
        shopItems.find(
          (i) => i.id === goal && !collectionFor(progress).owned.includes(i.id),
        )?.slot ?? "pet",
    ),
    [preview, setPreview] = useState<string | null>(null);
  const collection = collectionFor(progress),
    { tokens, towardNext } = wallet(progress),
    mastered = masteredCount(progress),
    selected = shopItems.find((i) => i.id === preview);
  const equipped = selected
    ? { ...collection.equipped, [selected.slot]: selected.id }
    : collection.equipped;
  return (
    <section className="panel shop" aria-busy={pending}>
      <div className="shop-heading">
        <div>
          <p className="eyebrow">
            ✦ &nbsp; {collection.owned.length} / {shopItems.length} COLLECTED
          </p>
          <h1>Cloud Market</h1>
        </div>
        <div className="token-wallet">
          <strong aria-label={`${tokens} tokens available`}>
            ◈ {tokens} tokens
          </strong>
          <progress
            value={towardNext}
            max={xpPerToken}
            aria-label="XP toward next token"
          />
          <small>{xpPerToken - towardNext} XP to your next token</small>
        </div>
      </div>
      <div className="shop-layout">
        <aside className="wardrobe">
          <div className="fitting">
            <CharacterPortrait equipped={equipped} />
          </div>
          <h2>
            {selected ? "Trying on: " + selected.name : "Your adventurer"}
          </h2>
          <p>
            {selected?.description ?? "Choose an item to try it on for free."}
          </p>
          {selected && (
            <button onClick={() => setPreview(null)}>
              Back to equipped look
            </button>
          )}
          {pending && <p aria-live="polite">Saving your collection…</p>}
          <div className="market-note">
            Every {xpPerToken} XP earns ◈ 1. Spending keeps your level intact.
            Your old items stay yours. Unspent XP now converts at the new rate.
          </div>
        </aside>
        <div>
          <div className="shop-tabs" aria-label="Shop categories">
            {(
              [
                ["pet", "Pets"],
                ["robe", "Robes"],
                ["hat", "Hats"],
                ["hair", "Hair"],
                ["back", "Wings & packs"],
                ["staff", "Staffs"],
                ["aura", "Magic effects"],
                ["mastery", "✦ Mastery"],
              ] as [Slot | "mastery", string][]
            ).map(([id, name]) => (
              <button
                key={id}
                aria-pressed={slot === id}
                onClick={() => {
                  setSlot(id);
                  setPreview(null);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          {slot === "mastery" && (
            <p>
              Spell a word correctly three times in a row, at least 24 hours
              apart, to master it. You’ve mastered {mastered} words.
            </p>
          )}
          <div className="shop-grid">
            {shopItems
              .filter((i) => (slot === "mastery" ? i.mastery : i.slot === slot))
              .sort((a, b) => (a.price || Infinity) - (b.price || Infinity))
              .map((item) => {
                const owned = collection.owned.includes(item.id),
                  wearing = collection.equipped[item.slot] === item.id,
                  locked = mastered < (item.mastery ?? 0),
                  canBuy = !locked && tokens >= item.price;
                const outfit = {
                  ...collection.equipped,
                  pet: "pet-none",
                  ...(item.slot === "hair" ? { hat: "hat-none" } : {}),
                  [item.slot]: item.id,
                };
                return (
                  <article
                    key={item.id}
                    className={`shop-card ${wearing ? "is-equipped" : ""} ${selected === item ? "trying" : ""}`}
                  >
                    <button
                      className="item-preview"
                      aria-label={`Preview ${item.name}`}
                      aria-pressed={selected === item}
                      onClick={() => {
                        setPreview(item.id);
                        if (window.innerWidth <= 800)
                          document
                            .querySelector(".wardrobe")
                            ?.scrollIntoView({ block: "start" });
                      }}
                      style={{
                        background: `radial-gradient(ellipse closest-side,${item.color}55,transparent)`,
                      }}
                    >
                      <CharacterPortrait
                        equipped={outfit}
                        focus={item.price ? item.slot : undefined}
                      />
                    </button>
                    <h3>{item.name}</h3>
                    {!owned && (
                      <>
                        <span className="shop-price">
                          ◈ {item.price} {item.mastery && " · ✦ Mastery"}
                        </span>
                        {!canBuy && (
                          <small>
                            {locked
                              ? `${mastered} / ${item.mastery} words mastered`
                              : `${item.price - tokens} more to collect`}
                          </small>
                        )}
                      </>
                    )}
                    <div className="actions">
                      {!owned && item.slot === "pet" && canBuy && (
                        <button
                          className="primary"
                          disabled={pending}
                          aria-label={`Adopt & equip ${item.name} · ${item.price} tokens`}
                          onClick={() => onAction(item.id, true, true)}
                        >
                          Adopt & equip
                        </button>
                      )}
                      <button
                        className={
                          !wearing && (owned || (canBuy && item.slot !== "pet"))
                            ? "primary"
                            : ""
                        }
                        disabled={pending || wearing || (!owned && !canBuy)}
                        aria-label={
                          wearing
                            ? "Equipped"
                            : owned
                              ? `Equip ${item.name}`
                              : `Buy ${item.name} · ${item.price} tokens`
                        }
                        onClick={() => onAction(item.id, !owned)}
                      >
                        {wearing
                          ? "✓ Equipped"
                          : owned
                            ? "Equip"
                            : locked
                              ? "Locked"
                              : item.slot === "pet" && canBuy
                                ? "Collect only"
                                : "Buy"}
                      </button>
                      {!owned && !canBuy && (
                        <button
                          aria-pressed={goal === item.id}
                          onClick={() =>
                            onGoal(goal === item.id ? "" : item.id)
                          }
                        >
                          {goal === item.id ? "★ Goal" : "☆ Set goal"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
          </div>
        </div>
      </div>
    </section>
  );
}
