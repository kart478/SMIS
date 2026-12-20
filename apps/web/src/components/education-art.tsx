"use client";

import { motion, useReducedMotion } from "motion/react";

export type ArtKind = "backpack" | "learning" | "pencil";

const labels: Record<ArtKind, string> = {
  backpack: "A deep blue school backpack, illustrated in three dimensions",
  learning: "A blue globe and a stack of school books",
  pencil: "A sky blue pencil floating above an open notebook",
};

function BackpackIllustration() {
  return (
    <svg
      aria-label={labels.backpack}
      className="art-svg art-svg--backpack"
      role="img"
      viewBox="0 0 560 500"
    >
      <defs>
        <linearGradient id="bag-shell" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#69b7d5" />
          <stop offset="0.35" stopColor="#2878a8" />
          <stop offset="1" stopColor="#123b5d" />
        </linearGradient>
        <linearGradient id="bag-side" x1="0" x2="1">
          <stop stopColor="#123b5d" />
          <stop offset="1" stopColor="#0d2f4b" />
        </linearGradient>
        <linearGradient id="bag-pocket" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#378bb7" />
          <stop offset="1" stopColor="#18547b" />
        </linearGradient>
        <linearGradient id="bag-light" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".54" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse
        cx="288"
        cy="429"
        fill="#123b5d"
        opacity=".14"
        rx="150"
        ry="25"
      />
      <path
        d="M183 161c-28 9-43 35-41 70l8 145c2 35 23 58 56 65l135 19c41 6 76-18 83-58l26-143c7-38-11-67-46-76l-42-11-16-50c-6-18-20-30-39-31l-52-2c-20-1-36 11-43 30l-16 40-13 2Z"
        fill="url(#bag-side)"
      />
      <path
        d="m209 160 19-44c5-12 15-18 28-17l45 2c13 1 22 8 26 20l15 49-36 10-13-37-48-2-14 40-37-6Z"
        fill="#1c5e87"
      />
      <path
        d="M184 164c8-24 26-38 51-38l114 4c29 1 50 21 54 50l17 151c5 43-19 76-61 80l-133 13c-41 4-68-22-70-62l-8-142c-2-30 10-50 36-56Z"
        fill="url(#bag-shell)"
      />
      <path
        d="M199 155c15-12 31-16 51-15l95 4c23 1 38 11 47 28l-77 30-117-13-30-16c8-8 18-14 31-18Z"
        fill="url(#bag-light)"
        opacity=".5"
      />
      <path
        d="M178 239c5-20 19-32 40-34l153-8c22-1 38 11 43 32l11 57c5 25-7 43-33 47l-172 24c-25 4-42-10-44-35l-3-83Z"
        fill="#123b5d"
        opacity=".23"
      />
      <path
        d="M181 242c4-18 17-28 36-29l150-8c20-1 34 10 39 29l8 34c5 21-5 36-26 39l-165 24c-22 3-37-8-39-30l-3-59Z"
        fill="url(#bag-pocket)"
      />
      <path
        d="m201 230 151-8c18-1 29 7 34 23l-191 30c-2-22-1-39 6-45Z"
        fill="#76b9d5"
        opacity=".34"
      />
      <path
        d="m181 288 206-32"
        fill="none"
        stroke="#9bd1e4"
        strokeLinecap="round"
        strokeOpacity=".8"
        strokeWidth="3"
      />
      <path
        d="m211 336 119-17"
        fill="none"
        stroke="#0f3d5d"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="m218 347 104-15"
        fill="none"
        stroke="#8ac7dc"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path
        d="M171 202c-15 12-19 32-18 57l5 116c1 24 11 40 29 48"
        fill="none"
        stroke="#9bd1e4"
        strokeOpacity=".62"
        strokeWidth="4"
      />
      <path
        d="m392 187 26 8c14 4 22 15 20 30l-11 60"
        fill="none"
        stroke="#8ac7dc"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path
        d="M260 135c10-20 27-29 49-28"
        fill="none"
        stroke="#8ac7dc"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <circle cx="366" cy="344" r="8" fill="#e8b88b" />
      <path
        d="M363 344h6"
        stroke="#fff4e8"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path d="m181 178 31-13 11 10-23 23-19-4Z" fill="#fff" opacity=".11" />
    </svg>
  );
}

function LearningIllustration() {
  return (
    <svg
      aria-label={labels.learning}
      className="art-svg art-svg--learning"
      role="img"
      viewBox="0 0 560 500"
    >
      <defs>
        <radialGradient id="globe-surface" cx=".35" cy=".28" r=".8">
          <stop stopColor="#a5d9e8" />
          <stop offset=".46" stopColor="#4a9fc3" />
          <stop offset="1" stopColor="#17527a" />
        </radialGradient>
        <linearGradient id="book-top" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#d8edf4" />
        </linearGradient>
        <linearGradient id="book-cover" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#4d9fc3" />
          <stop offset="1" stopColor="#123b5d" />
        </linearGradient>
      </defs>
      <ellipse
        cx="284"
        cy="421"
        fill="#123b5d"
        opacity=".13"
        rx="154"
        ry="23"
      />
      <g transform="rotate(-8 205 335)">
        <path d="m104 342 181-28 73 31-186 32Z" fill="#123b5d" />
        <path d="m104 332 181-28 73 31-186 32Z" fill="url(#book-cover)" />
        <path d="m111 318 176-27 63 26-181 28Z" fill="url(#book-top)" />
        <path d="m194 345 3 28" stroke="#76b9d5" strokeWidth="3" />
        <path d="m112 317 14-7 62 25-11 9Z" fill="#fff" opacity=".62" />
      </g>
      <g transform="rotate(5 203 290)">
        <path d="m126 285 157-26 63 25-161 29Z" fill="#174c70" />
        <path d="m126 276 157-27 63 26-161 29Z" fill="#d89f78" />
        <path d="m132 262 149-25 58 24-153 25Z" fill="#f3d2b7" />
        <path d="m201 279 1 25" stroke="#a9644f" strokeWidth="3" />
      </g>
      <path
        d="M356 302a83 83 0 1 0 0-166 83 83 0 0 0 0 166Z"
        fill="url(#globe-surface)"
      />
      <path
        d="M308 164c20-21 45-28 70-22 6 9 10 19 9 30-9 5-18 7-25 15l4 15-16 10-3 23-12 7-17-20-23-8-11-24 2-23Z"
        fill="#d6e9c3"
      />
      <path
        d="M364 248c12 5 18 16 17 31-11 11-25 18-41 20l-7-13 7-17-5-14 13-9Z"
        fill="#d6e9c3"
      />
      <path
        d="M273 219c15-36 40-58 75-66m-70 98c35 11 77 9 115-8m-99-92c-6 44 2 87 27 130"
        fill="none"
        stroke="#d7eff4"
        strokeLinecap="round"
        strokeOpacity=".54"
        strokeWidth="2"
      />
      <path d="M350 304c-8 22-8 36 4 53h44c12-17 12-31 4-53" fill="#2878a8" />
      <path
        d="M337 358h79c13 0 21 7 21 16v7H316v-7c0-9 8-16 21-16Z"
        fill="#123b5d"
      />
      <path
        d="M336 359h76"
        stroke="#8cc8dc"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="m312 150 10-12m71 165 12 10"
        stroke="#fff"
        strokeLinecap="round"
        strokeOpacity=".7"
        strokeWidth="4"
      />
    </svg>
  );
}

function PencilIllustration() {
  return (
    <svg
      aria-label={labels.pencil}
      className="art-svg art-svg--pencil"
      role="img"
      viewBox="0 0 560 500"
    >
      <defs>
        <linearGradient id="pencil-body" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#b5e3ef" />
          <stop offset=".35" stopColor="#68b7d5" />
          <stop offset="1" stopColor="#2878a8" />
        </linearGradient>
        <linearGradient id="pencil-side" x1="0" x2="1">
          <stop stopColor="#2878a8" />
          <stop offset="1" stopColor="#123b5d" />
        </linearGradient>
        <linearGradient id="paper" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#eaf5fa" />
        </linearGradient>
      </defs>
      <ellipse
        cx="279"
        cy="406"
        fill="#123b5d"
        opacity=".12"
        rx="159"
        ry="22"
      />
      <g transform="rotate(-8 277 355)">
        <path d="m137 330 173-35 115 56-179 43Z" fill="#123b5d" />
        <path d="m139 316 174-35 110 53-178 41Z" fill="url(#paper)" />
        <path
          d="m164 320 88-18m-79 32 91-18m-82 32 90-18m32-37 89 43m-97-29 84 41"
          fill="none"
          stroke="#9bc9d9"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path d="m311 281 111 53v19l-111-53Z" fill="#2878a8" opacity=".52" />
      </g>
      <g transform="rotate(31 290 225)">
        <path d="m263 101 29-34 28 34 2 233-61 1Z" fill="url(#pencil-body)" />
        <path d="m263 101 29-34 28 34-28 25Z" fill="#f4d0aa" />
        <path d="m263 101 29-34 1 59Z" fill="#eab789" />
        <path d="m292 126 28-25 2 233-29 16Z" fill="url(#pencil-side)" />
        <path d="m263 334 30-8 29 8-30 48Z" fill="#e8bf98" />
        <path d="m292 326 30 8-30 48Z" fill="#d09b71" />
        <path d="m292 382 17-27-16 8Z" fill="#18384b" />
        <path
          d="M267 119v193"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeOpacity=".64"
          strokeWidth="5"
        />
        <path d="M263 315h60" stroke="#d8f0f5" strokeWidth="4" />
      </g>
      <circle cx="166" cy="172" r="8" fill="#e5aa83" />
      <circle cx="386" cy="187" r="6" fill="#76b9d5" />
      <path
        d="m164 224 7-12 7 12 12 7-12 7-7 12-7-12-12-7Zm207-80 5-9 5 9 9 5-9 5-5 9-5-9-9-5Z"
        fill="#fff"
        opacity=".85"
      />
    </svg>
  );
}

const illustrations: Record<ArtKind, () => React.JSX.Element> = {
  backpack: BackpackIllustration,
  learning: LearningIllustration,
  pencil: PencilIllustration,
};

interface EducationArtProps {
  kind: ArtKind;
  className?: string;
}

export function EducationArt({ kind, className = "" }: EducationArtProps) {
  const shouldReduceMotion = useReducedMotion();
  const Illustration = illustrations[kind];

  return (
    <div
      aria-hidden="false"
      className={`education-art education-art--${kind} ${className}`}
    >
      <div aria-hidden="true" className="art-halo art-halo--one" />
      <div aria-hidden="true" className="art-halo art-halo--two" />
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { y: [0, -11, 0], rotateZ: [0, -1.2, 0] }
        }
        className="art-object"
        transition={{
          duration: 6.4,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      >
        <Illustration />
      </motion.div>
      <span aria-hidden="true" className="art-orbit art-orbit--one" />
      <span aria-hidden="true" className="art-orbit art-orbit--two" />
    </div>
  );
}
