"use client";

import { useState, useCallback, useRef, useEffect } from "react";

type Screen = "intro" | "screen1" | "screen2" | "screen3" | "screen4" | "brewing" | "result";
type PersonalityKey = "nightowl" | "healthnut" | "social" | "sweet";
type Scores = Record<PersonalityKey, number>;

const personalities: Record<PersonalityKey, {
  emoji: string;
  name: string;
  coffee: string;
  tagline: string;
  image: string;
  color: string;
}> = {
  nightowl: {
    emoji: "\u{1F319}",
    name: "The Night Owl",
    coffee: "Red Eye (Coffee + Espresso Shot)",
    tagline: '"Sleep is optional. Your coffee should be as relentless as you are."',
    image: "/images/night-owl-red-eye.jpg",
    color: "#8B5CF6",
  },
  healthnut: {
    emoji: "\u{1F96D}",
    name: "The Health Nut",
    coffee: "Oat Milk Americano",
    tagline: '"Wellness in every sip. Clean, simple, and good for the soul."',
    image: "/images/health-nut-americano.jpg",
    color: "#10B981",
  },
  social: {
    emoji: "\u{1FAF6}",
    name: "The Social Butterfly",
    coffee: "Cappuccino",
    tagline: '"Coffee is better with company. And latte art is always worth a photo."',
    image: "/images/social-butterfly-cappuccino.jpg",
    color: "#F59E0B",
  },
  sweet: {
    emoji: "\u{1F369}",
    name: "The Sweet Enthusiast",
    coffee: "Caramel Latte",
    tagline: '"Life\'s too short for bitter. Your coffee should be a treat, not a chore."',
    image: "/images/sweet-enthusiast-caramel-latte.jpg",
    color: "#EC4899",
  },
};

const nameMap: Record<PersonalityKey, string> = {
  nightowl: "Night Owl",
  healthnut: "Health Nut",
  social: "Social",
  sweet: "Sweet",
};

const initialScores: Scores = { nightowl: 0, healthnut: 0, social: 0, sweet: 0 };

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="flex gap-1.5 py-4 mb-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={`flex-1 h-[3px] rounded-full transition-colors duration-300 ${
            i < step ? "bg-caramel" : i === step ? "bg-caramel/50" : "bg-border"
          }`}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [scores, setScores] = useState<Scores>({ ...initialScores });
  const [locked, setLocked] = useState(false);
  const [emojiSelections, setEmojiSelections] = useState<Set<number>>(new Set());
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [winner, setWinner] = useState<PersonalityKey | null>(null);
  const [shareText, setShareText] = useState("Share My Result");
  const emojiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const emojiScoresRef = useRef<Scores>({ ...initialScores });

  // Keep ref in sync with scores for emoji timeout callback
  useEffect(() => {
    emojiScoresRef.current = scores;
  }, [scores]);

  const goTo = useCallback((s: Screen) => {
    setSelectedOption(null);
    setScreen(s);
  }, []);

  const confirmAndAdvance = useCallback(
    (optionId: string, callback: () => void, delay = 300) => {
      if (locked) return;
      setLocked(true);
      setSelectedOption(optionId);
      setTimeout(() => {
        callback();
        setLocked(false);
      }, delay);
    },
    [locked]
  );

  const startQuiz = useCallback(() => {
    setScores({ ...initialScores });
    emojiScoresRef.current = { ...initialScores };
    setEmojiSelections(new Set());
    setLocked(false);
    setWinner(null);
    setSelectedOption(null);
    setShareText("Share My Result");
    if (emojiTimeoutRef.current) clearTimeout(emojiTimeoutRef.current);
    goTo("screen1");
  }, [goTo]);

  const answer1 = useCallback(
    (choice: "night" | "day") => {
      confirmAndAdvance(choice, () => {
        setScores((prev) => {
          const next = { ...prev };
          if (choice === "night") {
            next.nightowl += 2;
            next.sweet += 1;
          } else {
            next.healthnut += 2;
            next.social += 1;
          }
          return next;
        });
        goTo("screen2");
      });
    },
    [confirmAndAdvance, goTo]
  );

  const answer2 = useCallback(
    (type: PersonalityKey) => {
      confirmAndAdvance(type, () => {
        setScores((prev) => ({ ...prev, [type]: prev[type] + 3 }));
        goTo("screen3");
      });
    },
    [confirmAndAdvance, goTo]
  );

  const answer3 = useCallback(
    (level: "mild" | "medium" | "hot") => {
      confirmAndAdvance(level, () => {
        setScores((prev) => {
          const next = { ...prev };
          if (level === "mild") {
            next.sweet += 2;
            next.social += 1;
          } else if (level === "medium") {
            next.social += 1;
            next.healthnut += 1;
          } else {
            next.nightowl += 2;
            next.healthnut += 1;
          }
          return next;
        });
        goTo("screen4");
      });
    },
    [confirmAndAdvance, goTo]
  );

  const emojiOptions: { emoji: string; label: string; type: PersonalityKey }[] = [
    { emoji: "\u{1F3AE}", label: "Gaming", type: "nightowl" },
    { emoji: "\u{1F9D8}", label: "Yoga", type: "healthnut" },
    { emoji: "\u{1F4F8}", label: "Friends", type: "social" },
    { emoji: "\u{1F9C1}", label: "Baking", type: "sweet" },
    { emoji: "\u{1F319}", label: "Late Nights", type: "nightowl" },
    { emoji: "\u{1F96F}", label: "Clean Eating", type: "healthnut" },
  ];

  const toggleEmoji = useCallback(
    (index: number, type: PersonalityKey) => {
      if (locked) return;

      setEmojiSelections((prev) => {
        const next = new Set(prev);
        if (next.has(index)) {
          next.delete(index);
          setScores((s) => ({ ...s, [type]: s[type] - 2 }));
          if (emojiTimeoutRef.current) {
            clearTimeout(emojiTimeoutRef.current);
            emojiTimeoutRef.current = null;
          }
        } else {
          if (next.size >= 2) return prev;
          next.add(index);
          setScores((s) => {
            const updated = { ...s, [type]: s[type] + 2 };
            emojiScoresRef.current = updated;
            return updated;
          });
        }

        if (next.size === 2) {
          setLocked(true);
          emojiTimeoutRef.current = setTimeout(() => {
            goTo("brewing");
            setTimeout(() => {
              // Calculate winner using ref for latest scores
              const finalScores = emojiScoresRef.current;
              const entries = Object.entries(finalScores) as [PersonalityKey, number][];
              const maxScore = Math.max(...entries.map((e) => e[1]));
              const tied = entries.filter((e) => e[1] === maxScore);
              const w = tied[Math.floor(Math.random() * tied.length)][0];
              setWinner(w);
              setScreen("result");
            }, 2500);
            setLocked(false);
          }, 500);
        }

        return next;
      });
    },
    [locked, goTo]
  );

  const shareResult = useCallback(() => {
    if (!winner) return;
    const p = personalities[winner];
    const text = `I'm ${p.name}! My perfect coffee: ${p.coffee} \u2615\nWhat's YOUR coffee personality?`;

    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: "My Coffee Personality", text }).catch(() => {
        navigator.clipboard.writeText(text).then(() => {
          setShareText("Copied!");
          setTimeout(() => setShareText("Share My Result"), 2000);
        });
      });
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setShareText("Copied!");
        setTimeout(() => setShareText("Share My Result"), 2000);
      });
    }
  }, [winner]);

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Score breakdown for result
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const scoreEntries = Object.entries(scores) as [PersonalityKey, number][];

  const isSelected = (id: string) => selectedOption === id;

  return (
    <div className="w-full max-w-[480px] min-h-screen mx-auto relative flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* INTRO */}
      {screen === "intro" && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6 justify-center items-center text-center gap-6">
          <div className="text-7xl">{"\u2615"}</div>
          <h1 className="text-[32px] font-bold leading-tight bg-gradient-to-br from-caramel to-caramel-dark bg-clip-text text-transparent">
            What&apos;s Your Coffee Personality?
          </h1>
          <p className="text-[#999] text-[15px] leading-relaxed">
            4 quick taps. No reading. Just vibes.
            <br />
            We&apos;ll find your perfect coffee match.
          </p>
          <div className="text-[#777] text-xs tracking-widest uppercase">
            Takes about 15 seconds
          </div>
          <button
            onClick={startQuiz}
            className="bg-caramel text-background border-none py-4 px-12 rounded-full text-base font-bold cursor-pointer uppercase tracking-widest mt-4 transition-all duration-200 hover:scale-105 hover:shadow-[0_0_30px_rgba(212,165,116,0.3)]"
          >
            Find My Coffee
          </button>
        </div>
      )}

      {/* SCREEN 1: Night or Day */}
      {screen === "screen1" && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6">
          <ProgressBar step={1} />
          <div className="text-[13px] text-caramel uppercase tracking-widest font-semibold mb-2">
            Tap one
          </div>
          <div className="text-2xl font-bold mb-6 leading-tight">
            Which pulls you more?
          </div>
          <div className="grid grid-cols-2 gap-3 flex-1 mt-2">
            {/* Night */}
            <button
              onClick={() => answer1("night")}
              className={`relative rounded-2xl overflow-hidden cursor-pointer min-h-[280px] flex flex-col items-center justify-center border-2 transition-all duration-200 ${
                isSelected("night")
                  ? "border-caramel scale-[1.06] shadow-[0_0_30px_rgba(212,165,116,0.3)]"
                  : "border-border hover:scale-[1.03] hover:border-caramel hover:shadow-[0_0_20px_rgba(212,165,116,0.15)]"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A2E] to-[#1A0A3E] opacity-60" />
              <div className="relative z-10 text-center p-5">
                <div className="text-[56px] mb-3">{"\u{1F319}"}</div>
                <div className="text-lg font-bold uppercase tracking-widest">Night</div>
              </div>
            </button>
            {/* Day */}
            <button
              onClick={() => answer1("day")}
              className={`relative rounded-2xl overflow-hidden cursor-pointer min-h-[280px] flex flex-col items-center justify-center border-2 transition-all duration-200 ${
                isSelected("day")
                  ? "border-caramel scale-[1.06] shadow-[0_0_30px_rgba(212,165,116,0.3)]"
                  : "border-border hover:scale-[1.03] hover:border-caramel hover:shadow-[0_0_20px_rgba(212,165,116,0.15)]"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#FF8C42] to-[#FFD700] opacity-60" />
              <div className="relative z-10 text-center p-5">
                <div className="text-[56px] mb-3">{"\u2600\uFE0F"}</div>
                <div className="text-lg font-bold uppercase tracking-widest">Day</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 2: Food Craving */}
      {screen === "screen2" && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6">
          <ProgressBar step={2} />
          <div className="text-[13px] text-caramel uppercase tracking-widest font-semibold mb-2">
            Tap what you&apos;re craving
          </div>
          <div className="text-2xl font-bold mb-6 leading-tight">
            Right now, which hits?
          </div>
          <div className="grid grid-cols-2 gap-3 flex-1 mt-2">
            {[
              { emoji: "\u{1F36B}", label: "Dark Chocolate", type: "nightowl" as PersonalityKey },
              { emoji: "\u{1F961}", label: "Acai Bowl", type: "healthnut" as PersonalityKey },
              { emoji: "\u{1F355}", label: "Brunch Spread", type: "social" as PersonalityKey },
              { emoji: "\u{1F967}", label: "Pancake Stack", type: "sweet" as PersonalityKey },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => answer2(item.type)}
                className={`rounded-2xl overflow-hidden cursor-pointer min-h-[160px] flex flex-col items-center justify-center p-5 text-center bg-surface border-2 transition-all duration-200 ${
                  isSelected(item.type)
                    ? "border-caramel scale-[1.06] shadow-[0_0_30px_rgba(212,165,116,0.3)]"
                    : "border-border hover:scale-[1.03] hover:border-caramel hover:shadow-[0_0_20px_rgba(212,165,116,0.15)]"
                }`}
              >
                <div className="text-5xl mb-2.5">{item.emoji}</div>
                <div className="text-[13px] text-[#999] font-medium">{item.label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SCREEN 3: Spice Level */}
      {screen === "screen3" && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6">
          <ProgressBar step={3} />
          <div className="text-[13px] text-caramel uppercase tracking-widest font-semibold mb-2">
            Tap your level
          </div>
          <div className="text-2xl font-bold mb-6 leading-tight">
            How spicy do you go?
          </div>
          <div className="grid grid-cols-3 gap-3 flex-1 content-center mt-2">
            {[
              { emoji: "\u{1F9CA}", label: "Mild", value: "mild" as const },
              { emoji: "\u{1F336}\uFE0F", label: "Medium", value: "medium" as const },
              { emoji: "\u{1F525}", label: "Max Heat", value: "hot" as const },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => answer3(item.value)}
                className={`rounded-2xl cursor-pointer bg-[#141414] py-7 px-4 text-center flex flex-col items-center gap-3 border-2 transition-all duration-200 ${
                  isSelected(item.value)
                    ? "border-caramel bg-caramel/10 scale-[1.06] shadow-[0_0_25px_rgba(212,165,116,0.2)]"
                    : "border-border hover:border-caramel hover:bg-surface hover:scale-[1.03]"
                }`}
              >
                <div className="text-5xl">{item.emoji}</div>
                <div className="text-sm text-[#999] font-semibold">{item.label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SCREEN 4: Emoji Tap */}
      {screen === "screen4" && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6">
          <ProgressBar step={4} />
          <div className="text-[13px] text-caramel uppercase tracking-widest font-semibold mb-2">
            Tap 2 that feel like you
          </div>
          <div className="text-2xl font-bold mb-6 leading-tight">
            Pick your vibes
          </div>
          <div className="grid grid-cols-3 gap-3 flex-1 content-center mt-2">
            {emojiOptions.map((item, i) => (
              <button
                key={i}
                onClick={() => toggleEmoji(i, item.type)}
                className={`bg-[#141414] rounded-2xl py-5 px-3 text-center cursor-pointer flex flex-col items-center gap-2 border-2 transition-all duration-200 ${
                  emojiSelections.has(i)
                    ? "border-caramel bg-caramel/10 shadow-[0_0_15px_rgba(212,165,116,0.2)] scale-105"
                    : "border-border hover:border-caramel hover:bg-surface"
                }`}
              >
                <div className="text-4xl">{item.emoji}</div>
                <div className="text-[11px] text-[#999] font-medium">{item.label}</div>
              </button>
            ))}
          </div>
          <div className="text-center text-[#777] text-[13px] mt-4 min-h-[20px]">
            {emojiSelections.size > 0 && emojiSelections.size < 2
              ? `${emojiSelections.size}/2 selected`
              : ""}
          </div>
        </div>
      )}

      {/* BREWING */}
      {screen === "brewing" && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6 justify-center items-center text-center gap-8">
          <div className="text-7xl">{"\u2615"}</div>
          <div className="w-12 h-12 border-[3px] border-border border-t-caramel rounded-full animate-spin-slow" />
          <div className="text-xl font-semibold text-caramel">
            Brewing your result...
          </div>
          <div className="text-sm text-[#777]">Analyzing your vibes</div>
        </div>
      )}

      {/* RESULT */}
      {screen === "result" && winner && (
        <div className="animate-fadeIn flex flex-col min-h-screen p-6 py-6 justify-center items-center text-center gap-4">
          <div className="animate-slideUp bg-gradient-to-b from-[#1A1208] to-background border border-border-accent rounded-3xl py-9 px-7 w-full max-w-[380px]">
            <div className="text-6xl mb-2 animate-pulse-slow">
              {personalities[winner].emoji}
            </div>
            <div className="text-xs text-caramel uppercase tracking-[3px] font-semibold mb-1">
              Your Coffee Personality
            </div>
            <div className="text-[32px] font-bold leading-tight mb-1">
              {personalities[winner].name}
            </div>
            <div className="text-base text-[#999] font-medium mb-4">
              {personalities[winner].coffee}
            </div>
            {/* Result image */}
            <div className="w-40 h-40 rounded-2xl overflow-hidden border-2 border-border mx-auto mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={personalities[winner].image}
                alt={personalities[winner].name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).parentElement!.style.display = "none";
                }}
              />
            </div>
            <div className="text-sm text-[#777] italic max-w-[300px] leading-relaxed mx-auto mb-5">
              {personalities[winner].tagline}
            </div>
            {/* Score breakdown */}
            <div className="w-full mb-2">
              {scoreEntries.map(([key, val]) => {
                const pct = Math.round((val / totalScore) * 100);
                return (
                  <div key={key} className="flex items-center gap-2.5 mb-2 text-xs">
                    <div className="w-20 text-right text-[#777] font-medium">
                      {nameMap[key]}
                    </div>
                    <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          key === winner ? "bg-caramel" : "bg-[#3A3A3A]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="w-8 text-[#777] text-[11px] tabular-nums">
                      {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Other results teaser */}
            <div className="flex gap-3 justify-center mt-3 pt-3 border-t border-surface">
              {(Object.keys(personalities) as PersonalityKey[])
                .filter((k) => k !== winner)
                .map((k) => (
                  <div
                    key={k}
                    className="w-10 h-10 rounded-full bg-[#141414] border border-border flex items-center justify-center text-lg relative"
                  >
                    {personalities[k].emoji}
                    <span className="absolute -bottom-0.5 -right-0.5 text-[10px] text-caramel font-bold bg-background border border-border w-4 h-4 rounded-full flex items-center justify-center">
                      ?
                    </span>
                  </div>
                ))}
            </div>
            <div className="text-center text-[11px] text-[#555] mt-3">
              3 other personalities to discover
            </div>
          </div>
          <button
            onClick={shareResult}
            className="animate-slideUp-delay-1 bg-caramel text-background border-none py-3.5 px-9 rounded-full text-sm font-bold cursor-pointer uppercase tracking-widest w-full max-w-[300px] transition-all duration-200 hover:scale-105 hover:shadow-[0_0_20px_rgba(212,165,116,0.3)]"
          >
            {shareText}
          </button>
          <button
            onClick={() => {
              startQuiz();
              goTo("intro");
            }}
            className="animate-slideUp-delay-2 bg-transparent text-caramel border-2 border-border-accent py-3 px-8 rounded-full text-[13px] font-bold cursor-pointer uppercase tracking-widest transition-all duration-200 hover:border-caramel hover:bg-caramel/5"
          >
            Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}
