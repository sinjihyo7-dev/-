import { AlertTriangle, CheckCircle2, RotateCw } from "lucide-react";
import type { SportId } from "../types/sports";
import type { SimulationVisualState } from "./InteractiveCourtCanvas";

interface SportSimulatorControlsProps {
  sportId: SportId;
  simState: SimulationVisualState;
  onChange: (next: Partial<SimulationVisualState>) => void;
  onInteract: () => void;
}

export function SportSimulatorControls({
  sportId,
  simState,
  onChange,
  onInteract,
}: SportSimulatorControlsProps) {
  const update = (patch: Partial<SimulationVisualState>) => {
    onChange(patch);
    onInteract();
  };

  if (sportId === "basketball") {
    const paintViolation = simState.bbPaintSeconds > 3.0;
    const halfViolation = !simState.bbCrossedHalf && simState.bbShotSeconds >= 8;
    const shotViolation = simState.bbShotSeconds >= 24;
    const hasViolation = paintViolation || halfViolation || shotViolation;

    return (
      <div className="space-y-4">
        <div
          className={`flex items-start gap-3 rounded-lg border p-3.5 ${
            hasViolation
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {hasViolation ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <div className="text-xs leading-relaxed">
            <p className="font-semibold">
              {hasViolation ? "바이얼레이션 판정 (VIOLATION)" : "정상 공격 진행 (NOMINAL)"}
            </p>
            <p className="mt-1">
              {paintViolation
                ? "페인트존(제한구역) 체류 시간이 3초를 초과하여 3초 바이얼레이션입니다."
                : halfViolation
                ? "공격 시작 후 8초 이내에 하프라인을 넘지 못해 8초 바이얼레이션입니다."
                : shotViolation
                ? "24초 안에 슛이 림에 닿지 않아 샷클락 바이얼레이션입니다."
                : "제한 시간 규칙을 모두 지키며 정상적으로 공격을 전개하고 있습니다."}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
              <label htmlFor="bb-paint-slider">페인트존 체류 시간</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {simState.bbPaintSeconds.toFixed(1)}초 / 3.0초 제한
              </span>
            </div>
            <input
              id="bb-paint-slider"
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={simState.bbPaintSeconds}
              onChange={(e) => update({ bbPaintSeconds: Number(e.target.value) })}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
              <label htmlFor="bb-shot-slider">공격 샷클락 경과 시간</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {simState.bbShotSeconds}초 / 24초 제한
              </span>
            </div>
            <input
              id="bb-shot-slider"
              type="range"
              min="0"
              max="24"
              step="1"
              value={simState.bbShotSeconds}
              onChange={(e) => update({ bbShotSeconds: Number(e.target.value) })}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-medium text-slate-700">하프라인 통과 여부</span>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => update({ bbCrossedHalf: false })}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  !simState.bbCrossedHalf
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                자기 진영 (백코트)
              </button>
              <button
                type="button"
                onClick={() => update({ bbCrossedHalf: true })}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  simState.bbCrossedHalf
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                상대 진영 통과
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sportId === "volleyball") {
    const touchDescriptions = [
      "1차 터치(리시브): 서브나 상대 공격을 팔로 안정적으로 받아 올립니다.",
      "2차 터치(토스): 세터가 공격수가 때리기 좋게 공을 띄웁니다. 더블 컨택 주의!",
      "3차 터치(스파이크): 최대 3번째 터치 안에 반드시 상대 코트로 공을 넘겨야 합니다.",
      "블로킹 예외: 블로킹 터치는 팀의 3회 터치 횟수에 포함되지 않습니다!",
    ];

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50 p-3.5">
          <div className="text-xs text-sky-950">
            <p className="font-semibold">
              시계방향 로테이션 횟수: {simState.vbRotationStep}회 이동
            </p>
            <p className="mt-0.5 text-sky-800">
              서브권을 따낼 때마다 1번 자리(서브)에 새로운 선수가 내려옵니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => update({ vbRotationStep: simState.vbRotationStep + 1 })}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            서브권 획득 (회전)
          </button>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-slate-800">
            팀 터치 단계 시뮬레이션
          </p>
          <div className="grid grid-cols-2 gap-2">
            {["1. 리시브", "2. 토스", "3. 스파이크", "블로킹 예외"].map(
              (label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => update({ vbTouchStep: idx })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left cursor-pointer transition-colors ${
                    simState.vbTouchStep === idx
                      ? "border-sky-600 bg-sky-50 text-sky-900 font-semibold"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              )
            )}
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            {touchDescriptions[simState.vbTouchStep]}
          </p>
        </div>
      </div>
    );
  }

  if (sportId === "soccer") {
    const defX = 320 + (simState.scDefenderX / 100) * 260;
    const attX = 240 + (simState.scAttackerX / 100) * 340;
    const isInOwnHalf = attX <= 320;
    const isThrowIn = simState.scRestartType === "throw-in";
    const isOffside =
      simState.scRestartType === "open-play" && !isInOwnHalf && attX > defX;

    return (
      <div className="space-y-4">
        <div
          className={`flex items-start gap-3 rounded-lg border p-3.5 ${
            isOffside
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {isOffside ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <div className="text-xs leading-relaxed">
            <p className="font-semibold">
              {isOffside
                ? "오프사이드 반칙 (OFFSIDE)"
                : "온사이드 정상 플레이 (ONSIDE)"}
            </p>
            <p className="mt-1">
              {isThrowIn
                ? "스로인(또는 코너킥·골킥)에서 직접 받은 공은 오프사이드가 적용되지 않습니다."
                : isInOwnHalf
                ? "공격수가 자기 진영(하프라인 뒤쪽)에 있으므로 오프사이드가 아닙니다."
                : isOffside
                ? "패스 순간 공격수가 2번째 최후방 수비수(점선)보다 골대 쪽으로 앞서 있습니다."
                : "패스 순간 공격수가 수비수 라인 뒤쪽 또는 동일선상에 있어 온사이드입니다."}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
              <label htmlFor="sc-def-slider">2번째 최후방 수비수 위치</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {simState.scDefenderX}% 지점
              </span>
            </div>
            <input
              id="sc-def-slider"
              type="range"
              min="10"
              max="90"
              value={simState.scDefenderX}
              onChange={(e) => update({ scDefenderX: Number(e.target.value) })}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
              <label htmlFor="sc-att-slider">패스 순간 공격수 위치</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {simState.scAttackerX}% 지점
              </span>
            </div>
            <input
              id="sc-att-slider"
              type="range"
              min="5"
              max="95"
              value={simState.scAttackerX}
              onChange={(e) => update({ scAttackerX: Number(e.target.value) })}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-medium text-slate-700">패스 상황</span>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => update({ scRestartType: "open-play" })}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  simState.scRestartType === "open-play"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                일반 패스
              </button>
              <button
                type="button"
                onClick={() => update({ scRestartType: "throw-in" })}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  simState.scRestartType === "throw-in"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                스로인 패스
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sportId === "badminton") {
    const isEven = simState.bdServerScore % 2 === 0;
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-950 leading-relaxed">
          <p className="font-semibold">
            {simState.bdFormat === "singles" ? "단식 경기" : "복식 경기"} · 서버 점수{" "}
            <span className="font-mono">{simState.bdServerScore}점</span> ({isEven ? "짝수" : "홀수"})
          </p>
          <p className="mt-1 text-sky-900">
            파란색 <strong>{isEven ? "오른쪽" : "왼쪽"} 서비스 코트</strong>에서 대각선{" "}
            노란색 구역으로 서브해야 하며,{" "}
            {simState.bdFormat === "singles"
              ? "단식은 안쪽 옆줄과 맨 바깥쪽 뒷줄까지 유효합니다."
              : "복식은 바깥 옆줄까지 넓지만 서브 뒷줄은 안쪽 롱 서비스 라인까지만 유효합니다."}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">경기 방식</span>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => update({ bdFormat: "singles" })}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  simState.bdFormat === "singles"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                단식 (1:1)
              </button>
              <button
                type="button"
                onClick={() => update({ bdFormat: "doubles" })}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  simState.bdFormat === "doubles"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                복식 (2:2)
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
              <label htmlFor="bd-score-slider">서브하는 팀 현재 점수</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {simState.bdServerScore}점 ({isEven ? "짝수 → 우측" : "홀수 → 좌측"})
              </span>
            </div>
            <input
              id="bd-score-slider"
              type="range"
              min="0"
              max="21"
              value={simState.bdServerScore}
              onChange={(e) => update({ bdServerScore: Number(e.target.value) })}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    );
  }

  // Baseball / T-Ball
  const force2 = simState.bsRunner1;
  const force3 = simState.bsRunner1 && simState.bsRunner2;
  const forceHome = simState.bsRunner1 && simState.bsRunner2 && simState.bsRunner3;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800">
        <p className="font-semibold text-slate-900">
          타자가 내야 땅볼을 친 상황 · 베이스별 아웃 판정
        </p>
        <ul className="mt-2 space-y-1 text-slate-700">
          <li>
            • <span className="font-semibold text-red-700">1루 (빨강)</span>: 타자 주자는 항상 포스 아웃 (베이스 밟기 가능)
          </li>
          <li>
            •{" "}
            <span
              className={`font-semibold ${
                force2 ? "text-red-700" : "text-sky-700"
              }`}
            >
              2루 ({force2 ? "빨강 · 포스" : "파랑 · 태그"})
            </span>
            :{" "}
            {force2
              ? "1루 주자가 2루로 밀리므로 베이스만 밟아도 아웃"
              : "1루가 비어있어 직접 주자 몸에 태그해야 아웃"}
          </li>
          <li>
            •{" "}
            <span
              className={`font-semibold ${
                force3 ? "text-red-700" : "text-sky-700"
              }`}
            >
              3루 ({force3 ? "빨강 · 포스" : "파랑 · 태그"})
            </span>
            :{" "}
            {force3
              ? "1·2루가 꽉 차 2루 주자가 밀리므로 포스 아웃"
              : "뒤에서 밀리지 않으므로 직접 태그해야 아웃"}
          </li>
          <li>
            •{" "}
            <span
              className={`font-semibold ${
                forceHome ? "text-red-700" : "text-sky-700"
              }`}
            >
              홈 ({forceHome ? "빨강 · 포스" : "파랑 · 태그"})
            </span>
            :{" "}
            {forceHome
              ? "만루 상황이므로 홈 플레이트만 밟아도 포스 아웃!"
              : "만루가 아니므로 주자 몸에 직접 태그해야 아웃"}
          </li>
        </ul>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-slate-700">
          주자 배치 선택 (누를 때마다 주자 유무 변경)
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => update({ bsRunner1: !simState.bsRunner1 })}
            className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
              simState.bsRunner1
                ? "border-amber-500 bg-amber-50 text-amber-950 font-semibold"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            1루 주자 {simState.bsRunner1 ? "있음" : "없음"}
          </button>
          <button
            type="button"
            onClick={() => update({ bsRunner2: !simState.bsRunner2 })}
            className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
              simState.bsRunner2
                ? "border-amber-500 bg-amber-50 text-amber-950 font-semibold"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            2루 주자 {simState.bsRunner2 ? "있음" : "없음"}
          </button>
          <button
            type="button"
            onClick={() => update({ bsRunner3: !simState.bsRunner3 })}
            className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
              simState.bsRunner3
                ? "border-amber-500 bg-amber-50 text-amber-950 font-semibold"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            3루 주자 {simState.bsRunner3 ? "있음" : "없음"}
          </button>
        </div>
      </div>
    </div>
  );
}
