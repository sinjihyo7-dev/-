import type { SportId } from "../types/sports";

export interface SimulationVisualState {
  // Basketball
  bbPaintSeconds: number;
  bbShotSeconds: number;
  bbCrossedHalf: boolean;
  // Volleyball
  vbRotationStep: number;
  vbTouchStep: number;
  // Soccer
  scDefenderX: number;
  scAttackerX: number;
  scRestartType: "open-play" | "throw-in" | "own-half";
  // Badminton
  bdFormat: "singles" | "doubles";
  bdServerScore: number;
  // Baseball
  bsRunner1: boolean;
  bsRunner2: boolean;
  bsRunner3: boolean;
}

interface InteractiveCourtCanvasProps {
  sportId: SportId;
  selectedZoneId: string;
  exploredZoneIds: string[];
  mode: "zones" | "simulator";
  simState: SimulationVisualState;
  onSelectZone: (zoneId: string) => void;
}

export function InteractiveCourtCanvas({
  sportId,
  selectedZoneId,
  exploredZoneIds,
  mode,
  simState,
  onSelectZone,
}: InteractiveCourtCanvasProps) {
  const isSelected = (id: string) => selectedZoneId === id;
  const isExplored = (id: string) => exploredZoneIds.includes(id);

  const zoneFill = (id: string, defaultFill = "transparent") =>
    isSelected(id)
      ? "rgba(2, 132, 199, 0.28)"
      : isExplored(id)
      ? "rgba(5, 150, 105, 0.12)"
      : defaultFill;

  const zoneStroke = (id: string, defaultStroke = "#ffffff") =>
    isSelected(id) ? "#0284c7" : defaultStroke;

  if (sportId === "basketball") {
    const paintViolation = simState.bbPaintSeconds > 3.0;
    const halfViolation = !simState.bbCrossedHalf && simState.bbShotSeconds >= 8;

    return (
      <svg
        viewBox="0 0 640 360"
        className="w-full h-auto rounded-lg border border-slate-200 bg-[#e8b878] select-none"
        role="img"
        aria-label="농구 코트 인터랙티브 규격 도면"
      >
        {/* Maple floor background */}
        <rect x="0" y="0" width="640" height="360" fill="#e6b87c" />
        {/* Court boundary */}
        <rect
          x="32"
          y="24"
          width="576"
          height="312"
          fill="none"
          stroke={zoneStroke("bb-bounds", "#ffffff")}
          strokeWidth={isSelected("bb-bounds") ? 5 : 3}
          className="cursor-pointer transition-all"
          onClick={() => onSelectZone("bb-bounds")}
        />
        {/* Clickable outer boundary hit area */}
        <rect
          x="22"
          y="14"
          width="596"
          height="332"
          fill="none"
          stroke="transparent"
          strokeWidth="18"
          className="cursor-pointer"
          onClick={() => onSelectZone("bb-bounds")}
        />

        {/* Half court line */}
        <line
          x1="320"
          y1="24"
          x2="320"
          y2="336"
          stroke={zoneStroke("bb-half", "#ffffff")}
          strokeWidth={isSelected("bb-half") ? 6 : 3}
          className="cursor-pointer"
          onClick={() => onSelectZone("bb-half")}
        />
        <circle
          cx="320"
          cy="180"
          r="42"
          fill={zoneFill("bb-half")}
          stroke={zoneStroke("bb-half", "#ffffff")}
          strokeWidth={isSelected("bb-half") ? 4 : 3}
          className="cursor-pointer"
          onClick={() => onSelectZone("bb-half")}
        />

        {/* Left 3-point arc */}
        <path
          d="M 32 54 L 96 54 A 145 145 0 0 1 96 306 L 32 306 Z"
          fill={zoneFill("bb-3pt", "rgba(255,255,255,0.06)")}
          stroke={zoneStroke("bb-3pt", "#ffffff")}
          strokeWidth={isSelected("bb-3pt") ? 4 : 3}
          className="cursor-pointer transition-colors"
          onClick={() => onSelectZone("bb-3pt")}
        />
        {/* Right 3-point arc */}
        <path
          d="M 608 54 L 544 54 A 145 145 0 0 0 544 306 L 608 306 Z"
          fill={zoneFill("bb-3pt", "rgba(255,255,255,0.06)")}
          stroke={zoneStroke("bb-3pt", "#ffffff")}
          strokeWidth={isSelected("bb-3pt") ? 4 : 3}
          className="cursor-pointer transition-colors"
          onClick={() => onSelectZone("bb-3pt")}
        />

        {/* Left & Right Paint Zones */}
        <rect
          x="32"
          y="124"
          width="118"
          height="112"
          fill={
            mode === "simulator"
              ? paintViolation
                ? "rgba(220, 38, 38, 0.55)"
                : "rgba(2, 132, 199, 0.45)"
              : isSelected("bb-paint")
              ? "rgba(2, 132, 199, 0.55)"
              : "#1d4ed8"
          }
          fillOpacity={mode === "simulator" ? 1 : 0.78}
          stroke={zoneStroke("bb-paint", "#ffffff")}
          strokeWidth={isSelected("bb-paint") ? 4 : 2.5}
          className="cursor-pointer transition-colors"
          onClick={() => onSelectZone("bb-paint")}
        />
        <rect
          x="490"
          y="124"
          width="118"
          height="112"
          fill={
            isSelected("bb-paint") ? "rgba(2, 132, 199, 0.55)" : "#1d4ed8"
          }
          fillOpacity={0.78}
          stroke={zoneStroke("bb-paint", "#ffffff")}
          strokeWidth={isSelected("bb-paint") ? 4 : 2.5}
          className="cursor-pointer transition-colors"
          onClick={() => onSelectZone("bb-paint")}
        />

        {/* Free throw circles & lines */}
        <circle
          cx="150"
          cy="180"
          r="38"
          fill={zoneFill("bb-ft")}
          stroke={zoneStroke("bb-ft", "#ffffff")}
          strokeWidth={isSelected("bb-ft") ? 4 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("bb-ft")}
        />
        <circle
          cx="490"
          cy="180"
          r="38"
          fill={zoneFill("bb-ft")}
          stroke={zoneStroke("bb-ft", "#ffffff")}
          strokeWidth={isSelected("bb-ft") ? 4 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("bb-ft")}
        />

        {/* Hoops */}
        <circle cx="52" cy="180" r="8" fill="none" stroke="#dc2626" strokeWidth="3" />
        <line x1="42" y1="162" x2="42" y2="198" stroke="#ffffff" strokeWidth="4" />
        <circle cx="588" cy="180" r="8" fill="none" stroke="#dc2626" strokeWidth="3" />
        <line x1="598" y1="162" x2="598" y2="198" stroke="#ffffff" strokeWidth="4" />

        {/* Simulator overlays */}
        {mode === "simulator" && (
          <g>
            {/* Attacker inside left paint */}
            <circle
              cx="104"
              cy="180"
              r="14"
              fill={paintViolation ? "#dc2626" : "#059669"}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text
              x="104"
              y="184"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="700"
            >
              {simState.bbPaintSeconds.toFixed(1)}s
            </text>

            {/* Ball carrier position relative to half court */}
            <circle
              cx={simState.bbCrossedHalf ? 245 : 395}
              cy="92"
              r="14"
              fill={halfViolation ? "#dc2626" : "#0284c7"}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text
              x={simState.bbCrossedHalf ? 245 : 395}
              y="96"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="10"
              fontWeight="700"
            >
              공
            </text>
            <rect
              x="252"
              y="32"
              width="136"
              height="24"
              rx="4"
              fill="#0f172a"
              fillOpacity="0.82"
            />
            <text
              x="320"
              y="48"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="600"
            >
              샷클락 {simState.bbShotSeconds}초 경과
            </text>
          </g>
        )}

        {/* Clickable Korean Zone Labels */}
        <g fontSize="11" fontWeight="600" textAnchor="middle">
          <g className="cursor-pointer" onClick={() => onSelectZone("bb-paint")}>
            <rect x="52" y="210" width="78" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="91" y="224" fill="#ffffff">페인트존</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bb-ft")}>
            <rect x="155" y="170" width="76" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="193" y="184" fill="#ffffff">자유투 라인</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bb-3pt")}>
            <rect x="424" y="62" width="72" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="460" y="76" fill="#ffffff">3점 라인</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bb-half")}>
            <rect x="281" y="246" width="78" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="320" y="260" fill="#ffffff">하프라인</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bb-bounds")}>
            <rect x="480" y="308" width="84" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="522" y="322" fill="#ffffff">외곽 경계선</text>
          </g>
        </g>
      </svg>
    );
  }

  if (sportId === "volleyball") {
    // 6 positions on left side (our court): 1(BR), 2(FR), 3(FC), 4(FL), 5(BL), 6(BC)
    const baseCoords = [
      { pos: 1, x: 95, y: 262, role: "우후위(서브)" },
      { pos: 2, x: 242, y: 262, role: "우전위" },
      { pos: 3, x: 242, y: 180, role: "중전위" },
      { pos: 4, x: 242, y: 98, role: "좌전위" },
      { pos: 5, x: 95, y: 98, role: "좌후위" },
      { pos: 6, x: 95, y: 180, role: "중후위" },
    ];
    const players = ["A", "B", "C", "D", "E", "F"];
    // Clockwise shift: when team gains serve, player at pos 2 moves to pos 1, 3->2, 4->3, 5->4, 6->5, 1->6
    const shift = simState.vbRotationStep % 6;

    return (
      <svg
        viewBox="0 0 640 360"
        className="w-full h-auto rounded-lg border border-slate-200 bg-[#f4d7a4] select-none"
        role="img"
        aria-label="배구 코트 인터랙티브 규격 도면"
      >
        <rect x="0" y="0" width="640" height="360" fill="#e8c38e" />
        {/* Main 18m x 9m court */}
        <rect x="56" y="48" width="528" height="264" fill="#f3c98b" stroke="#ffffff" strokeWidth="3" />

        {/* Back zone (left) */}
        <rect
          x="56"
          y="48"
          width="176"
          height="264"
          fill={zoneFill("vb-back")}
          stroke={zoneStroke("vb-back", "transparent")}
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onSelectZone("vb-back")}
        />

        {/* Front zone (left) */}
        <rect
          x="232"
          y="48"
          width="88"
          height="264"
          fill={zoneFill("vb-front")}
          stroke={zoneStroke("vb-front", "transparent")}
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onSelectZone("vb-front")}
        />

        {/* Opponent side */}
        <rect x="320" y="48" width="88" height="264" fill="rgba(255,255,255,0.08)" />

        {/* 3m Attack Lines */}
        <line
          x1="232"
          y1="48"
          x2="232"
          y2="312"
          stroke={zoneStroke("vb-attack", "#1d4ed8")}
          strokeWidth={isSelected("vb-attack") ? 6 : 3.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("vb-attack")}
        />
        <line
          x1="408"
          y1="48"
          x2="408"
          y2="312"
          stroke={zoneStroke("vb-attack", "#1d4ed8")}
          strokeWidth={isSelected("vb-attack") ? 6 : 3.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("vb-attack")}
        />

        {/* Service Zone */}
        <rect
          x="16"
          y="48"
          width="40"
          height="264"
          fill={zoneFill("vb-service", "rgba(255,255,255,0.18)")}
          stroke={zoneStroke("vb-service", "#ffffff")}
          strokeDasharray="6 4"
          strokeWidth={isSelected("vb-service") ? 3.5 : 2}
          className="cursor-pointer"
          onClick={() => onSelectZone("vb-service")}
        />

        {/* Center Net & Antennas */}
        <line
          x1="320"
          y1="30"
          x2="320"
          y2="330"
          stroke={zoneStroke("vb-net", "#0f172a")}
          strokeWidth={isSelected("vb-net") ? 7 : 5}
          strokeDasharray="6 3"
          className="cursor-pointer"
          onClick={() => onSelectZone("vb-net")}
        />
        <circle cx="320" cy="48" r="6" fill="#dc2626" className="cursor-pointer" onClick={() => onSelectZone("vb-net")} />
        <circle cx="320" cy="312" r="6" fill="#dc2626" className="cursor-pointer" onClick={() => onSelectZone("vb-net")} />

        {/* Rotation players on our side */}
        {baseCoords.map((c, idx) => {
          const playerIndex = (idx + shift) % 6;
          const isServer = c.pos === 1;
          return (
            <g key={c.pos} className="transition-transform duration-200">
              <circle
                cx={c.x}
                cy={c.y}
                r="17"
                fill={isServer ? "#0284c7" : "#1e293b"}
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <text
                x={c.x}
                y={c.y + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="700"
              >
                {players[playerIndex]}
              </text>
              <text
                x={c.x}
                y={c.y + 28}
                textAnchor="middle"
                fill="#1e293b"
                fontSize="10"
                fontWeight="600"
              >
                {c.pos}번{isServer ? "(서브)" : ""}
              </text>
            </g>
          );
        })}

        {/* Simulator touch step indicator on opponent/our court */}
        {mode === "simulator" && (
          <g>
            <rect x="432" y="138" width="136" height="84" rx="8" fill="#0f172a" fillOpacity="0.86" />
            <text x="500" y="164" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="700">
              현재 터치 단계
            </text>
            <text x="500" y="186" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
              {["1단계: 리시브", "2단계: 세터 토스", "3단계: 스파이크", "블로킹(터치 제외)"][simState.vbTouchStep]}
            </text>
            <text x="500" y="206" textAnchor="middle" fill="#cbd5e1" fontSize="10">
              {simState.vbTouchStep === 3 ? "남은 터치 3회 유지" : `팀 터치 ${simState.vbTouchStep + 1} / 3회`}
            </text>
          </g>
        )}

        {/* Zone labels */}
        <g fontSize="11" fontWeight="600" textAnchor="middle">
          <g className="cursor-pointer" onClick={() => onSelectZone("vb-service")}>
            <rect x="14" y="168" width="58" height="20" rx="4" fill="#0f172a" fillOpacity="0.8" />
            <text x="43" y="182" fill="#ffffff">서브구역</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("vb-attack")}>
            <rect x="190" y="22" width="84" height="20" rx="4" fill="#0f172a" fillOpacity="0.8" />
            <text x="232" y="36" fill="#ffffff">3m 어택라인</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("vb-net")}>
            <rect x="284" y="324" width="72" height="20" rx="4" fill="#0f172a" fillOpacity="0.8" />
            <text x="320" y="338" fill="#ffffff">네트·안테나</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("vb-front")}>
            <rect x="242" y="56" width="68" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="276" y="70" fill="#ffffff">전위 구역</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("vb-back")}>
            <rect x="114" y="56" width="68" height="20" rx="4" fill="#0f172a" fillOpacity="0.78" />
            <text x="148" y="70" fill="#ffffff">후위 구역</text>
          </g>
        </g>
      </svg>
    );
  }

  if (sportId === "soccer") {
    // Pitch 640x360, field x: 36..604, y: 28..332, half-line x=320, attacking right goal at x=604
    const defX = 320 + (simState.scDefenderX / 100) * 260;
    const attX = 240 + (simState.scAttackerX / 100) * 340;
    const isOffside =
      simState.scRestartType === "open-play" &&
      attX > 320 &&
      attX > defX;

    return (
      <svg
        viewBox="0 0 640 360"
        className="w-full h-auto rounded-lg border border-slate-200 bg-[#2f855a] select-none"
        role="img"
        aria-label="축구 경기장 인터랙티브 규격 도면"
      >
        <rect x="0" y="0" width="640" height="360" fill="#2f855a" />
        {/* Grass stripes */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect
            key={i}
            x={36 + i * 71}
            y="28"
            width="71"
            height="304"
            fill={i % 2 === 0 ? "#2f855a" : "#276749"}
          />
        ))}

        {/* Touchlines & Goal lines */}
        <rect
          x="36"
          y="28"
          width="568"
          height="304"
          fill="none"
          stroke={zoneStroke("sc-touch", "#ffffff")}
          strokeWidth={isSelected("sc-touch") ? 5 : 3}
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-touch")}
        />
        <rect
          x="26"
          y="18"
          width="588"
          height="324"
          fill="none"
          stroke="transparent"
          strokeWidth="16"
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-touch")}
        />

        {/* Half line & center circle */}
        <line
          x1="320"
          y1="28"
          x2="320"
          y2="332"
          stroke={zoneStroke("sc-offside", "#ffffff")}
          strokeWidth={isSelected("sc-offside") ? 5 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-offside")}
        />
        <circle
          cx="320"
          cy="180"
          r="46"
          fill={zoneFill("sc-offside")}
          stroke={zoneStroke("sc-offside", "#ffffff")}
          strokeWidth="2.5"
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-offside")}
        />

        {/* Left Penalty Area & Goal Area */}
        <rect
          x="36"
          y="82"
          width="92"
          height="196"
          fill={zoneFill("sc-penalty")}
          stroke={zoneStroke("sc-penalty", "#ffffff")}
          strokeWidth={isSelected("sc-penalty") ? 4 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-penalty")}
        />
        <rect
          x="36"
          y="132"
          width="34"
          height="96"
          fill={zoneFill("sc-goal-area")}
          stroke={zoneStroke("sc-goal-area", "#ffffff")}
          strokeWidth={isSelected("sc-goal-area") ? 4 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-goal-area")}
        />

        {/* Right Penalty Area & Goal Area */}
        <rect
          x="512"
          y="82"
          width="92"
          height="196"
          fill={zoneFill("sc-penalty")}
          stroke={zoneStroke("sc-penalty", "#ffffff")}
          strokeWidth={isSelected("sc-penalty") ? 4 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-penalty")}
        />
        <rect
          x="570"
          y="132"
          width="34"
          height="96"
          fill={zoneFill("sc-goal-area")}
          stroke={zoneStroke("sc-goal-area", "#ffffff")}
          strokeWidth={isSelected("sc-goal-area") ? 4 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-goal-area")}
        />
        <circle cx="542" cy="180" r="3" fill="#ffffff" />

        {/* Corner arcs */}
        <circle
          cx="604"
          cy="28"
          r="16"
          fill={zoneFill("sc-corner", "rgba(255,255,255,0.15)")}
          stroke={zoneStroke("sc-corner", "#ffffff")}
          strokeWidth="2.5"
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-corner")}
        />
        <circle
          cx="604"
          cy="332"
          r="16"
          fill={zoneFill("sc-corner", "rgba(255,255,255,0.15)")}
          stroke={zoneStroke("sc-corner", "#ffffff")}
          strokeWidth="2.5"
          className="cursor-pointer"
          onClick={() => onSelectZone("sc-corner")}
        />

        {/* Interactive Offside Line & Players in Simulator mode */}
        {mode === "simulator" && (
          <g>
            {/* Dynamic Offside Line */}
            <line
              x1={defX}
              y1="28"
              x2={defX}
              y2="332"
              stroke={isOffside ? "#ef4444" : "#38bdf8"}
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            {/* Goalkeeper */}
            <circle cx="592" cy="180" r="10" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
            {/* 2nd-last Defender */}
            <circle cx={defX} cy="165" r="12" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
            <text x={defX} y="169" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">수</text>

            {/* Attacker */}
            <circle
              cx={attX}
              cy="205"
              r="12"
              fill={isOffside ? "#dc2626" : "#0284c7"}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text x={attX} y="209" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">공</text>

            {/* Passer */}
            <circle cx="290" cy="120" r="10" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
            <line
              x1="290"
              y1="120"
              x2={attX}
              y2="205"
              stroke="#fde047"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
        )}

        {/* Zone Labels */}
        <g fontSize="11" fontWeight="600" textAnchor="middle">
          <g className="cursor-pointer" onClick={() => onSelectZone("sc-penalty")}>
            <rect x="466" y="54" width="90" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="511" y="68" fill="#ffffff">페널티 박스</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("sc-goal-area")}>
            <rect x="526" y="238" width="76" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="564" y="252" fill="#ffffff">골 에어리어</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("sc-offside")}>
            <rect x="275" y="246" width="90" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="320" y="260" fill="#ffffff">하프라인 기준</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("sc-touch")}>
            <rect x="115" y="308" width="94" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="162" y="322" fill="#ffffff">터치라인(스로인)</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("sc-corner")}>
            <rect x="536" y="36" width="64" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="568" y="50" fill="#ffffff">코너 아크</text>
          </g>
        </g>
      </svg>
    );
  }

  if (sportId === "badminton") {
    // 13.4m x 6.1m proportional in 640x360: x: 52..588 (w=536), y: 44..316 (h=272)
    // Singles y: 65..295. Short service line: 320 +/- 80 => x=240 & x=400. Doubles long service: x=82 & x=558.
    const isEven = simState.bdServerScore % 2 === 0;
    const isDoubles = simState.bdFormat === "doubles";

    // Service box highlights (server on left side, receiver on right side)
    // Left side: top half is Left Service Court (from server facing right!), bottom half is Right Service Court!
    // Wait: facing right (+x), player's RIGHT hand side is +y (bottom), LEFT hand side is -y (top)!
    // So server's RIGHT court = bottom-left; server's LEFT court = top-left.
    // Diagonal receiver on right side (facing left): receiver's RIGHT court = top-right; receiver's LEFT court = bottom-right.
    const serverBoxY = isEven ? 180 : isDoubles ? 44 : 65;
    const serverBoxH = isEven
      ? (isDoubles ? 316 : 295) - 180
      : 180 - (isDoubles ? 44 : 65);
    const serverBoxX = isDoubles ? 82 : 52;
    const serverBoxW = 240 - serverBoxX;

    const recvBoxY = isEven ? (isDoubles ? 44 : 65) : 180;
    const recvBoxH = isEven
      ? 180 - (isDoubles ? 44 : 65)
      : (isDoubles ? 316 : 295) - 180;
    const recvBoxEnd = isDoubles ? 558 : 588;
    const recvBoxW = recvBoxEnd - 400;

    return (
      <svg
        viewBox="0 0 640 360"
        className="w-full h-auto rounded-lg border border-slate-200 bg-[#059669] select-none"
        role="img"
        aria-label="배드민턴 코트 인터랙티브 규격 도면"
      >
        <rect x="0" y="0" width="640" height="360" fill="#047857" />
        {/* Outer doubles court */}
        <rect x="52" y="44" width="536" height="272" fill="#059669" stroke="#ffffff" strokeWidth="3" />

        {/* Simulator service boxes */}
        {mode === "simulator" && (
          <g>
            <rect
              x={serverBoxX}
              y={serverBoxY}
              width={serverBoxW}
              height={serverBoxH}
              fill="rgba(56, 189, 248, 0.45)"
            />
            <rect
              x="400"
              y={recvBoxY}
              width={recvBoxW}
              height={recvBoxH}
              fill="rgba(250, 204, 21, 0.42)"
            />
            <line
              x1={serverBoxX + serverBoxW / 2}
              y1={serverBoxY + serverBoxH / 2}
              x2={400 + recvBoxW / 2}
              y2={recvBoxY + recvBoxH / 2}
              stroke="#fde047"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
          </g>
        )}

        {/* Doubles side alleys clickable */}
        <rect
          x="52"
          y="44"
          width="536"
          height="21"
          fill={zoneFill("bd-sideline", "rgba(255,255,255,0.08)")}
          stroke={zoneStroke("bd-sideline", "#ffffff")}
          strokeWidth={isSelected("bd-sideline") ? 3.5 : 2}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-sideline")}
        />
        <rect
          x="52"
          y="295"
          width="536"
          height="21"
          fill={zoneFill("bd-sideline", "rgba(255,255,255,0.08)")}
          stroke={zoneStroke("bd-sideline", "#ffffff")}
          strokeWidth={isSelected("bd-sideline") ? 3.5 : 2}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-sideline")}
        />

        {/* Doubles long service alleys */}
        <rect
          x="52"
          y="44"
          width="30"
          height="272"
          fill={zoneFill("bd-long-service", "rgba(255,255,255,0.06)")}
          stroke={zoneStroke("bd-long-service", "#ffffff")}
          strokeWidth={isSelected("bd-long-service") ? 3.5 : 2}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-long-service")}
        />
        <rect
          x="558"
          y="44"
          width="30"
          height="272"
          fill={zoneFill("bd-long-service", "rgba(255,255,255,0.06)")}
          stroke={zoneStroke("bd-long-service", "#ffffff")}
          strokeWidth={isSelected("bd-long-service") ? 3.5 : 2}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-long-service")}
        />

        {/* Short service lines */}
        <line
          x1="240"
          y1="44"
          x2="240"
          y2="316"
          stroke={zoneStroke("bd-short", "#ffffff")}
          strokeWidth={isSelected("bd-short") ? 5 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-short")}
        />
        <line
          x1="400"
          y1="44"
          x2="400"
          y2="316"
          stroke={zoneStroke("bd-short", "#ffffff")}
          strokeWidth={isSelected("bd-short") ? 5 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-short")}
        />

        {/* Center lines for service courts */}
        <line
          x1="52"
          y1="180"
          x2="240"
          y2="180"
          stroke={zoneStroke("bd-center", "#ffffff")}
          strokeWidth={isSelected("bd-center") ? 5 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-center")}
        />
        <line
          x1="400"
          y1="180"
          x2="588"
          y2="180"
          stroke={zoneStroke("bd-center", "#ffffff")}
          strokeWidth={isSelected("bd-center") ? 5 : 2.5}
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-center")}
        />

        {/* Net */}
        <line
          x1="320"
          y1="30"
          x2="320"
          y2="330"
          stroke={zoneStroke("bd-net", "#0f172a")}
          strokeWidth={isSelected("bd-net") ? 6 : 4}
          strokeDasharray="5 3"
          className="cursor-pointer"
          onClick={() => onSelectZone("bd-net")}
        />

        {/* Zone Labels */}
        <g fontSize="11" fontWeight="600" textAnchor="middle">
          <g className="cursor-pointer" onClick={() => onSelectZone("bd-sideline")}>
            <rect x="96" y="45" width="96" height="19" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="144" y="58" fill="#ffffff">단식/복식 옆선</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bd-long-service")}>
            <rect x="524" y="168" width="84" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="566" y="182" fill="#ffffff">서브 뒷선</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bd-short")}>
            <rect x="196" y="84" width="88" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="240" y="98" fill="#ffffff">숏 서비스선</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bd-center")}>
            <rect x="108" y="170" width="88" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="152" y="184" fill="#ffffff">짝/홀 서브 코트</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectZone("bd-net")}>
            <rect x="292" y="324" width="56" height="20" rx="4" fill="#0f172a" fillOpacity="0.82" />
            <text x="320" y="338" fill="#ffffff">네트</text>
          </g>
        </g>
      </svg>
    );
  }

  // Baseball & T-Ball diamond
  const force2nd = simState.bsRunner1;
  const force3rd = simState.bsRunner1 && simState.bsRunner2;
  const forceHome = simState.bsRunner1 && simState.bsRunner2 && simState.bsRunner3;

  return (
    <svg
      viewBox="0 0 640 360"
      className="w-full h-auto rounded-lg border border-slate-200 bg-[#38a169] select-none"
      role="img"
      aria-label="야구 및 티볼 필드 인터랙티브 규격 도면"
    >
      <rect x="0" y="0" width="640" height="360" fill="#2f855a" />
      {/* Outfield grass sector */}
      <path
        d="M 320 315 L 70 65 A 350 350 0 0 1 570 65 Z"
        fill={zoneFill("bs-infield", "#38a169")}
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-infield")}
      />
      {/* Infield dirt arc */}
      <path
        d="M 320 315 L 185 180 A 165 165 0 0 1 455 180 Z"
        fill="#c08457"
        stroke="#9c6644"
        strokeWidth="2"
      />
      {/* Inner infield grass diamond */}
      <polygon
        points="320,295 415,200 320,105 225,200"
        fill="#38a169"
        stroke="#ffffff"
        strokeWidth="2"
      />
      {/* Pitcher mound */}
      <circle cx="320" cy="200" r="16" fill="#c08457" />
      <rect x="312" y="198" width="16" height="4" fill="#ffffff" />

      {/* Foul lines */}
      <line
        x1="320"
        y1="315"
        x2="70"
        y2="65"
        stroke={zoneStroke("bs-foul", "#ffffff")}
        strokeWidth={isSelected("bs-foul") ? 5 : 3}
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-foul")}
      />
      <line
        x1="320"
        y1="315"
        x2="570"
        y2="65"
        stroke={zoneStroke("bs-foul", "#ffffff")}
        strokeWidth={isSelected("bs-foul") ? 5 : 3}
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-foul")}
      />

      {/* Home plate */}
      <circle
        cx="320"
        cy="306"
        r="22"
        fill={zoneFill("bs-home", "rgba(192,132,87,0.9)")}
        stroke={zoneStroke("bs-home", "#ffffff")}
        strokeWidth={isSelected("bs-home") ? 3.5 : 1.5}
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-home")}
      />
      <polygon
        points="320,316 312,308 312,298 328,298 328,308"
        fill={mode === "simulator" && forceHome ? "#ef4444" : "#ffffff"}
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-home")}
      />

      {/* 1st Base */}
      <rect
        x="408"
        y="193"
        width="16"
        height="16"
        transform="rotate(45 416 201)"
        fill={
          mode === "simulator"
            ? "#ef4444"
            : isSelected("bs-1st")
            ? "#38bdf8"
            : "#ffffff"
        }
        stroke="#0f172a"
        strokeWidth="2"
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-1st")}
      />
      {/* 2nd Base */}
      <rect
        x="312"
        y="97"
        width="16"
        height="16"
        transform="rotate(45 320 105)"
        fill={
          mode === "simulator"
            ? force2nd
              ? "#ef4444"
              : "#38bdf8"
            : isSelected("bs-2nd-3rd")
            ? "#38bdf8"
            : "#ffffff"
        }
        stroke="#0f172a"
        strokeWidth="2"
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-2nd-3rd")}
      />
      {/* 3rd Base */}
      <rect
        x="216"
        y="193"
        width="16"
        height="16"
        transform="rotate(45 224 201)"
        fill={
          mode === "simulator"
            ? force3rd
              ? "#ef4444"
              : "#38bdf8"
            : isSelected("bs-2nd-3rd")
            ? "#38bdf8"
            : "#ffffff"
        }
        stroke="#0f172a"
        strokeWidth="2"
        className="cursor-pointer"
        onClick={() => onSelectZone("bs-2nd-3rd")}
      />

      {/* Simulator runners */}
      {mode === "simulator" && (
        <g>
          {simState.bsRunner1 && (
            <circle cx="432" cy="188" r="11" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
          )}
          {simState.bsRunner2 && (
            <circle cx="320" cy="84" r="11" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
          )}
          {simState.bsRunner3 && (
            <circle cx="208" cy="188" r="11" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
          )}
          <circle cx="338" cy="306" r="10" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
        </g>
      )}

      {/* Labels */}
      <g fontSize="11" fontWeight="600" textAnchor="middle">
        <g className="cursor-pointer" onClick={() => onSelectZone("bs-home")}>
          <rect x="276" y="328" width="88" height="20" rx="4" fill="#0f172a" fillOpacity="0.84" />
          <text x="320" y="342" fill="#ffffff">홈 플레이트</text>
        </g>
        <g className="cursor-pointer" onClick={() => onSelectZone("bs-1st")}>
          <rect x="442" y="191" width="66" height="20" rx="4" fill="#0f172a" fillOpacity="0.84" />
          <text x="475" y="205" fill="#ffffff">1루 베이스</text>
        </g>
        <g className="cursor-pointer" onClick={() => onSelectZone("bs-2nd-3rd")}>
          <rect x="134" y="191" width="66" height="20" rx="4" fill="#0f172a" fillOpacity="0.84" />
          <text x="167" y="205" fill="#ffffff">2·3루</text>
        </g>
        <g className="cursor-pointer" onClick={() => onSelectZone("bs-foul")}>
          <rect x="108" y="88" width="86" height="20" rx="4" fill="#0f172a" fillOpacity="0.84" />
          <text x="151" y="102" fill="#ffffff">파울 라인</text>
        </g>
        <g className="cursor-pointer" onClick={() => onSelectZone("bs-infield")}>
          <rect x="420" y="72" width="82" height="20" rx="4" fill="#0f172a" fillOpacity="0.84" />
          <text x="461" y="86" fill="#ffffff">내야 / 외야</text>
        </g>
      </g>
    </svg>
  );
}
