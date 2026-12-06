// 관리자 › 라이선스 탭의 가짜 응답. 모델 크기·실패 문구는 media-agent(internal/relight/models.go)가 내는 형태 그대로다.
// 상황은 주소로 고른다 — 값은 전부 지어낸 것이다.
//   /?screen=admin&features=easy_pay,relight   라이선스에 실린 추가 기능(기본: easy_pay)
//   &light=1                                     빛이 든 필터가 있는데 빛 오버레이 기능이 없는 상황
//   &relight=downloading|ready|error|none        리라이트 모델 상태(기능에 relight 가 있을 때만 줄이 보인다)
//   &relightAffected=1                           리라이트가 든 필터가 있는데 리라이트 기능이 없는 상황
import { FILTERS } from "./fixtures";
// @ts-expect-error — 타입 선언이 없는 .mjs
import { FRAMES, STORE_ID } from "@demo/seed.mjs";

const params = new URLSearchParams(location.search);
const features = (params.get("features") ?? "easy_pay").split(",").filter(Boolean);
const frameName = (i: number) => (FRAMES as { name: string }[])[i].name;

export const licenseInfo = () => ({
  is_valid: true,
  id: "00000000-0000-4000-8000-0000000000a1",
  store_id: STORE_ID,
  hwid: "demo-fp-1-0000000000",
  expires_at: new Date(Date.now() + 23 * 86_400_000).toISOString(),
  print_quota: -1,
  print_quota_remaining: -1,
  plan_code: "standard",
  features,
  offline_features: features,
  offline_allowed: true,
  potato_remaining: "12480.00",
  activation_key: "DEMO-AAAA-1111-BOOTH",
  can_update: true,
  can_use: true,
  mode: "online" as const
});

const affected = (filterIdx: number, frames: number[]) => ({
  filterId: FILTERS[filterIdx].id,
  filterName: FILTERS[filterIdx].name,
  frames: frames.map((i) => ({ frameId: (FRAMES as { id: string }[])[i].id, name: frameName(i) }))
});

export const lightAffected = () => (params.get("light") === "1" ? [affected(0, [0, 2])] : []);

const MODELS: Record<string, unknown> = {
  none: { state: "none", bytes_done: 0, bytes_total: 0 },
  downloading: { state: "downloading", bytes_done: 104_857_600, bytes_total: 167_192_851 },
  ready: { state: "ready", bytes_done: 167_192_851, bytes_total: 167_192_851 },
  error: { state: "error", bytes_done: 0, bytes_total: 167_192_851, error: "metric3d_vit_small.onnx: http 503" }
};

export const relightStatus = () => ({
  licensed: features.includes("relight"),
  models: MODELS[params.get("relight") ?? "ready"] ?? null,
  affected: params.get("relightAffected") === "1" ? [affected(1, [1])] : []
});
