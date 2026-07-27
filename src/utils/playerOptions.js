export const PLAYER_COLORS = [
  { value: "#38BDF8", label: "Celeste" },
  { value: "#F97316", label: "Naranja" },
  { value: "#22C55E", label: "Verde" },
  { value: "#A78BFA", label: "Violeta" },
];

export const PLAYER_AVATARS = [
  { value: "Acero", label: "Acero" },
  { value: "Energia", label: "Energía" },
  { value: "Obra", label: "Obra" },
  { value: "Mercado", label: "Mercado" },
];

const legacyAvatarValues = {
  helm: "Acero",
  bolt: "Energia",
  tower: "Obra",
  globe: "Mercado",
};

export function normalizeAvatar(avatar) {
  const normalized = legacyAvatarValues[avatar] || avatar;
  return PLAYER_AVATARS.some((option) => option.value === normalized)
    ? normalized
    : PLAYER_AVATARS[0].value;
}

export function getAvatarLabel(avatar) {
  const normalized = normalizeAvatar(avatar);
  return PLAYER_AVATARS.find((option) => option.value === normalized)?.label || "Acero";
}
